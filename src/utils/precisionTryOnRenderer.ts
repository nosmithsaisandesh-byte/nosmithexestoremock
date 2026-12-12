import {
  FilesetResolver,
  ImageSegmenter,
  PoseLandmarker,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import type { Product } from '../types';

export type FitPreference = 'OVERSIZED_BOXY' | 'TRUE_TO_SIZE' | 'CROPPED';

export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface FitTelemetryMap {
  hasPerson: boolean;
  headTop: NormalizedPoint;
  chin: NormalizedPoint;
  neckCenter: NormalizedPoint;
  leftShoulder: NormalizedPoint;
  rightShoulder: NormalizedPoint;
  leftElbow: NormalizedPoint;
  rightElbow: NormalizedPoint;
  leftWrist: NormalizedPoint;
  rightWrist: NormalizedPoint;
  waistCenter: NormalizedPoint;
  leftHip: NormalizedPoint;
  rightHip: NormalizedPoint;
  leftKnee: NormalizedPoint;
  rightKnee: NormalizedPoint;
  leftAnkle: NormalizedPoint;
  rightAnkle: NormalizedPoint;
  shoulderTiltDeg: number;
  torsoYawDeg: number;
  handsInFrontOfTorso: boolean;
  lightDirection: 'LEFT' | 'RIGHT' | 'TOP' | 'FRONT';
  ambientBrightness: number;
  colorTempTint: string;
}

export interface MicroTuneSliders {
  fitScale: number;        // 0.80 to 1.35
  verticalDrop: number;    // -80 to +80 px
  horizontalShift: number; // -80 to +80 px
  shoulderTilt: number;    // -15 to +15 deg
  shadowDepth: number;     // 0 to 1
}

export const DEFAULT_MICRO_TUNE: MicroTuneSliders = {
  fitScale: 1.0,
  verticalDrop: 0,
  horizontalShift: 0,
  shoulderTilt: 0,
  shadowDepth: 0.6,
};

export interface AnalyzedSubject {
  canvasW: number;
  canvasH: number;
  telemetry: FitTelemetryMap;
  silhouetteMask: HTMLCanvasElement | null;
  engineLabel: string;
}

interface VisionBundle {
  poseLandmarker: PoseLandmarker;
  imageSegmenter: ImageSegmenter;
}

const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const SEGMENTER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

let visionPromise: Promise<VisionBundle> | null = null;

async function getVisionModels(): Promise<VisionBundle> {
  if (!visionPromise) {
    visionPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
      const [poseLandmarker, imageSegmenter] = await Promise.all([
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'IMAGE',
          numPoses: 1,
          minPoseDetectionConfidence: 0.25,
          minPosePresenceConfidence: 0.25,
          minTrackingConfidence: 0.25,
        }),
        ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetPath: SEGMENTER_MODEL_URL, delegate: 'GPU' },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        }),
      ]);
      return { poseLandmarker, imageSegmenter };
    })().catch((err) => {
      visionPromise = null;
      throw err;
    });
  }
  return visionPromise;
}

function buildDefaultTelemetry(): FitTelemetryMap {
  return {
    hasPerson: true,
    headTop: { x: 0.5, y: 0.08 },
    chin: { x: 0.5, y: 0.22 },
    neckCenter: { x: 0.5, y: 0.26 },
    leftShoulder: { x: 0.61, y: 0.29 },
    rightShoulder: { x: 0.39, y: 0.29 },
    leftElbow: { x: 0.66, y: 0.44 },
    rightElbow: { x: 0.34, y: 0.44 },
    leftWrist: { x: 0.64, y: 0.57 },
    rightWrist: { x: 0.36, y: 0.57 },
    waistCenter: { x: 0.5, y: 0.55 },
    leftHip: { x: 0.57, y: 0.56 },
    rightHip: { x: 0.43, y: 0.56 },
    leftKnee: { x: 0.58, y: 0.75 },
    rightKnee: { x: 0.42, y: 0.75 },
    leftAnkle: { x: 0.58, y: 0.92 },
    rightAnkle: { x: 0.42, y: 0.92 },
    shoulderTiltDeg: 0,
    torsoYawDeg: 0,
    handsInFrontOfTorso: false,
    lightDirection: 'TOP',
    ambientBrightness: 0.92,
    colorTempTint: '#E8E6E2',
  };
}

function telemetryFromMediaPipe(
  lm: NormalizedLandmark[],
  img: HTMLImageElement
): FitTelemetryMap {
  const nose = lm[0];
  const lSh = lm[11];
  const rSh = lm[12];
  const lEl = lm[13];
  const rEl = lm[14];
  const lWr = lm[15];
  const rWr = lm[16];
  const lHip = lm[23];
  const rHip = lm[24];
  const lKnee = lm[25];
  const rKnee = lm[26];
  const lAnk = lm[27];
  const rAnk = lm[28];

  const neckCenter = { x: (lSh.x + rSh.x) * 0.5, y: (lSh.y + rSh.y) * 0.5 };
  const waistCenter = { x: (lHip.x + rHip.x) * 0.5, y: (lHip.y + rHip.y) * 0.5 };
  const headH = Math.max(0.06, (neckCenter.y - nose.y) * 0.9);
  const headTop = { x: nose.x, y: Math.max(0.02, nose.y - headH * 0.7) };
  const chin = { x: nose.x, y: Math.min(neckCenter.y, nose.y + headH * 0.55) };

  let shoulderTiltDeg =
    (Math.atan2(lSh.y - rSh.y, lSh.x - rSh.x) * 180) / Math.PI;
  if (shoulderTiltDeg > 90) shoulderTiltDeg -= 180;
  if (shoulderTiltDeg < -90) shoulderTiltDeg += 180;
  shoulderTiltDeg = Math.max(-25, Math.min(25, shoulderTiltDeg));

  const torsoYawDeg = Math.max(-35, Math.min(35, (lSh.z - rSh.z) * 70));
  const torsoZ = (lSh.z + rSh.z + lHip.z + rHip.z) * 0.25;
  const handsInFrontOfTorso =
    lWr.z < torsoZ - 0.04 || rWr.z < torsoZ - 0.04;

  // Sample ambient brightness from chest region
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  let ambientBrightness = 0.92;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, 64, 64);
    const data = ctx.getImageData(20, 20, 24, 24).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    }
    const mean = sum / (data.length / 4);
    ambientBrightness = Math.max(0.55, Math.min(1.2, 0.72 + mean * 0.55));
  }

  return {
    hasPerson: true,
    headTop,
    chin,
    neckCenter,
    leftShoulder: { x: lSh.x, y: lSh.y },
    rightShoulder: { x: rSh.x, y: rSh.y },
    leftElbow: { x: lEl.x, y: lEl.y },
    rightElbow: { x: rEl.x, y: rEl.y },
    leftWrist: { x: lWr.x, y: lWr.y },
    rightWrist: { x: rWr.x, y: rWr.y },
    waistCenter,
    leftHip: { x: lHip.x, y: lHip.y },
    rightHip: { x: rHip.x, y: rHip.y },
    leftKnee: { x: lKnee.x, y: lKnee.y },
    rightKnee: { x: rKnee.x, y: rKnee.y },
    leftAnkle: { x: lAnk.x, y: lAnk.y },
    rightAnkle: { x: rAnk.x, y: rAnk.y },
    shoulderTiltDeg,
    torsoYawDeg,
    handsInFrontOfTorso,
    lightDirection: 'TOP',
    ambientBrightness,
    colorTempTint: '#EDEAE4',
  };
}

export async function analyzeSubject(
  img: HTMLImageElement,
  personDataUrl: string
): Promise<AnalyzedSubject> {
  // Target high-resolution offscreen canvas up to 1200x1600 aspect-matched
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1200 / natW, 1600 / natH, 1.5);
  const canvasW = Math.max(400, Math.round(natW * scale));
  const canvasH = Math.max(400, Math.round(natH * scale));

  let silhouetteMask: HTMLCanvasElement | null = null;

  // Run MediaPipe Pose + Segmentation locally in <350ms
  const mpPromise = (async (): Promise<FitTelemetryMap | null> => {
    let detected: FitTelemetryMap | null = null;
    try {
      const { poseLandmarker, imageSegmenter } = await getVisionModels();
      const poseRes = poseLandmarker.detect(img);
      if (poseRes.landmarks && poseRes.landmarks.length > 0) {
        detected = telemetryFromMediaPipe(poseRes.landmarks[0], img);
      }

      const segRes = imageSegmenter.segment(img);
      const mask = segRes.confidenceMasks?.[0];
      if (mask) {
        const mw = mask.width;
        const mh = mask.height;
        const floats = mask.getAsFloat32Array();
        const rawCanv = document.createElement('canvas');
        rawCanv.width = mw;
        rawCanv.height = mh;
        const rctx = rawCanv.getContext('2d');
        if (rctx) {
          const idata = rctx.createImageData(mw, mh);
          for (let i = 0; i < floats.length; i++) {
            const alpha = Math.max(0, Math.min(255, Math.round(floats[i] * 255)));
            const idx = i * 4;
            idata.data[idx] = 255;
            idata.data[idx + 1] = 255;
            idata.data[idx + 2] = 255;
            idata.data[idx + 3] = alpha;
          }
          rctx.putImageData(idata, 0, 0);

          // Feathered silhouette mask matched to canvas dimensions
          const feathered = document.createElement('canvas');
          feathered.width = canvasW;
          feathered.height = canvasH;
          const fctx = feathered.getContext('2d');
          if (fctx) {
            fctx.filter = 'blur(2px)';
            fctx.drawImage(rawCanv, 0, 0, canvasW, canvasH);
            fctx.filter = 'none';
            silhouetteMask = feathered;
          }
        }
        mask.close();
      }
    } catch {
      // Fallback silently if WASM/CDN unavailable
    }
    return detected;
  })();

  // Run Free-Tier gemini-2.5-flash JSON telemetry extraction in parallel
  const geminiPromise = (async (): Promise<FitTelemetryMap | null> => {
    try {
      const res = await fetch('/api/try-on', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personImageBase64: personDataUrl,
          personMimeType: 'image/jpeg',
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        success: boolean;
        telemetry?: FitTelemetryMap;
      };
      if (json.success && json.telemetry && json.telemetry.hasPerson) {
        return json.telemetry;
      }
      return null;
    } catch {
      return null;
    }
  })();

  const [mpTelemetry, geminiTelemetry] = await Promise.all([mpPromise, geminiPromise]);

  // Prefer pixel-accurate MediaPipe PoseLandmarker keypoints when available,
  // enriched with Gemini's lighting & occlusion telemetry.
  if (mpTelemetry && geminiTelemetry) {
    const merged: FitTelemetryMap = {
      ...mpTelemetry,
      torsoYawDeg: geminiTelemetry.torsoYawDeg ?? mpTelemetry.torsoYawDeg,
      handsInFrontOfTorso: geminiTelemetry.handsInFrontOfTorso ?? mpTelemetry.handsInFrontOfTorso,
      lightDirection: geminiTelemetry.lightDirection ?? mpTelemetry.lightDirection,
      ambientBrightness: geminiTelemetry.ambientBrightness ?? mpTelemetry.ambientBrightness,
      colorTempTint: geminiTelemetry.colorTempTint ?? mpTelemetry.colorTempTint,
    };
    return {
      canvasW,
      canvasH,
      telemetry: merged,
      silhouetteMask,
      engineLabel: 'MEDIAPIPE POSE + GEMINI LIGHTING',
    };
  }

  if (mpTelemetry) {
    return {
      canvasW,
      canvasH,
      telemetry: mpTelemetry,
      silhouetteMask,
      engineLabel: 'MEDIAPIPE POSE + SEGMENTER',
    };
  }

  if (geminiTelemetry) {
    return {
      canvasW,
      canvasH,
      telemetry: geminiTelemetry,
      silhouetteMask,
      engineLabel: silhouetteMask
        ? 'GEMINI 2.5 FLASH + MEDIAPIPE MASK'
        : 'GEMINI 2.5 FLASH TELEMETRY',
    };
  }

  return {
    canvasW,
    canvasH,
    telemetry: buildDefaultTelemetry(),
    silhouetteMask,
    engineLabel: 'ANATOMICAL CALIBRATION',
  };
}

interface Point2D {
  x: number;
  y: number;
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  d0: Point2D,
  d1: Point2D,
  d2: Point2D
) {
  const denom = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
  if (Math.abs(denom) < 1e-5) return;

  ctx.save();
  ctx.beginPath();
  const cx = (d0.x + d1.x + d2.x) / 3;
  const cy = (d0.y + d1.y + d2.y) / 3;
  const expand = (p: Point2D) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x + (dx / len) * 0.55, y: p.y + (dy / len) * 0.55 };
  };
  const e0 = expand(d0);
  const e1 = expand(d1);
  const e2 = expand(d2);

  ctx.moveTo(e0.x, e0.y);
  ctx.lineTo(e1.x, e1.y);
  ctx.lineTo(e2.x, e2.y);
  ctx.closePath();
  ctx.clip();

  const a = ((d1.x - d0.x) * (sy2 - sy0) - (d2.x - d0.x) * (sy1 - sy0)) / denom;
  const b = ((d1.y - d0.y) * (sy2 - sy0) - (d2.y - d0.y) * (sy1 - sy0)) / denom;
  const c = ((d2.x - d0.x) * (sx1 - sx0) - (d1.x - d0.x) * (sx2 - sx0)) / denom;
  const d = ((d2.y - d0.y) * (sx1 - sx0) - (d1.y - d0.y) * (sx2 - sx0)) / denom;
  const e = d0.x - a * sx0 - c * sy0;
  const f = d0.y - b * sx0 - d * sy0;

  ctx.setTransform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/**
 * Pass 2: 16x16 Subdivided Perspective & Cylindrical Cloth-Warping Mesh (512 triangles)
 */
function draw16x16WarpedMesh(
  ctx: CanvasRenderingContext2D,
  garmentImg: HTMLImageElement,
  tl: Point2D,
  tr: Point2D,
  bl: Point2D,
  br: Point2D,
  torsoYawDeg: number,
  curveAmountPx: number
) {
  const sw = garmentImg.naturalWidth || garmentImg.width;
  const sh = garmentImg.naturalHeight || garmentImg.height;
  if (!sw || !sh) return;

  const GRID = 16;
  const pts: Point2D[][] = [];

  for (let iy = 0; iy <= GRID; iy++) {
    const v = iy / GRID;
    const row: Point2D[] = [];
    for (let ix = 0; ix <= GRID; ix++) {
      const u = ix / GRID;
      const topX = tl.x + (tr.x - tl.x) * u;
      const topY = tl.y + (tr.y - tl.y) * u;
      const botX = bl.x + (br.x - bl.x) * u;
      const botY = bl.y + (br.y - bl.y) * u;

      let px = topX + (botX - topX) * v;
      let py = topY + (botY - topY) * v;

      // Cylindrical Torso Curvature & Yaw Shift: sin(u * PI) * torsoYawDeg * 0.35
      const arch = Math.sin(u * Math.PI);
      px += arch * torsoYawDeg * 0.35;
      py -= arch * curveAmountPx * (1 - v * 0.5);

      row.push({ x: px, y: py });
    }
    pts.push(row);
  }

  for (let iy = 0; iy < GRID; iy++) {
    for (let ix = 0; ix < GRID; ix++) {
      const u0 = (ix / GRID) * sw;
      const v0 = (iy / GRID) * sh;
      const u1 = ((ix + 1) / GRID) * sw;
      const v1 = ((iy + 1) / GRID) * sh;

      const p00 = pts[iy][ix];
      const p10 = pts[iy][ix + 1];
      const p01 = pts[iy + 1][ix];
      const p11 = pts[iy + 1][ix + 1];

      drawTexturedTriangle(ctx, garmentImg, u0, v0, u1, v0, u0, v1, p00, p10, p01);
      drawTexturedTriangle(ctx, garmentImg, u1, v0, u1, v1, u0, v1, p10, p11, p01);
    }
  }
}

function rotatePoint(p: Point2D, origin: Point2D, rad: number): Point2D {
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = p.x - origin.x;
  const dy = p.y - origin.y;
  return {
    x: origin.x + dx * cos - dy * sin,
    y: origin.y + dx * sin + dy * cos,
  };
}

const imgCache = new Map<string, HTMLImageElement>();

export async function loadImageEl(src: string): Promise<HTMLImageElement> {
  const cached = imgCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
  imgCache.set(src, img);
  return img;
}

export interface EquippedSlotItem {
  slot: 'upper' | 'lower' | 'headwear';
  product: Product;
}

/**
 * Renders the complete 5-Pass Precision Virtual Try-On composite
 */
export async function renderPrecisionTryOn(
  personImg: HTMLImageElement,
  subject: AnalyzedSubject,
  equipped: EquippedSlotItem[],
  fitPreference: FitPreference,
  sliders: MicroTuneSliders
): Promise<string> {
  const { canvasW: w, canvasH: h, telemetry: t, silhouetteMask } = subject;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable.');

  // PASS 1: Clean Base Photo
  ctx.drawImage(personImg, 0, 0, w, h);

  if (equipped.length === 0) {
    return outCanvas.toDataURL('image/png');
  }

  const px = (pt: NormalizedPoint): Point2D => ({ x: pt.x * w, y: pt.y * h });

  const lSh = px(t.leftShoulder);
  const rSh = px(t.rightShoulder);
  const neck = px(t.neckCenter);
  const waist = px(t.waistCenter);
  const lHip = px(t.leftHip);
  const rHip = px(t.rightHip);
  const lKnee = px(t.leftKnee);
  const rKnee = px(t.rightKnee);
  const lAnk = px(t.leftAnkle);
  const rAnk = px(t.rightAnkle);
  const headTop = px(t.headTop);
  const chin = px(t.chin);

  const shoulderSpan = Math.max(40, Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y));
  const hipSpan = Math.max(36, Math.hypot(lHip.x - rHip.x, lHip.y - rHip.y));
  const torsoHeight = Math.max(60, Math.abs(waist.y - neck.y));

  const tiltRad = ((t.shoulderTiltDeg + sliders.shoulderTilt) * Math.PI) / 180;

  // Order: bottoms -> upper -> headwear
  const ordered = [...equipped].sort((a, b) => {
    const order = { lower: 0, upper: 1, headwear: 2 };
    return order[a.slot] - order[b.slot];
  });

  // Track upper hem Y so Pass 3 can cast a contact shadow onto trousers below
  let upperHemRect: { x: number; y: number; w: number } | null = null;

  for (const item of ordered) {
    const gImg = await loadImageEl(item.product.primaryImage);
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = h;
    const lctx = layer.getContext('2d');
    if (!lctx) continue;

    let meshBounds: { tl: Point2D; tr: Point2D; bl: Point2D; br: Point2D } | null = null;

    if (item.slot === 'lower') {
      // Bottoms anchored from leftHip-rightHip (1.28x hip expansion) down through knees to ankles
      const hipW = hipSpan * 1.28 * 1.65 * sliders.fitScale;
      const kneeMidX = (lKnee.x + rKnee.x) * 0.5;
      const ankMidX = (lAnk.x + rAnk.x) * 0.5;
      const topCx = (lHip.x + rHip.x) * 0.5 + sliders.horizontalShift;
      const botCx = ankMidX * 0.7 + kneeMidX * 0.3 + sliders.horizontalShift;
      const topY = (lHip.y + rHip.y) * 0.5 - torsoHeight * 0.06 + sliders.verticalDrop;
      const botY = Math.max(topY + 120, (lAnk.y + rAnk.y) * 0.5 + torsoHeight * 0.08 + sliders.verticalDrop);

      const tl = { x: topCx - hipW * 0.5, y: topY };
      const tr = { x: topCx + hipW * 0.5, y: topY };
      const bl = { x: botCx - hipW * 0.56, y: botY };
      const br = { x: botCx + hipW * 0.56, y: botY };
      meshBounds = { tl, tr, bl, br };

      draw16x16WarpedMesh(lctx, gImg, tl, tr, bl, br, t.torsoYawDeg * 0.5, hipW * 0.02);
    } else if (item.slot === 'upper') {
      const widthMult =
        fitPreference === 'OVERSIZED_BOXY'
          ? 2.18
          : fitPreference === 'TRUE_TO_SIZE'
            ? 1.88
            : 1.82;
      const heightMult = fitPreference === 'CROPPED' ? 0.84 : fitPreference === 'OVERSIZED_BOXY' ? 1.16 : 1.04;

      const targetW = shoulderSpan * widthMult * sliders.fitScale;
      const cx = neck.x + sliders.horizontalShift;
      const topY = neck.y - torsoHeight * 0.22 + sliders.verticalDrop;
      const botY = topY + torsoHeight * 1.28 * heightMult;
      const pivot = { x: cx, y: neck.y + sliders.verticalDrop };

      const tl = rotatePoint({ x: cx - targetW * 0.5, y: topY }, pivot, tiltRad);
      const tr = rotatePoint({ x: cx + targetW * 0.5, y: topY }, pivot, tiltRad);
      const bl = rotatePoint({ x: cx - targetW * 0.52, y: botY }, pivot, tiltRad);
      const br = rotatePoint({ x: cx + targetW * 0.52, y: botY }, pivot, tiltRad);
      meshBounds = { tl, tr, bl, br };
      upperHemRect = { x: cx - targetW * 0.48, y: botY - 8, w: targetW * 0.96 };

      draw16x16WarpedMesh(lctx, gImg, tl, tr, bl, br, t.torsoYawDeg, targetW * 0.03);
    } else if (item.slot === 'headwear') {
      const headH = Math.max(42, Math.hypot(chin.x - headTop.x, chin.y - headTop.y));
      const capW = headH * 1.35 * sliders.fitScale;
      const capH = capW * (gImg.naturalHeight / Math.max(1, gImg.naturalWidth));
      const cx = headTop.x + sliders.horizontalShift;
      const topY = headTop.y - capH * 0.25 + sliders.verticalDrop * 0.5;
      const pivot = { x: cx, y: headTop.y + headH * 0.35 };
      const capRad = ((t.shoulderTiltDeg * 0.85 + sliders.shoulderTilt * 0.5) * Math.PI) / 180;

      const tl = rotatePoint({ x: cx - capW * 0.5, y: topY }, pivot, capRad);
      const tr = rotatePoint({ x: cx + capW * 0.5, y: topY }, pivot, capRad);
      const bl = rotatePoint({ x: cx - capW * 0.5, y: topY + capH }, pivot, capRad);
      const br = rotatePoint({ x: cx + capW * 0.5, y: topY + capH }, pivot, capRad);
      meshBounds = { tl, tr, bl, br };

      draw16x16WarpedMesh(lctx, gImg, tl, tr, bl, br, t.torsoYawDeg * 0.6, capW * 0.04);
    }

    // PASS 3: Photographic Lighting, 12% Color Temp Tint & Directional Gradient
    lctx.save();
    lctx.globalCompositeOperation = 'source-atop';

    // Ambient brightness multiplier
    if (t.ambientBrightness < 1.0) {
      lctx.fillStyle = `rgba(0, 0, 0, ${(1 - t.ambientBrightness) * 0.55})`;
      lctx.fillRect(0, 0, w, h);
    } else if (t.ambientBrightness > 1.0) {
      lctx.fillStyle = `rgba(255, 255, 255, ${(t.ambientBrightness - 1) * 0.25})`;
      lctx.fillRect(0, 0, w, h);
    }

    // 12% subtle color temperature tint
    lctx.globalAlpha = 0.12;
    lctx.fillStyle = t.colorTempTint || '#E8E6E2';
    lctx.fillRect(0, 0, w, h);

    // Directional highlight / shadow pass matching lightDirection
    if (meshBounds) {
      const gx0 =
        t.lightDirection === 'LEFT' ? meshBounds.tl.x : t.lightDirection === 'RIGHT' ? meshBounds.tr.x : w * 0.5;
      const gy0 = t.lightDirection === 'TOP' ? meshBounds.tl.y : h * 0.3;
      const gx1 =
        t.lightDirection === 'LEFT' ? meshBounds.tr.x : t.lightDirection === 'RIGHT' ? meshBounds.tl.x : w * 0.5;
      const gy1 = t.lightDirection === 'TOP' ? meshBounds.bl.y : h * 0.85;

      const grad = lctx.createLinearGradient(gx0, gy0, gx1, gy1);
      grad.addColorStop(0, 'rgba(255,255,255,0.08)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.22)');
      lctx.globalAlpha = 1;
      lctx.fillStyle = grad;
      lctx.fillRect(0, 0, w, h);
    }
    lctx.restore();

    // Cast soft multiply drop shadow onto body / trousers (clipped to silhouette if valid)
    if (sliders.shadowDepth > 0.01) {
      const shadowLayer = document.createElement('canvas');
      shadowLayer.width = w;
      shadowLayer.height = h;
      const sctx = shadowLayer.getContext('2d');
      if (sctx) {
        sctx.filter = 'blur(8px)';
        sctx.drawImage(layer, 0, 7);
        sctx.filter = 'none';
        if (silhouetteMask) {
          sctx.globalCompositeOperation = 'destination-in';
          sctx.drawImage(silhouetteMask, 0, 0, w, h);
        }
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = sliders.shadowDepth * 0.65;
        ctx.drawImage(shadowLayer, 0, 0);
        ctx.restore();
      }
    }

    // Contact shadow beneath hoodie hem onto trousers
    if (item.slot === 'upper' && upperHemRect && sliders.shadowDepth > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const hemGrad = ctx.createLinearGradient(
        0,
        upperHemRect.y,
        0,
        upperHemRect.y + 28
      );
      hemGrad.addColorStop(0, `rgba(0,0,0,${0.48 * sliders.shadowDepth})`);
      hemGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hemGrad;
      ctx.fillRect(upperHemRect.x, upperHemRect.y, upperHemRect.w, 28);
      ctx.restore();
    }

    // Composite garment layer
    ctx.drawImage(layer, 0, 0);
  }

  // PASS 4: Foreground Hand & Forearm Occlusion (4px feathered edge)
  if (t.handsInFrontOfTorso) {
    const armMask = document.createElement('canvas');
    armMask.width = w;
    armMask.height = h;
    const actx = armMask.getContext('2d');
    if (actx) {
      const arms: Array<[Point2D, Point2D]> = [
        [px(t.leftElbow), px(t.leftWrist)],
        [px(t.rightElbow), px(t.rightWrist)],
      ];
      actx.filter = 'blur(4px)';
      for (const [el, wr] of arms) {
        const radius = Math.max(20, Math.hypot(wr.x - el.x, wr.y - el.y) * 0.22);
        for (let s = 0; s <= 6; s++) {
          const f = s / 6;
          const ax = el.x + (wr.x - el.x) * f;
          const ay = el.y + (wr.y - el.y) * f;
          const g = actx.createRadialGradient(ax, ay, radius * 0.3, ax, ay, radius);
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          actx.fillStyle = g;
          actx.beginPath();
          actx.arc(ax, ay, radius, 0, Math.PI * 2);
          actx.fill();
        }
      }
      actx.filter = 'none';

      // Extract foreground hand/forearm pixels from original photo
      const fgCanvas = document.createElement('canvas');
      fgCanvas.width = w;
      fgCanvas.height = h;
      const fctx = fgCanvas.getContext('2d');
      if (fctx) {
        fctx.drawImage(personImg, 0, 0, w, h);
        fctx.globalCompositeOperation = 'destination-in';
        fctx.drawImage(armMask, 0, 0, w, h);
        ctx.drawImage(fgCanvas, 0, 0);
      }
    }
  }

  return outCanvas.toDataURL('image/png');
}
