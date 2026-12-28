import { resolvePublicAssetUrl, type WeaponId } from '../types/bodycam';
import {
  AssetStreamer2D,
  QUALITY_PROFILES,
  type QualityProfile2D,
} from './assetStreamer2d';

export const SHEET_SOLDIER_URL = '/src/assets/images/soldier_enemy_sheet_1798476788438.jpg';
export const SHEET_SOLDIER_ACTION_URL = '/src/assets/images/soldier_action_sheet_v2_1798478775717.jpg';
export const SHEET_SOLDIER_DEATH_URL = '/src/assets/images/soldier_death_fall_sheet_1798478750562.jpg';
export const SHEET_ZOMBIE_URL = '/src/assets/images/zombie_sprite_sheet_1798476789175.jpg';
export const SHEET_ZOMBIE_DEATH_URL = '/src/assets/images/zombie_death_fall_sheet_1798478747828.jpg';
export const SHEET_WEAPONS_URL = '/src/assets/images/fps_weapons_sheet_1798476792285.jpg';
export const SHEET_AK_POSES_URL = '/src/assets/images/ak74_poses_sheet_1798477617310.jpg';
export const SHEET_GLOCK_POSES_URL = '/src/assets/images/glock19_poses_sheet_1798477618556.jpg';
export const SHEET_SNIPER_POSES_URL = '/src/assets/images/sniper_poses_sheet_1798477621419.jpg';
export const SHEET_SHOTGUN_POSES_URL = '/src/assets/images/shotgun_poses_sheet_1798477620655.jpg';
export const SHEET_PROPS_FX_URL = '/src/assets/images/world_props_fx_sheet_1798477619361.jpg';
export const SHEET_PROPS_V2_URL = '/src/assets/images/trench_props_v2_sheet_1798478747372.jpg';
export const SHEET_FX_ENV_URL = '/src/assets/images/trench_fx_env_sheet_1798478784885.jpg';
export const FORWARD_AK_URL = '/src/assets/images/ak74_green_forward_1798478024151.jpg';
export const FORWARD_GLOCK_URL = '/src/assets/images/glock19_fps_forward_1798477995055.jpg';
export const FORWARD_SNIPER_URL = '/src/assets/images/sniper_fps_forward_1798477995322.jpg';
export const FORWARD_SHOTGUN_URL = '/src/assets/images/shotgun_fps_forward_1798477997657.jpg';
export const RELOAD_AK_URL = '/src/assets/images/ak74_fps_reload_sheet_1798479678256.jpg';
export const RELOAD_GLOCK_URL = '/src/assets/images/glock19_fps_reload_sheet_1798479679658.jpg';
export const RELOAD_SNIPER_URL = '/src/assets/images/sniper_fps_reload_v2_1798479704472.jpg';
export const RELOAD_SHOTGUN_URL = '/src/assets/images/shotgun_fps_reload_v2_1798479704384.jpg';
export const SMOOTH_AK_URL = '/src/assets/images/ak74_smooth_8frame_sheet_1798480171248.jpg';
export const SMOOTH_GLOCK_URL = '/src/assets/images/glock19_smooth_8frame_sheet_1798480176461.jpg';
export const SMOOTH_SNIPER_URL = '/src/assets/images/sniper_smooth_8frame_sheet_1798480197513.jpg';
export const SMOOTH_SHOTGUN_URL = '/src/assets/images/shotgun_smooth_8frame_sheet_1798480198659.jpg';
export const SOLDIER_360_URL = '/src/assets/images/soldier_360_8angle_sheet_1798480174077.jpg';
export const SOLDIER_WALK_URL = '/src/assets/images/soldier_walk_8frame_sheet_1798480174071.jpg';
export const ATLAS_TEXTURES_URL = '/src/assets/images/trench_textures_atlas_1798476790723.jpg';
export const ATLAS_WORLD_V2_URL = '/src/assets/images/trench_world_atlas_v2_1798478744884.jpg';
export const SKY_PANORAMA_URL = '/src/assets/images/trench_sky_panorama_1798476791381.jpg';
export const USER_HIP_AK_URL = '/assets/aistudio/file_000000000d40920e99f7899cc28d2154_29ed414b.png';
export const USER_HIP_GLOCK_URL = '/assets/aistudio/file_00000000ee6c920e8e5bc19509dee4b3_a420a4e2.png';
export const USER_HIP_SNIPER_URL = '/assets/aistudio/file_000000000f94920e865fc04e04f6233b_e4c55d71.png';
export const MENU_DESK_IMAGE_URL = '/src/assets/images/tactical_menu_desk_1798476792669.jpg';

export type CharacterPoseKey =
  | 'front'
  | 'diagRight'
  | 'sideRight'
  | 'back'
  | 'diagLeft'
  | 'sideLeft'
  | 'crouchRight'
  | 'crouchLeft'
  | 'proneRight'
  | 'proneLeft'
  | 'hit'
  | 'deadRight'
  | 'deadLeft';

export interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  // Relative visual anchor (0..1 from top) where feet sit
  aspect: number;
  // Effective height ratio compared to full standing soldier (1.0 = stand, 0.72 = crouch, 0.38 = prone, 0.28 = dead)
  heightScale: number;
}

export interface CharacterSpriteSet {
  poses: Record<CharacterPoseKey, ProcessedSprite>;
  hitFlash: Record<CharacterPoseKey, HTMLCanvasElement>;
}

export type WeaponPoseKey =
  | 'hip'
  | 'ads'
  | 'inspectL'
  | 'inspectR'
  | 'magOut'
  | 'magIn'
  | 'bolt'
  | 'sprint';

export type WeaponPoseSet = Record<WeaponPoseKey, ProcessedSprite>;

export interface PropsFxSpriteSet {
  crate: ProcessedSprite;
  barrel: ProcessedSprite;
  plate: ProcessedSprite;
  grenade: ProcessedSprite;
  bench: ProcessedSprite;
  muzzleFlash: ProcessedSprite;
  explosion: ProcessedSprite;
  casing: ProcessedSprite;
  magazine: ProcessedSprite;
}

export type DeathPoseKey =
  | 'recoil'
  | 'unbalance'
  | 'kneel'
  | 'midFall'
  | 'impact'
  | 'deadBack'
  | 'deadProne'
  | 'deadSide';

export interface DeathSequenceSet {
  right: Record<DeathPoseKey, ProcessedSprite>;
  left: Record<DeathPoseKey, ProcessedSprite>;
}

export interface ActionSequenceSet {
  aimFront: ProcessedSprite;
  walkAR: ProcessedSprite;
  walkBR: ProcessedSprite;
  walkAL: ProcessedSprite;
  walkBL: ProcessedSprite;
  crouchAimR: ProcessedSprite;
  crouchAimL: ProcessedSprite;
  sprintR: ProcessedSprite;
  sprintL: ProcessedSprite;
  strafeR: ProcessedSprite;
  strafeL: ProcessedSprite;
  reloadR: ProcessedSprite;
  reloadL: ProcessedSprite;
  backPatrol: ProcessedSprite;
  hitFlashFront: HTMLCanvasElement;
}

export interface EnvPropsV2Set {
  barbed_wire: ProcessedSprite;
  ammo_crate: ProcessedSprite;
  barrel: ProcessedSprite;
  stump: ProcessedSprite;
  sandbag_low: ProcessedSprite;
  tank_trap: ProcessedSprite;
  rubble: ProcessedSprite;
  supply_tarp: ProcessedSprite;
}

export interface EnvFxSet {
  muzzleFlash: ProcessedSprite;
  dirtSplash: ProcessedSprite;
  smokePlume: ProcessedSprite;
  dustPuff: ProcessedSprite;
  bloodDecal: ProcessedSprite;
  craterDecal: ProcessedSprite;
  treeLine: ProcessedSprite;
}

export interface DoomSpriteAtlas2D {
  ready: boolean;
  qualityTier: QualityProfile2D['tier'];
  wallTextures: Record<1 | 2 | 3, HTMLCanvasElement>;
  wallDarkTextures: Record<1 | 2 | 3, HTMLCanvasElement>;
  wallVariants: HTMLCanvasElement[];
  wallDarkVariants: HTMLCanvasElement[];
  floorVariants: HTMLCanvasElement[];
  floorTexture: HTMLCanvasElement | null;
  skyCanvas: HTMLCanvasElement | null;
  enemySprites: CharacterSpriteSet | null;
  allySprites: CharacterSpriteSet | null;
  zombieSprites: CharacterSpriteSet | null;
  soldierActions: ActionSequenceSet | null;
  allyActions: ActionSequenceSet | null;
  soldierDeath: DeathSequenceSet | null;
  allyDeath: DeathSequenceSet | null;
  zombieDeath: DeathSequenceSet | null;
  soldierTurntable: ProcessedSprite[] | null;
  allyTurntable: ProcessedSprite[] | null;
  soldierWalkLoop: { right: ProcessedSprite[]; left: ProcessedSprite[] } | null;
  allyWalkLoop: { right: ProcessedSprite[]; left: ProcessedSprite[] } | null;
  weaponViewmodels: Record<WeaponId, HTMLCanvasElement | null>;
  weaponPoses: Record<WeaponId, WeaponPoseSet | null>;
  weaponReloadSeq: Record<WeaponId, ProcessedSprite[]>;
  weaponReloadWide: Record<
    WeaponId,
    { magOut: ProcessedSprite; magIn: ProcessedSprite; bolt: ProcessedSprite } | null
  >;
  userHipWeapons: Partial<Record<WeaponId, boolean>>;
  hipRightEdgeFrac: Record<WeaponId, number>;
  hipMuzzleAnchor: Record<WeaponId, { x: number; y: number }>;
  propsFx: PropsFxSpriteSet | null;
  envProps: EnvPropsV2Set | null;
  envFx: EnvFxSet | null;
  weaponMuzzleAnchor: Record<WeaponId, { x: number; y: number }>;
  hipCenterAnchor: Record<WeaponId, { x: number; y: number }>;
  adsSightAnchor: Record<WeaponId, { x: number; y: number }>;
  progress: number;
  stageLabel: string;
}

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/**
 * Loads an already-transparent RGBA PNG directly downscaled to targetH without altering alpha.
 */
function loadDirectAlphaSprite(img: HTMLImageElement, targetH: number): ProcessedSprite {
  const sh = Math.max(1, img.naturalHeight);
  const sw = Math.max(1, img.naturalWidth);
  const scale = targetH / sh;
  const rw = Math.max(16, Math.round(sw * scale));
  const rh = Math.max(16, Math.round(sh * scale));
  const work = createCanvas(rw, rh);
  const ctx = work.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, sw, sh, 0, 0, rw, rh);
  }
  return { canvas: work, w: rw, h: rh, aspect: rw / rh, heightScale: 1 };
}

/**
 * Flood-fill removes pure #000000 exterior background connected to image borders while keeping
 * interior black gloves, optics, and gun steel 100% solid opaque with clean edge smoothing.
 */
function cutBlackBorderFloodFill(img: HTMLImageElement, targetH: number): ProcessedSprite {
  const sh = Math.max(1, img.naturalHeight);
  const sw = Math.max(1, img.naturalWidth);
  const scale = targetH / sh;
  const rw = Math.max(16, Math.round(sw * scale));
  const rh = Math.max(16, Math.round(sh * scale));
  const work = createCanvas(rw, rh);
  const ctx = work.getContext('2d');
  if (!ctx) {
    return { canvas: work, w: rw, h: rh, aspect: rw / rh, heightScale: 1 };
  }
  ctx.drawImage(img, 0, 0, sw, sh, 0, 0, rw, rh);
  try {
    const imgData = ctx.getImageData(0, 0, rw, rh);
    const data = imgData.data;
    const total = rw * rh;
    const removed = new Uint8Array(total);
    const stack = new Int32Array(total);
    let sp = 0;

    const trySeed = (idx: number) => {
      if (removed[idx]) return;
      const o = idx * 4;
      const mx = Math.max(data[o], data[o + 1], data[o + 2]);
      if (mx <= 12) {
        removed[idx] = 1;
        stack[sp++] = idx;
      }
    };

    for (let x = 0; x < rw; x++) {
      trySeed(x);
      trySeed((rh - 1) * rw + x);
    }
    for (let y = 0; y < rh; y++) {
      trySeed(y * rw);
      trySeed(y * rw + (rw - 1));
    }

    while (sp > 0) {
      const cur = stack[--sp];
      const cx = cur % rw;
      const cy = (cur - cx) / rw;
      if (cx > 0) trySeed(cur - 1);
      if (cx + 1 < rw) trySeed(cur + 1);
      if (cy > 0) trySeed(cur - rw);
      if (cy + 1 < rh) trySeed(cur + rw);
    }

    for (let idx = 0; idx < total; idx++) {
      const o = idx * 4;
      if (removed[idx]) {
        data[o + 3] = 0;
      } else {
        const cx = idx % rw;
        const cy = (idx - cx) / rw;
        const touchesBg =
          (cx > 0 && removed[idx - 1]) ||
          (cx + 1 < rw && removed[idx + 1]) ||
          (cy > 0 && removed[idx - rw]) ||
          (cy + 1 < rh && removed[idx + rw]);
        if (touchesBg) {
          const mx = Math.max(data[o], data[o + 1], data[o + 2]);
          if (mx <= 26) {
            data[o + 3] = Math.max(0, Math.min(255, Math.round((mx / 26) * 255)));
          }
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Ignore tainted canvas
  }
  return { canvas: work, w: rw, h: rh, aspect: rw / rh, heightScale: 1 };
}

/**
 * Removes pure #00FF00 chroma green with green-despill so dark olive gear stays natural
 * without neon fringes. Runs once at boot on downscaled offscreen canvases (super low RAM).
 */
function cutChromaGreenCell(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetH: number,
  options?: {
    mirror?: boolean;
    tint?: 'ally' | 'zombieBrute' | 'zombieRunner';
    trimTight?: boolean;
    keepLargestComponent?: boolean;
  }
): ProcessedSprite {
  const scale = targetH / Math.max(1, sh);
  const rawW = Math.max(16, Math.round(sw * scale));
  const rawH = Math.max(16, Math.round(sh * scale));

  const work = createCanvas(rawW, rawH);
  const ctx = work.getContext('2d');
  if (!ctx) {
    return { canvas: work, w: rawW, h: rawH, aspect: rawW / rawH, heightScale: 1 };
  }

  ctx.save();
  if (options?.mirror) {
    ctx.translate(rawW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, rawW, rawH);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, rawW, rawH);
  const data = imgData.data;

  let minX = rawW;
  let minY = rawH;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < rawH; y++) {
    const rowOff = y * rawW * 4;
    for (let x = 0; x < rawW; x++) {
      const i = rowOff + x * 4;
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Green dominance detector tuned for JPEG-compressed #00FF00 backgrounds
      const maxRB = r > b ? r : b;
      const gExcess = g - maxRB;

      if (g > 92 && gExcess > 38) {
        data[i + 3] = 0;
        continue;
      }

      if (g > 72 && gExcess > 18) {
        // Soft anti-aliased edge transparency + despill
        const alpha = Math.max(0, Math.min(255, Math.round(255 * (1 - (gExcess - 18) / 22))));
        data[i + 3] = alpha;
        g = Math.min(g, maxRB + 6);
      } else if (gExcess > 6) {
        // Subtle despill on olive gear near chroma edge
        g = Math.min(g, maxRB + Math.round(gExcess * 0.42));
      }

      if (options?.tint === 'ally') {
        // Subtle cool-blue tactical IFF helmet/vest shift so allies are unmistakable at a glance
        r = Math.max(0, Math.min(255, Math.round(r * 0.86)));
        b = Math.max(0, Math.min(255, Math.round(b * 1.28 + 18)));
        g = Math.max(0, Math.min(255, Math.round(g * 1.04 + 6)));
      } else if (options?.tint === 'zombieBrute') {
        r = Math.max(0, Math.min(255, Math.round(r * 1.15 + 14)));
        g = Math.max(0, Math.min(255, Math.round(g * 0.8)));
        b = Math.max(0, Math.min(255, Math.round(b * 0.78)));
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;

      if (data[i + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Strip disconnected floating fragments (e.g. a neighbor cell's boot tip peeking above a helmet!)
  if (options?.keepLargestComponent) {
    const total = rawW * rawH;
    const visited = new Uint8Array(total);
    const stack = new Int32Array(total);
    let bestStart = -1;
    let bestCount = 0;

    for (let idx = 0; idx < total; idx++) {
      if (visited[idx] || data[idx * 4 + 3] <= 24) continue;
      let sp = 0;
      let count = 0;
      stack[sp++] = idx;
      visited[idx] = 1;
      while (sp > 0) {
        const cur = stack[--sp];
        count++;
        const cx = cur % rawW;
        const cy = (cur - cx) / rawW;
        if (cx > 0) {
          const n = cur - 1;
          if (!visited[n] && data[n * 4 + 3] > 24) { visited[n] = 1; stack[sp++] = n; }
        }
        if (cx + 1 < rawW) {
          const n = cur + 1;
          if (!visited[n] && data[n * 4 + 3] > 24) { visited[n] = 1; stack[sp++] = n; }
        }
        if (cy > 0) {
          const n = cur - rawW;
          if (!visited[n] && data[n * 4 + 3] > 24) { visited[n] = 1; stack[sp++] = n; }
        }
        if (cy + 1 < rawH) {
          const n = cur + rawW;
          if (!visited[n] && data[n * 4 + 3] > 24) { visited[n] = 1; stack[sp++] = n; }
        }
      }
      if (count > bestCount) {
        bestCount = count;
        bestStart = idx;
      }
    }

    if (bestStart >= 0) {
      const keep = new Uint8Array(total);
      let sp = 0;
      stack[sp++] = bestStart;
      keep[bestStart] = 1;
      while (sp > 0) {
        const cur = stack[--sp];
        const cx = cur % rawW;
        const cy = (cur - cx) / rawW;
        if (cx > 0) {
          const n = cur - 1;
          if (!keep[n] && data[n * 4 + 3] > 24) { keep[n] = 1; stack[sp++] = n; }
        }
        if (cx + 1 < rawW) {
          const n = cur + 1;
          if (!keep[n] && data[n * 4 + 3] > 24) { keep[n] = 1; stack[sp++] = n; }
        }
        if (cy > 0) {
          const n = cur - rawW;
          if (!keep[n] && data[n * 4 + 3] > 24) { keep[n] = 1; stack[sp++] = n; }
        }
        if (cy + 1 < rawH) {
          const n = cur + rawW;
          if (!keep[n] && data[n * 4 + 3] > 24) { keep[n] = 1; stack[sp++] = n; }
        }
      }
      // Recompute tight bounding box strictly over main connected body
      minX = rawW;
      minY = rawH;
      maxX = 0;
      maxY = 0;
      for (let idx = 0; idx < total; idx++) {
        if (!keep[idx]) {
          data[idx * 4 + 3] = 0;
        } else if (data[idx * 4 + 3] > 28) {
          const px = idx % rawW;
          const py = (idx - px) / rawW;
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (options?.trimTight !== false && maxX > minX + 4 && maxY > minY + 4) {
    const pad = 2;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(rawW - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(rawH - cy, maxY - minY + 1 + pad * 2);
    const trimmed = createCanvas(cw, ch);
    const tCtx = trimmed.getContext('2d');
    tCtx?.drawImage(work, cx, cy, cw, ch, 0, 0, cw, ch);
    return { canvas: trimmed, w: cw, h: ch, aspect: cw / ch, heightScale: 1 };
  }

  return { canvas: work, w: rawW, h: rawH, aspect: rawW / rawH, heightScale: 1 };
}

function buildHitFlashCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = createCanvas(src.width, src.height);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(255, 220, 190, 0.72)';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

function sliceCharacterSheet(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally' | 'zombieBrute'
): CharacterSpriteSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;

  const mk = (
    col: number,
    row: number,
    mirror: boolean,
    heightScale: number,
    keepLargest = true
  ): ProcessedSprite => {
    const padX = cw * 0.02;
    const padY = ch * 0.02;
    const sp = cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      cw - padX * 2,
      ch - padY * 2,
      targetH,
      { mirror, tint, trimTight: true, keepLargestComponent: keepLargest }
    );
    sp.heightScale = heightScale;
    return sp;
  };

  // Strict 4x2 grid matching our generated photorealistic sprite sheets
  const poses: Record<CharacterPoseKey, ProcessedSprite> = {
    front: mk(0, 0, false, 1.0),
    diagRight: mk(1, 0, false, 1.0),
    sideRight: mk(2, 0, false, 1.0),
    back: mk(3, 0, false, 1.0),
    diagLeft: mk(1, 0, true, 1.0),
    sideLeft: mk(2, 0, true, 1.0),
    crouchRight: mk(0, 1, false, 0.72),
    crouchLeft: mk(0, 1, true, 0.72),
    proneRight: mk(1, 1, false, 0.38),
    proneLeft: mk(1, 1, true, 0.38),
    hit: mk(2, 1, false, 0.96),
    deadRight: mk(3, 1, false, 0.28, false),
    deadLeft: mk(3, 1, true, 0.28, false),
  };

  const hitFlash = {} as Record<CharacterPoseKey, HTMLCanvasElement>;
  (Object.keys(poses) as CharacterPoseKey[]).forEach((k) => {
    hitFlash[k] = buildHitFlashCanvas(poses[k].canvas);
  });

  return { poses, hitFlash };
}

function makeShadedTexture(src: HTMLCanvasElement, factor: number): HTMLCanvasElement {
  const c = createCanvas(src.width, src.height);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.drawImage(src, 0, 0);
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(0.85, 1 - factor))})`;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

function makeFallbackWallTexture(kind: 1 | 2 | 3, size: number): HTMLCanvasElement {
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  if (kind === 1) {
    ctx.fillStyle = '#332920';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#4a3828';
    for (let y = 0; y < size; y += Math.round(size / 5)) {
      ctx.fillRect(0, y, size, Math.round(size / 10));
    }
  } else if (kind === 2) {
    ctx.fillStyle = '#5c5342';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#2d281f';
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const y = (r * size) / 6;
      const off = r % 2 === 0 ? 0 : size / 6;
      for (let x = -size / 3; x < size; x += size / 3) {
        ctx.strokeRect(x + off, y, size / 3, size / 6);
      }
    }
  } else {
    ctx.fillStyle = '#595d5c';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#434846';
    ctx.fillRect(0, Math.round(size * 0.5), size, 2);
  }
  return c;
}

function sliceTexturesAtlas(
  img: HTMLImageElement,
  tileSize: number
): {
  walls: Record<1 | 2 | 3, HTMLCanvasElement>;
  wallsDark: Record<1 | 2 | 3, HTMLCanvasElement>;
  floor: HTMLCanvasElement;
} {
  const hw = img.naturalWidth / 2;
  const hh = img.naturalHeight / 2;
  const pad = 6; // avoid any seam pixels at exact center divider

  const cropTile = (col: number, row: number): HTMLCanvasElement => {
    const c = createCanvas(tileSize, tileSize);
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(
        img,
        col * hw + pad,
        row * hh + pad,
        hw - pad * 2,
        hh - pad * 2,
        0,
        0,
        tileSize,
        tileSize
      );
    }
    return c;
  };

  const t1 = cropTile(0, 0); // trench mud + timber
  const t2 = cropTile(1, 0); // burlap sandbags
  const t3 = cropTile(0, 1); // concrete bunker
  const floor = cropTile(1, 1); // muddy duckboard floor

  return {
    walls: { 1: t1, 2: t2, 3: t3 },
    wallsDark: {
      1: makeShadedTexture(t1, 0.7),
      2: makeShadedTexture(t2, 0.72),
      3: makeShadedTexture(t3, 0.68),
    },
    floor,
  };
}

function sliceWeaponViewmodels(
  img: HTMLImageElement,
  targetH: number
): Record<WeaponId, HTMLCanvasElement> {
  const hw = img.naturalWidth / 2;
  const hh = img.naturalHeight / 2;
  // Extra padding to completely remove the black center divider lines in fps_weapons_sheet
  const padX = Math.max(12, hw * 0.025);
  const padY = Math.max(12, hh * 0.028);

  const cut = (col: number, row: number, mirror: boolean): HTMLCanvasElement => {
    const sp = cutChromaGreenCell(
      img,
      col * hw + padX,
      row * hh + padY,
      hw - padX * 2,
      hh - padY * 2,
      targetH,
      { mirror, trimTight: true }
    );
    return sp.canvas;
  };

  return {
    ak: cut(0, 0, false), // Stock right, barrel aiming up-left toward crosshair
    glock: cut(1, 0, false), // Grip right, barrel aiming up-left
    sniper: cut(0, 1, true), // Flipped so stock right, scope+barrel aiming up-left
    shotgun: cut(1, 1, true), // Flipped so stock right, pump+barrel aiming up-left
  };
}

function sliceWeaponPoseSheet(
  img: HTMLImageElement,
  weaponId: WeaponId,
  targetH: number
): WeaponPoseSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(8, cw * 0.025);
  const padY = Math.max(8, ch * 0.032);

  const mk = (
    col: number,
    row: number,
    mirror = false,
    extraPadX = 0,
    trimTight = true
  ): ProcessedSprite => {
    const px = padX + extraPadX;
    return cutChromaGreenCell(
      img,
      col * cw + px,
      row * ch + padY,
      Math.max(16, cw - px * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror, trimTight }
    );
  };

  if (weaponId === 'ak') {
    // AK sheet [0,0] stock is left pointing right -> mirror to right-handed FPS hipfire!
    return {
      hip: mk(0, 0, true),
      ads: mk(1, 0, false),
      inspectL: mk(2, 0, false),
      inspectR: mk(3, 0, false),
      magOut: mk(0, 1, false),
      magIn: mk(1, 1, false),
      bolt: mk(2, 1, false),
      sprint: mk(3, 1, false),
    };
  }
  if (weaponId === 'sniper') {
    // Top row of sniper_poses_sheet is a 3-column layout: middle ADS scope spans x=[0.336..0.664], y=[0.008..0.494]
    const adsCrop = cutChromaGreenCell(
      img,
      img.naturalWidth * 0.336,
      img.naturalHeight * 0.005,
      img.naturalWidth * 0.328,
      img.naturalHeight * 0.49,
      Math.round(targetH * 1.45),
      { mirror: false, trimTight: false }
    );
    // Sniper [2,0] had neighbor barrel peeking near right edge -> use super clean [3,0] mirrored for inspectL
    return {
      hip: mk(0, 0, false),
      ads: adsCrop,
      inspectL: mk(3, 0, true, Math.round(cw * 0.02)),
      inspectR: mk(3, 0, false, Math.round(cw * 0.02)),
      magOut: mk(0, 1, false),
      magIn: mk(1, 1, false),
      bolt: mk(2, 1, false),
      sprint: mk(3, 1, false),
    };
  }
  if (weaponId === 'glock') {
    // Mirror [0,0] so grip sits right and barrel aims up-left toward crosshair!
    return {
      hip: mk(0, 0, true),
      ads: mk(1, 0, false),
      inspectL: mk(2, 0, false),
      inspectR: mk(3, 0, false),
      magOut: mk(0, 1, false),
      magIn: mk(1, 1, false),
      bolt: mk(2, 1, false),
      sprint: mk(3, 1, false),
    };
  }
  // Shotgun has clean 4x2 poses directly matching each slot!
  return {
    hip: mk(0, 0, false),
    ads: mk(1, 0, false),
    inspectL: mk(2, 0, false),
    inspectR: mk(3, 0, false),
    magOut: mk(0, 1, false),
    magIn: mk(1, 1, false),
    bolt: mk(2, 1, false),
    sprint: mk(3, 1, false),
  };
}

/**
 * Slices a crisp 2x2 true-first-person reload sheet with FULL sleeves/forearms.
 * Leaves trimTight=false so arms ALWAYS remain anchored flush to the bottom/side edges
 * with consistent weapon proportions and zero floating wrists!
 */
function sliceWeaponReload2x2Sheet(
  img: HTMLImageElement,
  weaponId: WeaponId,
  targetH: number
): Pick<WeaponPoseSet, 'magOut' | 'magIn' | 'bolt' | 'sprint' | 'inspectL' | 'inspectR'> {
  const cw = img.naturalWidth * 0.5;
  const ch = img.naturalHeight * 0.5;
  // Tiny trim strictly to exclude the thin divider border between cells
  const padX = Math.max(4, Math.round(cw * 0.012));
  const padY = Math.max(4, Math.round(ch * 0.014));

  const mk = (col: number, row: number, mirror = false): ProcessedSprite =>
    cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror, trimTight: false }
    );

  const magOut = mk(0, 0, false);
  const magIn = mk(1, 0, false);
  const bolt = mk(0, 1, false);
  // Mirror shotgun low-ready so stock stays on player's right shoulder matching all other weapons
  const sprint = mk(1, 1, weaponId === 'shotgun');

  return {
    magOut,
    magIn,
    bolt,
    sprint,
    inspectL: sprint,
    inspectR: magIn,
  };
}

/**
 * Slices an 8-frame (4x2) smooth video-like first-person reload strip.
 * Keeps trimTight=false so arms stay locked flush to bottom screen edges across every frame.
 */
function sliceWeaponSmooth8Sheet(
  img: HTMLImageElement,
  targetH: number,
  overrideFrame6?: ProcessedSprite | null
): ProcessedSprite[] {
  const cw = img.naturalWidth * 0.25;
  const ch = img.naturalHeight * 0.5;
  const padX = Math.max(3, Math.round(cw * 0.014));
  const padY = Math.max(3, Math.round(ch * 0.016));
  const frames: ProcessedSprite[] = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      if (idx === 6 && overrideFrame6) {
        frames.push(overrideFrame6);
      } else {
        frames.push(
          cutChromaGreenCell(
            img,
            col * cw + padX,
            row * ch + padY,
            Math.max(16, cw - padX * 2),
            Math.max(16, ch - padY * 2),
            targetH,
            { trimTight: false }
          )
        );
      }
    }
  }
  return frames;
}

/**
 * True 8-angle 360-degree planted-feet turntable (0, 45, 90, 135, 180, 225, 270, 315 deg).
 */
function sliceSoldier360Turntable(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): ProcessedSprite[] {
  const cw = img.naturalWidth * 0.25;
  const ch = img.naturalHeight * 0.5;
  const padX = Math.max(4, Math.round(cw * 0.02));
  const padY = Math.max(6, Math.round(ch * 0.032));
  const mk = (col: number, row: number, mirror = false): ProcessedSprite =>
    cutChromaGreenCell(
      img,
      col * cw + padX,
      row === 0 ? Math.max(0, 4) : ch + padY,
      Math.max(16, cw - padX * 2),
      row === 0 ? Math.max(16, ch - 6) : Math.max(16, ch - padY - 4),
      targetH,
      { mirror, tint, trimTight: true, keepLargestComponent: true }
    );
  // Ordered cleanly clockwise from 0° front -> 45° front-R -> 90° R -> 135° back-R -> 180° back -> 225° back-L -> 270° L -> 315° front-L
  return [
    mk(0, 0, false), // 0° front
    mk(3, 1, true),  // 45° front-right 3/4 (clean planted feet)
    mk(1, 0, false), // 90° pure right side (planted feet)
    mk(1, 1, true),  // 135° back-right 3/4
    mk(0, 1, false), // 180° pure back
    mk(1, 1, false), // 225° back-left 3/4
    mk(2, 1, false), // 270° pure left side (planted feet)
    mk(3, 1, false), // 315° front-left 3/4
  ];
}

/**
 * 6-frame seamless sequential walk-cycle loop extracted from clean single-soldier frames.
 */
function sliceSoldierWalkLoop(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): { right: ProcessedSprite[]; left: ProcessedSprite[] } {
  const cw = img.naturalWidth * 0.25;
  const ch = img.naturalHeight * 0.5;
  const padX = Math.max(3, Math.round(cw * 0.018));
  const padY = Math.max(5, Math.round(ch * 0.028));
  const coords: Array<[number, number]> = [
    [0, 0], // contact A
    [1, 0], // down A
    [2, 0], // passing A
    [3, 0], // high A
    [2, 1], // passing B
    [3, 1], // high B
  ];
  const right = coords.map(([c, r]) =>
    cutChromaGreenCell(
      img,
      c * cw + padX,
      r * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror: false, tint, trimTight: true, keepLargestComponent: true }
    )
  );
  const left = coords.map(([c, r]) =>
    cutChromaGreenCell(
      img,
      c * cw + padX,
      r * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror: true, tint, trimTight: true, keepLargestComponent: true }
    )
  );
  return { right, left };
}

function slicePropsFxSheet(
  img: HTMLImageElement,
  targetH: number
): PropsFxSpriteSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(8, cw * 0.025);
  const padY = Math.max(8, ch * 0.032);

  const mk = (col: number, row: number, h: number): ProcessedSprite =>
    cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      h,
      { trimTight: true }
    );

  // Split cell [3,1] into left half (brass casing) and right half (curved rifle magazine)
  const cell31X = 3 * cw + padX;
  const cell31Y = ch + padY;
  const cell31W = cw - padX * 2;
  const cell31H = ch - padY * 2;

  const casing = cutChromaGreenCell(
    img,
    cell31X,
    cell31Y,
    cell31W * 0.40,
    cell31H,
    Math.round(targetH * 0.5),
    { trimTight: true }
  );
  const magazine = cutChromaGreenCell(
    img,
    cell31X + cell31W * 0.42,
    cell31Y,
    cell31W * 0.58,
    cell31H,
    Math.round(targetH * 0.7),
    { trimTight: true }
  );

  return {
    crate: mk(0, 0, targetH),
    barrel: mk(1, 0, targetH),
    plate: mk(2, 0, targetH),
    grenade: mk(3, 0, Math.round(targetH * 0.65)),
    bench: mk(0, 1, targetH),
    muzzleFlash: mk(1, 1, Math.round(targetH * 1.1)),
    explosion: mk(2, 1, Math.round(targetH * 1.35)),
    casing,
    magazine,
  };
}

function sliceWorldAtlasV2(
  img: HTMLImageElement,
  tileSize: number
): {
  walls: HTMLCanvasElement[];
  wallsDark: HTMLCanvasElement[];
  floors: HTMLCanvasElement[];
} {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(4, cw * 0.018);
  const padY = Math.max(4, ch * 0.018);

  const crop = (col: number, row: number): HTMLCanvasElement => {
    const c = createCanvas(tileSize, tileSize);
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(
        img,
        col * cw + padX,
        row * ch + padY,
        cw - padX * 2,
        ch - padY * 2,
        0,
        0,
        tileSize,
        tileSize
      );
    }
    return c;
  };

  const walls = [crop(0, 0), crop(1, 0), crop(2, 0), crop(3, 0)];
  const wallsDark = walls.map((w, i) => makeShadedTexture(w, i === 2 ? 0.68 : 0.72));
  const floors = [crop(0, 1), crop(1, 1), crop(2, 1), crop(3, 1)];
  return { walls, wallsDark, floors };
}

function sliceEnvPropsV2(img: HTMLImageElement, targetH: number): EnvPropsV2Set {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(8, cw * 0.025);
  const padY = Math.max(8, ch * 0.032);
  const mk = (col: number, row: number, h: number): ProcessedSprite =>
    cutChromaGreenCell(img, col * cw + padX, row * ch + padY, cw - padX * 2, ch - padY * 2, h, {
      trimTight: true,
    });
  return {
    barbed_wire: mk(0, 0, targetH),
    ammo_crate: mk(1, 0, Math.round(targetH * 0.8)),
    barrel: mk(2, 0, targetH),
    stump: mk(3, 0, Math.round(targetH * 1.15)),
    sandbag_low: mk(0, 1, Math.round(targetH * 0.85)),
    tank_trap: mk(1, 1, targetH),
    rubble: mk(2, 1, Math.round(targetH * 0.78)),
    supply_tarp: mk(3, 1, Math.round(targetH * 0.9)),
  };
}

function sliceEnvFxSheet(img: HTMLImageElement, targetH: number): EnvFxSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(8, cw * 0.025);
  const padY = Math.max(8, ch * 0.032);
  const mk = (col: number, row: number, h: number): ProcessedSprite =>
    cutChromaGreenCell(img, col * cw + padX, row * ch + padY, cw - padX * 2, ch - padY * 2, h, {
      trimTight: true,
    });
  return {
    muzzleFlash: mk(0, 0, targetH),
    dirtSplash: mk(1, 0, Math.round(targetH * 1.2)),
    smokePlume: mk(2, 0, Math.round(targetH * 1.25)),
    dustPuff: mk(3, 0, targetH),
    bloodDecal: mk(0, 1, Math.round(targetH * 0.75)),
    craterDecal: mk(2, 1, Math.round(targetH * 0.85)),
    treeLine: mk(3, 1, Math.round(targetH * 1.1)),
  };
}

function sliceDeathSequenceSheet(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): DeathSequenceSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(6, cw * 0.02);
  const padY = Math.max(6, ch * 0.024);

  const mk = (col: number, row: number, mirror: boolean, hs: number): ProcessedSprite => {
    const sp = cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      cw - padX * 2,
      ch - padY * 2,
      targetH,
      { mirror, tint, trimTight: true }
    );
    sp.heightScale = hs;
    return sp;
  };

  return {
    right: {
      recoil: mk(0, 0, false, 0.96),
      unbalance: mk(1, 0, false, 0.92),
      kneel: mk(2, 0, false, 0.68),
      midFall: mk(3, 0, false, 0.52),
      impact: mk(0, 1, false, 0.42),
      deadBack: mk(1, 1, false, 0.27),
      deadProne: mk(2, 1, false, 0.25),
      deadSide: mk(3, 1, false, 0.30),
    },
    left: {
      recoil: mk(0, 0, true, 0.96),
      unbalance: mk(1, 0, true, 0.92),
      kneel: mk(2, 0, true, 0.68),
      midFall: mk(3, 0, true, 0.52),
      impact: mk(0, 1, true, 0.42),
      deadBack: mk(1, 1, true, 0.27),
      deadProne: mk(2, 1, true, 0.25),
      deadSide: mk(3, 1, true, 0.30),
    },
  };
}

function sliceActionSheet(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): ActionSequenceSet {
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 2;
  const padX = Math.max(6, cw * 0.02);
  const padY = Math.max(6, ch * 0.024);

  const mk = (col: number, row: number, mirror: boolean, hs: number): ProcessedSprite => {
    const sp = cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      cw - padX * 2,
      ch - padY * 2,
      targetH,
      { mirror, tint, trimTight: true }
    );
    sp.heightScale = hs;
    return sp;
  };

  const aimFront = mk(0, 0, false, 1.0);
  return {
    aimFront,
    walkAR: mk(1, 0, false, 1.0),
    walkBR: mk(2, 0, false, 1.0),
    walkAL: mk(1, 0, true, 1.0),
    walkBL: mk(2, 0, true, 1.0),
    crouchAimR: mk(3, 0, false, 0.72),
    crouchAimL: mk(3, 0, true, 0.72),
    sprintR: mk(0, 1, false, 0.96),
    sprintL: mk(0, 1, true, 0.96),
    strafeR: mk(1, 1, false, 0.98),
    strafeL: mk(1, 1, true, 0.98),
    reloadR: mk(2, 1, false, 0.98),
    reloadL: mk(2, 1, true, 0.98),
    backPatrol: mk(3, 1, false, 1.0),
    hitFlashFront: buildHitFlashCanvas(aimFront.canvas),
  };
}

export function createInitialSpriteAtlas(): DoomSpriteAtlas2D {
  const fb1 = makeFallbackWallTexture(1, 64);
  const fb2 = makeFallbackWallTexture(2, 64);
  const fb3 = makeFallbackWallTexture(3, 64);
  const d1 = makeShadedTexture(fb1, 0.7);
  const d2 = makeShadedTexture(fb2, 0.72);
  const d3 = makeShadedTexture(fb3, 0.68);
  return {
    ready: false,
    qualityTier: 'MEDIUM',
    wallTextures: { 1: fb1, 2: fb2, 3: fb3 },
    wallDarkTextures: { 1: d1, 2: d2, 3: d3 },
    wallVariants: [fb1, fb1, fb3, fb2],
    wallDarkVariants: [d1, d1, d3, d2],
    floorVariants: [],
    floorTexture: null,
    skyCanvas: null,
    enemySprites: null,
    allySprites: null,
    zombieSprites: null,
    soldierActions: null,
    allyActions: null,
    soldierDeath: null,
    allyDeath: null,
    zombieDeath: null,
    soldierTurntable: null,
    allyTurntable: null,
    soldierWalkLoop: null,
    allyWalkLoop: null,
    weaponViewmodels: { ak: null, glock: null, sniper: null, shotgun: null },
    weaponPoses: { ak: null, glock: null, sniper: null, shotgun: null },
    weaponReloadSeq: { ak: [], glock: [], sniper: [], shotgun: [] },
    weaponReloadWide: { ak: null, glock: null, sniper: null, shotgun: null },
    userHipWeapons: {},
    hipRightEdgeFrac: { ak: 0.891, glock: 0.999, sniper: 0.999, shotgun: 0.5 },
    hipMuzzleAnchor: {
      ak: { x: 0.503, y: 0.422 },
      glock: { x: 0.562, y: 0.405 },
      sniper: { x: 0.502, y: 0.415 },
      shotgun: { x: 0.498, y: 0.254 },
    },
    propsFx: null,
    envProps: null,
    envFx: null,
    weaponMuzzleAnchor: {
      ak: { x: 0.514, y: 0.254 },
      glock: { x: 0.500, y: 0.225 },
      sniper: { x: 0.503, y: 0.225 },
      shotgun: { x: 0.498, y: 0.254 },
    },
    hipCenterAnchor: {
      ak: { x: 0.514, y: 0.297 },
      glock: { x: 0.500, y: 0.235 },
      sniper: { x: 0.503, y: 0.340 },
      shotgun: { x: 0.498, y: 0.405 },
    },
    adsSightAnchor: {
      ak: { x: 0.514, y: 0.297 },
      glock: { x: 0.500, y: 0.235 },
      sniper: { x: 0.501, y: 0.313 },
      shotgun: { x: 0.498, y: 0.405 },
    },
    progress: 0,
    stageLabel: 'Carregando texturas e sprites fotorrealistas...',
  };
}

export async function loadDoomSpriteAtlas(
  lowMemoryMode: boolean,
  onProgress?: (percent: number, label: string) => void,
  qualityProfile?: QualityProfile2D
): Promise<DoomSpriteAtlas2D> {
  const atlas = createInitialSpriteAtlas();
  const profile =
    qualityProfile ?? (lowMemoryMode ? QUALITY_PROFILES.ULTRA_LOW : QUALITY_PROFILES.HIGH);
  atlas.qualityTier = profile.tier;
  const streamer = new AssetStreamer2D(profile);

  const { tileSize, charH, deathH, propH, fwdWeaponH, poseWeaponH, skyW } = profile;

  onProgress?.(10, `Streaming de texturas e sprites (${profile.tier})...`);

  const batch1 = await streamer.loadBatch([
    ATLAS_TEXTURES_URL,
    ATLAS_WORLD_V2_URL,
    SKY_PANORAMA_URL,
    SHEET_SOLDIER_URL,
    SHEET_SOLDIER_ACTION_URL,
    SHEET_SOLDIER_DEATH_URL,
    SHEET_ZOMBIE_URL,
    SHEET_ZOMBIE_DEATH_URL,
  ]);
  const [
    texImg,
    worldV2Img,
    skyImg,
    soldierImg,
    soldierActImg,
    soldierDeathImg,
    zombieImg,
    zombieDeathImg,
  ] = batch1;

  onProgress?.(46, 'Processando paredes, pisos, quedas e sprites direcionais...');

  if (texImg) {
    const sliced = sliceTexturesAtlas(texImg, tileSize);
    atlas.wallTextures = sliced.walls;
    atlas.wallDarkTextures = sliced.wallsDark;
    atlas.floorTexture = sliced.floor;
  }

  if (worldV2Img) {
    const v2 = sliceWorldAtlasV2(worldV2Img, tileSize);
    atlas.wallVariants = v2.walls;
    atlas.wallDarkVariants = v2.wallsDark;
    atlas.floorVariants = v2.floors;
    atlas.wallTextures[1] = v2.walls[0];
    atlas.wallTextures[2] = v2.walls[3];
    atlas.wallTextures[3] = v2.walls[2];
    atlas.wallDarkTextures[1] = v2.wallsDark[0];
    atlas.wallDarkTextures[2] = v2.wallsDark[3];
    atlas.wallDarkTextures[3] = v2.wallsDark[2];
    atlas.floorTexture = v2.floors[1];
  }

  if (skyImg) {
    const ratio = skyImg.naturalHeight / Math.max(1, skyImg.naturalWidth);
    const skyC = createCanvas(skyW, Math.round(skyW * ratio));
    const sCtx = skyC.getContext('2d');
    sCtx?.drawImage(skyImg, 0, 0, skyC.width, skyC.height);
    atlas.skyCanvas = skyC;
  }

  if (soldierImg) {
    atlas.enemySprites = sliceCharacterSheet(soldierImg, charH);
    atlas.allySprites = sliceCharacterSheet(soldierImg, charH, 'ally');
  }
  if (soldierActImg) {
    atlas.soldierActions = sliceActionSheet(soldierActImg, charH);
    atlas.allyActions = sliceActionSheet(soldierActImg, charH, 'ally');
  }
  if (soldierDeathImg) {
    atlas.soldierDeath = sliceDeathSequenceSheet(soldierDeathImg, deathH);
    atlas.allyDeath = sliceDeathSequenceSheet(soldierDeathImg, deathH, 'ally');
  }
  if (zombieImg) {
    atlas.zombieSprites = sliceCharacterSheet(zombieImg, charH);
  }
  if (zombieDeathImg) {
    atlas.zombieDeath = sliceDeathSequenceSheet(zombieDeathImg, deathH);
  }

  onProgress?.(68, 'Carregando armas multi-ângulo e efeitos ambientais...');

  const batch2 = await streamer.loadBatch([
    SHEET_WEAPONS_URL,
    SHEET_SNIPER_POSES_URL,
    SHEET_PROPS_FX_URL,
    SHEET_PROPS_V2_URL,
    SHEET_FX_ENV_URL,
    FORWARD_AK_URL,
    FORWARD_GLOCK_URL,
    FORWARD_SNIPER_URL,
    FORWARD_SHOTGUN_URL,
    RELOAD_AK_URL,
    RELOAD_GLOCK_URL,
    RELOAD_SNIPER_URL,
    RELOAD_SHOTGUN_URL,
    SMOOTH_AK_URL,
    SMOOTH_GLOCK_URL,
    SMOOTH_SNIPER_URL,
    SMOOTH_SHOTGUN_URL,
    SOLDIER_360_URL,
    SOLDIER_WALK_URL,
    USER_HIP_AK_URL,
    USER_HIP_GLOCK_URL,
    USER_HIP_SNIPER_URL,
  ]);
  const [
    weaponImg,
    sniperPoseImg,
    propsFxImg,
    propsV2Img,
    fxEnvImg,
    fwdAkImg,
    fwdGlockImg,
    fwdSniperImg,
    fwdShotgunImg,
    relAkImg,
    relGlockImg,
    relSniperImg,
    relShotgunImg,
    smoothAkImg,
    smoothGlockImg,
    smoothSniperImg,
    smoothShotgunImg,
    soldier360Img,
    soldierWalkImg,
    userHipAkImg,
    userHipGlockImg,
    userHipSniperImg,
  ] = batch2;

  if (weaponImg) {
    atlas.weaponViewmodels = sliceWeaponViewmodels(weaponImg, poseWeaponH);
  }

  onProgress?.(84, 'Recortando sequências de 8 frames, 360° e braços completos...');

  // True 360-degree 8-angle turntable + 6-frame continuous walk loop for soldiers & allies
  if (soldier360Img) {
    atlas.soldierTurntable = sliceSoldier360Turntable(soldier360Img, charH);
    atlas.allyTurntable = sliceSoldier360Turntable(soldier360Img, charH, 'ally');
  }
  if (soldierWalkImg) {
    atlas.soldierWalkLoop = sliceSoldierWalkLoop(soldierWalkImg, charH);
    atlas.allyWalkLoop = sliceSoldierWalkLoop(soldierWalkImg, charH, 'ally');
  }

  // Keep sniper scoped ADS overlay from the crisp 3-col middle scope panel
  if (sniperPoseImg) {
    atlas.weaponPoses.sniper = sliceWeaponPoseSheet(sniperPoseImg, 'sniper', poseWeaponH);
  }

  // Build every weapon's pose set: new 16:9 classic FPS hipfire PNGs for AK/Glock/Sniper + centered ADS sights
  const applyFpsWeaponPack = (
    id: WeaponId,
    fwdImg: HTMLImageElement | null,
    relImg: HTMLImageElement | null,
    smoothImg: HTMLImageElement | null,
    replaceAds: boolean,
    userHipSp: ProcessedSprite | null
  ): void => {
    const fwdSp = fwdImg
      ? cutChromaGreenCell(fwdImg, 0, 0, fwdImg.naturalWidth, fwdImg.naturalHeight, fwdWeaponH, {
          trimTight: false,
        })
      : atlas.weaponPoses[id]?.hip ?? null;

    const rel = relImg ? sliceWeaponReload2x2Sheet(relImg, id, fwdWeaponH) : null;
    const prev = atlas.weaponPoses[id];

    // Smooth 8-frame video-like reload strip (substitute clean single-rifle bolt on sniper frame 6)
    const seq = smoothImg
      ? sliceWeaponSmooth8Sheet(smoothImg, fwdWeaponH, id === 'sniper' ? rel?.bolt ?? null : null)
      : [];
    atlas.weaponReloadSeq[id] = seq;
    atlas.weaponReloadWide[id] = rel
      ? { magOut: rel.magOut, magIn: rel.magIn, bolt: rel.bolt }
      : null;

    const hipSp = userHipSp ?? fwdSp;
    if (userHipSp) {
      atlas.userHipWeapons[id] = true;
    }

    if (hipSp) {
      atlas.weaponViewmodels[id] = hipSp.canvas;
      atlas.weaponPoses[id] = {
        hip: hipSp,
        ads: replaceAds && fwdSp ? fwdSp : prev?.ads ?? hipSp,
        magOut: seq[2] ?? rel?.magOut ?? hipSp,
        magIn: seq[5] ?? rel?.magIn ?? hipSp,
        bolt: seq[6] ?? rel?.bolt ?? hipSp,
        sprint: hipSp,
        inspectL: rel?.sprint ?? seq[1] ?? hipSp,
        inspectR: seq[4] ?? rel?.magIn ?? hipSp,
      };
    }
  };
  const userHipAk = userHipAkImg ? loadDirectAlphaSprite(userHipAkImg, fwdWeaponH) : null;
  const userHipGlock = userHipGlockImg ? cutBlackBorderFloodFill(userHipGlockImg, fwdWeaponH) : null;
  const userHipSniper = userHipSniperImg ? cutBlackBorderFloodFill(userHipSniperImg, fwdWeaponH) : null;

  applyFpsWeaponPack('ak', fwdAkImg, relAkImg, smoothAkImg, true, userHipAk);
  applyFpsWeaponPack('glock', fwdGlockImg, relGlockImg, smoothGlockImg, true, userHipGlock);
  applyFpsWeaponPack('sniper', fwdSniperImg, relSniperImg, smoothSniperImg, false, userHipSniper);
  applyFpsWeaponPack('shotgun', fwdShotgunImg, relShotgunImg, smoothShotgunImg, true, null);

  if (propsFxImg) {
    onProgress?.(92, 'Recortando arame farpado, entulhos, granadas e explosões...');
    atlas.propsFx = slicePropsFxSheet(propsFxImg, propH);
  }
  if (propsV2Img) {
    atlas.envProps = sliceEnvPropsV2(propsV2Img, propH);
  }
  if (fxEnvImg) {
    atlas.envFx = sliceEnvFxSheet(fxEnvImg, propH);
  }

  // Release high-res source HTMLImageElements after slicing into downscaled offscreen canvases
  streamer.releaseSourceImages();

  atlas.ready = true;
  atlas.progress = 100;
  atlas.stageLabel = `Pronto (${profile.tier})`;
  onProgress?.(100, `Pronto (${profile.tier})`);
  return atlas;
}

/**
 * Selects the exact Doom-style multi-angle photorealistic sprite key based on viewing angle
 * and posture (standing / crouching / prone / staggered hit / dead corpse).
 */
export function selectCharacterPose(
  entityYaw: number,
  camX: number,
  camZ: number,
  entX: number,
  entZ: number,
  stance: 'standing' | 'crouching' | 'prone' | 'dead',
  hitTimer: number
): CharacterPoseKey {
  const toCamX = camX - entX;
  const toCamZ = camZ - entZ;
  const viewAngle = Math.atan2(toCamX, toCamZ);
  let rel = viewAngle - entityYaw;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;

  if (stance === 'dead') {
    return rel >= 0 ? 'deadRight' : 'deadLeft';
  }
  if (hitTimer > 0.02) {
    return 'hit';
  }
  if (stance === 'prone') {
    return rel >= 0 ? 'proneRight' : 'proneLeft';
  }
  if (stance === 'crouching') {
    return rel >= 0 ? 'crouchRight' : 'crouchLeft';
  }

  const absRel = Math.abs(rel);
  if (absRel < Math.PI * 0.22) {
    return 'front';
  }
  if (absRel > Math.PI * 0.78) {
    return 'back';
  }
  if (absRel < Math.PI * 0.52) {
    return rel > 0 ? 'diagRight' : 'diagLeft';
  }
  return rel > 0 ? 'sideRight' : 'sideLeft';
}
