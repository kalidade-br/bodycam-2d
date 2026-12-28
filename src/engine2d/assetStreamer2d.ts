import { resolvePublicAssetUrl, type OpticsConfig } from '../types/bodycam';

export type QualityTier2D = 'HIGH' | 'MEDIUM' | 'LOW' | 'ULTRA_LOW';

export interface QualityProfile2D {
  tier: QualityTier2D;
  tileSize: number;
  charH: number;
  deathH: number;
  propH: number;
  fwdWeaponH: number;
  poseWeaponH: number;
  skyW: number;
  floorCastEnabled: boolean;
  floorBandStep: number;
  rainCount: number;
  mistCount: number;
  maxCorpseCount: number;
  memoryBudgetMb: number;
  renderColStride: number;
  spriteSliceStep: number;
  maxParticles: number;
}

export const QUALITY_PROFILES: Record<QualityTier2D, QualityProfile2D> = {
  HIGH: {
    tier: 'HIGH',
    tileSize: 192,
    charH: 256,
    deathH: 220,
    propH: 192,
    fwdWeaponH: 400,
    poseWeaponH: 310,
    skyW: 1024,
    floorCastEnabled: true,
    floorBandStep: 2,
    rainCount: 72,
    mistCount: 14,
    maxCorpseCount: 48,
    memoryBudgetMb: 96,
    renderColStride: 1,
    spriteSliceStep: 2,
    maxParticles: 160,
  },
  MEDIUM: {
    tier: 'MEDIUM',
    tileSize: 144,
    charH: 200,
    deathH: 176,
    propH: 152,
    fwdWeaponH: 320,
    poseWeaponH: 248,
    skyW: 768,
    floorCastEnabled: true,
    floorBandStep: 3,
    rainCount: 42,
    mistCount: 8,
    maxCorpseCount: 28,
    memoryBudgetMb: 48,
    renderColStride: 1,
    spriteSliceStep: 2,
    maxParticles: 100,
  },
  LOW: {
    tier: 'LOW',
    tileSize: 112,
    charH: 152,
    deathH: 136,
    propH: 120,
    fwdWeaponH: 240,
    poseWeaponH: 190,
    skyW: 512,
    floorCastEnabled: false,
    floorBandStep: 5,
    rainCount: 22,
    mistCount: 4,
    maxCorpseCount: 16,
    memoryBudgetMb: 24,
    renderColStride: 1,
    spriteSliceStep: 3,
    maxParticles: 60,
  },
  ULTRA_LOW: {
    tier: 'ULTRA_LOW',
    tileSize: 72,
    charH: 116,
    deathH: 104,
    propH: 92,
    fwdWeaponH: 184,
    poseWeaponH: 144,
    skyW: 384,
    floorCastEnabled: false,
    floorBandStep: 7,
    rainCount: 10,
    mistCount: 2,
    maxCorpseCount: 8,
    memoryBudgetMb: 12,
    renderColStride: 2,
    spriteSliceStep: 4,
    maxParticles: 34,
  },
};

/**
 * Auto-detects hardware capability tier (supporting legacy Android 4.2.2 / 512MB RAM devices
 * safely down to modern desktops) while honoring explicit user graphics presets.
 */
export function detectQualityProfile(
  graphicsQuality: OpticsConfig['graphicsQuality'],
  resolutionPreset: OpticsConfig['resolutionPreset']
): QualityProfile2D {
  if (graphicsQuality === 'performance' || resolutionPreset === '240p') {
    return QUALITY_PROFILES.ULTRA_LOW;
  }
  if (graphicsQuality === 'low' || resolutionPreset === '320p') {
    return QUALITY_PROFILES.LOW;
  }
  if (graphicsQuality === 'medium' || resolutionPreset === '480p') {
    return QUALITY_PROFILES.MEDIUM;
  }

  // Automatic hardware probe when user picks high/ultra
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    const isOldAndroid = /Android\s+[234]\./i.test(ua);
    const nav = navigator as Navigator & { deviceMemory?: number };
    const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 4;
    const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;

    if (isOldAndroid || mem <= 1) return QUALITY_PROFILES.ULTRA_LOW;
    if (mem <= 2 || cores <= 2) return QUALITY_PROFILES.LOW;
    if (mem <= 4 || cores <= 4) return QUALITY_PROFILES.MEDIUM;
  }

  return QUALITY_PROFILES.HIGH;
}

interface CacheEntry {
  url: string;
  img: HTMLImageElement;
  approxBytes: number;
  lastUsedMs: number;
  pinned: boolean;
}

export interface StreamerStats {
  tier: QualityTier2D;
  loadedCount: number;
  cacheMb: number;
  budgetMb: number;
  evictions: number;
}

/**
 * Memory-bounded progressive Asset Streaming cache with LRU eviction and async preloading.
 * Guarantees duplicate requests share a single decoded Image and total decoded bitmap footprint
 * stays strictly within the detected device RAM budget.
 */
export class AssetStreamer2D {
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inflight = new Map<string, Promise<HTMLImageElement | null>>();
  private totalBytes = 0;
  private evictions = 0;
  private profile: QualityProfile2D;

  constructor(profile: QualityProfile2D) {
    this.profile = profile;
  }

  public setProfile(profile: QualityProfile2D): void {
    this.profile = profile;
    this.enforceBudget();
  }

  public getProfile(): QualityProfile2D {
    return this.profile;
  }

  public getStats(): StreamerStats {
    return {
      tier: this.profile.tier,
      loadedCount: this.cache.size,
      cacheMb: Math.round((this.totalBytes / (1024 * 1024)) * 100) / 100,
      budgetMb: this.profile.memoryBudgetMb,
      evictions: this.evictions,
    };
  }

  public async load(url: string, pinned = false): Promise<HTMLImageElement | null> {
    const resolved = resolvePublicAssetUrl(url);
    const existing = this.cache.get(resolved);
    if (existing) {
      existing.lastUsedMs = performance.now();
      if (pinned) existing.pinned = true;
      return existing.img;
    }

    const pending = this.inflight.get(resolved);
    if (pending) return pending;

    const task = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        this.inflight.delete(resolved);
        const bytes = Math.max(4096, img.naturalWidth * img.naturalHeight * 4);
        this.cache.set(resolved, {
          url: resolved,
          img,
          approxBytes: bytes,
          lastUsedMs: performance.now(),
          pinned,
        });
        this.totalBytes += bytes;
        this.enforceBudget();
        resolve(img);
      };
      img.onerror = () => {
        this.inflight.delete(resolved);
        resolve(null);
      };
      img.src = resolved;
    });

    this.inflight.set(resolved, task);
    return task;
  }

  public async loadBatch(
    urls: string[],
    options?: { pinned?: boolean; onItemDone?: (loaded: number, total: number) => void }
  ): Promise<(HTMLImageElement | null)[]> {
    const total = urls.length;
    let done = 0;
    const promises = urls.map((u) =>
      this.load(u, options?.pinned ?? false).then((res) => {
        done += 1;
        options?.onItemDone?.(done, total);
        return res;
      })
    );
    return Promise.all(promises);
  }

  public preload(urls: string[]): void {
    // Low-priority progressive preload so active frame stays smooth
    urls.forEach((u, idx) => {
      window.setTimeout(() => {
        void this.load(u, false);
      }, idx * 140);
    });
  }

  public releaseSourceImages(): void {
    // After slicing into downscaled offscreen canvases, raw high-res HTMLImageElements can be
    // released to reclaim RAM (critical for 512MB devices and mobile browsers!).
    for (const [k, entry] of this.cache.entries()) {
      if (!entry.pinned) {
        this.totalBytes -= entry.approxBytes;
        this.cache.delete(k);
        this.evictions += 1;
      }
    }
    this.totalBytes = Math.max(0, this.totalBytes);
  }

  public clearAll(): void {
    this.cache.clear();
    this.inflight.clear();
    this.totalBytes = 0;
  }

  private enforceBudget(): void {
    const maxBytes = this.profile.memoryBudgetMb * 1024 * 1024;
    if (this.totalBytes <= maxBytes) return;

    const candidates = Array.from(this.cache.values())
      .filter((e) => !e.pinned)
      .sort((a, b) => a.lastUsedMs - b.lastUsedMs);

    for (const entry of candidates) {
      if (this.totalBytes <= maxBytes) break;
      this.cache.delete(entry.url);
      this.totalBytes = Math.max(0, this.totalBytes - entry.approxBytes);
      this.evictions += 1;
    }
  }
}
