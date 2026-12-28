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
export const SWAT_360_URL = '/src/assets/images/swat_360_8angle_sheet_1798482315233.jpg';
export const SWAT_AIM_360_URL = '/src/assets/images/swat_aim_360_sheet_1798486574837.jpg';
export const SWAT_RELOAD_URL = '/src/assets/images/swat_reload_sheet_1798486574856.jpg';
export const SWAT_POSES_DEATH_URL = '/src/assets/images/swat_poses_death_sheet_1798482316091.jpg';
export const SWAT_AK_CENTER_URL = '/src/assets/images/swat_ak74_ads_reddot_1798484801598.jpg';
export const SWAT_GLOCK_CENTER_URL = '/src/assets/images/swat_glock19_ads_clean_1798484354318.jpg';
export const SWAT_SHOTGUN_CENTER_URL = '/src/assets/images/swat_shotgun_ads_level_1798484049950.jpg';
export const SWAT_SNIPER_CENTER_URL = '/src/assets/images/swat_sniper_ads_level_1798484048542.jpg';
export const SWAT_AK_HIP_URL = '/src/assets/images/swat_ak74_hip_reddot_1798484802642.jpg';
export const SWAT_GLOCK_HIP_URL = '/src/assets/images/swat_glock19_pov_exact_1798483015209.jpg';
export const SWAT_SHOTGUN_HIP_URL = '/src/assets/images/swat_shotgun_pov_exact_1798483018916.jpg';
export const SWAT_SNIPER_HIP_URL = '/src/assets/images/swat_sniper_pov_exact_1798483016138.jpg';
export const SWAT_GLOCK_SPRINT_URL = '/src/assets/images/swat_glock19_sprint_ready_1798484804065.jpg';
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
  // Horizontal anchor (0..1 from left) keeping body/boots locked dead-center across 360° rotations
  anchorX?: number;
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

export interface SwatReloadSet {
  front: ProcessedSprite[];
  sideR: ProcessedSprite[];
  sideL: ProcessedSprite[];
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
  soldierAimTurntable: ProcessedSprite[] | null;
  allyAimTurntable: ProcessedSprite[] | null;
  soldierReloadSeq: SwatReloadSet | null;
  allyReloadSeq: SwatReloadSet | null;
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
  sniperScopeRadiusFrac: number;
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
    swatBlack?: boolean;
    neutralizeWristSkin?: boolean;
    stripDarkGreenCorner?: boolean;
    floodFillExteriorGreen?: boolean;
    computeBodyAnchorX?: boolean;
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

  // Optional exterior-only chroma flood-fill so trapped green reflections on solid iron sights,
  // Glock slide tops, inside U-notches, or AK dust covers are NEVER punched out as missing holes!
  let exteriorBg: Uint8Array | null = null;
  if (options?.floodFillExteriorGreen) {
    const total = rawW * rawH;
    exteriorBg = new Uint8Array(total);
    const stack = new Int32Array(total);
    let sp = 0;
    const trySeed = (idx: number) => {
      if (exteriorBg![idx]) return;
      const o = idx * 4;
      const rr = data[o];
      const gg = data[o + 1];
      const bb = data[o + 2];
      const mxRB = rr > bb ? rr : bb;
      // Strict pure-backdrop threshold prevents flood-fill from crawling onto dark green-reflected steel
      // inside the Glock U-notch or along the AK dust cover / rear iron sight leaf.
      if (gg > 120 && gg - mxRB > 65) {
        exteriorBg![idx] = 1;
        stack[sp++] = idx;
      }
    };
    for (let x = 0; x < rawW; x++) {
      trySeed(x);
      trySeed((rawH - 1) * rawW + x);
    }
    for (let y = 0; y < rawH; y++) {
      trySeed(y * rawW);
      trySeed(y * rawW + (rawW - 1));
    }
    while (sp > 0) {
      const cur = stack[--sp];
      const cx = cur % rawW;
      const cy = (cur - cx) / rawW;
      if (cx > 0) trySeed(cur - 1);
      if (cx + 1 < rawW) trySeed(cur + 1);
      if (cy > 0) trySeed(cur - rawW);
      if (cy + 1 < rawH) trySeed(cur + rawW);
    }
  }

  for (let y = 0; y < rawH; y++) {
    const rowOff = y * rawW * 4;
    for (let x = 0; x < rawW; x++) {
      const pxIdx = y * rawW + x;
      const i = rowOff + x * 4;
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Green dominance detector tuned for JPEG-compressed #00FF00 backgrounds
      const maxRB = r > b ? r : b;
      const gExcess = g - maxRB;

      if (exteriorBg) {
        if (exteriorBg[pxIdx]) {
          data[i + 3] = 0;
          continue;
        }
        // Soft anti-aliased edge feathering strictly along pixels touching exterior background
        const touchesBg =
          (x > 0 && exteriorBg[pxIdx - 1]) ||
          (x + 1 < rawW && exteriorBg[pxIdx + 1]) ||
          (y > 0 && exteriorBg[pxIdx - rawW]) ||
          (y + 1 < rawH && exteriorBg[pxIdx + rawW]);
        if (touchesBg && g > 72 && gExcess > 16) {
          const alpha = Math.max(0, Math.min(255, Math.round(255 * (1 - (gExcess - 16) / 24))));
          data[i + 3] = alpha;
          const neutral = Math.round(r * 0.5 + b * 0.5);
          g = Math.min(g, neutral + 2);
        } else if (gExcess > 4) {
          // Neutralize any trapped green bounce inside Glock U-notch, slide top, or AK iron sight steel
          const isStrongBounce = gExcess > 12;
          const neutral = Math.round((r + b) * 0.5);
          if (isStrongBounce) {
            const darkMetal = Math.max(18, Math.min(82, Math.round(neutral * 0.62)));
            r = darkMetal;
            g = darkMetal + 1;
            b = darkMetal + 2;
          } else {
            g = Math.min(g, maxRB + 1);
          }
        }
      } else {
        if (g > 92 && gExcess > 38) {
          data[i + 3] = 0;
          continue;
        }

        // Clean dark-green background rectangle artifact in bottom-right of regenerated shotgun ADS frame
        if (options?.stripDarkGreenCorner && x > rawW * 0.77 && y > rawH * 0.69 && g > 36 && gExcess > 12) {
          data[i + 3] = 0;
          continue;
        }

        if (g > 72 && gExcess > 18) {
          // Soft anti-aliased edge transparency + despill
          const alpha = Math.max(0, Math.min(255, Math.round(255 * (1 - (gExcess - 18) / 22))));
          data[i + 3] = alpha;
          g = Math.min(g, maxRB + 6);
        } else if (gExcess > 6) {
          // Despill olive/green bounce on dark matte gunmetal and black gear near chroma backdrop
          g = Math.min(g, maxRB + Math.round(gExcess * 0.28));
        }
      }

      // Preserve bright red shotgun shells, glowing red/orange holographic reticles, and brass rims
      const isRedAccent = r > 85 && r > g * 1.38 && r > b * 1.35;
      const isBrassAccent = r > 135 && g > 102 && b < 85 && r - b > 65;

      // Convert legacy olive/green/camo sleeves & exposed pale wrists to matte-black SWAT ripstop
      if (options?.swatBlack && !isRedAccent && !isBrassAccent) {
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        const isPaleSkin =
          r > 130 && g > 92 && b > 68 && r > g && g >= b - 4 && r - b > 18 && r - b < 118 && r - g < 62;
        const isWarmCamoOrOlive = (g >= r - 12 && g >= b + 4) || (r > b + 14 && lum < 175 && r - g < 36);
        if (isPaleSkin) {
          // Dark matte tactical undersleeve tone matching Velcro cuffs
          const dark = Math.max(18, Math.min(54, Math.round(lum * 0.26)));
          r = dark;
          g = dark + 1;
          b = dark + 3;
        } else if (isWarmCamoOrOlive || Math.abs(r - g) < 28) {
          // Charcoal-black SWAT fabric preserving folds, stitching, and steel specular sheen
          const sheen = lum > 110 ? 0.56 : 0.48;
          const v = Math.max(12, Math.min(138, Math.round(lum * sheen)));
          r = v;
          g = v + 1;
          b = v + 3;
        }
      } else if (options?.neutralizeWristSkin && !isRedAccent && !isBrassAccent && y > rawH * 0.42) {
        // Cover tiny pale or shadowed wrist/knuckle skin slivers between Velcro cuff and tactical glove
        const isWristSkin =
          r > 98 && g > 68 && b > 48 && r > g && g >= b - 4 && r - b > 14 && r - b < 118 && r - g < 58;
        if (isWristSkin) {
          const lum = r * 0.299 + g * 0.587 + b * 0.114;
          const dark = Math.max(18, Math.min(44, Math.round(lum * 0.24)));
          r = dark;
          g = dark + 1;
          b = dark + 3;
        }
      }

      if (options?.tint === 'ally') {
        // Keep full matte-black SWAT uniform & mask; subtle cool steel-blue tactical IFF shift
        r = Math.max(0, Math.min(255, Math.round(r * 0.85)));
        g = Math.max(0, Math.min(255, Math.round(g * 0.98 + 4)));
        b = Math.max(0, Math.min(255, Math.round(b * 1.28 + 16)));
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

    let anchorX = 0.5;
    if (options?.computeBodyAnchorX) {
      // Weighted horizontal center of mass across lower torso & boots so rifle barrels never shift the operator off-center!
      let sumX = 0;
      let count = 0;
      const yStart = Math.floor(minY + (maxY - minY) * 0.52);
      const yEnd = Math.floor(minY + (maxY - minY) * 0.98);
      for (let py = yStart; py <= yEnd; py++) {
        const row = py * rawW * 4;
        for (let px = minX; px <= maxX; px++) {
          if (data[row + px * 4 + 3] > 120) {
            sumX += px;
            count++;
          }
        }
      }
      if (count > 20) {
        anchorX = Math.max(0.22, Math.min(0.78, (sumX / count - cx) / Math.max(1, cw)));
      }
    }

    return { canvas: trimmed, w: cw, h: ch, aspect: cw / ch, heightScale: 1, anchorX };
  }

  return { canvas: work, w: rawW, h: rawH, aspect: rawW / rawH, heightScale: 1, anchorX: 0.5 };
}

/**
 * Computes exact horizontal center X (0..1) of the opaque weapon sight/receiver in a vertical band.
 */
function detectWeaponSightCenterX(
  canvas: HTMLCanvasElement,
  yMinFrac: number,
  yMaxFrac: number,
  fallback = 0.5
): number {
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  const w = canvas.width;
  const h = canvas.height;
  const y0 = Math.max(0, Math.floor(h * yMinFrac));
  const y1 = Math.min(h - 1, Math.floor(h * yMaxFrac));
  const img = ctx.getImageData(0, y0, w, Math.max(1, y1 - y0 + 1));
  const d = img.data;
  let sumX = 0;
  let count = 0;
  for (let y = 0; y < img.height; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (d[row + x * 4 + 3] > 140) {
        sumX += x;
        count++;
      }
    }
  }
  if (count < 20) return fallback;
  return Math.max(0.42, Math.min(0.58, sumX / count / w));
}

/**
 * Finds the exact white front-dot / U-notch sight center on the level Glock 19 slide (ignoring gloves).
 */
function detectGlockRearSightAnchor(
  canvas: HTMLCanvasElement
): { x: number; y: number } {
  const fallback = { x: 0.502, y: 0.340 };
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  const w = canvas.width;
  const h = canvas.height;
  const x0 = Math.floor(w * 0.45);
  const x1 = Math.floor(w * 0.55);
  const y0 = Math.floor(h * 0.295);
  const y1 = Math.floor(h * 0.395);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  let minDotY = h;
  let dotSumY = 0;
  let dotCount = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    for (let x = x0; x <= x1; x++) {
      const i = row + x * 4;
      if (d[i + 3] > 200 && d[i] > 180 && d[i + 1] > 180 && d[i + 2] > 180) {
        sumX += x;
        sumY += y;
        count++;
        if (y < minDotY) minDotY = y;
      }
    }
  }
  if (count < 10) return fallback;
  // Weight slightly toward the upper front white dot nestled inside the rear U-notch
  for (let y = Math.max(y0, minDotY); y <= Math.min(y1, minDotY + Math.round(h * 0.024)); y++) {
    const row = y * w * 4;
    for (let x = x0; x <= x1; x++) {
      const i = row + x * 4;
      if (d[i + 3] > 200 && d[i] > 180 && d[i + 1] > 180 && d[i + 2] > 180) {
        dotSumY += y;
        dotCount++;
      }
    }
  }
  const meanX = sumX / count / w;
  const meanY = sumY / count / h;
  const frontY = dotCount >= 4 ? dotSumY / dotCount / h : meanY;
  return {
    x: Math.max(0.46, Math.min(0.54, meanX)),
    y: Math.max(0.30, Math.min(0.39, frontY * 0.45 + meanY * 0.55)),
  };
}

/**
 * Finds the exact orange fiber-optic front bead (or transparent ring hole) inside the Shotgun ghost-ring sight.
 */
function detectShotgunGhostRingAnchor(
  canvas: HTMLCanvasElement
): { x: number; y: number } {
  const fallback = { x: 0.502, y: 0.296 };
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  const w = canvas.width;
  const h = canvas.height;
  const x0 = Math.floor(w * 0.43);
  const x1 = Math.floor(w * 0.57);
  const y0 = Math.floor(h * 0.21);
  const y1 = Math.floor(h * 0.39);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  // First pass: lock pixel-exact onto the glowing orange fiber-optic front sight bead centered inside the ring!
  let beadX = 0;
  let beadY = 0;
  let beadCount = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    for (let x = x0; x <= x1; x++) {
      const i = row + x * 4;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      if (d[i + 3] > 140 && r > 185 && g > 70 && r > g * 1.35 && b < 95) {
        beadX += x;
        beadY += y;
        beadCount++;
      }
    }
  }
  if (beadCount >= 4) {
    return {
      x: Math.max(0.46, Math.min(0.54, beadX / beadCount / w)),
      y: Math.max(0.23, Math.min(0.36, beadY / beadCount / h)),
    };
  }

  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    let rowLeft = -1;
    let rowRight = -1;
    for (let x = x0; x <= x1; x++) {
      const i = row + x * 4;
      if (d[i + 3] > 180) {
        if (rowLeft < 0) rowLeft = x;
        rowRight = x;
      }
    }
    if (rowLeft < 0 || rowRight - rowLeft < 8 || rowRight - rowLeft > w * 0.16) continue;
    for (let x = rowLeft + 2; x < rowRight - 1; x++) {
      const a = d[row + x * 4 + 3];
      if (a < 100) {
        sumX += x;
        sumY += y;
        count++;
      }
    }
  }
  if (count < 8) {
    return {
      x: detectWeaponSightCenterX(canvas, 0.24, 0.35, fallback.x),
      y: fallback.y,
    };
  }
  return {
    x: Math.max(0.46, Math.min(0.54, sumX / count / w)),
    y: Math.max(0.22, Math.min(0.37, sumY / count / h)),
  };
}

/**
 * Finds the exact transparent interior circle of the mounted sniper scope lens.
 */
function detectSniperScopeCircle(
  canvas: HTMLCanvasElement
): { x: number; y: number; rFrac: number } {
  const fallback = { x: 0.500, y: 0.455, rFrac: 0.145 };
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const x0 = Math.floor(w * 0.30);
  const x1 = Math.floor(w * 0.70);
  const y0 = Math.floor(h * 0.24);
  const y1 = Math.floor(h * 0.68);

  let minY = h;
  let maxY = 0;
  let sumX = 0;
  let sumY = 0;
  let count = 0;

  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    let rowLeft = -1;
    let rowRight = -1;
    for (let x = x0; x <= x1; x++) {
      if (d[row + x * 4 + 3] > 180) {
        if (rowLeft < 0) rowLeft = x;
        rowRight = x;
      }
    }
    if (rowLeft < 0 || rowRight - rowLeft < w * 0.04) continue;
    for (let x = rowLeft + 2; x <= rowRight - 2; x++) {
      if (d[row + x * 4 + 3] < 90) {
        sumX += x;
        sumY += y;
        count++;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (count < 25) return fallback;
  const cx = sumX / count / w;
  const cy = sumY / count / h;
  const rFrac = Math.max(0.045, Math.min(0.22, (maxY - minY) / 2 / h));
  return { x: cx, y: cy, rFrac };
}

/**
 * Finds the exact single glowing red dot (or transparent glass lens center) inside the AK Aimpoint red-dot optic.
 */
function detectRedDotCenter(
  canvas: HTMLCanvasElement
): { x: number; y: number } {
  const fallback = { x: 0.502, y: 0.352 };
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const x0 = Math.floor(w * 0.43);
  const x1 = Math.floor(w * 0.57);
  const y0 = Math.floor(h * 0.25);
  const y1 = Math.floor(h * 0.45);

  // First pass: lock pixel-exact onto the single glowing red dot inside the circular optic lens
  let retX = 0;
  let retY = 0;
  let retCount = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    for (let x = x0; x <= x1; x++) {
      const i = row + x * 4;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      if (d[i + 3] > 100 && r > 170 && r > g * 1.45 && r > b * 1.55) {
        retX += x;
        retY += y;
        retCount++;
      }
    }
  }
  if (retCount >= 2) {
    return {
      x: Math.max(0.45, Math.min(0.55, retX / retCount / w)),
      y: Math.max(0.26, Math.min(0.44, retY / retCount / h)),
    };
  }

  // Second pass: transparent glass window interior center
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    const row = y * w * 4;
    let rowLeft = -1;
    let rowRight = -1;
    for (let x = x0; x <= x1; x++) {
      if (d[row + x * 4 + 3] > 180) {
        if (rowLeft < 0) rowLeft = x;
        rowRight = x;
      }
    }
    if (rowLeft < 0 || rowRight - rowLeft < w * 0.04) continue;
    for (let x = rowLeft + 2; x <= rowRight - 2; x++) {
      if (d[row + x * 4 + 3] < 90) {
        sumX += x;
        sumY += y;
        count++;
      }
    }
  }
  if (count < 20) return fallback;
  return { x: sumX / count / w, y: sumY / count / h };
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
      { mirror, trimTight: false, swatBlack: true }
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
            { trimTight: false, swatBlack: true }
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
function sliceSwat360Turntable(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): ProcessedSprite[] {
  const cw = img.naturalWidth * 0.25;
  const ch = img.naturalHeight * 0.5;
  // Clean inset strictly removes the thin black cell divider lines on swat_360_8angle_sheet
  const padX = Math.max(8, Math.round(cw * 0.025));
  const padY = Math.max(8, Math.round(ch * 0.025));
  const mk = (col: number, row: number, mirror = false): ProcessedSprite =>
    cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror, tint, trimTight: true, keepLargestComponent: true, computeBodyAnchorX: true }
    );
  // Symmetric mirrored pairs guarantee 100% identical full-black balaclava mask, goggles, NVGs & boots at EVERY angle:
  // 0° front -> 45° front-R -> 90° right -> 135° back-R -> 180° back -> 225° back-L -> 270° left -> 315° front-L
  return [
    mk(0, 0, false), // 0° front
    mk(1, 0, false), // 45° front-right 3/4
    mk(2, 0, false), // 90° pure right profile (full black mask + goggles!)
    mk(1, 1, true),  // 135° back-right 3/4 (mirrored from clean back-left cell [1,1])
    mk(3, 0, false), // 180° pure back
    mk(1, 1, false), // 225° back-left 3/4
    mk(2, 0, true),  // 270° pure left profile (mirrored from [2,0] — full black mask + goggles!)
    mk(1, 0, true),  // 315° front-left 3/4 (mirrored from [1,0])
  ];
}

/**
 * 4-frame tactical reload animation set (front/3-quarter, right profile, left profile)
 * matching the exact matte-black SWAT balaclava, goggles, helmet, and AK-74M.
 */
function sliceSwatReloadSeq(
  img: HTMLImageElement,
  targetH: number,
  tint?: 'ally'
): SwatReloadSet {
  const cw = img.naturalWidth * 0.25;
  const ch = img.naturalHeight * 0.5;
  const padX = Math.max(8, Math.round(cw * 0.025));
  const padY = Math.max(8, Math.round(ch * 0.025));
  const mk = (col: number, row: number, mirror = false): ProcessedSprite =>
    cutChromaGreenCell(
      img,
      col * cw + padX,
      row * ch + padY,
      Math.max(16, cw - padX * 2),
      Math.max(16, ch - padY * 2),
      targetH,
      { mirror, tint, trimTight: true, keepLargestComponent: false, computeBodyAnchorX: true }
    );
  const sideR = [
    mk(2, 1, false), // rifle held close at chest for reload
    mk(1, 1, true),  // empty curved magazine visibly dropping below rifle
    mk(3, 1, false), // fresh magazine seated / handguard grip
    mk(2, 0, false), // raising rifle & racking charging handle
  ];
  const sideL = [
    mk(2, 1, true),
    mk(1, 1, false),
    mk(3, 1, true),
    mk(2, 0, true),
  ];
  const front = [
    mk(0, 0, false), // canting AK up-right across chest
    mk(1, 0, false), // dropping rifle low with left hand gripping magwell
    mk(3, 0, false), // seating fresh magazine firmly into receiver
    mk(2, 0, false), // raising rifle back toward shoulder cheek-weld
  ];
  return { front, sideR, sideL };
}

function sliceSwatUnifiedSets(
  img360: HTMLImageElement,
  imgPoses: HTMLImageElement,
  turntable: ProcessedSprite[],
  targetH: number,
  deathH: number,
  tint?: 'ally'
): {
  character: CharacterSpriteSet;
  death: DeathSequenceSet;
} {
  const cw = imgPoses.naturalWidth * 0.25;
  const ch = imgPoses.naturalHeight * 0.5;
  const padX = Math.max(8, Math.round(cw * 0.025));
  const padY = Math.max(8, Math.round(ch * 0.028));

  const cropPose = (
    xFrac: number,
    yFrac: number,
    wFrac: number,
    hFrac: number,
    h: number,
    mirror: boolean,
    heightScale: number,
    keepLargest: boolean,
    bodyAnchor: boolean
  ): ProcessedSprite => {
    const sp = cutChromaGreenCell(
      imgPoses,
      imgPoses.naturalWidth * xFrac,
      imgPoses.naturalHeight * yFrac,
      imgPoses.naturalWidth * wFrac,
      imgPoses.naturalHeight * hFrac,
      h,
      {
        mirror,
        tint,
        trimTight: true,
        keepLargestComponent: keepLargest,
        computeBodyAnchorX: bodyAnchor,
      }
    );
    sp.heightScale = heightScale;
    return sp;
  };

  // Match every cell strictly inside swat_poses_death_sheet divider lines (including split bottom-right cells!)
  const crouchRight = cropPose(0.01, 0.012, 0.232, 0.476, targetH, false, 0.72, true, true);
  const crouchLeft = cropPose(0.01, 0.012, 0.232, 0.476, targetH, true, 0.72, true, true);
  const proneRight = cropPose(0.258, 0.012, 0.232, 0.476, targetH, false, 0.36, true, false);
  const proneLeft = cropPose(0.258, 0.012, 0.232, 0.476, targetH, true, 0.36, true, false);
  const hitFront = cropPose(0.508, 0.012, 0.232, 0.476, targetH, false, 0.96, true, true);
  const kneelR = cropPose(0.758, 0.012, 0.232, 0.476, deathH, false, 0.72, true, true);
  const kneelL = cropPose(0.758, 0.012, 0.232, 0.476, deathH, true, 0.72, true, true);
  const midFallR = cropPose(0.01, 0.512, 0.232, 0.476, deathH, false, 0.62, false, false);
  const midFallL = cropPose(0.01, 0.512, 0.232, 0.476, deathH, true, 0.62, false, false);
  // Bottom-right sub-cells (row 1 split at y = 0.75):
  const deadBackR = cropPose(0.758, 0.510, 0.232, 0.230, deathH, false, 0.28, true, false);
  const deadBackL = cropPose(0.758, 0.510, 0.232, 0.230, deathH, true, 0.28, true, false);
  const deadProneR = cropPose(0.508, 0.758, 0.232, 0.230, deathH, false, 0.24, true, false);
  const deadProneL = cropPose(0.508, 0.758, 0.232, 0.230, deathH, true, 0.24, true, false);
  const deadSideR = cropPose(0.758, 0.758, 0.232, 0.230, deathH, false, 0.28, true, false);
  const deadSideL = cropPose(0.758, 0.758, 0.232, 0.230, deathH, true, 0.28, true, false);

  const recoilR = cutChromaGreenCell(
    imgPoses,
    2 * cw + padX,
    padY,
    Math.max(16, cw - padX * 2),
    Math.max(16, ch - padY * 2),
    deathH,
    { mirror: false, tint, trimTight: true, keepLargestComponent: true, computeBodyAnchorX: true }
  );
  recoilR.heightScale = 0.96;
  const recoilL = cutChromaGreenCell(
    imgPoses,
    2 * cw + padX,
    padY,
    Math.max(16, cw - padX * 2),
    Math.max(16, ch - padY * 2),
    deathH,
    { mirror: true, tint, trimTight: true, keepLargestComponent: true, computeBodyAnchorX: true }
  );
  recoilL.heightScale = 0.96;

  // Keep poses synced strictly to our 360° masked SWAT turntable!
  const poses: Record<CharacterPoseKey, ProcessedSprite> = {
    front: turntable[0],
    diagRight: turntable[1],
    sideRight: turntable[2],
    back: turntable[4],
    diagLeft: turntable[7],
    sideLeft: turntable[6],
    crouchRight,
    crouchLeft,
    proneRight,
    proneLeft,
    hit: hitFront,
    deadRight: deadProneR,
    deadLeft: deadProneL,
  };

  const hitFlash = {} as Record<CharacterPoseKey, HTMLCanvasElement>;
  (Object.keys(poses) as CharacterPoseKey[]).forEach((k) => {
    hitFlash[k] = buildHitFlashCanvas(poses[k].canvas);
  });

  // Unused param retained for clarity
  void img360;

  return {
    character: { poses, hitFlash },
    death: {
      right: {
        recoil: recoilR,
        unbalance: recoilL,
        kneel: kneelR,
        midFall: midFallR,
        impact: deadBackR,
        deadBack: deadBackR,
        deadProne: deadProneR,
        deadSide: deadSideR,
      },
      left: {
        recoil: recoilL,
        unbalance: recoilR,
        kneel: kneelL,
        midFall: midFallL,
        impact: deadBackL,
        deadBack: deadBackL,
        deadProne: deadProneL,
        deadSide: deadSideL,
      },
    },
  };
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
    soldierAimTurntable: null,
    allyAimTurntable: null,
    soldierReloadSeq: null,
    allyReloadSeq: null,
    soldierWalkLoop: null,
    allyWalkLoop: null,
    weaponViewmodels: { ak: null, glock: null, sniper: null, shotgun: null },
    weaponPoses: { ak: null, glock: null, sniper: null, shotgun: null },
    weaponReloadSeq: { ak: [], glock: [], sniper: [], shotgun: [] },
    weaponReloadWide: { ak: null, glock: null, sniper: null, shotgun: null },
    userHipWeapons: {},
    hipRightEdgeFrac: { ak: 0.887, glock: 0.999, sniper: 0.999, shotgun: 0.999 },
    hipMuzzleAnchor: {
      ak: { x: 0.498, y: 0.440 },
      glock: { x: 0.562, y: 0.402 },
      sniper: { x: 0.502, y: 0.422 },
      shotgun: { x: 0.396, y: 0.336 },
    },
    propsFx: null,
    envProps: null,
    envFx: null,
    weaponMuzzleAnchor: {
      ak: { x: 0.506, y: 0.285 },
      glock: { x: 0.506, y: 0.312 },
      sniper: { x: 0.502, y: 0.220 },
      shotgun: { x: 0.506, y: 0.138 },
    },
    hipCenterAnchor: {
      ak: { x: 0.502, y: 0.352 },
      glock: { x: 0.502, y: 0.340 },
      sniper: { x: 0.500, y: 0.455 },
      shotgun: { x: 0.502, y: 0.296 },
    },
    adsSightAnchor: {
      ak: { x: 0.502, y: 0.352 },
      glock: { x: 0.502, y: 0.340 },
      sniper: { x: 0.500, y: 0.455 },
      shotgun: { x: 0.502, y: 0.296 },
    },
    sniperScopeRadiusFrac: 0.145,
    progress: 0,
    stageLabel: 'Carregando texturas e sprites táticos SWAT...',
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
    SWAT_360_URL,
    SWAT_AIM_360_URL,
    SWAT_RELOAD_URL,
    SWAT_POSES_DEATH_URL,
    SHEET_ZOMBIE_URL,
    SHEET_ZOMBIE_DEATH_URL,
  ]);
  const [
    texImg,
    worldV2Img,
    skyImg,
    swat360Img,
    swatAim360Img,
    swatReloadImg,
    swatPosesImg,
    zombieImg,
    zombieDeathImg,
  ] = batch1;

  onProgress?.(46, 'Processando paredes, pisos e operadores táticos SWAT 360°...');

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

  // Unified 100% consistent matte-black masked SWAT sprites across ALL 360° aiming angles, reloads, crouches, hits, and deaths!
  if (swatAim360Img) {
    atlas.soldierAimTurntable = sliceSwat360Turntable(swatAim360Img, charH);
    atlas.allyAimTurntable = sliceSwat360Turntable(swatAim360Img, charH, 'ally');
  }
  if (swatReloadImg) {
    atlas.soldierReloadSeq = sliceSwatReloadSeq(swatReloadImg, charH);
    atlas.allyReloadSeq = sliceSwatReloadSeq(swatReloadImg, charH, 'ally');
  }
  if (swat360Img && swatPosesImg) {
    const enemyTurn = atlas.soldierAimTurntable ?? sliceSwat360Turntable(swat360Img, charH);
    const allyTurn = atlas.allyAimTurntable ?? sliceSwat360Turntable(swat360Img, charH, 'ally');
    atlas.soldierTurntable = enemyTurn;
    atlas.allyTurntable = allyTurn;
    const enemyUnified = sliceSwatUnifiedSets(swatAim360Img ?? swat360Img, swatPosesImg, enemyTurn, charH, deathH);
    const allyUnified = sliceSwatUnifiedSets(swatAim360Img ?? swat360Img, swatPosesImg, allyTurn, charH, deathH, 'ally');
    atlas.enemySprites = enemyUnified.character;
    atlas.soldierDeath = enemyUnified.death;
    atlas.allySprites = allyUnified.character;
    atlas.allyDeath = allyUnified.death;
  }
  if (zombieImg) {
    atlas.zombieSprites = sliceCharacterSheet(zombieImg, charH);
  }
  if (zombieDeathImg) {
    atlas.zombieDeath = sliceDeathSequenceSheet(zombieDeathImg, deathH);
  }

  onProgress?.(68, 'Carregando armas táticas SWAT centralizadas...');

  const batch2 = await streamer.loadBatch([
    SHEET_WEAPONS_URL,
    SHEET_PROPS_FX_URL,
    SHEET_PROPS_V2_URL,
    SHEET_FX_ENV_URL,
    SWAT_AK_CENTER_URL,
    SWAT_GLOCK_CENTER_URL,
    SWAT_SNIPER_CENTER_URL,
    SWAT_SHOTGUN_CENTER_URL,
    SWAT_AK_HIP_URL,
    SWAT_GLOCK_HIP_URL,
    SWAT_SNIPER_HIP_URL,
    SWAT_SHOTGUN_HIP_URL,
    RELOAD_AK_URL,
    RELOAD_GLOCK_URL,
    RELOAD_SNIPER_URL,
    RELOAD_SHOTGUN_URL,
    SMOOTH_AK_URL,
    SMOOTH_GLOCK_URL,
    SMOOTH_SNIPER_URL,
    SMOOTH_SHOTGUN_URL,
    SWAT_GLOCK_SPRINT_URL,
  ]);
  const [
    weaponImg,
    propsFxImg,
    propsV2Img,
    fxEnvImg,
    fwdAkImg,
    fwdGlockImg,
    fwdSniperImg,
    fwdShotgunImg,
    hipAkImg,
    hipGlockImg,
    hipSniperImg,
    hipShotgunImg,
    relAkImg,
    relGlockImg,
    relSniperImg,
    relShotgunImg,
    smoothAkImg,
    smoothGlockImg,
    smoothSniperImg,
    smoothShotgunImg,
    sprintGlockImg,
  ] = batch2;

  if (weaponImg) {
    atlas.weaponViewmodels = sliceWeaponViewmodels(weaponImg, poseWeaponH);
  }

  onProgress?.(84, 'Centralizando miras, empunhadura angular e mangas pretas SWAT...');

  // Apply unified matte-black SWAT weapon packs: shouldered angled hipfire -> dead-center ADS sight lock!
  const applyFpsWeaponPack = (
    id: WeaponId,
    fwdImg: HTMLImageElement | null,
    hipImg: HTMLImageElement | null,
    relImg: HTMLImageElement | null,
    smoothImg: HTMLImageElement | null
  ): void => {
    const fwdSp = fwdImg
      ? cutChromaGreenCell(fwdImg, 0, 0, fwdImg.naturalWidth, fwdImg.naturalHeight, fwdWeaponH, {
          trimTight: false,
          neutralizeWristSkin: true,
          stripDarkGreenCorner: id === 'shotgun',
          // Keep exterior-only flood-fill strictly on solid iron-sight Glock so trapped green reflection
          // inside the U-notch / top slide is NEVER punched out, while AK red-dot / Shotgun ghost-ring /
          // Sniper scope lenses stay crystal-clear transparent!
          floodFillExteriorGreen: id === 'glock',
        })
      : atlas.weaponPoses[id]?.hip ?? null;

    const hipSp = hipImg
      ? cutChromaGreenCell(hipImg, 0, 0, hipImg.naturalWidth, hipImg.naturalHeight, fwdWeaponH, {
          trimTight: false,
          neutralizeWristSkin: true,
        })
      : fwdSp;

    const sprintSp =
      id === 'glock' && sprintGlockImg
        ? cutChromaGreenCell(sprintGlockImg, 0, 0, sprintGlockImg.naturalWidth, sprintGlockImg.naturalHeight, fwdWeaponH, {
            trimTight: false,
            neutralizeWristSkin: true,
          })
        : hipSp;

    if (hipImg && hipSp) {
      atlas.userHipWeapons[id] = true;
    }

    if (fwdSp) {
      if (id === 'sniper') {
        const sc = detectSniperScopeCircle(fwdSp.canvas);
        atlas.adsSightAnchor.sniper = { x: sc.x, y: sc.y };
        atlas.hipCenterAnchor.sniper = { x: sc.x, y: sc.y };
        atlas.sniperScopeRadiusFrac = sc.rFrac;
        atlas.weaponMuzzleAnchor.sniper = { x: sc.x, y: sc.y };
      } else if (id === 'ak') {
        const rc = detectRedDotCenter(fwdSp.canvas);
        atlas.adsSightAnchor.ak = { x: rc.x, y: rc.y };
        atlas.hipCenterAnchor.ak = { x: rc.x, y: rc.y };
        atlas.weaponMuzzleAnchor.ak = { x: rc.x, y: rc.y };
      } else if (id === 'glock') {
        const gs = detectGlockRearSightAnchor(fwdSp.canvas);
        atlas.adsSightAnchor.glock = { x: gs.x, y: gs.y };
        atlas.hipCenterAnchor.glock = { x: gs.x, y: gs.y };
        atlas.weaponMuzzleAnchor.glock = { x: gs.x, y: Math.max(0.28, gs.y - 0.03) };
      } else if (id === 'shotgun') {
        const ss = detectShotgunGhostRingAnchor(fwdSp.canvas);
        atlas.adsSightAnchor.shotgun = { x: ss.x, y: ss.y };
        atlas.hipCenterAnchor.shotgun = { x: ss.x, y: ss.y };
        atlas.weaponMuzzleAnchor.shotgun = { x: ss.x, y: ss.y };
      }
    }

    const rel = relImg ? sliceWeaponReload2x2Sheet(relImg, id, fwdWeaponH) : null;

    // Smooth 8-frame reload strip graded to matte-black SWAT sleeves/gloves
    const seq = smoothImg
      ? sliceWeaponSmooth8Sheet(smoothImg, fwdWeaponH, id === 'sniper' ? rel?.bolt ?? null : null)
      : [];
    atlas.weaponReloadSeq[id] = seq;
    atlas.weaponReloadWide[id] = rel
      ? { magOut: rel.magOut, magIn: rel.magIn, bolt: rel.bolt }
      : null;

    if (fwdSp && hipSp) {
      atlas.weaponViewmodels[id] = hipSp.canvas;
      atlas.weaponPoses[id] = {
        hip: hipSp,
        ads: fwdSp,
        magOut: seq[2] ?? rel?.magOut ?? fwdSp,
        magIn: seq[5] ?? rel?.magIn ?? fwdSp,
        bolt: seq[6] ?? rel?.bolt ?? fwdSp,
        sprint: sprintSp ?? hipSp,
        inspectL: rel?.sprint ?? seq[1] ?? hipSp,
        inspectR: seq[4] ?? rel?.magIn ?? fwdSp,
      };
    }
  };

  applyFpsWeaponPack('ak', fwdAkImg, hipAkImg, relAkImg, smoothAkImg);
  applyFpsWeaponPack('glock', fwdGlockImg, hipGlockImg, relGlockImg, smoothGlockImg);
  applyFpsWeaponPack('sniper', fwdSniperImg, hipSniperImg, relSniperImg, smoothSniperImg);
  applyFpsWeaponPack('shotgun', fwdShotgunImg, hipShotgunImg, relShotgunImg, smoothShotgunImg);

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
