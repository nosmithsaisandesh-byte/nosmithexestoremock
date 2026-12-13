import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const META_OUT = path.join(ROOT, 'src', 'data', 'railCutoutMeta.ts');

const pyScript = `
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
import json, os

ROOT = ${JSON.stringify(ROOT)}
OUT_DIR = os.path.join(ROOT, 'public/assets/products/cutouts')
SRC_DIR = os.path.join(ROOT, 'public/assets/products')

GARMENTS = [
    ('void-01',        'void01-front.jpg',              'void01-front.png',              560),
    ('static',         'static-tee-front.jpg',          'static-tee-front.png',          510),
    ('afterhours',     'afterhours-denim-front.jpg',    'afterhours-denim-front.png',    575),
    ('glitch',         'glitch-cargo-front.jpg',        'glitch-cargo-front.png',        570),
    ('chrome-99',      'chrome99-front.jpg',            'chrome99-front.png',            555),
    ('signal',         'signal-cap-front.jpg',          'signal-cap-front.png',          270),
    ('system-failure', 'system-failure-front.jpg',      'system-failure-front.png',      560),
    ('no-signal',      'no-signal-ls-front.jpg',        'no-signal-ls-front.png',        545),
    ('nex-archive',    'nex-archive-front.jpg',         'nex-archive-front.png',         515),
    ('dead-pixel',     'deadpixel-denim-front.jpg',     'deadpixel-denim-front.png',     575),
    ('error-404',      'error404-front.jpg',            'error404-front.png',            560),
    ('nightshift',     'nightshift-trousers-front.jpg', 'nightshift-trousers-front.png', 570),
]

def box5_std(a: np.ndarray) -> np.ndarray:
    p = np.pad(a, 2, mode='edge')
    s = np.zeros_like(a)
    q = np.zeros_like(a)
    for dy in range(5):
        for dx in range(5):
            sl = p[dy:dy + a.shape[0], dx:dx + a.shape[1]]
            s += sl
            q += sl * sl
    m = s / 25.0
    return np.sqrt(np.maximum(0.0, q / 25.0 - m * m))

def remove_studio_backdrop_and_floor(im_rgb: Image.Image) -> Image.Image:
    rgb = np.array(im_rgb).astype(np.float32)
    h, w = rgb.shape[:2]

    smooth = np.array(im_rgb.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)
    dx = np.zeros((h, w), dtype=np.float32)
    dy = np.zeros((h, w), dtype=np.float32)
    dx[:, 1:-1] = np.linalg.norm(smooth[:, 2:] - smooth[:, :-2], axis=2) * 0.5
    dy[1:-1, :] = np.linalg.norm(smooth[2:, :] - smooth[:-2, :], axis=2) * 0.5
    edge_mag = np.maximum(dx, dy)

    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    std5 = box5_std(lum)

    corner_lum = float(np.median([lum[4, 4], lum[4, w - 5], lum[10, w // 4], lum[10, (3 * w) // 4]]))
    wall_lum_cap = max(22.0, corner_lum + 8.0)

    yy = np.broadcast_to(np.arange(h, dtype=np.float32)[:, None], (h, w))
    max_bg_lum = np.where(yy >= h * 0.80, 50.0, wall_lum_cap)

    # Pure smooth neutral studio backdrop vs textured/lit fabric weave
    # Allow both bottom floor AND soft mid-wall studio shadow glow when glass-smooth (std5 <= 1.28)
    glass_smooth_studio = (std5 <= 1.28) & (edge_mag <= 2.5) & (sat <= 10.0) & (lum <= 46.0)
    passable = (
        glass_smooth_studio
        | ((std5 <= 1.75) & (edge_mag <= 3.6) & (sat <= 12.0) & (lum <= max_bg_lum))
    )

    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    def try_seed(y, x):
        if not visited[y, x] and sat[y, x] <= 12.0 and std5[y, x] <= 2.2 and (lum[y, x] <= max_bg_lum[y, x] + 3.0 or (std5[y, x] <= 1.28 and lum[y, x] <= 46.0)):
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        try_seed(0, x)
        try_seed(h - 1, x)
    for y in range(h):
        try_seed(y, 0)
        try_seed(y, w - 1)
    for y in range(int(h * 0.85), h, 3):
        try_seed(y, 10)
        try_seed(y, w - 11)

    while q:
        cy, cx = q.popleft()
        cl = lum[cy, cx]
        for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if passable[ny, nx] and abs(lum[ny, nx] - cl) <= 4.0:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    # Also seed bottom-center upward between legs when floor already opened up at h-12
    for sx in range(int(w * 0.36), int(w * 0.64), 6):
        if visited[h - 10, sx]:
            # Flood upward through any smooth dark inner-leg gap up to y = 0.42*h
            lq = deque([(h - 10, sx)])
            while lq:
                cy, cx = lq.popleft()
                for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
                    if int(h * 0.40) <= ny < h and int(w * 0.34) <= nx <= int(w * 0.66) and not visited[ny, nx]:
                        if std5[ny, nx] <= 1.45 and edge_mag[ny, nx] <= 3.0 and sat[ny, nx] <= 11.0 and lum[ny, nx] <= 46.0:
                            visited[ny, nx] = True
                            lq.append((ny, nx))

    # Second pass strictly for smooth floor shadows in lower 20% connected to floor border
    # Allows stepping slightly closer to soft cast shadow ramp (edge_mag <= 5.2, std5 <= 2.4)
    floor_pass = (yy >= h * 0.86) & (std5 <= 2.3) & (edge_mag <= 5.0) & (sat <= 12.0) & (lum <= 48.0)
    fq = deque(zip(*np.where(visited & (yy >= h * 0.86))))
    while fq:
        cy, cx = fq.popleft()
        for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
            if int(h * 0.86) <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if floor_pass[ny, nx]:
                    visited[ny, nx] = True
                    fq.append((ny, nx))

    fg = ~visited

    # Fill tiny enclosed holes inside garment
    bg_check = np.zeros((h, w), dtype=bool)
    bq = deque()
    for x in range(w):
        if not fg[0, x]: bg_check[0, x] = True; bq.append((0, x))
        if not fg[h-1, x]: bg_check[h-1, x] = True; bq.append((h-1, x))
    for y in range(h):
        if not fg[y, 0]: bg_check[y, 0] = True; bq.append((y, 0))
        if not fg[y, w-1]: bg_check[y, w-1] = True; bq.append((y, w-1))
    while bq:
        cy, cx = bq.popleft()
        for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
            if 0 <= ny < h and 0 <= nx < w and not fg[ny, nx] and not bg_check[ny, nx]:
                bg_check[ny, nx] = True
                bq.append((ny, nx))
    fg_clean = ~bg_check

    # Keep only largest foreground object
    comp = np.zeros((h, w), dtype=np.int32)
    best_id, best_cnt, cid = 0, 0, 0
    for y in range(0, h, 3):
        for x in range(0, w, 3):
            if fg_clean[y, x] and comp[y, x] == 0:
                cid += 1
                cq = deque([(y, x)])
                comp[y, x] = cid
                cnt = 0
                while cq:
                    py, px = cq.popleft()
                    cnt += 1
                    for ny, nx in ((py-1, px), (py+1, px), (py, px-1), (py, px+1)):
                        if 0 <= ny < h and 0 <= nx < w and fg_clean[ny, nx] and comp[ny, nx] == 0:
                            comp[ny, nx] = cid
                            cq.append((ny, nx))
                if cnt > best_cnt:
                    best_cnt, best_id = cnt, cid
    if best_id > 0:
        fg_clean = (comp == best_id)

    # Shave disconnected bottom shadow wisps (<= 5px thin floor-contact strips below cuff)
    fg_u8 = (fg_clean.astype(np.uint8) * 255)
    # Slightly stronger erosion in lowest 2.5% rows of garments to sever cuff drop shadows cleanly
    eroded = Image.fromarray(fg_u8).filter(ImageFilter.MinFilter(3))
    e_arr = np.array(eroded)
    ys_fg = np.where(e_arr > 128)[0]
    if len(ys_fg):
        y_bot = int(ys_fg.max())
        cuff_band = max(0, y_bot - 14)
        # On bottom 14px, sever pixels whose vertical continuous run up into cuff is < 8px
        for x in range(w):
            col = e_arr[cuff_band:y_bot+1, x] > 128
            if col.any():
                # Check if connected vertically at top of cuff_band
                if not col[0]:
                    e_arr[cuff_band:y_bot+1, x] = 0
        eroded = Image.fromarray(e_arr)

    feathered = eroded.filter(ImageFilter.GaussianBlur(1.15))
    alpha_out = np.array(feathered).astype(np.float32)

    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    out[:, :, 3] = np.where(alpha_out < 12, 0, np.clip(alpha_out, 0, 255)).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

meta = {}

for gid, src_name, dst_name, target_h in GARMENTS:
    src_path = os.path.join(SRC_DIR, src_name)
    raw = Image.open(src_path).convert('RGB')
    clean = remove_studio_backdrop_and_floor(raw)

    c_arr = np.array(clean)
    ys, xs = np.where(c_arr[:, :, 3] > 28)
    if len(ys) == 0:
        raise RuntimeError(f'Empty cutout for {gid}')

    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    pad = 16 if gid == 'signal' else 0
    cropped = clean.crop((x0, y0, x1, y1))
    if pad > 0:
        cw, ch = cropped.size
        trimmed = Image.new('RGBA', (cw + pad * 2, ch + pad * 2), (0, 0, 0, 0))
        trimmed.paste(cropped, (pad, pad))
    else:
        trimmed = cropped

    t_arr = np.array(trimmed)[:, :, 3] > 28
    th, tw = t_arr.shape
    row_widths = t_arr.sum(axis=1)
    med_w = float(np.median(row_widths[:max(1, th // 3)])) if th > 10 else tw * 0.4
    anchor_y = 0
    for r in range(min(th // 5, len(row_widths))):
        if row_widths[r] >= max(8, med_w * 0.18):
            anchor_y = r
            break

    band_y1 = min(th, anchor_y + max(12, int(th * 0.12)))
    by, bx = np.where(t_arr[anchor_y:band_y1, :])
    hook_anchor_x = float(bx.mean() / tw) if len(bx) else 0.5

    out_path = os.path.join(OUT_DIR, dst_name)
    trimmed.save(out_path, 'PNG')

    meta[gid] = {
        'src': f'/assets/products/cutouts/{dst_name}',
        'width': int(tw),
        'height': int(th),
        'topOpaqueY': int(anchor_y),
        'hookAnchorX': round(hook_anchor_x, 4),
        'targetHeight': int(target_h),
    }
    print(f'{gid:15s} -> {tw}x{th} anchorY={anchor_y} anchorX={hook_anchor_x:.3f} targetH={target_h}')

with open(${JSON.stringify(META_OUT)}, 'w') as f:
    f.write('// Auto-generated by scripts/prepare-assets.mjs — trimmed garment metrics for DiagonalRailSection\\n')
    f.write('export interface RailCutoutMetric {\\n')
    f.write('  src: string;\\n')
    f.write('  width: number;\\n')
    f.write('  height: number;\\n')
    f.write('  topOpaqueY: number;\\n')
    f.write('  hookAnchorX: number;\\n')
    f.write('  targetHeight: number;\\n')
    f.write('}\\n\\n')
    f.write('export const RAIL_CUTOUT_META: Record<string, RailCutoutMetric> = ')
    json.dump(meta, f, indent=2)
    f.write(';\\n')
print('prepare-assets.mjs finished.')
`;

execFileSync('python3', ['-c', pyScript], { stdio: 'inherit' });
