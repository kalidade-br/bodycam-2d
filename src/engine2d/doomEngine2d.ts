import { ProceduralAudio } from '../audio/proceduralAudio';
import type {
  DynamicObstacle,
  PlayerBodyState,
  PlayerControllerHandle,
} from '../engine/playerController';
import type { MultiplayerClient } from '../net/multiplayerClient';
import {
  getTargetGamepads,
  isPadsBindingActive,
  readPadsBindingStrength,
  type BootLoadProgress,
  type ControlSettings,
  type MovementStance,
  type OpticsConfig,
  type PlayerHitZone,
  type ResolutionPreset,
  type TelemetryState,
  type TrainingConfig,
  type VirtualInputState,
  type WeaponId,
} from '../types/bodycam';
import type { GameMode, RemotePlayerSnapshot } from '../types/multiplayer';
import {
  detectQualityProfile,
  type QualityProfile2D,
} from './assetStreamer2d';
import {
  castLineOfSight2D,
  getFloorVariantAtCell,
  getMapForGameMode,
  getWallVariantAtCell,
  isWallAtWorld,
  resolveCircleWallCollision,
  type MapDefinition2D,
} from './maps2d';
import {
  createInitialSpriteAtlas,
  loadDoomSpriteAtlas,
  type CharacterPoseKey,
  type DeathPoseKey,
  type DoomSpriteAtlas2D,
  type ProcessedSprite,
  type WeaponPoseKey,
} from './spriteAtlas2d';

interface WeaponSpec {
  maxAmmo: number;
  damage: number;
  headshotMult: number;
  fireIntervalSec: number;
  reloadSec: number;
  spreadRad: number;
  pellets: number;
  auto: boolean;
  recoilPitch: number;
  recoilKickPx: number;
  rangeM: number;
  adsZoom: number;
  vmScale: number;
}

const WEAPON_SPECS: Record<WeaponId, WeaponSpec> = {
  ak: {
    maxAmmo: 30,
    damage: 36,
    headshotMult: 2.9,
    fireIntervalSec: 0.098,
    reloadSec: 2.15,
    spreadRad: 0.014,
    pellets: 1,
    auto: true,
    recoilPitch: 0.022,
    recoilKickPx: 14,
    rangeM: 68,
    adsZoom: 1.38,
    vmScale: 0.72,
  },
  glock: {
    maxAmmo: 17,
    damage: 28,
    headshotMult: 3.1,
    fireIntervalSec: 0.14,
    reloadSec: 1.55,
    spreadRad: 0.018,
    pellets: 1,
    auto: false,
    recoilPitch: 0.026,
    recoilKickPx: 12,
    rangeM: 42,
    adsZoom: 1.24,
    vmScale: 0.56,
  },
  sniper: {
    maxAmmo: 5,
    damage: 112,
    headshotMult: 2.4,
    fireIntervalSec: 0.92,
    reloadSec: 2.55,
    spreadRad: 0.002,
    pellets: 1,
    auto: false,
    recoilPitch: 0.065,
    recoilKickPx: 26,
    rangeM: 120,
    adsZoom: 3.2,
    vmScale: 0.78,
  },
  shotgun: {
    maxAmmo: 8,
    damage: 22,
    headshotMult: 1.85,
    fireIntervalSec: 0.64,
    reloadSec: 2.45,
    spreadRad: 0.068,
    pellets: 7,
    auto: false,
    recoilPitch: 0.056,
    recoilKickPx: 24,
    rangeM: 28,
    adsZoom: 1.22,
    vmScale: 0.76,
  },
};

type EntityTeam = 'enemy' | 'ally' | 'zombie' | 'remote';
type ZombieVariant = 'walker' | 'runner' | 'brute';

interface ActorEntity2D {
  id: string;
  team: EntityTeam;
  zombieVariant?: ZombieVariant;
  callsign?: string;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  stance: 'standing' | 'crouching' | 'prone' | 'dead';
  hitTimer: number;
  muzzleTimer: number;
  fireCooldown: number;
  burstLeft: number;
  stepTimer: number;
  patrolTimer: number;
  strafeDir: number;
  speed: number;
  weaponId: WeaponId;
  scale: number;
  bobPhase: number;
  deathTime: number;
  groanTimer: number;
  deathVariant?: 'back' | 'prone' | 'side';
  impactSoundPlayed?: boolean;
  fallDir?: 1 | -1;
  isTrainingBot?: boolean;
  isMoving?: boolean;
  moveHoldTimer?: number;
  prevX?: number;
  prevZ?: number;
  targetX?: number;
  targetZ?: number;
  targetYaw?: number;
  pingMs?: number;
  ammo?: number;
  maxAmmo?: number;
  isReloading?: boolean;
  reloadTimer?: number;
  reloadDuration?: number;
  reloadFrac?: number;
}

interface PlateTarget2D {
  id: string;
  x: number;
  z: number;
  label: string;
  knockedDown: boolean;
  respawnTimer: number;
  hitFlash: number;
}

interface Particle2D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface ThrownGrenade2D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  bounced: boolean;
}

interface Tracer2D {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  life: number;
  color: string;
}

interface ExplosionFlash2D {
  x: number;
  z: number;
  life: number;
  maxLife: number;
}

interface ShellCasing2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
  isShotgun: boolean;
  bounced: boolean;
}

interface AmbientMote2D {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  alpha: number;
  phase: number;
}

interface RainDrop2D {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface GroundDecal2D {
  kind: 'blood' | 'crater';
  x: number;
  z: number;
  scale: number;
  alpha: number;
}

export interface DoomEngine2DCallbacks {
  onLockChange: (locked: boolean) => void;
  onTelemetry: (t: TelemetryState) => void;
  onSoldierLoadState: (state: 'loading' | 'ready' | 'error') => void;
  onBootProgress: (progress: BootLoadProgress) => void;
  onToggleWeapon: () => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onOpenMenu: () => void;
}

export interface DoomEngine2DInstance {
  controller: PlayerControllerHandle;
  updateOptics: (optics: OpticsConfig) => void;
  updateControls: (controls: ControlSettings) => void;
  updateTrainingConfig: (cfg: TrainingConfig) => void;
  setLocked: (locked: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  resetAll: () => void;
  pickupBenchWeapon: () => boolean;
  resetTrainingRange: () => void;
  // Multiplayer bridge methods
  syncRemotePlayers: (players: RemotePlayerSnapshot[], localPlayerId: string | null) => void;
  triggerRemoteFire: (
    playerId: string,
    weaponId: WeaponId,
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number
  ) => void;
  triggerRemoteDamaged: (
    targetId: string,
    hp: number,
    hitZone: PlayerHitZone,
    hx: number,
    hy: number,
    hz: number,
    attackerX: number,
    attackerZ: number,
    isHelmet: boolean
  ) => void;
  triggerRemoteKilled: (
    victimId: string,
    killerX: number,
    killerZ: number,
    hitZone: PlayerHitZone,
    hx: number,
    hy: number,
    hz: number,
    headshot: boolean
  ) => void;
  triggerRemoteRespawn: (
    playerId: string,
    x: number,
    y: number,
    z: number,
    yaw: number,
    weaponId: WeaponId
  ) => void;
  applyLocalIncomingHit: (
    damage: number,
    fromX: number,
    fromZ: number,
    hitZone: PlayerHitZone,
    weaponId: WeaponId,
    serverHp: number
  ) => void;
  markLocalDead: () => void;
  respawnLocalPlayer: (x: number, z: number, yaw: number, hp?: number) => void;
  resetLocalMatchLoadout: (x: number, z: number, yaw: number) => void;
  dispose: () => void;
}

function getRenderBufferSize(
  preset: ResolutionPreset,
  graphicsQuality: OpticsConfig['graphicsQuality'],
  viewW: number,
  viewH: number
): { w: number; h: number } {
  const aspect = Math.max(1.2, Math.min(2.4, viewW / Math.max(1, viewH)));
  let targetH = 300;
  if (preset === '240p') targetH = 160;
  else if (preset === '320p') targetH = 200;
  else if (preset === '480p') targetH = 260;
  else if (preset === '720p') targetH = 320;
  else if (preset === '1080p') targetH = 380;
  else if (preset === '1440p' || preset === '2160p') targetH = 440;
  else targetH = 320;

  if (graphicsQuality === 'performance') targetH = Math.min(targetH, 168);
  else if (graphicsQuality === 'low') targetH = Math.min(targetH, 220);
  else if (graphicsQuality === 'medium') targetH = Math.min(targetH, 290);

  const w = Math.max(160, Math.min(760, Math.round(targetH * aspect)));
  const h = Math.max(100, Math.min(460, Math.round(targetH)));
  return { w, h };
}

function normalizeAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function createDoomEngine2D(
  canvas: HTMLCanvasElement,
  initialOptics: OpticsConfig,
  initialControls: ControlSettings,
  gameMode: GameMode,
  initialTrainingConfig: TrainingConfig,
  multiplayerClientRef: React.RefObject<MultiplayerClient | null>,
  callbacks: DoomEngine2DCallbacks
): DoomEngine2DInstance {
  const ctx = canvas.getContext('2d', { alpha: false });
  const audio = new ProceduralAudio();
  audio.setEnabled(initialOptics.audioEnabled);
  audio.setZombieAudioMode(gameMode === 'zombies');

  const map: MapDefinition2D = getMapForGameMode(gameMode);

  let optics: OpticsConfig = { ...initialOptics };
  let controls: ControlSettings = initialControls;
  let trainingCfg: TrainingConfig = { ...initialTrainingConfig };
  let atlas: DoomSpriteAtlas2D = createInitialSpriteAtlas();

  // Cached 64x64 RGBA floor tile pixel arrays for true world-locked Doom-style perspective floor casting
  const FLOOR_TILE_SZ = 64;
  let floorPixelSets: Uint8ClampedArray[] = [];
  let floorImgData: ImageData | null = null;
  let floorImgW = 0;
  let floorImgH = 0;

  function rebuildFloorPixelCache(): void {
    const nextSets: Uint8ClampedArray[] = [];
    try {
      const tmp = document.createElement('canvas');
      tmp.width = FLOOR_TILE_SZ;
      tmp.height = FLOOR_TILE_SZ;
      const tctx = tmp.getContext('2d');
      if (!tctx) return;

      const isConcrete = map.floorTheme === 'concrete';
      const fallbackTex = atlas.floorTexture;
      const sources =
        !isConcrete && atlas.floorVariants.length === 4
          ? atlas.floorVariants
          : [fallbackTex, fallbackTex, fallbackTex, fallbackTex];

      for (let i = 0; i < 4; i++) {
        const src = sources[i] || fallbackTex;
        if (!src) return;
        tctx.clearRect(0, 0, FLOOR_TILE_SZ, FLOOR_TILE_SZ);
        tctx.drawImage(src, 0, 0, FLOOR_TILE_SZ, FLOOR_TILE_SZ);
        const img = tctx.getImageData(0, 0, FLOOR_TILE_SZ, FLOOR_TILE_SZ);
        const data = new Uint8ClampedArray(img.data);
        if (isConcrete) {
          // Neutral slightly weathered concrete tint for training range
          for (let p = 0; p < data.length; p += 4) {
            const luma = data[p] * 0.3 + data[p + 1] * 0.59 + data[p + 2] * 0.11;
            const c = Math.max(24, Math.min(180, luma * 0.88 + 18));
            data[p] = c * 0.96;
            data[p + 1] = c * 0.98;
            data[p + 2] = c;
            data[p + 3] = 255;
          }
        }
        nextSets.push(data);
      }
      floorPixelSets = nextSets;
    } catch {
      floorPixelSets = [];
    }
  }
  rebuildFloorPixelCache();

  let disposed = false;
  let isLocked = false;
  let isMenuOpen = false;
  let rafId = 0;
  let lastFrameMs = performance.now();
  let elapsedSec = 0;
  let telemetryTimer = 0;
  let fpsAccum = 0;
  let fpsFrames = 0;
  let currentFps = 60;
  let mpSyncTimer = 0;

  // Player state
  let px = map.playerSpawn.x;
  let pz = map.playerSpawn.z;
  let py = 0; // jump height offset
  let vy = 0;
  let yaw = map.playerSpawn.yaw;
  let pitch = 0; // subtle Doom-style vertical look offset (-0.45..0.45)
  let playerHp = 100;
  let playerMaxHp = 100;
  let isDead = false;
  let deathTimer = 0;
  let deathDisconnected = false;
  let stamina = 100;
  let isCrouching = false;
  let isProne = false;
  let isAiming = false;
  let flashlightOn = false;
  let leanValue = 0;
  let targetLean = 0;
  let virtualLean = 0;
  let distanceTraveled = 0;
  let speedMs = 0;
  let headBobPhase = 0;
  let lastStepHalf = 0;
  let slideTimer = 0;
  let slideDirX = 0;
  let slideDirZ = 0;
  let damageFlash = 0;
  let hitDirAngle = 0;
  let hitDirTimer = 0;
  let hitMarkerTimer = 0;
  let hitMarkerHeadshot = false;
  let screenShake = 0;
  let muzzleLightTimer = 0;
  let recoilKick = 0;
  let recoilPitchVisual = 0;
  let eyeHeight = 1.62;
  let friendlyFireTimer = 0;
  let currentStance: MovementStance = 'IDLE';
  let localPlayerId: string | null = null;
  let lifeSeq = 1;

  // Weapon state
  const ammoByWeapon: Record<WeaponId, number> = {
    ak: WEAPON_SPECS.ak.maxAmmo,
    glock: WEAPON_SPECS.glock.maxAmmo,
    sniper: WEAPON_SPECS.sniper.maxAmmo,
    shotgun: WEAPON_SPECS.shotgun.maxAmmo,
  };
  let activeWeapon: WeaponId = initialOptics.selectedWeapon;
  let fireCooldown = 0;
  let isReloading = false;
  let reloadTimer = 0;
  let reloadStage = 0;
  let isCheckingMag = false;
  let isInspectingWeapon = false;
  let reloadHoldTimer: number | null = null;
  let grenades = gameMode === 'training' ? 6 : 3;
  let isThrowingGrenade = false;
  let grenadeThrowTimer = 0;
  let virtualFire = false;
  let bufferedShotTap = false;
  let mouseFireDown = false;
  let semiShotConsumed = false;

  // Expressive animation states (optics, recoil, sway, casings, death/hit feel)
  let adsBlend = 0;
  let equipProgress = 1;
  let sprintBlend = 0;
  let magCheckBlend = 0;
  let inspectPhase = 0;
  let boltCycleTimer = 0;
  let muzzleFlashSeed = 0;
  let barrelSmokeTimer = 0;
  let crosshairSpread = 0;
  let turnSwayX = 0;
  let turnSwayY = 0;
  // True Bodycam / Unrecord free-aim deadzone: weapon leads first, camera turns after reaching edge
  let freeAimX = 0;
  let freeAimY = 0;
  let freeAimVisX = 0;
  let freeAimVisY = 0;
  let freeAimVelX = 0;
  let freeAimVelY = 0;
  let freeAimIdleSec = 0;

  const getFreeAimLimits = () => {
    const scoped = activeWeapon === 'sniper' && adsBlend > 0.55;
    if (scoped) return { maxYaw: 0.022, maxPitch: 0.015 };
    const t = 1 - Math.pow(1 - adsBlend, 2);
    return {
      maxYaw: 0.21 * (1 - t) + 0.068 * t,
      maxPitch: 0.13 * (1 - t) + 0.042 * t,
    };
  };

  const applyBodycamLook = (dYaw: number, dPitch: number) => {
    const { maxYaw, maxPitch } = getFreeAimLimits();
    freeAimIdleSec = 0;

    // Horizontal: weapon moves freely inside deadzone; soft follow past 68%; overflow turns camera
    freeAimX += dYaw / maxYaw;
    if (freeAimX > 1) {
      yaw += (freeAimX - 1) * maxYaw;
      freeAimX = 1;
    } else if (freeAimX < -1) {
      yaw += (freeAimX + 1) * maxYaw;
      freeAimX = -1;
    } else if (Math.abs(freeAimX) > 0.68 && Math.sign(dYaw) === Math.sign(freeAimX)) {
      const edgeFrac = (Math.abs(freeAimX) - 0.68) / 0.32;
      const follow = edgeFrac * edgeFrac * 0.52;
      yaw += dYaw * follow;
      freeAimX -= (dYaw * follow) / maxYaw;
    }

    // Vertical: weapon pitches freely first; soft follow past 68%; overflow tilts camera pitch
    freeAimY -= dPitch / maxPitch;
    if (freeAimY > 1) {
      pitch = Math.max(-0.42, Math.min(0.42, pitch - (freeAimY - 1) * maxPitch));
      freeAimY = 1;
    } else if (freeAimY < -1) {
      pitch = Math.max(-0.42, Math.min(0.42, pitch - (freeAimY + 1) * maxPitch));
      freeAimY = -1;
    } else if (Math.abs(freeAimY) > 0.68 && Math.sign(-dPitch) === Math.sign(freeAimY)) {
      const edgeFrac = (Math.abs(freeAimY) - 0.68) / 0.32;
      const follow = edgeFrac * edgeFrac * 0.45;
      pitch = Math.max(-0.42, Math.min(0.42, pitch + dPitch * follow));
      freeAimY += (dPitch * follow) / maxPitch;
    }
  };
  // Minimal bottom-edge vertical seal cache (prevents arms lifting off bottom during bob/recoil — zero side stretching!)
  interface SpriteBottomEdge {
    row: number;
    minX: number;
    maxX: number;
  }
  const spriteBottomCache = new WeakMap<HTMLCanvasElement, SpriteBottomEdge | null>();

  const getSpriteBottomEdge = (c: HTMLCanvasElement): SpriteBottomEdge | null => {
    if (spriteBottomCache.has(c)) return spriteBottomCache.get(c) ?? null;
    const w = c.width;
    const h = c.height;
    let info: SpriteBottomEdge | null = null;
    try {
      const ctx2 = c.getContext('2d');
      if (ctx2 && w >= 12 && h >= 12) {
        const d = ctx2.getImageData(0, 0, w, h).data;
        const minSpanX = Math.max(10, Math.floor(w * 0.08));
        const maxScanY = Math.min(18, Math.floor(h * 0.1));
        for (let y = h - 1; y >= h - maxScanY; y--) {
          let lo = w;
          let hi = -1;
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 175) {
              if (x < lo) lo = x;
              if (x > hi) hi = x;
            }
          }
          if (hi - lo >= minSpanX) {
            info = { row: y, minX: lo, maxX: hi + 1 };
            break;
          }
        }
      }
    } catch {
      // Ignore tainted-canvas readback errors
    }
    spriteBottomCache.set(c, info);
    return info;
  };

  const drawWeaponOpaque = (
    targetCtx: CanvasRenderingContext2D,
    vm: HTMLCanvasElement,
    ox: number,
    oy: number,
    dw: number,
    dh: number,
    viewH: number
  ) => {
    targetCtx.globalAlpha = 1;
    const bottom = getSpriteBottomEdge(vm);
    if (bottom) {
      const sx = dw / Math.max(1, vm.width);
      const sy = dh / Math.max(1, vm.height);
      const sealH = Math.min(44, Math.max(24, Math.round(viewH * 0.06)));
      const bw = bottom.maxX - bottom.minX;
      const by = Math.max(0, bottom.row - 1);
      targetCtx.drawImage(
        vm,
        bottom.minX,
        by,
        bw,
        2,
        ox + bottom.minX * sx,
        oy + by * sy,
        bw * sx,
        sealH + (vm.height - by) * sy
      );
    }
    targetCtx.drawImage(vm, ox, oy, dw, dh);
  };
  let damageTiltRoll = 0;
  let killFlashTimer = 0;
  let recoilRollDir = 1;
  let landDipY = 0;
  let isAimingAtTarget = false;
  let lastCrosshairFracX = 0.5;
  let lastCrosshairFracY = 0.5;
  const shellCasings: ShellCasing2D[] = [];
  const ambientMotes: AmbientMote2D[] = [];
  for (let i = 0; i < 28; i++) {
    ambientMotes.push({
      x: Math.random(),
      y: Math.random(),
      speedX: (Math.random() - 0.5) * 0.025,
      speedY: 0.012 + Math.random() * 0.028,
      size: 1 + Math.random() * 1.8,
      alpha: 0.14 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Training / Zombie stats
  let trainingHits = 0;
  let trainingHeadshots = 0;
  let trainingLastDamage = 0;
  let trainingLastZone: string | null = null;
  let zombieWave = 1;
  let zombieKills = 0;
  let zombieIntermissionTimer = 0;
  let zombieWaveBannerTimer = 0;
  let zombieBossActive = false;

  // Entities & world objects
  const actors: ActorEntity2D[] = [];
  const plates: PlateTarget2D[] = [];
  const particles: Particle2D[] = [];
  const activeGrenades: ThrownGrenade2D[] = [];
  const tracers: Tracer2D[] = [];
  const explosions: ExplosionFlash2D[] = [];
  const groundDecals: GroundDecal2D[] = [];
  const corpseQueue: ActorEntity2D[] = [];
  const rainDrops: RainDrop2D[] = [];
  const zBuffer: Float32Array = new Float32Array(1024);

  // Input state
  const keys = new Set<string>();
  let virtualInput: VirtualInputState = { moveX: 0, moveY: 0, sprint: false, lean: 0 };
  let dragLookActive = false;
  let dragLastX = 0;
  let dragLastY = 0;
  let gamepadPrevPause = false;
  let gamepadPrevWeapon = false;
  let gamepadPrevFlash = false;
  let gamepadPrevCrouch = false;
  let gamepadPrevProne = false;
  let gamepadPrevJump = false;
  let gamepadPrevReload = false;

  // Offscreen render buffer for blazing-fast low-res Doom canvas scaling
  const offCanvas = document.createElement('canvas');
  offCanvas.width = 320;
  offCanvas.height = 180;
  const offCtx = offCanvas.getContext('2d', { alpha: false });

  // External optional handlers
  let reloadHandler: (() => void) | null = null;
  let magCheckHandler: ((holding: boolean) => void) | null = null;
  let weaponSwitchHandler: (() => void) | null = null;
  let pauseHandler: (() => void) | null = null;
  let interactHandler: (() => boolean) | null = null;
  let grenadeHandler: (() => boolean) | null = null;

  function applyTrainingPlayerHp(): void {
    if (gameMode === 'training') {
      if (trainingCfg.playerHealthMode === 'infinite') {
        playerMaxHp = 999999;
        playerHp = 999999;
      } else if (trainingCfg.playerHealthMode === 'custom') {
        playerMaxHp = trainingCfg.playerCustomHealth;
        playerHp = trainingCfg.playerCustomHealth;
      } else {
        playerMaxHp = 100;
        playerHp = 100;
      }
    } else {
      playerMaxHp = 100;
      playerHp = 100;
    }
  }

  function spawnWaveZombies(wave: number): void {
    const baseCount = Math.min(26, 4 + wave * 3);
    const hasBrute = wave >= 2;
    zombieBossActive = hasBrute;
    zombieWaveBannerTimer = 3.2;
    audio.playZombieHordeAlert();

    for (let i = 0; i < baseCount; i++) {
      const sp = map.zombieSpawns[i % map.zombieSpawns.length];
      const jitterX = (Math.random() - 0.5) * 1.6;
      const jitterZ = (Math.random() - 0.5) * 1.6;
      let variant: ZombieVariant = 'walker';
      let hp = 68 + wave * 14;
      let speed = 1.9 + Math.min(1.6, wave * 0.14);
      let scale = 1.0;

      if (hasBrute && i === 0) {
        variant = 'brute';
        hp = 260 + wave * 48;
        speed = 2.65 + Math.min(1.1, wave * 0.1);
        scale = 1.32;
      } else if (wave >= 2 && i % 3 === 1) {
        variant = 'runner';
        hp = 52 + wave * 10;
        speed = 3.6 + Math.min(1.5, wave * 0.14);
        scale = 0.96;
      }

      actors.push({
        id: `z_${wave}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        team: 'zombie',
        zombieVariant: variant,
        x: sp.x + jitterX,
        z: sp.z + jitterZ,
        yaw: sp.yaw,
        hp,
        maxHp: hp,
        alive: true,
        stance: i % 7 === 0 ? 'prone' : i % 5 === 0 ? 'crouching' : 'standing',
        hitTimer: 0,
        muzzleTimer: 0,
        fireCooldown: 0.6 + Math.random() * 0.6,
        burstLeft: 0,
        stepTimer: Math.random() * 0.4,
        patrolTimer: 0,
        strafeDir: Math.random() > 0.5 ? 1 : -1,
        speed,
        weaponId: 'glock',
        scale,
        bobPhase: Math.random() * Math.PI * 2,
        deathTime: 0,
        groanTimer: 2 + Math.random() * 5,
      });
    }
  }

  function populateTrainingRange(): void {
    actors.length = 0;
    plates.length = 0;
    if (trainingCfg.targetMode === 'plates' || trainingCfg.targetMode === 'both') {
      map.props.forEach((p, idx) => {
        if (p.kind === 'plate') {
          plates.push({
            id: `plate_${idx}`,
            x: p.x,
            z: p.z,
            label: p.label || '20m',
            knockedDown: false,
            respawnTimer: 0,
            hitFlash: 0,
          });
        }
      });
    }
    if (trainingCfg.targetMode === 'bots' || trainingCfg.targetMode === 'both') {
      const botHp =
        trainingCfg.botHealthMode === 'infinite'
          ? 999999
          : trainingCfg.botHealthMode === 'custom'
            ? trainingCfg.botCustomHealth
            : 100;
      const count = Math.max(1, Math.min(6, trainingCfg.botCount));
      for (let i = 0; i < count; i++) {
        const sp = map.enemySpawns[i % map.enemySpawns.length];
        actors.push({
          id: `tbot_${i}`,
          team: 'enemy',
          x: sp.x,
          z: sp.z,
          yaw: 0,
          hp: botHp,
          maxHp: botHp,
          alive: true,
          stance: trainingCfg.botStance,
          hitTimer: 0,
          muzzleTimer: 0,
          fireCooldown: 1.4 + Math.random() * 0.9,
          burstLeft: 0,
          stepTimer: 0,
          patrolTimer: 1.5 + Math.random() * 2,
          strafeDir: i % 2 === 0 ? 1 : -1,
          speed: 1.4,
          weaponId: i % 2 === 0 ? 'ak' : 'glock',
          scale: 1.0,
          bobPhase: Math.random() * 6,
          deathTime: 0,
          groanTimer: 0,
          isTrainingBot: true,
        });
      }
    }
  }

  function populateWorldEntities(): void {
    actors.length = 0;
    plates.length = 0;
    particles.length = 0;
    activeGrenades.length = 0;
    tracers.length = 0;
    explosions.length = 0;
    groundDecals.length = 0;
    corpseQueue.length = 0;

    if (gameMode === 'training') {
      populateTrainingRange();
      return;
    }

    if (gameMode === 'zombies') {
      zombieWave = 1;
      zombieKills = 0;
      zombieIntermissionTimer = 0;
      spawnWaveZombies(1);
      return;
    }

    if (gameMode === 'multiplayer') {
      // Remote players are populated via syncRemotePlayers
      return;
    }

    // Normal Solo Trench AI: 12 enemies + 4 allied soldiers
    map.enemySpawns.forEach((sp, i) => {
      const stanceRoll = i % 5;
      const stance: ActorEntity2D['stance'] =
        stanceRoll === 3 ? 'crouching' : stanceRoll === 4 ? 'prone' : 'standing';
      actors.push({
        id: `enemy_${i}`,
        team: 'enemy',
        x: sp.x,
        z: sp.z,
        yaw: sp.yaw,
        hp: 100,
        maxHp: 100,
        alive: true,
        stance,
        hitTimer: 0,
        muzzleTimer: 0,
        fireCooldown: 1.0 + Math.random() * 1.4,
        burstLeft: 0,
        stepTimer: Math.random() * 0.4,
        patrolTimer: 1.5 + Math.random() * 2.5,
        strafeDir: i % 2 === 0 ? 1 : -1,
        speed: stance === 'prone' ? 0.55 : stance === 'crouching' ? 1.55 : 2.35,
        weaponId: i % 4 === 0 ? 'shotgun' : i % 3 === 0 ? 'glock' : 'ak',
        scale: 1.0,
        bobPhase: Math.random() * Math.PI * 2,
        deathTime: 0,
        groanTimer: 0,
      });
    });

    map.allySpawns.forEach((sp, i) => {
      actors.push({
        id: `ally_${i}`,
        team: 'ally',
        x: sp.x,
        z: sp.z,
        yaw: sp.yaw,
        hp: 140,
        maxHp: 140,
        alive: true,
        stance: i % 3 === 2 ? 'crouching' : 'standing',
        hitTimer: 0,
        muzzleTimer: 0,
        fireCooldown: 0.9 + Math.random() * 1.1,
        burstLeft: 0,
        stepTimer: Math.random() * 0.4,
        patrolTimer: 2 + Math.random() * 2,
        strafeDir: i % 2 === 0 ? 1 : -1,
        speed: 2.1,
        weaponId: 'ak',
        scale: 1.0,
        bobPhase: Math.random() * Math.PI * 2,
        deathTime: 0,
        groanTimer: 0,
      });
    });
  }

  function resetPlayerState(): void {
    px = map.playerSpawn.x;
    pz = map.playerSpawn.z;
    py = 0;
    vy = 0;
    yaw = map.playerSpawn.yaw;
    pitch = 0;
    applyTrainingPlayerHp();
    isDead = false;
    deathTimer = 0;
    deathDisconnected = false;
    stamina = 100;
    isCrouching = false;
    isProne = false;
    isAiming = false;
    leanValue = 0;
    targetLean = 0;
    slideTimer = 0;
    damageFlash = 0;
    hitDirTimer = 0;
    screenShake = 0;
    muzzleLightTimer = 0;
    recoilKick = 0;
    recoilPitchVisual = 0;
    isReloading = false;
    reloadTimer = 0;
    reloadStage = 0;
    isCheckingMag = false;
    isInspectingWeapon = false;
    adsBlend = 0;
    equipProgress = 0;
    sprintBlend = 0;
    magCheckBlend = 0;
    inspectPhase = 0;
    boltCycleTimer = 0;
    barrelSmokeTimer = 0;
    crosshairSpread = 0;
    turnSwayX = 0;
    turnSwayY = 0;
    freeAimX = 0;
    freeAimY = 0;
    freeAimVisX = 0;
    freeAimVisY = 0;
    freeAimVelX = 0;
    freeAimVelY = 0;
    freeAimIdleSec = 0;
    lastCrosshairFracX = 0.5;
    lastCrosshairFracY = 0.5;
    damageTiltRoll = 0;
    killFlashTimer = 0;
    landDipY = 0;
    shellCasings.length = 0;
    grenades = gameMode === 'training' ? 6 : 3;
    ammoByWeapon.ak = WEAPON_SPECS.ak.maxAmmo;
    ammoByWeapon.glock = WEAPON_SPECS.glock.maxAmmo;
    ammoByWeapon.sniper = WEAPON_SPECS.sniper.maxAmmo;
    ammoByWeapon.shotgun = WEAPON_SPECS.shotgun.maxAmmo;
    trainingHits = 0;
    trainingHeadshots = 0;
    trainingLastDamage = 0;
    trainingLastZone = null;
    populateWorldEntities();
  }

  // Kick off async photorealistic sprite sheet streaming with 4-tier auto quality profile
  const qualityProfile: QualityProfile2D = detectQualityProfile(
    initialOptics.graphicsQuality,
    initialOptics.resolutionPreset
  );
  const lowMem = qualityProfile.tier === 'LOW' || qualityProfile.tier === 'ULTRA_LOW';

  for (let i = 0; i < (gameMode === 'training' ? 0 : qualityProfile.rainCount); i++) {
    rainDrops.push({
      x: Math.random(),
      y: Math.random(),
      len: 10 + Math.random() * 14,
      speed: 1.45 + Math.random() * 0.75,
      alpha: 0.14 + Math.random() * 0.22,
    });
  }

  callbacks.onBootProgress({
    ready: false,
    hasError: false,
    percent: 10,
    stageLabel: `Inicializando streaming 2D (${qualityProfile.tier})...`,
    stages: {
      world: 'ready',
      audio: 'ready',
      enemies: 'loading',
      ak: 'loading',
      glock: 'loading',
      sniper: 'loading',
      shotgun: 'loading',
      tablet: 'ready',
      shaders: 'ready',
    },
  });

  void audio.whenSamplesPrefetched().catch(() => undefined);

  void loadDoomSpriteAtlas(
    lowMem,
    (percent, label) => {
      if (disposed) return;
      callbacks.onBootProgress({
        ready: false,
        hasError: false,
        percent: Math.min(98, percent),
        stageLabel: label,
        stages: {
          world: 'ready',
          audio: 'ready',
          enemies: percent >= 75 ? 'ready' : 'loading',
          ak: percent >= 90 ? 'ready' : 'loading',
          glock: percent >= 90 ? 'ready' : 'loading',
          sniper: percent >= 90 ? 'ready' : 'loading',
          shotgun: percent >= 90 ? 'ready' : 'loading',
          tablet: 'ready',
          shaders: 'ready',
        },
      });
    },
    qualityProfile
  ).then((loaded) => {
    if (disposed) return;
    atlas = loaded;
    rebuildFloorPixelCache();
    callbacks.onSoldierLoadState('ready');
    callbacks.onBootProgress({
      ready: true,
      hasError: false,
      percent: 100,
      stageLabel: `Motor 2D pronto (${loaded.qualityTier})!`,
      stages: {
        world: 'ready',
        audio: 'ready',
        enemies: 'ready',
        ak: 'ready',
        glock: 'ready',
        sniper: 'ready',
        shotgun: 'ready',
        tablet: 'ready',
        shaders: 'ready',
      },
    });
  });

  resetPlayerState();

  function spawnParticles(
    x: number,
    y: number,
    z: number,
    color: string,
    count: number,
    speed: number,
    size = 0.09
  ): void {
    const cap = optics.graphicsQuality === 'performance' ? 40 : 120;
    for (let i = 0; i < count; i++) {
      if (particles.length >= cap) particles.shift();
      particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * speed,
        vy: Math.random() * speed * 0.7 + 0.6,
        vz: (Math.random() - 0.5) * speed,
        color,
        size: size * (0.65 + Math.random() * 0.7),
        life: 0.32 + Math.random() * 0.42,
        maxLife: 0.74,
        gravity: 7.5,
      });
    }
  }

  function applyPlayerDamage(damage: number, fromX: number, fromZ: number): void {
    if (isDead || deathDisconnected) return;
    if (gameMode === 'training' && trainingCfg.playerHealthMode === 'infinite') {
      damageFlash = Math.max(damageFlash, 0.25);
      return;
    }
    playerHp = Math.max(0, playerHp - damage);
    damageFlash = Math.min(1, damageFlash + Math.max(0.35, damage / 65));
    screenShake = Math.min(1, screenShake + 0.38);
    hitDirAngle = Math.atan2(fromX - px, fromZ - pz);
    damageTiltRoll = (Math.sin(normalizeAngle(hitDirAngle - yaw)) >= 0 ? -1 : 1) * Math.min(0.11, 0.045 + damage * 0.0012);
    hitDirTimer = 0.9;
    audio.playPlayerHit();

    if (playerHp <= 0) {
      isDead = true;
      deathTimer = 0;
      isAiming = false;
      virtualFire = false;
      mouseFireDown = false;
      audio.playNpcAgonyGasp(0.2, true, { x: px, y: 1.0, z: pz });
    }
  }

  function getNearbyBenchWeapon(): WeaponId | null {
    if (gameMode !== 'training') return null;
    let best: WeaponId | null = null;
    let bestDist = 2.6;
    for (let i = 0; i < map.props.length; i++) {
      const p = map.props[i];
      if (p.kind !== 'bench' || !p.weaponId) continue;
      const d = Math.hypot(p.x - px, p.z - pz);
      if (d < bestDist) {
        bestDist = d;
        best = p.weaponId;
      }
    }
    return best;
  }

  function pickupBenchWeapon(): boolean {
    const w = getNearbyBenchWeapon();
    if (!w) return false;
    activeWeapon = w;
    equipProgress = 0;
    isReloading = false;
    reloadStage = 0;
    boltCycleTimer = 0;
    ammoByWeapon[w] = WEAPON_SPECS[w].maxAmmo;
    callbacks.onSelectWeapon(w);
    audio.playFlashlightClick();
    return true;
  }

  function triggerReload(): void {
    if (isDead || isReloading) return;
    const spec = WEAPON_SPECS[activeWeapon];
    if (ammoByWeapon[activeWeapon] >= spec.maxAmmo) return;
    isReloading = true;
    reloadTimer = spec.reloadSec;
    reloadStage = 1;
    isAiming = false;
    isInspectingWeapon = false;
    if (activeWeapon === 'ak') audio.playAkReloadStage('magOut');
    else if (activeWeapon === 'sniper') audio.playSniperReloadStage('magOut');
    else if (activeWeapon === 'glock') audio.playGlockReloadStage('magOut');
    else audio.playShotgunPumpStage('shellPick');
    reloadHandler?.();
  }

  function triggerGrenade(): boolean {
    if (isDead || isThrowingGrenade || grenades <= 0) return false;
    grenades -= 1;
    isThrowingGrenade = true;
    grenadeThrowTimer = 0.45;
    audio.playGrenadePinPull();
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    activeGrenades.push({
      x: px + sinY * 0.45,
      y: eyeHeight - 0.15,
      z: pz + cosY * 0.45,
      vx: sinY * 11.5,
      vy: 3.8 + pitch * 4.5,
      vz: cosY * 11.5,
      fuse: 2.3,
      bounced: false,
    });
    audio.playGrenadeThrow({ x: px, y: eyeHeight, z: pz });
    return grenadeHandler ? grenadeHandler() : true;
  }

  function pushGroundDecal(kind: 'blood' | 'crater', x: number, z: number, scale: number, alpha: number): void {
    const maxDecals = qualityProfile.maxCorpseCount + 14;
    if (groundDecals.length >= maxDecals) groundDecals.shift();
    groundDecals.push({ kind, x, z, scale, alpha });
  }

  function explodeGrenade(gx: number, gz: number): void {
    const dist = Math.hypot(gx - px, gz - pz);
    audio.playGrenadeExplosion({ x: gx, y: 0.3, z: gz }, dist, false);
    explosions.push({ x: gx, z: gz, life: 0.65, maxLife: 0.65 });
    pushGroundDecal('crater', gx, gz, 2.2, 0.88);
    spawnParticles(gx, 0.4, gz, '#ff9f2e', 24, 9.5, 0.24);
    spawnParticles(gx, 0.6, gz, '#3b352f', 20, 7.0, 0.32);

    const blastR = 7.5;
    if (dist < blastR) {
      const falloff = 1 - dist / blastR;
      screenShake = Math.min(1.4, screenShake + falloff * 1.15);
      if (gameMode !== 'multiplayer' && dist < 5.6) {
        applyPlayerDamage(Math.round(falloff * 95), gx, gz);
      }
    }

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.alive || a.team === 'ally') continue;
      const d = Math.hypot(a.x - gx, a.z - gz);
      if (d < blastR) {
        const dmg = Math.round((1 - d / blastR) * 185);
        damageActor(a, dmg, 'chest', gx, gz, false);
      }
    }
  }

  function damageActor(
    a: ActorEntity2D,
    damage: number,
    hitZone: PlayerHitZone,
    originX: number,
    originZ: number,
    isLocalShot: boolean
  ): void {
    if (!a.alive) return;

    if (a.team === 'ally' && isLocalShot) {
      friendlyFireTimer = 1.6;
      return;
    }

    if (a.team === 'remote' && isLocalShot) {
      multiplayerClientRef.current?.sendHit({
        targetId: a.id,
        weaponId: activeWeapon,
        hitZone,
        damage,
        ox: originX,
        oy: eyeHeight,
        oz: originZ,
        hx: a.x,
        hy: hitZone === 'head' ? 1.55 : 1.0,
        hz: a.z,
        headshot: hitZone === 'head',
        isHelmet: hitZone === 'head' && Math.random() < 0.25,
      });
    }

    if (isLocalShot) {
      hitMarkerTimer = 0.16;
      hitMarkerHeadshot = hitZone === 'head';
      if (hitZone === 'head') {
        audio.playHeadshot({ x: a.x, y: 1.55, z: a.z });
      }
      if (gameMode === 'training') {
        trainingHits += 1;
        if (hitZone === 'head') trainingHeadshots += 1;
        trainingLastDamage = damage;
        trainingLastZone = hitZone === 'head' ? 'CABEÇA' : hitZone === 'leg' ? 'PERNA' : 'TORSO';
      }
    }

    a.hitTimer = 0.22;
    spawnParticles(
      a.x,
      hitZone === 'head' ? 1.48 : a.stance === 'prone' ? 0.35 : 1.05,
      a.z,
      a.team === 'zombie' ? '#581212' : '#8b1616',
      hitZone === 'head' ? 12 : 7,
      4.5,
      0.08
    );

    if (a.team === 'remote') {
      // Wait for server authoritative hp/death
      return;
    }

    a.hp = Math.max(0, a.hp - damage);
    if (a.hp <= 0) {
      if (a.isTrainingBot && trainingCfg.botHealthMode === 'infinite') {
        a.hp = a.maxHp;
        return;
      }
      a.alive = false;
      a.stance = 'dead';
      a.deathTime = 0;
      a.impactSoundPlayed = false;
      const variants: ('back' | 'prone' | 'side')[] = ['back', 'prone', 'side'];
      a.deathVariant = variants[Math.floor(Math.random() * variants.length)];
      a.fallDir = Math.sin(normalizeAngle(Math.atan2(originX - a.x, originZ - a.z) - a.yaw)) >= 0 ? 1 : -1;
      corpseQueue.push(a);
      // Enforce configurable memory-safe corpse persistence cap (remove oldest only when cap exceeded)
      while (corpseQueue.length > qualityProfile.maxCorpseCount) {
        const oldest = corpseQueue.shift();
        if (oldest && !oldest.alive && !oldest.isTrainingBot) {
          const idx = actors.indexOf(oldest);
          if (idx >= 0) actors.splice(idx, 1);
        }
      }
      if (isLocalShot) {
        killFlashTimer = 0.28;
      }
      spawnParticles(a.x, 0.22, a.z, '#665b4c', 10, 3.6, 0.14);
      if (a.team === 'zombie') {
        zombieKills += 1;
      }
      audio.playNpcAgonyGasp(Math.hypot(a.x - px, a.z - pz), true, { x: a.x, y: 0.4, z: a.z });

      if (a.isTrainingBot) {
        // Auto respawn training bot after 2.4s (lets player observe full fall & corpse!)
        window.setTimeout(() => {
          if (disposed || !a) return;
          a.hp = a.maxHp;
          a.alive = true;
          a.stance = trainingCfg.botStance;
          a.hitTimer = 0;
          a.impactSoundPlayed = false;
        }, 2400);
      }
    }
  }

  function firePlayerWeapon(): void {
    if (isDead || isReloading || fireCooldown > 0) return;
    const spec = WEAPON_SPECS[activeWeapon];
    if (ammoByWeapon[activeWeapon] <= 0) {
      audio.playEmptyClick();
      fireCooldown = 0.22;
      triggerReload();
      return;
    }

    ammoByWeapon[activeWeapon] -= 1;
    fireCooldown = spec.fireIntervalSec;
    muzzleLightTimer = activeWeapon === 'shotgun' ? 0.09 : activeWeapon === 'sniper' ? 0.095 : 0.068;
    muzzleFlashSeed = Math.random() * 100;
    barrelSmokeTimer = Math.min(2.2, barrelSmokeTimer + (activeWeapon === 'shotgun' ? 1.1 : 0.45));
    recoilKick = Math.min(1.5, recoilKick + (activeWeapon === 'shotgun' ? 1.2 : activeWeapon === 'sniper' ? 1.35 : 0.95));
    recoilRollDir = Math.random() > 0.5 ? 1 : -1;
    recoilPitchVisual = Math.min(0.16, recoilPitchVisual + spec.recoilPitch * (isAiming ? 0.5 : 1));
    crosshairSpread = Math.min(1.8, crosshairSpread + (activeWeapon === 'shotgun' ? 1.1 : activeWeapon === 'sniper' ? 0.9 : 0.34));
    screenShake = Math.min(0.95, screenShake + (activeWeapon === 'shotgun' ? 0.42 : activeWeapon === 'sniper' ? 0.48 : 0.16));

    // Trigger authentic bolt/pump cycle animation right after firing Sniper/Shotgun
    if (activeWeapon === 'sniper' && ammoByWeapon.sniper > 0) {
      boltCycleTimer = 0.68;
      window.setTimeout(() => {
        if (!disposed && activeWeapon === 'sniper' && !isDead) {
          audio.playSniperBoltSlice();
        }
      }, 170);
    } else if (activeWeapon === 'shotgun' && ammoByWeapon.shotgun > 0) {
      boltCycleTimer = 0.48;
      window.setTimeout(() => {
        if (!disposed && activeWeapon === 'shotgun' && !isDead) {
          audio.playShotgunPumpStage('pumpBack');
          window.setTimeout(() => {
            if (!disposed && activeWeapon === 'shotgun' && !isDead) {
              audio.playShotgunPumpStage('pumpForward');
            }
          }, 150);
        }
      }, 140);
    }

    // Eject spinning brass casing or red 12GA shotgun hull!
    if (shellCasings.length < 18) {
      const isShotgun = activeWeapon === 'shotgun';
      const isSniper = activeWeapon === 'sniper';
      shellCasings.push({
        x: isAiming ? 0.54 : 0.66,
        y: isAiming ? 0.60 : 0.64,
        vx: (isShotgun ? 0.45 : 0.62) + Math.random() * 0.38,
        vy: -0.95 - Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 14),
        life: isSniper ? 0.9 : 0.72,
        maxLife: isSniper ? 0.9 : 0.72,
        color: isShotgun ? '#dc2626' : '#f5c542',
        isShotgun,
        bounced: false,
      });
      if (!isShotgun && !isSniper) {
        window.setTimeout(() => {
          if (!disposed) {
            audio.playShellCasingBounce(map.floorTheme === 'mud' ? 'mud' : 'concrete', 1.4);
          }
        }, 360 + Math.random() * 120);
      }
    }

    // Exact same real MP3 weapon audio!
    audio.playGunshot(activeWeapon, 0, { x: px, y: eyeHeight, z: pz });

    const leanOffsetX = Math.cos(yaw) * leanValue * 0.38;
    const leanOffsetZ = -Math.sin(yaw) * leanValue * 0.38;
    const ox = px + leanOffsetX;
    const oz = pz + leanOffsetZ;

    // Exact free-aim barrel trajectory so shots land where the loose bodycam weapon points!
    const { maxYaw, maxPitch } = getFreeAimLimits();
    const aimYaw = yaw + freeAimX * maxYaw;
    const aimPitch = pitch - freeAimY * maxPitch;
    const fwdX = Math.sin(aimYaw);
    const fwdZ = Math.cos(aimYaw);

    // Subtle upward barrel kick inside free-aim space on shot
    freeAimY = Math.max(-1, freeAimY - (isAiming ? 0.08 : 0.14));

    if (gameMode === 'multiplayer') {
      multiplayerClientRef.current?.sendFire(activeWeapon, ox, eyeHeight, oz, fwdX, aimPitch, fwdZ);
    }

    const spreadMult = isAiming ? 0.25 : isProne ? 0.55 : isCrouching ? 0.72 : 1.0;

    for (let pel = 0; pel < spec.pellets; pel++) {
      const rayAngle = aimYaw + (Math.random() - 0.5) * spec.spreadRad * 2 * spreadMult;
      const rdx = Math.sin(rayAngle);
      const rdz = Math.cos(rayAngle);

      // Step ray to find wall distance
      let wallDist = spec.rangeM;
      for (let d = 0.4; d < spec.rangeM; d += 0.35) {
        if (isWallAtWorld(map, ox + rdx * d, oz + rdz * d)) {
          wallDist = d;
          break;
        }
      }

      // Check steel training plates
      let hitSomething = false;
      let hitDist = wallDist;
      let hitActor: ActorEntity2D | null = null;
      let hitZone: PlayerHitZone = 'chest';
      let hitPlate: PlateTarget2D | null = null;

      for (let i = 0; i < plates.length; i++) {
        const pl = plates[i];
        if (pl.knockedDown) continue;
        const toX = pl.x - ox;
        const toZ = pl.z - oz;
        const proj = toX * rdx + toZ * rdz;
        if (proj <= 0.3 || proj >= hitDist) continue;
        const perp = Math.abs(toX * -rdz + toZ * rdx);
        if (perp < 0.44) {
          hitDist = proj;
          hitPlate = pl;
          hitActor = null;
          hitSomething = true;
        }
      }

      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (!a.alive) continue;
        const toX = a.x - ox;
        const toZ = a.z - oz;
        const proj = toX * rdx + toZ * rdz;
        if (proj <= 0.3 || proj >= hitDist) continue;
        const perp = Math.abs(toX * -rdz + toZ * rdx);
        const hitRadius = (a.stance === 'prone' ? 0.65 : 0.48) * a.scale;
        if (perp <= hitRadius) {
          // Estimate vertical hitzone from player pitch & stance
          const isProneTarget = a.stance === 'prone';
          if (isProneTarget || Math.abs(pitch) < 0.08) {
            hitZone = perp < hitRadius * 0.42 && pitch > -0.02 ? 'head' : 'chest';
          } else if (pitch > 0.08) {
            hitZone = 'head';
          } else {
            hitZone = 'leg';
          }
          hitDist = proj;
          hitActor = a;
          hitPlate = null;
          hitSomething = true;
        }
      }

      const endX = ox + rdx * hitDist;
      const endZ = oz + rdz * hitDist;
      tracers.push({
        x0: ox + rdx * 0.6,
        z0: oz + rdz * 0.6,
        x1: endX,
        z1: endZ,
        life: 0.06,
        color: activeWeapon === 'sniper' ? '#fff3b0' : '#ffd27a',
      });

      if (hitPlate) {
        hitPlate.knockedDown = true;
        hitPlate.respawnTimer = 2.6;
        hitPlate.hitFlash = 0.25;
        hitMarkerTimer = 0.14;
        hitMarkerHeadshot = false;
        trainingHits += 1;
        trainingLastDamage = spec.damage;
        trainingLastZone = 'PLACA';
        audio.playMaterialImpact('metal', hitDist, { x: hitPlate.x, y: 1.1, z: hitPlate.z });
        spawnParticles(hitPlate.x, 1.1, hitPlate.z, '#f7d58b', 6, 4.2, 0.07);
      } else if (hitActor) {
        const dmg = Math.round(
          spec.damage * (hitZone === 'head' ? spec.headshotMult : hitZone === 'leg' ? 0.65 : 1.0)
        );
        damageActor(hitActor, dmg, hitZone, ox, oz, true);
      } else if (!hitSomething && wallDist < spec.rangeM) {
        audio.playBulletImpact(false, false, wallDist, { x: endX, y: 1.2, z: endZ });
        spawnParticles(endX - rdx * 0.15, 1.15, endZ - rdz * 0.15, '#7a6c5a', 5, 3.4, 0.08);
      }
    }
  }

  function updateActors(dt: number): void {
    const canTrainingShoot = gameMode === 'training' && trainingCfg.botsShootBack;

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.alive) {
        a.deathTime += dt;
        continue;
      }
      if (a.hitTimer > 0) a.hitTimer = Math.max(0, a.hitTimer - dt);
      if (a.muzzleTimer > 0) a.muzzleTimer = Math.max(0, a.muzzleTimer - dt);
      if (a.fireCooldown > 0) a.fireCooldown = Math.max(0, a.fireCooldown - dt);

      // Track true frame-to-frame displacement for honest idle-vs-walking animation
      const prevAx = a.prevX ?? a.x;
      const prevAz = a.prevZ ?? a.z;

      // Remote player interpolation
      if (a.team === 'remote') {
        if (a.targetX !== undefined && a.targetZ !== undefined) {
          const blend = Math.min(1, dt * 14);
          a.x += (a.targetX - a.x) * blend;
          a.z += (a.targetZ - a.z) * blend;
        }
        if (a.targetYaw !== undefined) {
          a.yaw += normalizeAngle(a.targetYaw - a.yaw) * Math.min(1, dt * 14);
        }
        const remSpd = Math.hypot(a.x - prevAx, a.z - prevAz) / Math.max(0.001, dt);
        a.prevX = a.x;
        a.prevZ = a.z;
        if (remSpd > 0.35) {
          a.isMoving = true;
          a.moveHoldTimer = 0.16;
          a.bobPhase += dt * Math.min(10, remSpd * 2.2);
        } else {
          a.moveHoldTimer = Math.max(0, (a.moveHoldTimer ?? 0) - dt);
          a.isMoving = a.moveHoldTimer > 0;
        }
        continue;
      }

      // Zombie AI (Left 4 Dead style waves)
      if (a.team === 'zombie') {
        const dx = px - a.x;
        const dz = pz - a.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        a.yaw = Math.atan2(dx, dz);
        a.groanTimer -= dt;
        if (a.groanTimer <= 0 && dist < 24) {
          audio.playZombieGroan(dist, a.zombieVariant ?? 'walker', { x: a.x, y: 1.4, z: a.z });
          a.groanTimer = 4 + Math.random() * 6;
        }
        if (dist > 1.35) {
          const step = a.speed * dt;
          const res = resolveCircleWallCollision(
            map,
            a.x + (dx / dist) * step,
            a.z + (dz / dist) * step,
            0.38
          );
          a.x = res.x;
          a.z = res.z;
          const zSpd = Math.hypot(a.x - prevAx, a.z - prevAz) / Math.max(0.001, dt);
          a.prevX = a.x;
          a.prevZ = a.z;
          if (zSpd > 0.22) {
            a.isMoving = true;
            a.moveHoldTimer = 0.18;
            a.bobPhase += dt * (a.zombieVariant === 'runner' ? 12 : 6.5);
          } else {
            a.moveHoldTimer = Math.max(0, (a.moveHoldTimer ?? 0) - dt);
            a.isMoving = a.moveHoldTimer > 0;
          }
          a.stepTimer -= dt;
          if (a.stepTimer <= 0 && dist < 14 && a.isMoving) {
            audio.playNpcFootstep({
              worldPos: { x: a.x, y: 0, z: a.z },
              distanceM: dist,
              speedMs: a.speed,
              isLeft: Math.random() > 0.5,
            });
            a.stepTimer = a.zombieVariant === 'runner' ? 0.34 : 0.62;
          }
        } else if (!isDead && a.fireCooldown <= 0) {
          a.prevX = a.x;
          a.prevZ = a.z;
          a.isMoving = false;
          a.fireCooldown = a.zombieVariant === 'brute' ? 1.15 : 0.92;
          audio.playZombieClawHit();
          applyPlayerDamage(a.zombieVariant === 'brute' ? 28 : 14, a.x, a.z);
        } else {
          a.prevX = a.x;
          a.prevZ = a.z;
          a.isMoving = false;
        }
        continue;
      }

      // Find nearest hostile target for tactical soldiers & allies
      let tgtX = px;
      let tgtZ = pz;
      let hasTarget = a.team === 'enemy' && !isDead && (gameMode !== 'training' || canTrainingShoot);
      let minDist = Math.hypot(px - a.x, pz - a.z);

      if (a.team === 'enemy') {
        for (let j = 0; j < actors.length; j++) {
          const other = actors[j];
          if (!other.alive || other.team !== 'ally') continue;
          const d = Math.hypot(other.x - a.x, other.z - a.z);
          if (d < minDist) {
            minDist = d;
            tgtX = other.x;
            tgtZ = other.z;
            hasTarget = true;
          }
        }
      } else if (a.team === 'ally') {
        hasTarget = false;
        minDist = 999;
        for (let j = 0; j < actors.length; j++) {
          const other = actors[j];
          if (!other.alive || other.team !== 'enemy') continue;
          const d = Math.hypot(other.x - a.x, other.z - a.z);
          if (d < minDist) {
            minDist = d;
            tgtX = other.x;
            tgtZ = other.z;
            hasTarget = true;
          }
        }
      }

      if (!hasTarget) {
        a.prevX = a.x;
        a.prevZ = a.z;
        a.isMoving = false;
        continue;
      }

      const los = minDist < 42 && castLineOfSight2D(map, a.x, a.z, tgtX, tgtZ);
      const dx = tgtX - a.x;
      const dz = tgtZ - a.z;
      const desiredYaw = Math.atan2(dx, dz);
      a.yaw += normalizeAngle(desiredYaw - a.yaw) * Math.min(1, dt * 6.5);

      if (!a.isTrainingBot) {
        a.patrolTimer -= dt;
        if (a.patrolTimer <= 0) {
          a.patrolTimer = 1.6 + Math.random() * 2.2;
          a.strafeDir = -a.strafeDir;
        }
        const moveScale = a.stance === 'prone' ? 0.35 : a.stance === 'crouching' ? 0.72 : 1.0;
        let mvX = 0;
        let mvZ = 0;
        if (los && minDist < 16) {
          // Tactical side-strafe peek
          mvX = Math.cos(desiredYaw) * a.strafeDir * a.speed * 0.55 * moveScale;
          mvZ = -Math.sin(desiredYaw) * a.strafeDir * a.speed * 0.55 * moveScale;
        } else if (minDist > 12) {
          mvX = (dx / Math.max(0.01, minDist)) * a.speed * 0.7 * moveScale;
          mvZ = (dz / Math.max(0.01, minDist)) * a.speed * 0.7 * moveScale;
        }
        const res = resolveCircleWallCollision(map, a.x + mvX * dt, a.z + mvZ * dt, 0.38);
        a.x = res.x;
        a.z = res.z;
        const realSpd = Math.hypot(a.x - prevAx, a.z - prevAz) / Math.max(0.001, dt);
        a.prevX = a.x;
        a.prevZ = a.z;
        if (realSpd > 0.28) {
          a.isMoving = true;
          a.moveHoldTimer = 0.16;
          a.bobPhase += dt * Math.min(9, realSpd * 2.4 + 2.5);
        } else {
          a.moveHoldTimer = Math.max(0, (a.moveHoldTimer ?? 0) - dt);
          a.isMoving = a.moveHoldTimer > 0;
        }
      } else {
        a.prevX = a.x;
        a.prevZ = a.z;
        a.isMoving = false;
      }

      // Tick enemy/ally tactical reload animation before allowing next shot
      if (a.isReloading) {
        const dur = Math.max(0.8, a.reloadDuration ?? 2.0);
        a.reloadTimer = Math.max(0, (a.reloadTimer ?? 0) - dt);
        a.reloadFrac = Math.max(0, Math.min(0.999, 1 - a.reloadTimer / dur));
        if (a.reloadTimer <= 0) {
          a.isReloading = false;
          a.reloadFrac = 0;
          a.ammo = a.maxAmmo ?? 10;
          a.fireCooldown = 0.25 + Math.random() * 0.25;
        }
      }

      if (los && a.fireCooldown <= 0 && !a.isReloading) {
        const cap = a.maxAmmo ?? (a.team === 'enemy' ? 10 : 12);
        a.maxAmmo = cap;
        const curAmmo = (a.ammo ?? cap) - 1;
        a.ammo = curAmmo;
        if (curAmmo <= 0) {
          const reloadDur = 1.9 + Math.random() * 0.4;
          a.isReloading = true;
          a.reloadDuration = reloadDur;
          a.reloadTimer = reloadDur;
          a.reloadFrac = 0;
        }
        a.fireCooldown = a.team === 'enemy' ? 0.75 + Math.random() * 0.75 : 0.85 + Math.random() * 0.6;
        a.muzzleTimer = 0.08;
        const shotDist = Math.hypot(a.x - px, a.z - pz);
        audio.playGunshot(a.weaponId, shotDist, {
          x: a.x,
          y: 1.3,
          z: a.z,
        });
        tracers.push({
          x0: a.x,
          z0: a.z,
          x1: tgtX + (Math.random() - 0.5) * 0.6,
          z1: tgtZ + (Math.random() - 0.5) * 0.6,
          life: 0.07,
          color: '#ffb86c',
        });

        // Hit chance decreases with distance & player posture (crouch/prone reduces profile!)
        const postureDodge = isProne ? 0.42 : isCrouching ? 0.68 : 1.0;
        const hitChance = Math.max(0.08, (0.48 - minDist * 0.011) * postureDodge);
        if (tgtX === px && tgtZ === pz && a.team === 'enemy') {
          if (Math.random() < hitChance) {
            applyPlayerDamage(8 + Math.round(Math.random() * 7), a.x, a.z);
          } else {
            audio.playBulletPassBy({
              weapon: a.weaponId,
              missDist: 0.45,
              shotDist,
              cpaPos: { x: px, y: eyeHeight, z: pz },
              dir: { x: dx / Math.max(1, minDist), y: 0, z: dz / Math.max(1, minDist) },
            });
          }
        } else if (a.team === 'ally') {
          for (let j = 0; j < actors.length; j++) {
            const other = actors[j];
            if (other.alive && other.team === 'enemy' && Math.abs(other.x - tgtX) < 0.2) {
              if (Math.random() < 0.45) damageActor(other, 20, 'chest', a.x, a.z, false);
              break;
            }
          }
        } else {
          for (let j = 0; j < actors.length; j++) {
            const other = actors[j];
            if (other.alive && other.team === 'ally' && Math.abs(other.x - tgtX) < 0.2) {
              if (Math.random() < 0.35) damageActor(other, 14, 'chest', a.x, a.z, false);
              break;
            }
          }
        }
      }
    }

    // Check Zombie wave progression
    if (gameMode === 'zombies') {
      let aliveZ = 0;
      for (let i = 0; i < actors.length; i++) {
        if (actors[i].team === 'zombie' && actors[i].alive) aliveZ++;
      }
      if (aliveZ === 0) {
        if (zombieIntermissionTimer <= 0) {
          zombieIntermissionTimer = 5.0;
          zombieBossActive = false;
          audio.playWaveClear();
          playerHp = Math.min(playerMaxHp, playerHp + 40);
          ammoByWeapon.ak = WEAPON_SPECS.ak.maxAmmo;
          ammoByWeapon.glock = WEAPON_SPECS.glock.maxAmmo;
          ammoByWeapon.sniper = WEAPON_SPECS.sniper.maxAmmo;
          ammoByWeapon.shotgun = WEAPON_SPECS.shotgun.maxAmmo;
          grenades = Math.min(6, grenades + 1);
        } else {
          zombieIntermissionTimer -= dt;
          if (zombieIntermissionTimer <= 0) {
            zombieWave += 1;
            spawnWaveZombies(zombieWave);
          }
        }
      }
    }
  }

  function updateWorldSim(dt: number): void {
    elapsedSec += dt;
    if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
    if (muzzleLightTimer > 0) muzzleLightTimer = Math.max(0, muzzleLightTimer - dt);
    if (recoilKick > 0) recoilKick = Math.max(0, recoilKick - dt * 7.8);
    if (recoilPitchVisual > 0) recoilPitchVisual = Math.max(0, recoilPitchVisual - dt * 0.52);
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt * 1.9);
    if (hitDirTimer > 0) hitDirTimer = Math.max(0, hitDirTimer - dt);
    if (hitMarkerTimer > 0) hitMarkerTimer = Math.max(0, hitMarkerTimer - dt);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 2.8);
    if (friendlyFireTimer > 0) friendlyFireTimer = Math.max(0, friendlyFireTimer - dt);
    if (zombieWaveBannerTimer > 0) zombieWaveBannerTimer = Math.max(0, zombieWaveBannerTimer - dt);
    if (boltCycleTimer > 0) boltCycleTimer = Math.max(0, boltCycleTimer - dt);
    if (barrelSmokeTimer > 0) barrelSmokeTimer = Math.max(0, barrelSmokeTimer - dt);
    if (crosshairSpread > 0) crosshairSpread = Math.max(0, crosshairSpread - dt * 3.6);
    if (killFlashTimer > 0) killFlashTimer = Math.max(0, killFlashTimer - dt);
    if (landDipY > 0) landDipY = Math.max(0, landDipY - dt * 2.6);
    damageTiltRoll *= Math.max(0, 1 - dt * 7.5);
    turnSwayX *= Math.max(0, 1 - dt * 9.5);
    turnSwayY *= Math.max(0, 1 - dt * 9.5);

    // Bodycam free-aim spring simulation (weighty natural inertia + soft sprint auto-centering)
    freeAimIdleSec += dt;
    if (sprintBlend > 0.45 && freeAimIdleSec > 0.22) {
      freeAimX *= Math.max(0, 1 - dt * 3.2);
      freeAimY *= Math.max(0, 1 - dt * 3.2);
    }
    const springK = isAiming ? 220 : 145;
    const springD = isAiming ? 24 : 18.5;
    const accX = (freeAimX - freeAimVisX) * springK - freeAimVelX * springD;
    const accY = (freeAimY - freeAimVisY) * springK - freeAimVelY * springD;
    freeAimVelX += accX * dt;
    freeAimVelY += accY * dt;
    freeAimVisX = Math.max(-1.25, Math.min(1.25, freeAimVisX + freeAimVelX * dt));
    freeAimVisY = Math.max(-1.25, Math.min(1.25, freeAimVisY + freeAimVelY * dt));

    // Smooth ADS, equip draw, mag-check, and inspect transitions
    const targetAds = isAiming && !isDead && !isReloading && !isThrowingGrenade ? 1 : 0;
    adsBlend += (targetAds - adsBlend) * Math.min(1, dt * (activeWeapon === 'sniper' ? 9.5 : 13.5));
    if (equipProgress < 1) equipProgress = Math.min(1, equipProgress + dt * 3.4);
    magCheckBlend += ((isCheckingMag && !isReloading ? 1 : 0) - magCheckBlend) * Math.min(1, dt * 8);
    if (isInspectingWeapon && !isReloading && !isAiming) {
      inspectPhase += dt * 1.15;
      if (inspectPhase >= Math.PI * 2) {
        inspectPhase = 0;
        isInspectingWeapon = false;
      }
    } else {
      inspectPhase = 0;
    }

    // Update spinning shell casings
    for (let i = shellCasings.length - 1; i >= 0; i--) {
      const c = shellCasings[i];
      c.life -= dt;
      if (c.life <= 0) {
        shellCasings.splice(i, 1);
        continue;
      }
      c.vy += 3.8 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      if (c.y > 0.94 && !c.bounced) {
        c.bounced = true;
        c.y = 0.94;
        c.vy = -c.vy * 0.35;
        c.vx *= 0.65;
      }
    }

    // Drift atmospheric trench motes/ash particles
    for (let i = 0; i < ambientMotes.length; i++) {
      const m = ambientMotes[i];
      m.x += (m.speedX + Math.sin(elapsedSec * 0.8 + m.phase) * 0.008) * dt;
      m.y += m.speedY * dt;
      if (m.y > 1.02) {
        m.y = -0.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    // Update diagonal battlefield rain streaks
    for (let i = 0; i < rainDrops.length; i++) {
      const rd = rainDrops[i];
      rd.y += rd.speed * dt;
      rd.x -= rd.speed * 0.16 * dt;
      if (rd.y > 1.05) {
        rd.y = -0.05;
        rd.x = Math.random() * 1.15;
      }
    }

    // Trigger ground-contact impact sound + subtle blood decal when falling enemy slams ground
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.alive && !a.impactSoundPlayed && a.deathTime >= 0.60) {
        a.impactSoundPlayed = true;
        pushGroundDecal('blood', a.x, a.z, a.team === 'zombie' ? 1.15 : 0.92, 0.72);
        spawnParticles(a.x, 0.12, a.z, '#5c4e3d', 8, 2.8, 0.12);
        const dist = Math.hypot(a.x - px, a.z - pz);
        if (dist < 28) {
          audio.playNpcFootstep({
            worldPos: { x: a.x, y: 0, z: a.z },
            distanceM: Math.max(0.5, dist * 0.65),
            speedMs: 6.2,
            isLeft: true,
          });
        }
      }
    }

    if (isThrowingGrenade) {
      grenadeThrowTimer -= dt;
      if (grenadeThrowTimer <= 0) isThrowingGrenade = false;
    }

    // Multi-stage reload audio choreography
    if (isReloading) {
      const spec = WEAPON_SPECS[activeWeapon];
      reloadTimer -= dt;
      const frac = 1 - Math.max(0, reloadTimer) / spec.reloadSec;
      if (reloadStage === 1 && frac >= 0.45) {
        reloadStage = 2;
        if (activeWeapon === 'ak') audio.playAkReloadStage('magIn');
        else if (activeWeapon === 'sniper') audio.playSniperReloadStage('magIn');
        else if (activeWeapon === 'glock') audio.playGlockReloadStage('magIn');
        else audio.playShotgunPumpStage('shellIn');
      } else if (reloadStage === 2 && frac >= 0.78) {
        reloadStage = 3;
        if (activeWeapon === 'ak') audio.playAkReloadStage('boltRack');
        else if (activeWeapon === 'sniper') audio.playSniperBoltSlice();
        else if (activeWeapon === 'glock') audio.playGlockReloadStage('boltRack');
        else audio.playShotgunPumpStage('pumpBack');
      }
      if (reloadTimer <= 0) {
        isReloading = false;
        reloadStage = 0;
        if (activeWeapon === 'shotgun') {
          audio.playShotgunPumpStage('pumpForward');
        }
        ammoByWeapon[activeWeapon] = spec.maxAmmo;
      }
    }

    if (isDead) {
      deathTimer += dt;
      eyeHeight += (0.28 - eyeHeight) * Math.min(1, dt * 6);
      if (deathTimer >= 1.5 && gameMode !== 'multiplayer') {
        deathDisconnected = true;
      }
    }

    // Update steel target plates
    for (let i = 0; i < plates.length; i++) {
      const pl = plates[i];
      if (pl.hitFlash > 0) pl.hitFlash = Math.max(0, pl.hitFlash - dt);
      if (pl.knockedDown) {
        pl.respawnTimer -= dt;
        if (pl.respawnTimer <= 0) pl.knockedDown = false;
      }
    }

    // Update grenades
    for (let i = activeGrenades.length - 1; i >= 0; i--) {
      const g = activeGrenades[i];
      g.fuse -= dt;
      g.vy -= 14.5 * dt;
      const nx = g.x + g.vx * dt;
      const nz = g.z + g.vz * dt;
      if (isWallAtWorld(map, nx, g.z)) {
        g.vx = -g.vx * 0.45;
        audio.playGrenadeBounce({ x: g.x, y: g.y, z: g.z }, 4, true);
      } else {
        g.x = nx;
      }
      if (isWallAtWorld(map, g.x, nz)) {
        g.vz = -g.vz * 0.45;
        audio.playGrenadeBounce({ x: g.x, y: g.y, z: g.z }, 4, true);
      } else {
        g.z = nz;
      }
      g.y += g.vy * dt;
      if (g.y < 0.14) {
        g.y = 0.14;
        if (Math.abs(g.vy) > 1.2) {
          g.vy = -g.vy * 0.36;
          g.vx *= 0.65;
          g.vz *= 0.65;
          if (!g.bounced) {
            g.bounced = true;
            audio.playGrenadeCallout({ x: g.x, y: g.y, z: g.z }, Math.hypot(g.x - px, g.z - pz));
          }
          audio.playGrenadeBounce({ x: g.x, y: g.y, z: g.z }, Math.abs(g.vy), false);
        } else {
          g.vy = 0;
          g.vx *= 0.85;
          g.vz *= 0.85;
        }
      }
      if (g.fuse <= 0) {
        explodeGrenade(g.x, g.z);
        activeGrenades.splice(i, 1);
      }
    }

    // Update particles, tracers, explosions
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
    }
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) tracers.splice(i, 1);
    }
    for (let i = explosions.length - 1; i >= 0; i--) {
      explosions[i].life -= dt;
      if (explosions[i].life <= 0) explosions.splice(i, 1);
    }

    // Player locomotion (only when unlocked menu closed & alive)
    if (!isDead && isLocked && !isMenuOpen) {
      // Poll USB / PS2 Gamepad
      let gpMoveX = 0;
      let gpMoveY = 0;
      let gpSprint = false;
      let gpFire = false;
      let gpLean = 0;
      if (controls.gamepadEnabled) {
        const pads = getTargetGamepads(controls.gamepadIndex);
        if (pads.length > 0) {
          const dz = controls.sensitivity.gamepadDeadzone;
          gpMoveX =
            readPadsBindingStrength(pads, controls.gamepadBindings.moveRight, dz) -
            readPadsBindingStrength(pads, controls.gamepadBindings.moveLeft, dz);
          gpMoveY =
            readPadsBindingStrength(pads, controls.gamepadBindings.moveForward, dz) -
            readPadsBindingStrength(pads, controls.gamepadBindings.moveBackward, dz);
          const lookX =
            readPadsBindingStrength(pads, controls.gamepadBindings.lookRight, dz) -
            readPadsBindingStrength(pads, controls.gamepadBindings.lookLeft, dz);
          const lookY =
            readPadsBindingStrength(pads, controls.gamepadBindings.lookDown, dz) -
            readPadsBindingStrength(pads, controls.gamepadBindings.lookUp, dz);
          const sens = isAiming
            ? controls.sensitivity.gamepadAds
            : controls.sensitivity.gamepadNormal;
          const gpDYaw = lookX * sens * 2.5 * dt;
          const gpDPitch = -lookY * sens * 1.4 * dt * (controls.sensitivity.gamepadInvertY ? -1 : 1);
          applyBodycamLook(gpDYaw, gpDPitch);
          gpSprint = isPadsBindingActive(pads, controls.gamepadBindings.sprint);
          gpFire = isPadsBindingActive(pads, controls.gamepadBindings.fire);
          isAiming = isPadsBindingActive(pads, controls.gamepadBindings.aim);
          gpLean =
            (isPadsBindingActive(pads, controls.gamepadBindings.leanRight) ? 1 : 0) -
            (isPadsBindingActive(pads, controls.gamepadBindings.leanLeft) ? 1 : 0);

          const pW = isPadsBindingActive(pads, controls.gamepadBindings.switchWeapon);
          if (pW && !gamepadPrevWeapon) callbacks.onToggleWeapon();
          gamepadPrevWeapon = pW;

          const pF = isPadsBindingActive(pads, controls.gamepadBindings.flashlight);
          if (pF && !gamepadPrevFlash) {
            flashlightOn = !flashlightOn;
            audio.playFlashlightClick();
          }
          gamepadPrevFlash = pF;

          const pC = isPadsBindingActive(pads, controls.gamepadBindings.crouch);
          if (pC && !gamepadPrevCrouch) controller.triggerCrouchOrSlide();
          gamepadPrevCrouch = pC;

          const pP = isPadsBindingActive(pads, controls.gamepadBindings.prone);
          if (pP && !gamepadPrevProne) controller.triggerProne();
          gamepadPrevProne = pP;

          const pJ = isPadsBindingActive(pads, controls.gamepadBindings.jump);
          if (pJ && !gamepadPrevJump) controller.triggerJump();
          gamepadPrevJump = pJ;

          const pR = isPadsBindingActive(pads, controls.gamepadBindings.reload);
          if (pR && !gamepadPrevReload) triggerReload();
          gamepadPrevReload = pR;

          const pPa = isPadsBindingActive(pads, controls.gamepadBindings.pause);
          if (pPa && !gamepadPrevPause) callbacks.onOpenMenu();
          gamepadPrevPause = pPa;
        }
      }

      const kb = controls.keyBindings;
      let moveFwd = (keys.has(kb.moveForward) ? 1 : 0) - (keys.has(kb.moveBackward) ? 1 : 0);
      let moveRight = (keys.has(kb.moveRight) ? 1 : 0) - (keys.has(kb.moveLeft) ? 1 : 0);
      moveFwd += virtualInput.moveY + gpMoveY;
      moveRight += virtualInput.moveX + gpMoveX;
      const mag = Math.hypot(moveFwd, moveRight);
      if (mag > 1) {
        moveFwd /= mag;
        moveRight /= mag;
      }

      const wantsSprint = (keys.has(kb.sprint) || virtualInput.sprint || gpSprint) && moveFwd > 0.35 && !isAiming && !isCrouching && !isProne && stamina > 8;
      sprintBlend += ((wantsSprint ? 1 : 0) - sprintBlend) * Math.min(1, dt * 8.5);
      const wantsSlow = keys.has(kb.slowWalk);

      const kbLean = (keys.has(kb.leanRight) ? 1 : 0) - (keys.has(kb.leanLeft) ? 1 : 0);
      targetLean = Math.max(-1, Math.min(1, kbLean || virtualLean || gpLean));
      leanValue += (targetLean - leanValue) * Math.min(1, dt * 11);

      let maxSpeed = isProne ? 1.45 : isCrouching ? 2.55 : wantsSlow ? 2.4 : wantsSprint ? 6.6 : 4.2;
      if (isAiming) maxSpeed *= 0.65;

      let vx = (Math.sin(yaw) * moveFwd + Math.cos(yaw) * moveRight) * maxSpeed;
      let vz = (Math.cos(yaw) * moveFwd - Math.sin(yaw) * moveRight) * maxSpeed;

      if (slideTimer > 0) {
        slideTimer -= dt;
        const slideSpeed = 7.4 * (slideTimer / 0.55);
        vx = slideDirX * slideSpeed;
        vz = slideDirZ * slideSpeed;
      }

      const col = resolveCircleWallCollision(map, px + vx * dt, pz + vz * dt, 0.42);
      const moved = Math.hypot(col.x - px, col.z - pz);
      px = col.x;
      pz = col.z;
      distanceTraveled += moved;
      speedMs = dt > 0.0001 ? moved / dt : 0;

      // Vertical jump physics
      if (py > 0 || vy !== 0) {
        vy -= 17.5 * dt;
        py += vy * dt;
        if (py <= 0) {
          if (vy < -3) {
            audio.playLanding(Math.abs(vy));
            landDipY = Math.min(1, Math.abs(vy) / 9);
            spawnParticles(px, 0.08, pz, '#5c5243', 5, 2.2, 0.12);
          }
          py = 0;
          vy = 0;
        }
      }

      // Smooth eye height for standing / crouching / prone / slide
      const targetEye = isProne ? 0.52 : isCrouching || slideTimer > 0 ? 1.04 : 1.62;
      eyeHeight += (targetEye - eyeHeight) * Math.min(1, dt * 10);

      // Head bob & footsteps using real audio!
      if (speedMs > 0.4 && py <= 0.02) {
        headBobPhase += dt * (wantsSprint ? 13.5 : isProne ? 5.2 : 9.2);
        const half = Math.floor(headBobPhase / Math.PI);
        if (half !== lastStepHalf) {
          lastStepHalf = half;
          if (isProne) {
            audio.playProneCrawl(0.8, half % 2 === 0, map.floorTheme === 'mud' ? 'mud' : 'wood');
          } else {
            audio.playFootstep(
              wantsSprint ? 1.0 : isCrouching ? 0.45 : 0.72,
              half % 2 === 0,
              map.floorTheme === 'mud' ? 'mud' : 'wood',
              speedMs
            );
          }
        }
      }

      // Stamina
      if (wantsSprint && speedMs > 3.5) {
        stamina = Math.max(0, stamina - dt * 18);
      } else {
        stamina = Math.min(100, stamina + dt * 16);
      }

      currentStance =
        py > 0.06
          ? 'AIRBORNE'
          : slideTimer > 0
            ? 'SLIDE'
            : isProne
              ? speedMs > 0.25
                ? 'CRAWL'
                : 'PRONE'
              : isCrouching
                ? 'CROUCH'
                : wantsSprint && speedMs > 3.5
                  ? 'SPRINT'
                  : wantsSlow && speedMs > 0.2
                    ? 'TACTICAL'
                    : speedMs > 0.35
                      ? 'WALK'
                      : 'IDLE';

      // Trigger firing
      const spec = WEAPON_SPECS[activeWeapon];
      const wantsFireNow = mouseFireDown || virtualFire || gpFire;
      if (wantsFireNow) {
        if (spec.auto || !semiShotConsumed) {
          firePlayerWeapon();
          semiShotConsumed = true;
        }
      } else {
        semiShotConsumed = false;
      }
      if (bufferedShotTap) {
        bufferedShotTap = false;
        firePlayerWeapon();
      }
    }

    // Update Web Audio 3D listener basis
    audio.updateListener(
      { x: px, y: eyeHeight + py, z: pz },
      { x: Math.sin(yaw), y: pitch * 0.4, z: Math.cos(yaw) },
      { x: 0, y: 1, z: 0 }
    );

    updateActors(dt);

    // Sync local player state to WebSocket multiplayer server (~20 Hz)
    if (gameMode === 'multiplayer' && multiplayerClientRef.current) {
      mpSyncTimer += dt;
      if (mpSyncTimer >= 0.05) {
        mpSyncTimer = 0;
        const syncLimits = getFreeAimLimits();
        multiplayerClientRef.current.sendPoseState({
          x: px,
          y: py,
          z: pz,
          yaw,
          pitch,
          freeAimYaw: freeAimX * syncLimits.maxYaw,
          freeAimPitch: -freeAimY * syncLimits.maxPitch,
          fwdSpeed: speedMs,
          strafeSpeed: 0,
          speedMs,
          stridePhase: headBobPhase,
          crawlDirFwd: isProne ? 1 : 0,
          crawlDirStrafe: 0,
          isCrouching,
          isProne,
          isCrawling: isProne && speedMs > 0.2,
          proneBlend: isProne ? 1 : 0,
          isSliding: slideTimer > 0,
          isAirborne: py > 0.06,
          leanValue,
          isAiming,
          flashlightOn,
          weaponId: activeWeapon,
          tacticalDevice: optics.tacticalDevice,
          isReloading,
          isInspecting: isInspectingWeapon,
          isMagChecking: isCheckingMag,
          isSlidePulling: false,
          reloadFrac: isReloading ? 1 - reloadTimer / WEAPON_SPECS[activeWeapon].reloadSec : 0,
          slidePullFrac: 0,
        });
      }
    }

    // Periodic UI telemetry snapshot (low rate to keep React super lightweight)
    telemetryTimer += dt;
    if (telemetryTimer >= 0.1) {
      telemetryTimer = 0;
      let enemiesRem = 0;
      let alliesRem = 0;
      for (let i = 0; i < actors.length; i++) {
        if (!actors[i].alive) continue;
        if (actors[i].team === 'enemy' || actors[i].team === 'zombie') enemiesRem++;
        else if (actors[i].team === 'ally') alliesRem++;
      }
      callbacks.onTelemetry({
        fps: currentFps,
        drawCalls: 1,
        activeMeshes: actors.length + plates.length,
        speedMs,
        stance: currentStance,
        stamina,
        leanAmount: leanValue,
        flashlightOn,
        altitude: py,
        headingDeg: Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360),
        distanceTraveled,
        isCrouching,
        isProne,
        isCrawling: isProne && speedMs > 0.2,
        ammo: ammoByWeapon[activeWeapon],
        maxAmmo: WEAPON_SPECS[activeWeapon].maxAmmo,
        magAmmo: Math.max(0, ammoByWeapon[activeWeapon] - 1),
        chambered: ammoByWeapon[activeWeapon] > 0,
        isReloading,
        isCheckingMag,
        isInspectingWeapon,
        isAiming,
        playerHp,
        isDead,
        deathDisconnected,
        friendlyFireTimer,
        enemiesRemaining: enemiesRem,
        alliesRemaining: alliesRem,
        grenades,
        isThrowingGrenade,
        nearbyBenchWeapon: getNearbyBenchWeapon(),
        trainingHits,
        trainingHeadshots,
        trainingLastDamage,
        trainingLastZone,
        trainingMaxHp: playerMaxHp,
        zombieWave,
        zombiesRemainingInWave: enemiesRem,
        zombieKills,
        zombieHordeActive: gameMode === 'zombies' && enemiesRem > 0,
        zombieIntermissionSec: Math.ceil(Math.max(0, zombieIntermissionTimer)),
        zombieBossActive,
        zombieWaveBannerTimer,
      });
    }
  }

  function renderScene2D(): void {
    if (!ctx || !offCtx) return;

    const viewW = Math.max(1, canvas.clientWidth || window.innerWidth || 640);
    const viewH = Math.max(1, canvas.clientHeight || window.innerHeight || 360);
    if (canvas.width !== viewW || canvas.height !== viewH) {
      canvas.width = viewW;
      canvas.height = viewH;
    }

    const bufSize = getRenderBufferSize(
      optics.resolutionPreset,
      optics.graphicsQuality,
      viewW,
      viewH
    );
    if (offCanvas.width !== bufSize.w || offCanvas.height !== bufSize.h) {
      offCanvas.width = bufSize.w;
      offCanvas.height = bufSize.h;
    }

    const W = offCanvas.width;
    const H = offCanvas.height;
    const halfW = W * 0.5;
    const spec = WEAPON_SPECS[activeWeapon];
    const baseFov = (optics.fovDegrees * Math.PI) / 180;
    const smoothZoom = 1 + (spec.adsZoom - 1) * adsBlend;
    const fovRad = baseFov / smoothZoom;
    const focalLen = halfW / Math.tan(fovRad * 0.5);

    // Subtle bodycam breathing, stride bob, landing dip & shake
    const breathY = Math.sin(elapsedSec * 1.9) * (isAiming ? 0.55 : 1.15);
    const bobY =
      speedMs > 0.35 && py <= 0.05
        ? Math.sin(headBobPhase * 2) * (isAiming ? 1.8 : 5.5 + sprintBlend * 3.2)
        : 0;
    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 11 : 0;
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 8 : 0;

    // Eye height + pitch offset for Doom/Build-style pseudo-3D vertical look
    const horizon = Math.round(
      H * 0.5 +
        pitch * H * 0.52 +
        bobY +
        breathY +
        landDipY * 9 +
        shakeY -
        recoilPitchVisual * H * 0.44
    );
    const eyeBias = (eyeHeight + py - 1.55) / 1.55; // shift wall verticals nicely on crouch/prone/jump!

    // Camera position with lean side-peek
    const leanOffX = Math.cos(yaw) * leanValue * 0.42;
    const leanOffZ = -Math.sin(yaw) * leanValue * 0.42;
    const camX = px + leanOffX;
    const camZ = pz + leanOffZ;

    // Lighting preset colors
    const isNight = optics.lightingPreset === 'night';
    const isDusk = optics.lightingPreset === 'dusk';
    const isIR = optics.irNightMode;
    const fogColor = isIR
      ? 'rgb(8,26,14)'
      : isNight
        ? 'rgb(10,14,22)'
        : isDusk
          ? 'rgb(52,38,32)'
          : 'rgb(54,60,64)';
    const fogRGB = isIR
      ? [8, 26, 14]
      : isNight
        ? [10, 14, 22]
        : isDusk
          ? [52, 38, 32]
          : [54, 60, 64];
    const maxFogDist = isIR ? 38 : isNight ? (flashlightOn ? 30 : 18) : 44;

    // 1. SKY PANORAMA (seamless horizontal wrap based on player yaw!)
    if (atlas.skyCanvas) {
      const skyH = Math.max(20, horizon + 12);
      const wrapW = atlas.skyCanvas.width;
      const yawFrac = ((((yaw / (Math.PI * 2)) % 1) + 1) % 1);
      const sx = Math.floor(yawFrac * wrapW);
      const drawW = Math.min(wrapW - sx, Math.round(wrapW * (fovRad / (Math.PI * 2))));
      const firstScreenW = Math.round((drawW / (wrapW * (fovRad / (Math.PI * 2)))) * W);

      offCtx.drawImage(atlas.skyCanvas, sx, 0, drawW, atlas.skyCanvas.height, 0, 0, firstScreenW, skyH);
      if (firstScreenW < W) {
        const remW = W - firstScreenW;
        const remSrcW = Math.max(1, Math.round(wrapW * (fovRad / (Math.PI * 2)) - drawW));
        offCtx.drawImage(
          atlas.skyCanvas,
          0,
          0,
          remSrcW,
          atlas.skyCanvas.height,
          firstScreenW,
          0,
          remW + 1,
          skyH
        );
      }

      if (isDusk) {
        offCtx.fillStyle = 'rgba(130,60,24,0.34)';
        offCtx.fillRect(0, 0, W, skyH);
      } else if (isNight && !isIR) {
        offCtx.fillStyle = 'rgba(4,8,20,0.72)';
        offCtx.fillRect(0, 0, W, skyH);
      } else if (isIR) {
        offCtx.fillStyle = 'rgba(16,80,32,0.52)';
        offCtx.fillRect(0, 0, W, skyH);
      }
    } else {
      offCtx.fillStyle = fogColor;
      offCtx.fillRect(0, 0, W, Math.max(0, horizon + 2));
    }

    // 1.5. DISTANT SHATTERED BATTLEFIELD FOREST TREELINE (seamless parallax horizon layer!)
    if (atlas.envFx?.treeLine && gameMode !== 'training') {
      const tl = atlas.envFx.treeLine.canvas;
      const tlH = Math.max(26, Math.round(H * 0.24));
      const tlW = Math.max(120, Math.round(tlH * (tl.width / Math.max(1, tl.height))));
      const yawOff = (((yaw * 0.85) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const shift = Math.round((yawOff / (Math.PI * 2)) * tlW * 2) % tlW;
      offCtx.save();
      offCtx.globalAlpha = isNight && !isIR ? 0.42 : 0.72;
      for (let tx = -shift; tx < W + tlW; tx += tlW) {
        offCtx.drawImage(tl, tx + shakeX * 0.25, horizon - tlH + 10, tlW + 2, tlH);
      }
      offCtx.restore();
    }

    // Shared camera basis vectors (used by both perspective floor casting and DDA wall raycaster)
    const dirX = Math.sin(yaw);
    const dirZ = Math.cos(yaw);
    const planeLen = Math.tan(fovRad * 0.5);
    const planeX = Math.cos(yaw) * planeLen;
    const planeZ = -Math.sin(yaw) * planeLen;

    const cs = map.cellSize;
    const camGridX = (camX - map.originX) / cs;
    const camGridZ = (camZ - map.originZ) / cs;

    const flashActive = optics.tacticalDevice === 'flashlight' && flashlightOn;
    const muzzleBoost = muzzleLightTimer > 0 ? 0.35 : 0;

    // 2. GROUND (true world-locked Doom-style perspective floor casting — zero swimming, zero row-swapping!)
    const floorStartY = Math.max(0, Math.min(H, horizon + 1));
    const floorGrad = offCtx.createLinearGradient(0, Math.max(0, horizon), 0, H);
    if (isIR) {
      floorGrad.addColorStop(0, '#0a1f10');
      floorGrad.addColorStop(1, '#1c4f28');
    } else if (map.floorTheme === 'concrete') {
      floorGrad.addColorStop(0, isNight ? '#161a1f' : '#3d4143');
      floorGrad.addColorStop(1, isNight ? '#212529' : '#252728');
    } else {
      floorGrad.addColorStop(0, isNight ? '#10100f' : '#2f2b25');
      floorGrad.addColorStop(0.35, isNight ? '#151310' : '#28221b');
      floorGrad.addColorStop(1, isNight ? '#0c0b09' : '#181410');
    }
    offCtx.fillStyle = floorGrad;
    offCtx.fillRect(0, Math.max(0, horizon), W, H - Math.max(0, horizon));

    if (floorPixelSets.length === 4 && floorStartY < H) {
      if (!floorImgData || floorImgW !== W || floorImgH !== H) {
        floorImgData = offCtx.createImageData(W, H);
        floorImgW = W;
        floorImgH = H;
      }

      const fData = floorImgData.data;
      const fogR = fogRGB[0];
      const fogG = fogRGB[1];
      const fogB = fogRGB[2];
      const rayDirX0 = dirX - planeX;
      const rayDirZ0 = dirZ - planeZ;
      const rayDirX1 = dirX + planeX;
      const rayDirZ1 = dirZ + planeZ;
      const raySpanX = rayDirX1 - rayDirX0;
      const raySpanZ = rayDirZ1 - rayDirZ0;
      const invW = 1 / W;
      const camHeightM = Math.max(0.25, eyeHeight + py);
      const heightFocal = camHeightM * focalLen;
      const fStep = qualityProfile.tier === 'ULTRA_LOW' || optics.graphicsQuality === 'performance' ? 2 : 1;
      const isConcreteFloor = map.floorTheme === 'concrete';
      const f0 = floorPixelSets[0];
      const f1 = floorPixelSets[1];
      const f2 = floorPixelSets[2];
      const f3 = floorPixelSets[3];
      const farCutDist = maxFogDist * 1.15;

      // Exact per-pixel world-space floor raycast matching wall bottoms (footY = horizon + (eyeHeight + py) * focalLen / dist)
      for (let y = floorStartY; y < H; y += fStep) {
        const p = y - horizon;
        const rowDist = heightFocal / (p < 0.5 ? 0.5 : p);

        if (rowDist >= farCutDist) {
          // Far horizon rows blend solidly into fog color for zero distant moire shimmer
          const rowOff = y * W * 4;
          const rowOff2 = y + 1 < H ? (y + 1) * W * 4 : -1;
          for (let x = 0; x < W; x += fStep) {
            const idx = rowOff + x * 4;
            fData[idx] = fogR;
            fData[idx + 1] = fogG;
            fData[idx + 2] = fogB;
            fData[idx + 3] = 255;
            if (fStep === 2) {
              if (x + 1 < W) {
                fData[idx + 4] = fogR;
                fData[idx + 5] = fogG;
                fData[idx + 6] = fogB;
                fData[idx + 7] = 255;
              }
              if (rowOff2 >= 0) {
                const idx2 = rowOff2 + x * 4;
                fData[idx2] = fogR;
                fData[idx2 + 1] = fogG;
                fData[idx2 + 2] = fogB;
                fData[idx2 + 3] = 255;
                if (x + 1 < W) {
                  fData[idx2 + 4] = fogR;
                  fData[idx2 + 5] = fogG;
                  fData[idx2 + 6] = fogB;
                  fData[idx2 + 7] = 255;
                }
              }
            }
          }
          continue;
        }

        const stepGx = (rowDist * raySpanX * invW * fStep) / cs;
        const stepGz = (rowDist * raySpanZ * invW * fStep) / cs;
        let gx = camGridX + (rowDist * rayDirX0) / cs;
        let gz = camGridZ + (rowDist * rayDirZ0) / cs;

        let baseFog = rowDist / maxFogDist;
        if (baseFog > 0.94) baseFog = 0.94;
        else if (baseFog < 0) baseFog = 0;

        if (muzzleBoost > 0 && rowDist < 18) {
          baseFog = Math.max(0, baseFog - muzzleBoost * (1 - rowDist / 18));
        }
        if (isNight && !isIR && !flashActive) {
          baseFog = Math.min(0.95, baseFog + 0.42);
        } else if (isIR) {
          baseFog = Math.max(0.08, baseFog * 0.62);
        }
        const flashReach = flashActive && rowDist < 26 ? 1 - rowDist / 26 : 0;

        let cachedCol = -999999;
        let cachedRow = -999999;
        let tileData = f3;

        const rowOff = y * W * 4;
        const rowOff2 = fStep === 2 && y + 1 < H ? (y + 1) * W * 4 : -1;

        for (let x = 0; x < W; x += fStep) {
          const cellC = Math.floor(gx);
          const cellR = Math.floor(gz);

          if (!isConcreteFloor && (cellC !== cachedCol || cellR !== cachedRow)) {
            cachedCol = cellC;
            cachedRow = cellR;
            const vIdx = getFloorVariantAtCell(map, cellC, cellR);
            tileData = vIdx === 0 ? f0 : vIdx === 1 ? f1 : vIdx === 2 ? f2 : f3;
          }

          const tx = Math.floor((gx - cellC) * 64) & 63;
          const ty = Math.floor((gz - cellR) * 64) & 63;
          const srcIdx = ((ty << 6) | tx) << 2;

          let fogAmt = baseFog;
          if (flashReach > 0) {
            const camX = x * invW * 2 - 1;
            const cone = 1 - Math.abs(camX) * 2.15;
            if (cone > 0) {
              fogAmt -= cone * flashReach * 0.72;
              if (fogAmt < 0) fogAmt = 0;
            }
          }
          const invFog = 1 - fogAmt;
          const r = tileData[srcIdx] * invFog + fogR * fogAmt;
          const g = tileData[srcIdx + 1] * invFog + fogG * fogAmt;
          const b = tileData[srcIdx + 2] * invFog + fogB * fogAmt;

          const dstIdx = rowOff + x * 4;
          fData[dstIdx] = r;
          fData[dstIdx + 1] = g;
          fData[dstIdx + 2] = b;
          fData[dstIdx + 3] = 255;

          if (fStep === 2) {
            if (x + 1 < W) {
              fData[dstIdx + 4] = r;
              fData[dstIdx + 5] = g;
              fData[dstIdx + 6] = b;
              fData[dstIdx + 7] = 255;
            }
            if (rowOff2 >= 0) {
              const dstIdx2 = rowOff2 + x * 4;
              fData[dstIdx2] = r;
              fData[dstIdx2 + 1] = g;
              fData[dstIdx2 + 2] = b;
              fData[dstIdx2 + 3] = 255;
              if (x + 1 < W) {
                fData[dstIdx2 + 4] = r;
                fData[dstIdx2 + 5] = g;
                fData[dstIdx2 + 6] = b;
                fData[dstIdx2 + 7] = 255;
              }
            }
          }

          gx += stepGx;
          gz += stepGz;
        }
      }

      offCtx.putImageData(
        floorImgData,
        Math.round(shakeX),
        0,
        0,
        floorStartY,
        W,
        H - floorStartY
      );
    }

    // 3. RAYCASTED PHOTOREALISTIC WALLS (DDA algorithm — blazing fast!)
    // Column stride: 1px for crisp quality, 2px for ultra-fast performance mode (like Doom low detail!)
    const colStride = optics.graphicsQuality === 'performance' ? 2 : 1;

    for (let x = 0; x < W; x += colStride) {
      const cameraX = (2 * x) / W - 1;
      const rayDirX = dirX + planeX * cameraX;
      const rayDirZ = dirZ + planeZ * cameraX;

      let mapX = Math.floor(camGridX);
      let mapZ = Math.floor(camGridZ);

      const deltaDistX = rayDirX === 0 ? 1e20 : Math.abs(1 / rayDirX);
      const deltaDistZ = rayDirZ === 0 ? 1e20 : Math.abs(1 / rayDirZ);

      let stepX = 0;
      let stepZ = 0;
      let sideDistX = 0;
      let sideDistZ = 0;

      if (rayDirX < 0) {
        stepX = -1;
        sideDistX = (camGridX - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - camGridX) * deltaDistX;
      }
      if (rayDirZ < 0) {
        stepZ = -1;
        sideDistZ = (camGridZ - mapZ) * deltaDistZ;
      } else {
        stepZ = 1;
        sideDistZ = (mapZ + 1.0 - camGridZ) * deltaDistZ;
      }

      let hit = 0;
      let side = 0;
      let tile = 1;
      let steps = 0;
      while (hit === 0 && steps < 38) {
        steps++;
        if (sideDistX < sideDistZ) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistZ += deltaDistZ;
          mapZ += stepZ;
          side = 1;
        }
        if (mapX < 0 || mapZ < 0 || mapX >= map.width || mapZ >= map.height) {
          hit = 1;
          tile = 3;
          break;
        }
        const tv = map.tiles[mapZ * map.width + mapX];
        if (tv > 0) {
          hit = 1;
          tile = tv;
        }
      }

      const perpGridDist = side === 0 ? sideDistX - deltaDistX : sideDistZ - deltaDistZ;
      const worldDist = Math.max(0.18, perpGridDist * cs);

      for (let k = 0; k < colStride && x + k < W; k++) {
        zBuffer[x + k] = worldDist;
      }

      // Compute exact texture U coordinate
      let wallX = side === 0 ? camGridZ + perpGridDist * rayDirZ : camGridX + perpGridDist * rayDirX;
      wallX -= Math.floor(wallX);

      // Wall height & vertical placement (sandbags sit slightly lower for realistic trench visibility!)
      const wallHeightM = tile === 2 ? 2.2 : tile === 1 ? 2.85 : 3.25;
      const projWallH = (wallHeightM * focalLen) / worldDist;
      const footY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / worldDist;
      const drawEnd = footY;
      const drawStart = footY - projWallH;

      const texVariant = getWallVariantAtCell(mapX, mapZ, tile);
      const texSet = side === 1 ? atlas.wallDarkVariants : atlas.wallVariants;
      const texCanvas =
        texSet[texVariant] ||
        (side === 1 ? atlas.wallDarkTextures[tile as 1 | 2 | 3] : atlas.wallTextures[tile as 1 | 2 | 3]) ||
        atlas.wallTextures[1];
      const tx = Math.max(0, Math.min(texCanvas.width - 1, Math.floor(wallX * texCanvas.width)));

      offCtx.drawImage(
        texCanvas,
        tx,
        0,
        1,
        texCanvas.height,
        x + shakeX,
        drawStart,
        colStride,
        drawEnd - drawStart + 0.6
      );

      // Distance fog + dynamic flashlight cone illumination
      let fogAmt = Math.max(0, Math.min(0.92, worldDist / maxFogDist));
      if (flashActive) {
        const cone = Math.max(0, 1 - Math.abs(cameraX) * 2.15);
        const flashReach = Math.max(0, 1 - worldDist / 26);
        fogAmt = Math.max(0, fogAmt - cone * flashReach * 0.72);
      }
      if (muzzleBoost > 0 && worldDist < 18) {
        fogAmt = Math.max(0, fogAmt - muzzleBoost * (1 - worldDist / 18));
      }
      if (isNight && !isIR && !flashActive) {
        fogAmt = Math.min(0.94, fogAmt + 0.42);
      } else if (isIR) {
        fogAmt = Math.max(0.1, fogAmt * 0.62);
      }
      if (fogAmt > 0.03) {
        offCtx.fillStyle = `rgba(${fogRGB[0]},${fogRGB[1]},${fogRGB[2]},${fogAmt.toFixed(2)})`;
        offCtx.fillRect(x + shakeX, Math.max(0, drawStart), colStride, Math.min(H, drawEnd) - Math.max(0, drawStart) + 1);
      }
    }

    // 4. Z-BUFFERED PHOTOREALISTIC MULTI-ANGLE SPRITES (Soldiers, Zombies, Remote Players, Props, Plates, Grenades)
    interface RenderSpriteItem {
      dist: number;
      draw: () => void;
    }
    const items: RenderSpriteItem[] = [];

    const projX = (wx: number, wz: number): { sx: number; depth: number } | null => {
      const rx = wx - camX;
      const rz = wz - camZ;
      const depth = rx * dirX + rz * dirZ;
      if (depth <= 0.25) return null;
      const right = rx * Math.cos(yaw) - rz * Math.sin(yaw);
      const sx = halfW + (right / (depth * planeLen)) * halfW + shakeX;
      return { sx, depth };
    };

    const drawZClippedSprite = (
      img: HTMLCanvasElement,
      sx: number,
      bottomY: number,
      drawW: number,
      drawH: number,
      depth: number,
      alpha = 1,
      anchorX = 0.5
    ) => {
      const left = Math.floor(sx - drawW * anchorX);
      const right = Math.ceil(left + drawW);
      const top = bottomY - drawH;
      if (right < 0 || left >= W || bottomY < 0 || top >= H || drawW <= 1) return;

      const sliceStep = optics.graphicsQuality === 'performance' ? 4 : 2;
      const startX = Math.max(0, left);
      const endX = Math.min(W, right);
      offCtx.globalAlpha = alpha;
      for (let c = startX; c < endX; c += sliceStep) {
        if (depth >= zBuffer[c]) continue;
        const u0 = ((c - left) / drawW) * img.width;
        const uw = (sliceStep / drawW) * img.width;
        offCtx.drawImage(
          img,
          Math.max(0, u0),
          0,
          Math.max(1, uw),
          img.height,
          c,
          top,
          sliceStep,
          drawH
        );
      }
      offCtx.globalAlpha = 1;
    };

    // Persistent Ground Decals (subtle blood pools under fallen bodies & scorched grenade craters)
    for (let i = 0; i < groundDecals.length; i++) {
      const dc = groundDecals[i];
      const p = projX(dc.x, dc.z);
      if (!p || p.depth > 48) continue;
      items.push({
        dist: p.depth + 0.12, // draw cleanly underneath corpses/actors at same spot
        draw: () => {
          const groundY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / p.depth;
          const idx = Math.max(0, Math.min(W - 1, Math.round(p.sx)));
          if (p.depth >= zBuffer[idx]) return;
          const sp = dc.kind === 'crater' ? atlas.envFx?.craterDecal : atlas.envFx?.bloodDecal;
          const dw = Math.max(8, (dc.scale * focalLen) / p.depth);
          const dh = Math.max(3, dw * 0.28);
          offCtx.save();
          offCtx.globalAlpha = dc.alpha * Math.max(0.25, 1 - p.depth / 48);
          if (sp) {
            offCtx.drawImage(sp.canvas, p.sx - dw * 0.5, groundY - dh * 0.65, dw, dh);
          } else {
            offCtx.fillStyle = dc.kind === 'crater' ? '#1c1814' : '#4a0d0d';
            offCtx.beginPath();
            offCtx.ellipse(p.sx, groundY - dh * 0.2, dw * 0.45, dh * 0.45, 0, 0, Math.PI * 2);
            offCtx.fill();
          }
          offCtx.restore();
        },
      });
    }

    // Characters (Soldiers, Allies, Zombies, Remote MP Players) with multi-frame action & 8-frame death-fall sequences!
    isAimingAtTarget = false;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      const p = projX(a.x, a.z);
      if (!p || p.depth > 58) continue;

      const aimBufX = Math.max(0, Math.min(W - 1, Math.round(lastCrosshairFracX * W)));
      if (
        a.alive &&
        (a.team === 'enemy' || a.team === 'zombie') &&
        Math.abs(p.sx - aimBufX) < Math.max(8, (0.48 * focalLen) / p.depth) &&
        p.depth < zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))]
      ) {
        isAimingAtTarget = true;
      }

      const spriteSet =
        a.team === 'zombie'
          ? atlas.zombieSprites
          : a.team === 'ally'
            ? atlas.allySprites
            : atlas.enemySprites;

      const actionSet =
        a.team === 'zombie'
          ? null
          : a.team === 'ally'
            ? atlas.allyActions
            : atlas.soldierActions;

      const deathSet =
        a.team === 'zombie'
          ? atlas.zombieDeath
          : a.team === 'ally'
            ? atlas.allyDeath
            : atlas.soldierDeath;

      items.push({
        dist: p.depth,
        draw: () => {
          // Strict truth-based locomotion: NEVER play walking stride/bob when standing still!
          const isMoving = a.alive && Boolean(a.isMoving);
          const strideAmt = isMoving ? Math.sin(a.bobPhase) : 0;
          const bobOffset = isMoving ? Math.abs(strideAmt) * (a.team === 'zombie' ? 0.065 : 0.032) : 0;
          const idleBreath = a.alive ? Math.sin(elapsedSec * 2.1 + i * 1.7) * 0.012 : 0;
          const groundY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / p.depth;
          const fullH = ((1.92 * a.scale) * focalLen) / p.depth * (1 + idleBreath);

          // Relative viewing angle to camera for true directional facing & multi-angle corpses
          const viewAngle = Math.atan2(camX - a.x, camZ - a.z);
          const relAngle = normalizeAngle(viewAngle - a.yaw);
          const absRel = Math.abs(relAngle);
          const mirrorRight = relAngle >= 0;

          const hitFrac = Math.min(1, a.hitTimer / 0.22);
          const staggerX = hitFrac > 0 ? Math.sin(hitFrac * Math.PI * 3) * (5 / Math.max(1, p.depth * 0.3)) : 0;
          let leanAngle = 0;

          let sp: ProcessedSprite | null = null;
          let flashCanvas: HTMLCanvasElement | null = null;

          const turntable =
            a.team === 'zombie'
              ? null
              : a.team === 'ally'
                ? atlas.allyAimTurntable ?? atlas.allyTurntable
                : atlas.soldierAimTurntable ?? atlas.soldierTurntable;
          const reloadSet =
            a.team === 'zombie'
              ? null
              : a.team === 'ally'
                ? atlas.allyReloadSeq
                : atlas.soldierReloadSeq;
          const walkLoop =
            a.team === 'zombie'
              ? null
              : a.team === 'ally'
                ? atlas.allyWalkLoop
                : atlas.soldierWalkLoop;
          const normYaw = ((relAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const aimAngleIdx = Math.floor((normYaw / (Math.PI * 2)) * 8 + 0.5) % 8;

          if (!a.alive && deathSet) {
            // TRUE 8-FRAME SEQUENTIAL PHOTOGRAPHIC DEATH-FALL & PERSISTENT DIRECTIONAL CORPSE!
            const sidePack =
              (a.fallDir ?? 1) * (relAngle >= 0 ? 1 : -1) >= 0 ? deathSet.right : deathSet.left;
            let dk: DeathPoseKey;
            if (a.deathTime < 0.13) dk = 'recoil';
            else if (a.deathTime < 0.28) dk = 'unbalance';
            else if (a.deathTime < 0.44) dk = 'kneel';
            else if (a.deathTime < 0.60) dk = 'midFall';
            else if (a.deathTime < 0.76) dk = 'impact';
            else {
              if (absRel > Math.PI * 0.70) dk = 'deadProne';
              else if (absRel < Math.PI * 0.32) dk = a.deathVariant === 'prone' ? 'deadProne' : 'deadBack';
              else dk = 'deadSide';
            }
            sp = sidePack[dk];
          } else if (spriteSet) {
            if (a.hitTimer > 0.03) {
              sp = spriteSet.poses.hit;
              flashCanvas = spriteSet.hitFlash.hit;
              leanAngle = hitFrac * (i % 2 === 0 ? 0.12 : -0.12);
            } else if (a.stance === 'prone') {
              sp = mirrorRight ? spriteSet.poses.proneRight : spriteSet.poses.proneLeft;
            } else if (a.stance === 'crouching') {
              sp = mirrorRight ? spriteSet.poses.crouchRight : spriteSet.poses.crouchLeft;
            } else if (a.isReloading && reloadSet) {
              // Frame-by-frame tactical reload matching viewing direction (front vs right/left profile)
              const rf = Math.max(0, Math.min(0.999, a.reloadFrac ?? 0));
              const frames =
                absRel < Math.PI * 0.26
                  ? reloadSet.front
                  : mirrorRight
                    ? reloadSet.sideR
                    : reloadSet.sideL;
              const fIdx = Math.min(frames.length - 1, Math.floor(rf * frames.length));
              sp = frames[fIdx];
              leanAngle = Math.sin(rf * Math.PI) * (mirrorRight ? 0.035 : -0.035);
            } else if (isMoving && walkLoop && absRel >= Math.PI * 0.20 && absRel <= Math.PI * 0.80) {
              // 6-FRAME SOLID OPAQUE WALK CYCLE (zero ghostly double-exposure!)
              const frames = mirrorRight ? walkLoop.right : walkLoop.left;
              const n = frames.length;
              const idx = ((Math.floor(a.bobPhase * 0.95) % n) + n) % n;
              sp = frames[idx];
              leanAngle = strideAmt * 0.018;
            } else if (turntable && turntable.length === 8) {
              // 8-ANGLE 360° SHOULDERED AIMING TURNTABLE (front aims forward, side aims sideways, back aims away!)
              sp = turntable[aimAngleIdx];
              leanAngle = isMoving ? strideAmt * 0.025 : 0;
            } else if (absRel > Math.PI * 0.74) {
              sp = spriteSet.poses.back;
              leanAngle = isMoving ? strideAmt * 0.03 : 0;
            } else if (absRel < Math.PI * 0.24) {
              sp = spriteSet.poses.front;
              leanAngle = isMoving ? strideAmt * (a.team === 'zombie' ? 0.09 : 0.025) : 0;
            } else if (isMoving) {
              const stepA = Math.sin(a.bobPhase * 1.1) >= 0;
              const pk: CharacterPoseKey = mirrorRight
                ? stepA ? 'sideRight' : 'diagRight'
                : stepA ? 'sideLeft' : 'diagLeft';
              sp = spriteSet.poses[pk];
              leanAngle = strideAmt * (a.team === 'zombie' ? 0.10 : 0.025);
            } else {
              sp = mirrorRight ? spriteSet.poses.diagRight : spriteSet.poses.diagLeft;
            }
          }

          if (!sp && actionSet) {
            sp = mirrorRight ? actionSet.strafeR : actionSet.strafeL;
          }

          if (sp) {
            const drawH = fullH * sp.heightScale * (1 - hitFrac * 0.04);
            const drawW = drawH * sp.aspect * (1 + hitFrac * 0.06);
            const ax = sp.anchorX ?? 0.5;
            const footAnchor = groundY - bobOffset * fullH * 0.28;

            // Ground contact shadow ellipse centered strictly underneath operator boots!
            if (p.depth < 28 && zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth) {
              offCtx.fillStyle = 'rgba(0,0,0,0.48)';
              offCtx.beginPath();
              offCtx.ellipse(
                p.sx + staggerX,
                groundY - drawH * 0.03,
                drawW * (a.alive ? 0.34 : 0.46),
                Math.max(2, drawH * (a.alive ? 0.065 : 0.14)),
                0,
                0,
                Math.PI * 2
              );
              offCtx.fill();
            }

            if (Math.abs(leanAngle) > 0.015) {
              offCtx.save();
              offCtx.translate(p.sx + staggerX, footAnchor);
              offCtx.rotate(leanAngle);
              if (zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth) {
                offCtx.globalAlpha = 1;
                offCtx.drawImage(flashCanvas || sp.canvas, -drawW * ax, -drawH, drawW, drawH);
              }
              offCtx.restore();
            } else {
              drawZClippedSprite(
                flashCanvas || sp.canvas,
                p.sx + staggerX,
                footAnchor,
                drawW,
                drawH,
                p.depth,
                1,
                ax
              );
            }

            // Falling detached magazine prop during enemy/ally mag-drop reload phase
            const rf = a.reloadFrac ?? 0;
            if (
              a.alive &&
              a.isReloading &&
              rf >= 0.26 &&
              rf <= 0.58 &&
              atlas.propsFx?.magazine &&
              p.depth < 30 &&
              zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth
            ) {
              const dropT = (rf - 0.26) / 0.32;
              const magH = Math.max(4, drawH * 0.12);
              const magW = magH * atlas.propsFx.magazine.aspect;
              const mx = p.sx + staggerX + (mirrorRight ? 0.14 : -0.14) * drawW;
              const my = footAnchor - drawH * (0.64 - dropT * 0.56);
              offCtx.save();
              offCtx.globalAlpha = Math.max(0, 1 - dropT * 0.8);
              offCtx.translate(mx, my);
              offCtx.rotate((mirrorRight ? 1 : -1) * dropT * 1.1);
              offCtx.drawImage(atlas.propsFx.magazine.canvas, -magW * 0.5, -magH * 0.5, magW, magH);
              offCtx.restore();
            }

            // Photorealistic muzzle flash sprite aligned strictly to the raised rifle barrel tip at every 360° angle!
            if (a.alive && a.muzzleTimer > 0 && p.depth < 38) {
              if (zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth) {
                const fr = Math.max(8, drawH * 0.34);
                let muzzleOffX = 0;
                let muzzleYFrac = 0.82;
                if (a.stance === 'prone') {
                  muzzleOffX = (mirrorRight ? 0.44 : -0.44) * drawW;
                  muzzleYFrac = 0.62;
                } else if (a.stance === 'crouching') {
                  muzzleOffX = (mirrorRight ? 0.42 : -0.42) * drawW;
                  muzzleYFrac = 0.78;
                } else if (aimAngleIdx === 0) {
                  muzzleOffX = 0.56 * drawW;
                  muzzleYFrac = 0.84;
                } else if (aimAngleIdx === 1 || aimAngleIdx === 2 || aimAngleIdx === 3) {
                  muzzleOffX = 0.72 * drawW;
                  muzzleYFrac = 0.82;
                } else if (aimAngleIdx === 4) {
                  muzzleOffX = -0.56 * drawW;
                  muzzleYFrac = 0.81;
                } else {
                  muzzleOffX = -0.72 * drawW;
                  muzzleYFrac = 0.82;
                }
                const fx = p.sx + staggerX + muzzleOffX;
                const fy = footAnchor - drawH * muzzleYFrac;
                const mfSp = atlas.envFx?.muzzleFlash || atlas.propsFx?.muzzleFlash;
                if (mfSp) {
                  offCtx.save();
                  offCtx.translate(fx, fy);
                  offCtx.rotate(elapsedSec * 25 + i);
                  offCtx.drawImage(mfSp.canvas, -fr * 0.5, -fr * 0.5, fr, fr);
                  offCtx.restore();
                } else {
                  offCtx.fillStyle = 'rgba(255,230,120,0.92)';
                  offCtx.beginPath();
                  offCtx.arc(fx, fy, fr * 0.3, 0, Math.PI * 2);
                  offCtx.fill();
                }
              }
            }

            // Callsign tag for Allies / Remote Players
            if (
              a.alive &&
              (a.team === 'remote' || a.team === 'ally') &&
              p.depth < 28 &&
              zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth
            ) {
              offCtx.font = 'bold 9px monospace';
              offCtx.textAlign = 'center';
              const tag = a.team === 'ally' ? 'ALIADO' : a.callsign || 'SWAT';
              offCtx.fillStyle = a.team === 'ally' ? '#7dd3fc' : '#6ee7b7';
              offCtx.fillText(tag, p.sx, footAnchor - drawH - 4);
            }
          } else {
            const sh = a.stance === 'dead' ? fullH * 0.25 : a.stance === 'prone' ? fullH * 0.35 : a.stance === 'crouching' ? fullH * 0.68 : fullH;
            const sw = sh * 0.45;
            if (zBuffer[Math.max(0, Math.min(W - 1, Math.round(p.sx)))] > p.depth) {
              offCtx.fillStyle =
                a.team === 'zombie' ? '#525c42' : a.team === 'ally' ? '#2c5368' : '#2a2f2a';
              offCtx.fillRect(p.sx - sw * 0.5, groundY - sh, sw, sh);
            }
          }
        },
      });
    }

    // World props rendered with real photorealistic sprites + grounded contact shadows!
    for (let i = 0; i < map.props.length; i++) {
      const pr = map.props[i];
      if (pr.kind === 'plate') continue;
      const p = projX(pr.x, pr.z);
      if (!p || p.depth > 48) continue;
      items.push({
        dist: p.depth,
        draw: () => {
          const groundY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / p.depth;
          const idx = Math.max(0, Math.min(W - 1, Math.round(p.sx)));
          if (p.depth >= zBuffer[idx]) return;
          const sz = Math.max(8, (1.12 * focalLen) / p.depth);
          const pFx = atlas.propsFx;
          const ep = atlas.envProps;

          let sp: ProcessedSprite | null = null;
          let hMult = 1.0;
          if (pr.kind === 'barbed_wire') { sp = ep?.barbed_wire ?? null; hMult = 1.18; }
          else if (pr.kind === 'ammo_crate') { sp = ep?.ammo_crate ?? pFx?.crate ?? null; hMult = 0.85; }
          else if (pr.kind === 'barrel') { sp = ep?.barrel ?? pFx?.barrel ?? null; hMult = 1.18; }
          else if (pr.kind === 'stump') { sp = ep?.stump ?? null; hMult = 1.65; }
          else if (pr.kind === 'sandbag_low') { sp = ep?.sandbag_low ?? null; hMult = 0.96; }
          else if (pr.kind === 'tank_trap') { sp = ep?.tank_trap ?? null; hMult = 1.15; }
          else if (pr.kind === 'rubble') { sp = ep?.rubble ?? null; hMult = 0.68; }
          else if (pr.kind === 'supply_tarp') { sp = ep?.supply_tarp ?? pFx?.crate ?? null; hMult = 1.02; }
          else if (pr.kind === 'crate') { sp = pFx?.crate ?? ep?.ammo_crate ?? null; hMult = 0.94; }
          else if (pr.kind === 'bench') { sp = pFx?.bench ?? null; hMult = 1.0; }

          if (sp) {
            const dh = sz * hMult;
            const dw = dh * sp.aspect;
            // Ground contact shadow ellipse
            if (p.depth < 28) {
              offCtx.fillStyle = 'rgba(0,0,0,0.42)';
              offCtx.beginPath();
              offCtx.ellipse(p.sx, groundY - dh * 0.03, dw * 0.46, Math.max(2, dh * 0.09), 0, 0, Math.PI * 2);
              offCtx.fill();
            }
            drawZClippedSprite(sp.canvas, p.sx, groundY, dw, dh, p.depth, 1);
            if (pr.kind === 'bench') {
              offCtx.fillStyle = '#f59e0b';
              offCtx.font = 'bold 9px monospace';
              offCtx.textAlign = 'center';
              offCtx.fillText(pr.label || 'ARMA', p.sx, groundY - dh - 3);
            }
          } else {
            offCtx.fillStyle = pr.kind === 'barrel' ? '#3a423a' : '#4c3a25';
            offCtx.fillRect(p.sx - sz * 0.45, groundY - sz * 0.9, sz * 0.9, sz * 0.9);
          }
        },
      });
    }

    // Steel target plates (training mode) using real silhouette target photo
    for (let i = 0; i < plates.length; i++) {
      const pl = plates[i];
      const p = projX(pl.x, pl.z);
      if (!p || p.depth > 55) continue;
      items.push({
        dist: p.depth,
        draw: () => {
          const groundY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / p.depth;
          const idx = Math.max(0, Math.min(W - 1, Math.round(p.sx)));
          if (p.depth >= zBuffer[idx]) return;
          const pFx = atlas.propsFx;
          const ph = pl.knockedDown ? (0.32 * focalLen) / p.depth : (1.58 * focalLen) / p.depth;
          if (pFx?.plate) {
            const pw = ph * (pl.knockedDown ? pFx.plate.aspect * 1.4 : pFx.plate.aspect);
            offCtx.save();
            if (pl.hitFlash > 0) {
              offCtx.translate(p.sx + Math.sin(pl.hitFlash * 55) * 4, groundY);
              offCtx.rotate(Math.sin(pl.hitFlash * 40) * 0.14);
              offCtx.drawImage(pFx.plate.canvas, -pw * 0.5, -ph, pw, ph);
            } else {
              drawZClippedSprite(pFx.plate.canvas, p.sx, groundY, pw, ph, p.depth, pl.knockedDown ? 0.62 : 1);
            }
            offCtx.restore();
          } else {
            const pw = (0.72 * focalLen) / p.depth;
            offCtx.fillStyle = pl.hitFlash > 0 ? '#fef08a' : pl.knockedDown ? '#3b4249' : '#d4d8dc';
            offCtx.fillRect(p.sx - pw * 0.5, groundY - ph - ph * 0.15, pw, ph);
          }
        },
      });
    }

    // Thrown grenades using real M67 fragmentation grenade photo
    for (let i = 0; i < activeGrenades.length; i++) {
      const g = activeGrenades[i];
      const p = projX(g.x, g.z);
      if (!p) continue;
      items.push({
        dist: p.depth,
        draw: () => {
          const idx = Math.max(0, Math.min(W - 1, Math.round(p.sx)));
          if (p.depth >= zBuffer[idx]) return;
          const gy = horizon + ((1.55 + eyeBias * 1.55 - g.y) * focalLen) / p.depth;
          const gr = Math.max(6, (0.36 * focalLen) / p.depth);
          const pFx = atlas.propsFx;
          if (pFx?.grenade) {
            offCtx.save();
            offCtx.translate(p.sx, gy);
            offCtx.rotate(elapsedSec * 9 + i);
            const gw = gr * pFx.grenade.aspect;
            offCtx.drawImage(pFx.grenade.canvas, -gw * 0.5, -gr * 0.5, gw, gr);
            offCtx.restore();
          } else {
            offCtx.fillStyle = '#3f5232';
            offCtx.beginPath();
            offCtx.arc(p.sx, gy, gr * 0.4, 0, Math.PI * 2);
            offCtx.fill();
          }
          if (Math.sin(elapsedSec * 24) > 0) {
            offCtx.fillStyle = '#ef4444';
            offCtx.beginPath();
            offCtx.arc(p.sx, gy - gr * 0.45, Math.max(1.5, gr * 0.14), 0, Math.PI * 2);
            offCtx.fill();
          }
        },
      });
    }

    // Explosions using real fireball + rolling smoke plume + muddy artillery dirt splash!
    for (let i = 0; i < explosions.length; i++) {
      const ex = explosions[i];
      const p = projX(ex.x, ex.z);
      if (!p) continue;
      items.push({
        dist: p.depth,
        draw: () => {
          const t = ex.life / ex.maxLife;
          const r = ((1.6 + (1 - t) * 5.2) * focalLen) / p.depth;
          const groundY = horizon + ((1.55 + eyeBias * 1.55) * focalLen) / p.depth;
          const pFx = atlas.propsFx;
          const ef = atlas.envFx;
          offCtx.save();
          if (ef?.dirtSplash && t > 0.15) {
            const dh = r * 1.9;
            const dw = dh * ef.dirtSplash.aspect;
            offCtx.globalAlpha = Math.max(0, Math.min(0.95, t * 1.2));
            offCtx.drawImage(ef.dirtSplash.canvas, p.sx - dw * 0.5, groundY - dh * 0.94, dw, dh);
          }
          if (pFx?.explosion) {
            const dh = r * 1.65;
            const dw = dh * pFx.explosion.aspect;
            offCtx.globalAlpha = Math.max(0, Math.min(1, t * 1.4));
            offCtx.drawImage(pFx.explosion.canvas, p.sx - dw * 0.5, groundY - dh * 0.92, dw, dh);
          }
          if (ef?.smokePlume && t < 0.85) {
            const sh = r * (1.8 + (1 - t) * 1.4);
            const sw = sh * ef.smokePlume.aspect;
            offCtx.globalAlpha = Math.max(0, Math.min(0.65, t * 0.9));
            offCtx.drawImage(ef.smokePlume.canvas, p.sx - sw * 0.5, groundY - sh * 0.98 - (1 - t) * 32, sw, sh);
          }
          offCtx.restore();
        },
      });
    }

    // Particles (blood, dirt, sparks)
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const p = projX(pt.x, pt.z);
      if (!p || p.depth > 35) continue;
      items.push({
        dist: p.depth,
        draw: () => {
          const idx = Math.max(0, Math.min(W - 1, Math.round(p.sx)));
          if (p.depth >= zBuffer[idx]) return;
          const sy = horizon + ((1.55 + eyeBias * 1.55 - pt.y) * focalLen) / p.depth;
          const sz = Math.max(1.5, (pt.size * focalLen) / p.depth);
          offCtx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
          offCtx.fillStyle = pt.color;
          offCtx.fillRect(p.sx - sz * 0.5, sy - sz * 0.5, sz, sz);
          offCtx.globalAlpha = 1;
        },
      });
    }

    // Sort far-to-near (Painter's algorithm)
    items.sort((a, b) => b.dist - a.dist);
    for (let i = 0; i < items.length; i++) {
      items[i].draw();
    }

    // 5. BULLET TRACERS
    for (let i = 0; i < tracers.length; i++) {
      const tr = tracers[i];
      const p0 = projX(tr.x0, tr.z0);
      const p1 = projX(tr.x1, tr.z1);
      if (!p0 || !p1) continue;
      offCtx.strokeStyle = tr.color;
      offCtx.globalAlpha = Math.max(0, tr.life / 0.07);
      offCtx.lineWidth = 1.5;
      offCtx.beginPath();
      offCtx.moveTo(p0.sx, horizon + H * 0.06);
      offCtx.lineTo(p1.sx, horizon);
      offCtx.stroke();
      offCtx.globalAlpha = 1;
    }

    // 6. UPSCALE RENDER BUFFER TO FULL VIEWPORT CANVAS (with lean & hit tilt roll!)
    ctx.imageSmoothingEnabled = optics.graphicsQuality !== 'performance';
    const camRoll = leanValue * 0.042 + damageTiltRoll;
    if (Math.abs(camRoll) > 0.002) {
      ctx.save();
      ctx.translate(viewW * 0.5, viewH * 0.5);
      ctx.rotate(camRoll);
      ctx.drawImage(offCanvas, -viewW * 0.54, -viewH * 0.54, viewW * 1.08, viewH * 1.08);
      ctx.restore();
    } else {
      ctx.drawImage(offCanvas, 0, 0, viewW, viewH);
    }

    // 6.5. ATMOSPHERIC TRENCH RAIN, DRIFTING MIST & ASH MOTES (immersive battlefield weather!)
    if (!isDead) {
      if (rainDrops.length > 0 && gameMode !== 'training') {
        ctx.save();
        ctx.strokeStyle = isIR ? 'rgba(134,239,172,0.28)' : 'rgba(205,218,228,0.38)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let i = 0; i < rainDrops.length; i++) {
          const rd = rainDrops[i];
          const rx = rd.x * viewW;
          const ry = rd.y * viewH;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - rd.len * 0.16, ry + rd.len);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = isIR ? 'rgba(134,239,172,0.5)' : 'rgba(220,214,198,0.6)';
      for (let i = 0; i < ambientMotes.length; i++) {
        const m = ambientMotes[i];
        ctx.globalAlpha = m.alpha * (0.65 + Math.sin(elapsedSec * 2 + m.phase) * 0.35);
        ctx.fillRect(m.x * viewW, m.y * viewH, m.size, m.size);
      }
      ctx.globalAlpha = 1;
    }

    // 7. Live crosshair screen position (updated in Step 8 to exact barrel height)
    let dotScreenX = viewW * 0.5;
    let dotScreenY = viewH * 0.5;

    // 8. FULL IMAGE-BASED MULTI-ANGLE WEAPON VIEWMODEL + REAL PROP CASINGS + REAL PHOTOGRAPHED OPTICS
    if (!isDead) {
      const cx = viewW * 0.5;
      const cy = viewH * 0.5;
      const poseSet = atlas.weaponPoses[activeWeapon];
      const pFx = atlas.propsFx;

      // 8A. Real photographed spinning brass shell casings!
      for (let i = 0; i < shellCasings.length; i++) {
        const c = shellCasings[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, (c.life / c.maxLife) * 1.4));
        ctx.translate(c.x * viewW, c.y * viewH);
        ctx.rotate(c.rot);
        if (pFx?.casing && !c.isShotgun) {
          const ch = 22;
          const cw = ch * pFx.casing.aspect;
          ctx.drawImage(pFx.casing.canvas, -cw * 0.5, -ch * 0.5, cw, ch);
        } else {
          ctx.fillStyle = c.color;
          ctx.fillRect(-7, -3.2, 14, 6.4);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(3, -3.2, 4, 6.4);
        }
        ctx.restore();
      }

      // 8B. Choose EXACT solid-opaque photorealistic weapon frame (zero transparent ghosting/flicker!)
      const reloadSeq = atlas.weaponReloadSeq[activeWeapon];
      let activePoseKey: WeaponPoseKey = 'hip';

      if (isReloading) {
        const f = Math.max(0, Math.min(1, 1 - Math.max(0, reloadTimer) / spec.reloadSec));
        activePoseKey = f < 0.44 ? 'magOut' : f < 0.78 ? 'magIn' : 'bolt';
      } else if (boltCycleTimer > 0) {
        activePoseKey = 'bolt';
      } else if (magCheckBlend > 0.35) {
        activePoseKey = 'magOut';
      } else if (inspectPhase > 0) {
        activePoseKey =
          inspectPhase < Math.PI * 0.68
            ? 'inspectL'
            : inspectPhase < Math.PI * 1.38
              ? 'inspectR'
              : 'magOut';
      } else if (adsBlend > 0.32) {
        activePoseKey = 'ads';
      } else if (sprintBlend > 0.42 && !isAiming && activeWeapon === 'glock') {
        activePoseKey = 'sprint';
      }

      const activeFrame = poseSet ? poseSet[activePoseKey] : null;
      let vmCanvas = activeFrame ? activeFrame.canvas : atlas.weaponViewmodels[activeWeapon];

      const isLandscape = viewW > viewH * 1.1;

      // On portrait, use the 8-frame sequence; on wide landscape, use the wider 4:3 (1.34:1) reload frames
      // so arms stay unstretched and exit cleanly through the bottom border.
      if (isReloading) {
        const widePack = atlas.weaponReloadWide[activeWeapon];
        if (
          isLandscape &&
          widePack &&
          (activePoseKey === 'magOut' || activePoseKey === 'magIn' || activePoseKey === 'bolt')
        ) {
          vmCanvas = widePack[activePoseKey].canvas;
        } else if (!isLandscape && reloadSeq && reloadSeq.length >= 4) {
          const f = Math.max(0, Math.min(0.9999, 1 - Math.max(0, reloadTimer) / spec.reloadSec));
          const idx = Math.min(reloadSeq.length - 1, Math.floor(f * reloadSeq.length));
          vmCanvas = reloadSeq[idx].canvas;
        }
      }
      const ease = 1 - Math.pow(1 - adsBlend, 3);
      const isSniperScoped = activeWeapon === 'sniper' && adsBlend > 0.55;
      const isCenteredAdsPose = activePoseKey === 'ads';
      const isUserHipPose =
        (activePoseKey === 'hip' || activePoseKey === 'sprint') &&
        Boolean(atlas.userHipWeapons[activeWeapon]);
      const isForwardPose =
        !isUserHipPose &&
        (activePoseKey === 'hip' || (activePoseKey === 'ads' && !isSniperScoped));

      // Screen-space bodycam free-aim offsets & realistic wrist/shoulder banking!
      const aimOffX =
        freeAimVisX * viewW * (isSniperScoped ? 0.03 : 0.135 * (1 - ease) + 0.036 * ease);
      const aimOffY =
        freeAimVisY * viewH * (isSniperScoped ? 0.022 : 0.10 * (1 - ease) + 0.026 * ease);
      const aimScreenX = cx + aimOffX;
      const aimScreenY = cy + aimOffY;
      const freeAimRoll = isSniperScoped
        ? freeAimVisX * 0.012
        : (freeAimVisX * 0.088 + freeAimVelX * 0.016) * (1 - ease * 0.65);
      const sprintTuckY =
        !isAiming && !isReloading && activeWeapon !== 'glock' ? sprintBlend * viewH * 0.055 : 0;
      const sprintCantRot =
        !isAiming && !isReloading && activeWeapon !== 'glock' ? sprintBlend * -0.13 : 0;

      // Subtle figure-8 sway & bounce synced to footstep phase; tightly locked at full ADS cheek-weld!
      const walkAmt = speedMs > 0.35 && py <= 0.05 ? Math.min(1, speedMs / 4.2) : 0;
      const stepBobAmp = 1 - ease * 0.94;
      const stepX =
        walkAmt * Math.sin(headBobPhase) * (6.5 + sprintBlend * 8.5) * stepBobAmp;
      const stepY =
        walkAmt * Math.pow(Math.abs(Math.cos(headBobPhase)), 1.4) * (5 + sprintBlend * 7.5) * stepBobAmp;
      const stepRoll =
        walkAmt * Math.sin(headBobPhase) * (0.005 + sprintBlend * 0.013) * stepBobAmp;
      const moveBobX =
        stepX +
        Math.sin(elapsedSec * 1.45) * (isCenteredAdsPose ? 0.65 : 1.8) * (1 - ease * 0.5) +
        turnSwayX * (isCenteredAdsPose ? 0.08 : 0.65);
      const moveBobY =
        stepY +
        Math.cos(elapsedSec * 1.45) * (isCenteredAdsPose ? 0.55 : 1.5) * (1 - ease * 0.5) +
        landDipY * (isCenteredAdsPose ? 4 : 14) +
        turnSwayY * (isCenteredAdsPose ? 0.08 : 0.65);

      const equipEase = 1 - Math.pow(1 - equipProgress, 3);
      const equipDropY = (1 - equipEase) * viewH * 0.38;
      const equipRot = (1 - equipEase) * 0.16;
      const grenDipY = isThrowingGrenade ? Math.sin((grenadeThrowTimer / 0.45) * Math.PI) * viewH * 0.35 : 0;
      const kickPx = recoilKick * spec.recoilKickPx * (isCenteredAdsPose ? 0.5 : 0.9);

      // Smooth micro-animations anchored so full forearms never leave the bottom edge!
      let poseDipY = 0;
      let poseRot = 0;
      if (isReloading) {
        const f = 1 - Math.max(0, reloadTimer) / spec.reloadSec;
        if (activePoseKey === 'magOut') {
          poseDipY = Math.sin((f / 0.44) * Math.PI) * 14;
          poseRot = -0.024 * Math.sin((f / 0.44) * Math.PI);
        } else if (activePoseKey === 'magIn') {
          poseDipY = (1 - (f - 0.44) / 0.34) * 12;
          poseRot = 0.018 * (1 - (f - 0.44) / 0.34);
        } else {
          poseDipY = Math.sin(((f - 0.78) / 0.22) * Math.PI) * 10;
          poseRot = -0.016 * Math.sin(((f - 0.78) / 0.22) * Math.PI);
        }
      } else if (boltCycleTimer > 0) {
        const dur = activeWeapon === 'sniper' ? 0.68 : 0.48;
        poseDipY = Math.sin((1 - boltCycleTimer / dur) * Math.PI) * 12;
      }

      dotScreenX = aimScreenX;
      dotScreenY = aimScreenY;

      if (vmCanvas) {
        const adsAnchor = atlas.adsSightAnchor[activeWeapon];
        const ratio = vmCanvas.width / Math.max(1, vmCanvas.height);
        const mzAnchor = isUserHipPose
          ? atlas.hipMuzzleAnchor[activeWeapon]
          : isForwardPose
            ? atlas.weaponMuzzleAnchor[activeWeapon]
            : { x: 0.5, y: 0.24 };
        const lockBarrelHeight =
          isUserHipPose && !isReloading && activePoseKey !== 'sprint' && sprintBlend < 0.5;

        let drawW = 0;
        let drawH = 0;
        let baseX = 0;
        let baseY = 0;

        const rightFrac = atlas.hipRightEdgeFrac[activeWeapon] ?? 0.999;

        const scopeRFrac = atlas.sniperScopeRadiusFrac || 0.145;
        if (isSniperScoped) {
          // Exact auto-detected coaxial scope lens circle locked dead-center on free-aim sightline
          const targetLensRadius = Math.min(viewW, viewH) * 0.285;
          drawH = targetLensRadius / Math.max(0.04, scopeRFrac);
          drawW = drawH * ratio;
          const swayScopeX = Math.sin(elapsedSec * 1.45) * 2.5;
          const swayScopeY = Math.cos(elapsedSec * 1.1) * 1.8 - recoilKick * 7;
          baseX = aimScreenX - drawW * adsAnchor.x + swayScopeX;
          baseY = aimScreenY - drawH * adsAnchor.y + swayScopeY;
        } else if (isUserHipPose) {
          // Landscape-calibrated barrel-height lock: keeps every weapon's muzzle aligned at exact crosshair height
          // while ensuring right/bottom sleeves stay cleanly sealed on 16:9, 19.5:9, and 20:9 screens.
          const adsFrac = Math.max(0, Math.min(1, adsBlend / 0.32));
          const adsLiftY = adsFrac * Math.min(28, viewH * 0.04);
          const sweepOverscan = 1.06 + Math.abs(freeAimVisX) * 0.05 + Math.abs(freeAimVisY) * 0.04;
          const baseScaleH =
            activeWeapon === 'ak'
              ? 1.08
              : activeWeapon === 'glock'
                ? 1.06
                : activeWeapon === 'sniper'
                  ? 1.06
                  : 1.04;

          if (isLandscape) {
            const leadX = Math.min(34, viewW * 0.025);
            const spanX = Math.max(0.18, rightFrac - mzAnchor.x);
            const needScaleH =
              (viewW + 14 - (aimScreenX + leadX)) / Math.max(1, spanX * viewH * ratio);
            const targetScaleH = Math.min(
              1.28,
              Math.max(baseScaleH * sweepOverscan, needScaleH * 0.96)
            );
            drawH = viewH * targetScaleH;
            drawW = drawH * ratio;

            baseX = aimScreenX + leadX - drawW * mzAnchor.x;
            if (baseX + drawW * rightFrac < viewW + 12) {
              baseX = viewW + 12 - drawW * rightFrac;
            }
            baseY = aimScreenY - drawH * mzAnchor.y - adsLiftY + sprintTuckY;
          } else {
            const portraitScaleW =
              (activeWeapon === 'ak'
                ? 1.48
                : activeWeapon === 'sniper'
                  ? 1.24
                  : activeWeapon === 'shotgun'
                    ? 1.32
                    : 1.18) * sweepOverscan;
            drawW = viewW * portraitScaleW;
            drawH = drawW / ratio;
            baseX = viewW + 38 - drawW * rightFrac + aimOffX * 0.36;
            baseY = aimScreenY - drawH * mzAnchor.y - adsLiftY + sprintTuckY;
          }
        } else if (isForwardPose) {
          // Smooth dead-center vertical lift from straight-forward hipfire -> exact ADS sight lock!
          const hipScale =
            activeWeapon === 'ak'
              ? 0.96
              : activeWeapon === 'glock'
                ? 0.94
                : activeWeapon === 'sniper'
                  ? 0.98
                  : 0.96;
          const adsScale =
            activeWeapon === 'ak'
              ? 1.44
              : activeWeapon === 'glock'
                ? 1.24
                : activeWeapon === 'sniper'
                  ? 1.20
                  : 1.28;
          const hipBottomFrac =
            activeWeapon === 'ak'
              ? 0.78
              : activeWeapon === 'glock'
                ? 0.76
                : activeWeapon === 'sniper'
                  ? 0.78
                  : 0.78;

          const hipH = viewH * hipScale;
          const hipW = hipH * ratio;
          const hipX = aimScreenX - hipW * adsAnchor.x;
          const hipY = viewH - hipH * hipBottomFrac + aimOffY * 0.65;

          const adsH = viewH * adsScale;
          const adsW = adsH * ratio;
          const adsX = aimScreenX - adsW * adsAnchor.x;
          const adsY = aimScreenY - adsH * adsAnchor.y;

          drawW = hipW + (adsW - hipW) * ease;
          drawH = hipH + (adsH - hipH) * ease;
          baseX = hipX + (adsX - hipX) * ease;
          baseY = hipY + (adsY - hipY) * ease;
        } else if (activeWeapon === 'ak' && isReloading && isLandscape) {
          // Anchor AK reload frames flush past the right border so the stock and right forearm exit cleanly off-screen
          drawH = viewH * 1.12;
          drawW = drawH * ratio;
          baseX = viewW + 42 - drawW;
          baseY = viewH - drawH * 0.96 + aimOffY * 0.2;
        } else {
          // Strictly dead-centered unstretched reload/bolt framing anchored solidly to bottom border
          drawH = viewH * (isLandscape ? 1.04 : 0.96);
          drawW = drawH * ratio;
          baseX = cx - drawW * 0.5 + aimOffX * 0.35;
          baseY = viewH - drawH * (isLandscape ? 0.96 : 0.94) + aimOffY * 0.25;
        }

        const swayMult = isSniperScoped ? 0 : isCenteredAdsPose ? 1 - ease * 0.92 : 1 - ease * 0.72;
        const bobXApplied = moveBobX * swayMult + leanValue * (isCenteredAdsPose ? -3 : -10) * swayMult;
        const bobYApplied =
          (isSniperScoped ? 0 : moveBobY * (isCenteredAdsPose ? 0.38 : 0.65)) +
          kickPx +
          equipDropY +
          poseDipY +
          grenDipY;
        baseX += bobXApplied;
        baseY += bobYApplied;

        const isAkReloadRightSealed = activeWeapon === 'ak' && isReloading && isLandscape;
        // Guarantee NO missing edge piece on right side of AK reload before computing pivot
        if (isAkReloadRightSealed && baseX + drawW < viewW + 26) {
          baseX = viewW + 26 - drawW;
        }

        // Deep shoulder pivot keeps forearms anchored naturally below frame edge while barrel tracks crosshair!
        const pivotX = isUserHipPose
          ? baseX + drawW * rightFrac
          : isAkReloadRightSealed
            ? baseX + drawW
            : isForwardPose || isSniperScoped
              ? baseX + drawW * adsAnchor.x
              : cx;
        const pivotY = isUserHipPose
          ? viewH + viewH * 0.14
          : isForwardPose || isSniperScoped
            ? baseY + drawH * adsAnchor.y
            : viewH + 22;

        // Gentle barrel-to-crosshair angle lock (capped to prevent unnatural sideways twisting)
        let aimTrackRot = 0;
        if (lockBarrelHeight) {
          const rawMx0 = baseX + drawW * mzAnchor.x;
          const rawMy0 = baseY + drawH * mzAnchor.y;
          const baseBarrelAngle = Math.atan2(rawMy0 - pivotY, rawMx0 - pivotX);
          const targetAimAngle = Math.atan2(aimScreenY - pivotY, aimScreenX - pivotX);
          const rawDelta = normalizeAngle(targetAimAngle - baseBarrelAngle);
          aimTrackRot = Math.max(-0.20, Math.min(0.20, rawDelta));
        }

        const totalRot =
          (isSniperScoped ? 0 : leanValue * 0.032 * (1 - ease * 0.5)) +
          (isSniperScoped ? 0 : stepRoll) +
          equipRot +
          poseRot +
          (isUserHipPose ? aimTrackRot + freeAimVelX * 0.01 : freeAimRoll) +
          sprintCantRot +
          recoilKick * (isSniperScoped ? 0.01 : 0.018) * recoilRollDir;

        const cosR = Math.cos(totalRot);
        const sinR = Math.sin(totalRot);

        // Exact closed-form vertical barrel lock: solve baseY so the ROTATED muzzle tip sits at aimScreenY!
        if (lockBarrelHeight && equipProgress >= 0.99 && !isThrowingGrenade && Math.abs(cosR) > 0.2) {
          const relMx0 = baseX + drawW * mzAnchor.x - pivotX;
          const targetMuzzleY = aimScreenY + kickPx * 0.45 + (isSniperScoped ? 0 : moveBobY * 0.35);
          const solvedRelMy = (targetMuzzleY - pivotY - relMx0 * sinR) / cosR;
          baseY = pivotY + solvedRelMy - drawH * mzAnchor.y;
        }

        // Guarantee NO missing edge piece on bottom (all weapons) or right (user hipfire weapons & AK reload)
        if (!isSniperScoped && equipProgress >= 0.99 && !isThrowingGrenade) {
          const minBottom = viewH + 10;
          if (baseY + drawH < minBottom) {
            baseY = minBottom - drawH;
          }
          if (isUserHipPose && freeAimVisX <= 0 && baseX + drawW * rightFrac < viewW + 10) {
            baseX = viewW + 10 - drawW * rightFrac;
          } else if (isAkReloadRightSealed && baseX + drawW < viewW + 26) {
            baseX = viewW + 26 - drawW;
          }
        }

        // Compute exact final rotated muzzle screen position AFTER clamping so dot, flash, & smoke agree 100%!
        const rawMx = baseX + drawW * mzAnchor.x;
        const rawMy = baseY + drawH * mzAnchor.y;
        const relMx = rawMx - pivotX;
        const relMy = rawMy - pivotY;
        const muzzleScrX = pivotX + relMx * cosR - relMy * sinR;
        const muzzleScrY = pivotY + relMx * sinR + relMy * cosR;

        // Lock crosshair Y strictly to the weapon's real barrel height!
        if (lockBarrelHeight) {
          dotScreenX = aimScreenX;
          dotScreenY = Math.max(viewH * 0.14, Math.min(viewH * 0.86, muzzleScrY));
        }

        // Rising barrel smoke wisps straight above the rotated muzzle tip
        if (barrelSmokeTimer > 0 && !isSniperScoped && (isForwardPose || isUserHipPose)) {
          const count = Math.min(3, Math.ceil(barrelSmokeTimer));
          for (let s = 0; s < count; s++) {
            const drift = (elapsedSec * 2.2 + s * 0.4) % 1;
            ctx.fillStyle = `rgba(180,182,188,${(1 - drift) * Math.min(0.24, barrelSmokeTimer * 0.12)})`;
            ctx.beginPath();
            ctx.arc(
              muzzleScrX + Math.sin(elapsedSec * 3 + s) * 12 * drift,
              muzzleScrY - drift * 68,
              9 + drift * 20,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }

        // Real photographed muzzle flash burst locked to rotated barrel tip!
        if (muzzleLightTimer > 0 && !isSniperScoped) {
          const fr = Math.max(46, drawH * (activeWeapon === 'shotgun' ? 0.34 : 0.22));
          ctx.save();
          ctx.translate(muzzleScrX, muzzleScrY);
          ctx.rotate(muzzleFlashSeed);
          if (pFx?.muzzleFlash) {
            const mw = fr * pFx.muzzleFlash.aspect;
            ctx.drawImage(pFx.muzzleFlash.canvas, -mw * 0.5, -fr * 0.5, mw, fr);
          } else {
            ctx.fillStyle = 'rgba(255,210,80,0.85)';
            ctx.beginPath();
            ctx.arc(0, 0, fr * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Dark outer scope vignette sealed tightly around the auto-detected SWAT M24 Sniper lens circle!
        if (isSniperScoped) {
          const vr = drawH * scopeRFrac * 1.14;
          const scX = baseX + drawW * adsAnchor.x;
          const scY = baseY + drawH * adsAnchor.y;
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.96)';
          ctx.beginPath();
          ctx.rect(0, 0, viewW, viewH);
          ctx.arc(scX, scY, vr, 0, Math.PI * 2, true);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(pivotX, pivotY);
        ctx.rotate(totalRot);

        const curOffX = -(pivotX - baseX);
        const curOffY = -(pivotY - baseY);

        // Subtle bodycam shutter motion-blur trail during fast free-aim flicks!
        const flickSpd = Math.hypot(freeAimVelX, freeAimVelY);
        if (flickSpd > 1.65 && !isSniperScoped) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.16, (flickSpd - 1.65) * 0.036);
          ctx.drawImage(
            vmCanvas,
            curOffX - freeAimVelX * 7,
            curOffY - freeAimVelY * 5,
            drawW,
            drawH
          );
          ctx.restore();
        }

        // 100% solid opaque unstretched weapon frame (zero flicker, zero side stretching!)
        drawWeaponOpaque(
          ctx,
          vmCanvas,
          curOffX,
          curOffY,
          drawW,
          drawH,
          viewH
        );
        // Crisp pinpoint center dot strictly on scoped Sniper crosshair (AK uses its real built-in red dot!)
        if (isCenteredAdsPose && !isReloading && adsBlend > 0.52 && activeWeapon === 'sniper') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Subtle falling detached real magazine image during reload!
        if (isReloading && activePoseKey === 'magOut' && pFx?.magazine) {
          const mf = Math.min(1, (1 - Math.max(0, reloadTimer) / spec.reloadSec) / 0.44);
          const magH = viewH * 0.18;
          const magW = magH * pFx.magazine.aspect;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - mf * 1.15);
          ctx.translate(cx - viewW * 0.06 + mf * 24, viewH * 0.62 + mf * viewH * 0.35);
          ctx.rotate(-0.4 + mf * 1.2);
          ctx.drawImage(pFx.magazine.canvas, -magW * 0.5, -magH * 0.5, magW, magH);
          ctx.restore();
        }
      }

      lastCrosshairFracX = Math.max(0.05, Math.min(0.95, dotScreenX / Math.max(1, viewW)));
      lastCrosshairFracY = Math.max(0.05, Math.min(0.95, dotScreenY / Math.max(1, viewH)));

      // 8B-Laser. RED TACTICAL LASER DOT locked straight to the live barrel-height crosshair
      if (optics.tacticalDevice === 'laser' && flashlightOn) {
        ctx.fillStyle = 'rgba(255,42,42,0.92)';
        ctx.beginPath();
        ctx.arc(dotScreenX, dotScreenY, isAiming ? 3.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,42,42,0.28)';
        ctx.beginPath();
        ctx.arc(dotScreenX, dotScreenY, 11, 0, Math.PI * 2);
        ctx.fill();
      }

    }

    // 9. BODYCAM OPTICS OVERLAY (Vignette, Low-HP Pulse, Hit Marker, Kill Flash, Damage Flash, IR Night Vision)
    const lowHpPulse =
      !isDead && playerHp < 40 && playerMaxHp < 500
        ? (0.5 + 0.5 * Math.sin(elapsedSec * 7)) * (1 - playerHp / 40) * 0.42
        : 0;
    const effVig = Math.min(0.95, optics.vignette + lowHpPulse);
    if (effVig > 0.05) {
      const vig = ctx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.5,
        Math.min(viewW, viewH) * (0.48 - effVig * 0.18),
        viewW * 0.5,
        viewH * 0.5,
        Math.max(viewW, viewH) * 0.72
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(
        1,
        lowHpPulse > 0.08
          ? `rgba(110,8,8,${Math.min(0.88, effVig * 0.9)})`
          : `rgba(0,0,0,${Math.min(0.88, effVig * 0.9)})`
      );
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    if (hitMarkerTimer > 0) {
      const hmx = dotScreenX;
      const hmy = dotScreenY;
      const pop = (hitMarkerTimer / 0.16) * 4;
      ctx.strokeStyle = hitMarkerHeadshot || killFlashTimer > 0 ? '#ef4444' : '#ffffff';
      ctx.lineWidth = hitMarkerHeadshot || killFlashTimer > 0 ? 2.8 : 2;
      const o = 5 + pop * 0.5;
      const l = 13 + pop;
      ctx.beginPath();
      ctx.moveTo(hmx - l, hmy - l);
      ctx.lineTo(hmx - o, hmy - o);
      ctx.moveTo(hmx + l, hmy - l);
      ctx.lineTo(hmx + o, hmy - o);
      ctx.moveTo(hmx - l, hmy + l);
      ctx.lineTo(hmx - o, hmy + o);
      ctx.moveTo(hmx + l, hmy + l);
      ctx.lineTo(hmx + o, hmy + o);
      ctx.stroke();
    }

    if (killFlashTimer > 0) {
      ctx.strokeStyle = `rgba(239,68,68,${(killFlashTimer / 0.28) * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 0.5, 22 + (1 - killFlashTimer / 0.28) * 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (damageFlash > 0.02) {
      ctx.fillStyle = `rgba(180,18,18,${damageFlash * 0.42})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    if (hitDirTimer > 0) {
      const relHit = normalizeAngle(hitDirAngle - yaw);
      ctx.save();
      ctx.translate(viewW * 0.5, viewH * 0.5);
      ctx.rotate(relHit);
      ctx.strokeStyle = `rgba(239,68,68,${Math.min(1, hitDirTimer)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(viewW, viewH) * 0.22, -Math.PI * 0.62, -Math.PI * 0.38);
      ctx.stroke();
      ctx.restore();
    }

    // Brief muzzle ambient flash wash across screen edges
    if (muzzleLightTimer > 0.01) {
      ctx.fillStyle = `rgba(255,200,90,${muzzleLightTimer * 1.15})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // Lightweight sensor grain indicator (no heavy pixel loop for 512MB RAM speed!)
    if (isIR) {
      ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // Subtle Mini-Radar (top-right corner on desktop, unobtrusive)
    if (isLocked && !isDead && viewW >= 480) {
      const rad = 38;
      const mx = viewW - rad - 16;
      const my = rad + 16;
      ctx.save();
      ctx.fillStyle = 'rgba(8,12,18,0.62)';
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mx, my, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my, rad - 1, 0, Math.PI * 2);
      ctx.clip();

      const scale = 2.0;
      const cY = Math.cos(yaw);
      const sY = Math.sin(yaw);
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (!a.alive) continue;
        const dx = a.x - px;
        const dz = a.z - pz;
        const rx = dx * cY - dz * sY;
        const rz = dx * sY + dz * cY;
        const bx = mx + rx * scale;
        const by = my - rz * scale;
        if (Math.hypot(bx - mx, by - my) > rad - 3) continue;
        ctx.fillStyle =
          a.team === 'ally'
            ? '#38bdf8'
            : a.team === 'remote'
              ? '#34d399'
              : a.team === 'zombie'
                ? '#f43f5e'
                : '#f59e0b';
        ctx.beginPath();
        ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function loop(nowMs: number): void {
    if (disposed) return;
    const rawDt = (nowMs - lastFrameMs) / 1000;
    lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    fpsAccum += dt;
    fpsFrames += 1;
    if (fpsAccum >= 0.45) {
      currentFps = Math.round(fpsFrames / fpsAccum);
      fpsAccum = 0;
      fpsFrames = 0;
    }

    updateWorldSim(dt);
    renderScene2D();
    rafId = window.requestAnimationFrame(loop);
  }

  // Event listeners
  const onKeyDown = (e: KeyboardEvent) => {
    if (disposed) return;
    keys.add(e.code);
    if (!isLocked || isMenuOpen || isDead) return;
    const kb = controls.keyBindings;
    if (e.code === kb.reload) {
      triggerReload();
    } else if (e.code === kb.grenade) {
      triggerGrenade();
    } else if (e.code === kb.crouch) {
      controller.triggerCrouchOrSlide();
    } else if (e.code === kb.prone) {
      controller.triggerProne();
    } else if (e.code === kb.jump) {
      controller.triggerJump();
    } else if (e.code === kb.flashlight) {
      controller.toggleFlashlight();
    } else if (e.code === kb.pressCheck) {
      controller.toggleWeaponInspect();
    } else if (e.code === 'KeyE' && gameMode === 'training') {
      pickupBenchWeapon();
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };

  const onMouseDown = (e: MouseEvent) => {
    audio.unlock();
    if (!isLocked || isMenuOpen || isDead) return;
    if (e.button === 0) {
      mouseFireDown = true;
      semiShotConsumed = false;
      if (document.pointerLockElement !== canvas) {
        dragLookActive = true;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    } else if (e.button === 2) {
      isAiming = true;
    }
  };

  const onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) {
      mouseFireDown = false;
      dragLookActive = false;
    } else if (e.button === 2) {
      isAiming = false;
    }
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isLocked || isMenuOpen || isDead) return;
    const sens = (isAiming ? controls.sensitivity.mouseAds : controls.sensitivity.mouseNormal) * 0.0024;
    if (document.pointerLockElement === canvas) {
      applyBodycamLook(e.movementX * sens, -e.movementY * sens * 0.72);
      turnSwayX = Math.max(-28, Math.min(28, turnSwayX - e.movementX * 0.42));
      turnSwayY = Math.max(-18, Math.min(18, turnSwayY - e.movementY * 0.28));
    } else if (dragLookActive && !optics.touchControls) {
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      applyBodycamLook(dx * sens * 1.4, -dy * sens * 0.9);
      turnSwayX = Math.max(-28, Math.min(28, turnSwayX - dx * 0.5));
      turnSwayY = Math.max(-18, Math.min(18, turnSwayY - dy * 0.32));
    }
  };

  const onContextMenu = (e: MouseEvent) => e.preventDefault();

  const onPointerLockChange = () => {
    const locked = document.pointerLockElement === canvas;
    if (!locked && !optics.touchControls && isLocked) {
      isLocked = false;
      callbacks.onLockChange(false);
    } else if (locked) {
      isLocked = true;
      callbacks.onLockChange(true);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('contextmenu', onContextMenu);
  document.addEventListener('pointerlockchange', onPointerLockChange);

  const controller: PlayerControllerHandle = {
    camera: null as unknown as PlayerControllerHandle['camera'],
    update: () => ({
      telemetry: {} as TelemetryState,
      impactBlur: 0,
      damageShader: damageFlash,
      suppressionShader: 0,
      deathBlurShader: isDead ? 1 : 0,
      eyelidCloseShader: 0,
    }),
    getBodyState: (): PlayerBodyState => {
      const lim = getFreeAimLimits();
      return {
        x: px,
        y: py,
        z: pz,
        yaw,
        pitch,
        freeAimYaw: freeAimX * lim.maxYaw,
        freeAimPitch: -freeAimY * lim.maxPitch,
      yawRate: 0,
      pitchRate: 0,
      fwdSpeed: speedMs,
      strafeSpeed: 0,
      velY: 0,
      accelFwd: 0,
      accelStrafe: 0,
      speedMs,
      stridePhase: headBobPhase,
      isCrouching,
      isProne,
      isCrawling: isProne && speedMs > 0.2,
      proneBlend: isProne ? 1 : 0,
      crawlDirFwd: isProne ? 1 : 0,
      crawlDirStrafe: 0,
      isSliding: slideTimer > 0,
      isAirborne: py > 0.06,
      leanValue,
      isAiming,
      flashlightOn,
      isDead,
      suppression: 0,
      exertion: 0,
      landingImpulse: 0,
      bleedIntensity: damageFlash,
      deathElapsed: isDead ? deathTimer : 0,
      playerHp,
      playerMaxHp,
      };
    },
    wantsFire: () => mouseFireDown || virtualFire,
    hasBufferedShotTap: () => bufferedShotTap,
    consumeBufferedShotTap: () => {
      bufferedShotTap = false;
    },
    isAiming: () => isAiming,
    isDeadState: () => isDead,
    applyIncomingHit: (damage, fromX, fromZ) => applyPlayerDamage(damage, fromX, fromZ),
    applySuppression: (amt) => {
      screenShake = Math.min(1, screenShake + amt * 0.35);
    },
    addWeaponRecoil: (pitchKick) => {
      recoilPitchVisual = Math.min(0.18, recoilPitchVisual + pitchKick);
    },
    triggerCameraHandAdjust: () => audio.playCameraAdjust(),
    setCombatStats: () => undefined,
    setDynamicObstacles: (_obs: DynamicObstacle[]) => undefined,
    setReloadHandler: (h) => {
      reloadHandler = h;
    },
    setMagCheckHandler: (h) => {
      magCheckHandler = h;
    },
    setWeaponSwitchHandler: (h) => {
      weaponSwitchHandler = h;
    },
    setPauseHandler: (h) => {
      pauseHandler = h;
    },
    setInteractHandler: (h) => {
      interactHandler = h;
    },
    setGrenadeHandler: (h) => {
      grenadeHandler = h;
    },
    triggerGrenade,
    applyExplosionImpulse: (bx, _by, bz, damage, shakePower) => {
      screenShake = Math.min(1.2, screenShake + shakePower);
      if (damage > 0) applyPlayerDamage(damage, bx, bz);
    },
    setPlayerHealthConfig: (mode, customHp) => {
      trainingCfg = { ...trainingCfg, playerHealthMode: mode, playerCustomHealth: customHp };
      applyTrainingPlayerHp();
    },
    setSlidePullHandlers: () => undefined,
    setControlSettings: (s) => {
      controls = s;
    },
    triggerReload,
    beginReloadHold: () => {
      if (reloadHoldTimer !== null) window.clearTimeout(reloadHoldTimer);
      reloadHoldTimer = window.setTimeout(() => {
        isCheckingMag = true;
        magCheckHandler?.(true);
      }, 260);
    },
    endReloadHold: () => {
      if (reloadHoldTimer !== null) {
        window.clearTimeout(reloadHoldTimer);
        reloadHoldTimer = null;
      }
      if (isCheckingMag) {
        isCheckingMag = false;
        magCheckHandler?.(false);
      } else {
        triggerReload();
      }
    },
    tryBeginSlidePull: () => false,
    updateSlidePullDrag: () => undefined,
    endSlidePull: () => undefined,
    toggleWeaponInspect: () => {
      isInspectingWeapon = !isInspectingWeapon;
      return isInspectingWeapon;
    },
    toggleFlashlight: () => {
      flashlightOn = !flashlightOn;
      audio.playFlashlightClick();
      return flashlightOn;
    },
    setFlashlight: (on) => {
      flashlightOn = on;
    },
    setFlashlightTransform: () => undefined,
    triggerJump: () => {
      if (isDead || py > 0.04) return;
      if (isProne) {
        isProne = false;
        audio.playProneToggle(false);
        return;
      }
      if (isCrouching) {
        isCrouching = false;
        audio.playCrouchToggle(false);
        return;
      }
      vy = 6.2;
      py = 0.02;
    },
    triggerCrouchOrSlide: () => {
      if (isDead) return;
      if (isProne) {
        isProne = false;
        isCrouching = true;
        audio.playCrouchToggle(true);
        return;
      }
      if (speedMs > 4.6 && slideTimer <= 0) {
        slideTimer = 0.55;
        slideDirX = Math.sin(yaw);
        slideDirZ = Math.cos(yaw);
        isCrouching = true;
        audio.playSlide();
        return;
      }
      isCrouching = !isCrouching;
      audio.playCrouchToggle(isCrouching);
    },
    triggerProne: () => {
      if (isDead) return;
      isProne = !isProne;
      if (isProne) isCrouching = false;
      audio.playProneToggle(isProne);
    },
    setVirtualInput: (input) => {
      virtualInput = { ...virtualInput, ...input };
      if (typeof input.lean === 'number') {
        virtualLean = input.lean;
      }
    },
    setVirtualFire: (firing) => {
      audio.unlock();
      virtualFire = firing;
      if (firing) semiShotConsumed = false;
    },
    toggleAim: () => {
      isAiming = !isAiming;
      return isAiming;
    },
    addLookDelta: (dx, dy) => {
      const sens =
        (isAiming ? controls.sensitivity.touchAds : controls.sensitivity.touchNormal) * 0.0044;
      applyBodycamLook(dx * sens, -dy * sens * 0.65);
      turnSwayX = Math.max(-28, Math.min(28, turnSwayX - dx * 0.5));
      turnSwayY = Math.max(-18, Math.min(18, turnSwayY - dy * 0.32));
    },
    resetPosition: resetPlayerState,
    teleportTo: (x, z, nextYaw) => {
      px = x;
      pz = z;
      if (typeof nextYaw === 'number') yaw = nextYaw;
    },
    setAuthoritativeHp: (hp) => {
      playerHp = hp;
    },
    healPlayer: (amt) => {
      playerHp = Math.min(playerMaxHp, playerHp + amt);
    },
    setPointerLocked: (locked) => {
      isLocked = locked;
    },
    dispose: () => undefined,
  };

  void weaponSwitchHandler;
  void pauseHandler;
  void interactHandler;

  rafId = window.requestAnimationFrame(loop);

  return {
    controller,
    updateOptics: (next) => {
      optics = { ...next };
      audio.setEnabled(next.audioEnabled);
      if (next.selectedWeapon !== activeWeapon) {
        activeWeapon = next.selectedWeapon;
        equipProgress = 0;
        isReloading = false;
        reloadStage = 0;
        boltCycleTimer = 0;
        isAiming = false;
        isInspectingWeapon = false;
      }
    },
    updateControls: (next) => {
      controls = next;
    },
    updateTrainingConfig: (next) => {
      trainingCfg = { ...next };
      if (gameMode === 'training') {
        applyTrainingPlayerHp();
        populateTrainingRange();
      }
    },
    setLocked: (locked) => {
      isLocked = locked;
      if (locked) audio.unlock();
    },
    setMenuOpen: (open) => {
      isMenuOpen = open;
    },
    resetAll: resetPlayerState,
    pickupBenchWeapon,
    resetTrainingRange: populateTrainingRange,
    syncRemotePlayers: (players, myId) => {
      localPlayerId = myId;
      const seen = new Set<string>();
      for (let i = 0; i < players.length; i++) {
        const rp = players[i];
        if (rp.id === localPlayerId) continue;
        seen.add(rp.id);
        let existing = actors.find((a) => a.id === rp.id);
        const stance: ActorEntity2D['stance'] = !rp.alive
          ? 'dead'
          : rp.isProne
            ? 'prone'
            : rp.isCrouching
              ? 'crouching'
              : 'standing';
        if (!existing) {
          existing = {
            id: rp.id,
            team: 'remote',
            callsign: rp.callsign,
            x: rp.x,
            z: rp.z,
            targetX: rp.x,
            targetZ: rp.z,
            yaw: rp.yaw,
            targetYaw: rp.yaw,
            hp: rp.hp,
            maxHp: 100,
            alive: rp.alive,
            stance,
            hitTimer: 0,
            muzzleTimer: 0,
            fireCooldown: 0,
            burstLeft: 0,
            stepTimer: 0,
            patrolTimer: 0,
            strafeDir: 1,
            speed: rp.speedMs,
            weaponId: rp.weaponId,
            scale: 1.0,
            bobPhase: rp.stridePhase,
            deathTime: 0,
            groanTimer: 0,
            pingMs: rp.pingMs,
            isReloading: rp.isReloading,
            reloadFrac: rp.reloadFrac ?? 0,
          };
          actors.push(existing);
        } else {
          existing.callsign = rp.callsign;
          existing.targetX = rp.x;
          existing.targetZ = rp.z;
          existing.targetYaw = rp.yaw;
          existing.hp = rp.hp;
          existing.alive = rp.alive;
          existing.stance = stance;
          existing.weaponId = rp.weaponId;
          existing.isReloading = rp.isReloading;
          existing.reloadFrac = rp.reloadFrac ?? 0;
        }
      }
      for (let i = actors.length - 1; i >= 0; i--) {
        if (actors[i].team === 'remote' && !seen.has(actors[i].id)) {
          actors.splice(i, 1);
        }
      }
    },
    triggerRemoteFire: (playerId, weaponId, ox, _oy, oz) => {
      const a = actors.find((it) => it.id === playerId);
      if (a) a.muzzleTimer = 0.09;
      audio.playGunshot(weaponId, Math.hypot(ox - px, oz - pz), { x: ox, y: 1.3, z: oz });
    },
    triggerRemoteDamaged: (targetId, hp) => {
      const a = actors.find((it) => it.id === targetId);
      if (a) {
        a.hp = hp;
        a.hitTimer = 0.2;
      }
    },
    triggerRemoteKilled: (victimId) => {
      const a = actors.find((it) => it.id === victimId);
      if (a) {
        a.alive = false;
        a.stance = 'dead';
        a.deathTime = 0;
      }
    },
    triggerRemoteRespawn: (playerId, x, _y, z, nextYaw, weaponId) => {
      const a = actors.find((it) => it.id === playerId);
      if (a) {
        a.x = x;
        a.z = z;
        a.targetX = x;
        a.targetZ = z;
        a.yaw = nextYaw;
        a.targetYaw = nextYaw;
        a.hp = 100;
        a.alive = true;
        a.stance = 'standing';
        a.weaponId = weaponId;
      }
    },
    applyLocalIncomingHit: (damage, fromX, fromZ, _hitZone, _weaponId, serverHp) => {
      playerHp = serverHp;
      damageFlash = Math.min(1, damageFlash + Math.max(0.35, damage / 60));
      hitDirAngle = Math.atan2(fromX - px, fromZ - pz);
      hitDirTimer = 0.9;
      screenShake = Math.min(1, screenShake + 0.35);
      audio.playPlayerHit();
    },
    markLocalDead: () => {
      isDead = true;
      deathTimer = 0;
      virtualFire = false;
      mouseFireDown = false;
    },
    respawnLocalPlayer: (x, z, nextYaw, hp = 100) => {
      px = x;
      pz = z;
      yaw = nextYaw;
      playerHp = hp;
      isDead = false;
      deathTimer = 0;
      deathDisconnected = false;
      lifeSeq += 1;
    },
    resetLocalMatchLoadout: (x, z, nextYaw) => {
      px = x;
      pz = z;
      yaw = nextYaw;
      playerHp = 100;
      isDead = false;
      deathTimer = 0;
      deathDisconnected = false;
      ammoByWeapon.ak = WEAPON_SPECS.ak.maxAmmo;
      ammoByWeapon.glock = WEAPON_SPECS.glock.maxAmmo;
      ammoByWeapon.sniper = WEAPON_SPECS.sniper.maxAmmo;
      ammoByWeapon.shotgun = WEAPON_SPECS.shotgun.maxAmmo;
      lifeSeq += 1;
    },
    dispose: () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      if (reloadHoldTimer !== null) window.clearTimeout(reloadHoldTimer);
      audio.dispose();
    },
  };
}
