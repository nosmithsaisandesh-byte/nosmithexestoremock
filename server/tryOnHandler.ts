import { GoogleGenAI } from '@google/genai';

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

export interface TryOnRequest {
  personImageBase64: string;
  personMimeType: string;
}

export interface TryOnResponse {
  status: number;
  data: {
    success: boolean;
    telemetry?: FitTelemetryMap;
    engine?: string;
    error?: string;
  };
}

function stripBase64Prefix(input: string): string {
  const idx = input.indexOf('base64,');
  return idx !== -1 ? input.slice(idx + 7) : input;
}

export async function handleTryOnRequest(body: TryOnRequest): Promise<TryOnResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 500,
      data: {
        success: false,
        error: 'GEMINI_API_KEY missing in .env.',
      },
    };
  }

  if (!body?.personImageBase64) {
    return {
      status: 400,
      data: {
        success: false,
        error: 'personImageBase64 is required.',
      },
    };
  }

  const rawPersonBase64 = stripBase64Prefix(body.personImageBase64);
  const personMimeType = body.personMimeType || 'image/jpeg';

  const prompt = [
    'Analyze the person and studio lighting in this photograph and return ONLY valid JSON matching this exact schema:',
    '{',
    '  "hasPerson": boolean,',
    '  "headTop": { "x": number, "y": number },',
    '  "chin": { "x": number, "y": number },',
    '  "neckCenter": { "x": number, "y": number },',
    '  "leftShoulder": { "x": number, "y": number },',
    '  "rightShoulder": { "x": number, "y": number },',
    '  "leftElbow": { "x": number, "y": number },',
    '  "rightElbow": { "x": number, "y": number },',
    '  "leftWrist": { "x": number, "y": number },',
    '  "rightWrist": { "x": number, "y": number },',
    '  "waistCenter": { "x": number, "y": number },',
    '  "leftHip": { "x": number, "y": number },',
    '  "rightHip": { "x": number, "y": number },',
    '  "leftKnee": { "x": number, "y": number },',
    '  "rightKnee": { "x": number, "y": number },',
    '  "leftAnkle": { "x": number, "y": number },',
    '  "rightAnkle": { "x": number, "y": number },',
    '  "shoulderTiltDeg": number,',
    '  "torsoYawDeg": number,',
    '  "handsInFrontOfTorso": boolean,',
    '  "lightDirection": "LEFT" | "RIGHT" | "TOP" | "FRONT",',
    '  "ambientBrightness": number,',
    '  "colorTempTint": string',
    '}',
    'Rules:',
    '- All x, y coordinates are normalized 0.0 to 1.0 relative to image width and height.',
    '- leftShoulder/leftHip are the person\'s anatomical left (viewer right if facing camera).',
    '- shoulderTiltDeg in [-25, 25], torsoYawDeg in [-35, 35], ambientBrightness in [0.45, 1.25], colorTempTint as hex like "#F4EFE6" or "#DCE6F2".',
    '- If multiple people appear, anchor on the central foreground person.',
  ].join('\n');

  const ai = new GoogleGenAI({ apiKey });

  try {
    let response;
    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'];
    let lastErr: unknown;
    for (const model of models) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType: personMimeType, data: rawPersonBase64 } },
                { text: prompt },
              ],
            },
          ],
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        });
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!response) throw lastErr;

    const text = response.text?.trim();
    if (!text) {
      return {
        status: 500,
        data: { success: false, error: 'Empty response from gemini-2.5-flash.' },
      };
    }

    const telemetry = JSON.parse(text) as FitTelemetryMap;
    return {
      status: 200,
      data: {
        success: true,
        telemetry,
        engine: 'GEMINI_2_5_FLASH_VISION',
      },
    };
  } catch (err) {
    const msg = (err instanceof Error ? err.message : String(err)).replace(apiKey, '[REDACTED]');
    return {
      status: 502,
      data: { success: false, error: msg },
    };
  }
}
