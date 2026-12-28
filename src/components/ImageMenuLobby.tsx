import {
  Crosshair,
  Flashlight,
  Globe,
  Maximize,
  Minimize,
  Play,
  Shield,
  Skull,
  Smartphone,
  Sliders,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { MENU_DESK_IMAGE_URL } from '../engine2d/spriteAtlas2d';
import {
  getWeaponProfile,
  resolvePublicAssetUrl,
  WEAPON_PROFILES,
  type GraphicsQuality,
  type LightingPreset,
  type OpticsConfig,
  type ResolutionPreset,
  type ScreenDisplayMode,
  type TrainingConfig,
} from '../types/bodycam';
import type { GameMode, RoomStatusInfo } from '../types/multiplayer';
import { TrainingConfigPanel } from './TrainingConfigPanel';
import { WeaponProfileImage } from './WeaponProfileImage';

export type EngineMode = '2d' | '3d';

type HotspotDrawer = 'none' | 'weapons' | 'mode' | 'optics' | 'radio';

interface ImageMenuLobbyProps {
  optics: OpticsConfig;
  gameMode: GameMode;
  engineMode: EngineMode;
  trainingConfig: TrainingConfig;
  screenMode: ScreenDisplayMode;
  callsign: string;
  roomInfo: RoomStatusInfo | null;
  onChangeEngineMode: (mode: EngineMode) => void;
  onChangeGameMode: (mode: GameMode) => void;
  onChangeTrainingConfig: (next: TrainingConfig) => void;
  onChangeOptics: (next: OpticsConfig) => void;
  onChangeCallsign: (next: string) => void;
  onCommitCallsign: (next: string) => void;
  onToggleFullscreen: () => void;
  onOpenFullMenu: () => void;
  onOpenLeaderboard: () => void;
  onOpenHudCustomizer: () => void;
  onEnterCombat: () => void;
}

const MODE_LABELS: Record<GameMode, { title: string; subtitle: string; accent: string }> = {
  normal: { title: 'Solo · Trincheiras', subtitle: 'IA Tática', accent: 'text-amber-300 border-amber-400/70' },
  training: { title: 'Treinamento', subtitle: 'Estande & Bots', accent: 'text-sky-300 border-sky-400/70' },
  zombies: { title: 'Horda Zumbi', subtitle: 'Ondas Infinitas', accent: 'text-rose-300 border-rose-400/70' },
  multiplayer: { title: 'Online PvP', subtitle: 'SWAT vs SWAT', accent: 'text-emerald-300 border-emerald-400/70' },
};

const QUICK_RES: Array<{ id: ResolutionPreset; label: string }> = [
  { id: '240p', label: '240p' },
  { id: '320p', label: '320p' },
  { id: '480p', label: '480p' },
  { id: '720p', label: '720p' },
  { id: 'native', label: 'Nativo' },
];

const QUICK_GFX: Array<{ id: GraphicsQuality; label: string }> = [
  { id: 'performance', label: 'Leve (512MB)' },
  { id: 'low', label: 'Baixo' },
  { id: 'medium', label: 'Médio' },
  { id: 'high', label: 'Alto' },
];

export function ImageMenuLobby({
  optics,
  gameMode,
  engineMode,
  trainingConfig,
  screenMode,
  callsign,
  roomInfo,
  onChangeEngineMode,
  onChangeGameMode,
  onChangeTrainingConfig,
  onChangeOptics,
  onChangeCallsign,
  onCommitCallsign,
  onToggleFullscreen,
  onOpenFullMenu,
  onOpenLeaderboard,
  onOpenHudCustomizer,
  onEnterCombat,
}: ImageMenuLobbyProps) {
  const [drawer, setDrawer] = useState<HotspotDrawer>('none');
  const [imgFailed, setImgFailed] = useState(false);

  const activeWeapon = getWeaponProfile(optics.selectedWeapon);
  const modeMeta = MODE_LABELS[gameMode];
  const deskUrl = resolvePublicAssetUrl(MENU_DESK_IMAGE_URL);

  const updateOptics = <K extends keyof OpticsConfig>(key: K, value: OpticsConfig[K]) => {
    onChangeOptics({ ...optics, [key]: value });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07090d] text-zinc-100 select-none">
      {/* Full-screen Interactive Tactical Command Room Photograph */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1b2026_0%,#090c11_75%)]" />
      {!imgFailed && (
        <img
          src={deskUrl}
          alt="Sala de comando tático interativa"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/40"
        aria-hidden="true"
      />

      {/* Top Minimal Brand + Full Menu Switch */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="text-base sm:text-xl font-bold tracking-wider text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] whitespace-nowrap">
            BODYCAM
          </h1>
          <span className="hidden sm:inline text-xs text-zinc-200/85 drop-shadow whitespace-nowrap">
            {engineMode === '2d' ? 'Edição 2D Realista (Estilo Doom)' : 'Edição 3D WebGL'} · Clique nos objetos
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={resolvePublicAssetUrl('/classic-2d.html')}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/70 hover:bg-black/85 border border-emerald-400/50 text-xs font-medium text-emerald-200 transition-colors whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Android 4.2.2</span>
            <span className="sm:hidden">Leve</span>
          </a>

          <button
            type="button"
            onClick={() => onChangeEngineMode(engineMode === '2d' ? '3d' : '2d')}
            className="min-h-[36px] px-3 py-1.5 rounded-md bg-black/70 hover:bg-black/85 border border-amber-400/55 text-xs font-semibold text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Motor: {engineMode === '2d' ? '2D Doom' : '3D WebGL'}
          </button>

          <button
            type="button"
            onClick={onOpenFullMenu}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/70 hover:bg-black/85 border border-white/25 text-xs font-medium text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Menu Completo</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={screenMode === 'fullscreen' ? 'Sair da tela cheia' : 'Tela cheia'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-black/70 hover:bg-black/85 border border-white/25 text-zinc-100 cursor-pointer"
          >
            {screenMode === 'fullscreen' ? (
              <Minimize className="w-4 h-4" />
            ) : (
              <Maximize className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Interactive Image Hotspots Mapped Directly Over Physical Room Objects */}
      <div className="absolute inset-0 z-10">
        {/* 1. Gun Rack on Left Wall -> Armamento */}
        <button
          type="button"
          onClick={() => setDrawer(drawer === 'weapons' ? 'none' : 'weapons')}
          aria-label="Selecionar arma no rack de armas"
          className={`group absolute left-[3%] top-[16%] w-[26%] h-[60%] rounded-lg border-2 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 ${
            drawer === 'weapons'
              ? 'border-amber-400 bg-amber-400/12'
              : 'border-white/0 hover:border-amber-400/75 hover:bg-black/20'
          }`}
        >
          <span className="absolute left-1/2 bottom-3 -translate-x-1/2 px-2.5 py-1 rounded bg-black/80 border border-white/20 text-[11px] sm:text-xs font-semibold text-white whitespace-nowrap shadow-lg">
            Armas · {activeWeapon.name}
          </span>
        </button>

        {/* 2. Mission Map Board -> Modo de Jogo */}
        <button
          type="button"
          onClick={() => setDrawer(drawer === 'mode' ? 'none' : 'mode')}
          aria-label="Mudar modo de jogo no mapa"
          className={`group absolute left-[30.5%] top-[19%] w-[18%] h-[33%] rounded-lg border-2 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 ${
            drawer === 'mode'
              ? 'border-sky-400 bg-sky-400/12'
              : 'border-white/0 hover:border-sky-400/75 hover:bg-black/20'
          }`}
        >
          <span className={`absolute left-1/2 bottom-2 -translate-x-1/2 px-2.5 py-1 rounded bg-black/80 border text-[11px] sm:text-xs font-semibold whitespace-nowrap shadow-lg ${modeMeta.accent}`}>
            {modeMeta.title}
          </span>
        </button>

        {/* 3. Rugged Glowing Tablet (Center Desk) -> PLAY / COMBAT */}
        <button
          type="button"
          onClick={onEnterCombat}
          aria-label="Iniciar partida"
          className="group absolute left-[41.5%] top-[50%] w-[18.5%] h-[27%] rounded-lg border-2 border-amber-400/75 bg-amber-400/10 hover:bg-amber-400/22 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-400 group-hover:bg-amber-300 text-zinc-950 text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(0,0,0,0.85)] whitespace-nowrap">
            <Play className="w-3.5 h-3.5 fill-current" />
            JOGAR
          </span>
        </button>

        {/* 4. Ballistic Helmet & NVG -> Óptica, Vídeo & Som */}
        <button
          type="button"
          onClick={() => setDrawer(drawer === 'optics' ? 'none' : 'optics')}
          aria-label="Abrir configurações de vídeo, óptica e áudio no capacete"
          className={`group absolute left-[61%] top-[46%] w-[18.5%] h-[31%] rounded-lg border-2 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400 ${
            drawer === 'optics'
              ? 'border-emerald-400 bg-emerald-400/12'
              : 'border-white/0 hover:border-emerald-400/75 hover:bg-black/20'
          }`}
        >
          <span className="absolute left-1/2 bottom-2 -translate-x-1/2 px-2.5 py-1 rounded bg-black/80 border border-white/20 text-[11px] sm:text-xs font-semibold text-white whitespace-nowrap shadow-lg">
            Vídeo e Som · {optics.resolutionPreset}
          </span>
        </button>

        {/* 5. Field Radio & Ammo Box -> Controles, Online & Ranking */}
        <button
          type="button"
          onClick={() => setDrawer(drawer === 'radio' ? 'none' : 'radio')}
          aria-label="Abrir controles e ranking no rádio"
          className={`group absolute left-[80.5%] top-[22%] w-[18%] h-[56%] rounded-lg border-2 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 ${
            drawer === 'radio'
              ? 'border-amber-400 bg-amber-400/12'
              : 'border-white/0 hover:border-amber-400/75 hover:bg-black/20'
          }`}
        >
          <span className="absolute left-1/2 bottom-3 -translate-x-1/2 px-2.5 py-1 rounded bg-black/80 border border-white/20 text-[11px] sm:text-xs font-semibold text-white whitespace-nowrap shadow-lg">
            Controles e Online
          </span>
        </button>
      </div>

      {/* Bottom Compact Instruction & Current Selection Summary */}
      {drawer === 'none' && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-md bg-black/75 border border-white/15 text-[11px] sm:text-xs text-zinc-200 whitespace-nowrap flex items-center gap-2.5">
          <span>{modeMeta.title}</span>
          <span className="text-white/30">·</span>
          <span>{activeWeapon.name}</span>
          <span className="text-white/30">·</span>
          <span>{optics.audioEnabled ? 'Som ligado' : 'Sem som'}</span>
          {roomInfo && (
            <>
              <span className="text-white/30">·</span>
              <span className="text-emerald-300 tabular-nums">
                {roomInfo.players}/{roomInfo.maxPlayers} online
              </span>
            </>
          )}
        </div>
      )}

      {/* Contextual Hotspot Drawers */}
      {drawer !== 'none' && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center bg-black/45 p-3 sm:p-6">
          <div className="w-full max-w-xl max-h-[82dvh] overflow-y-auto rounded-xl border border-white/20 bg-[#0b0f16]/95 backdrop-blur-md p-4 sm:p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h2 className="text-sm font-bold text-white">
                {drawer === 'weapons'
                  ? 'Armamento'
                  : drawer === 'mode'
                    ? 'Modo de Jogo'
                    : drawer === 'optics'
                      ? 'Vídeo, Motor e Som'
                      : 'Controles e Online'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                aria-label="Fechar painel"
                className="w-8 h-8 rounded-md bg-white/8 hover:bg-white/15 flex items-center justify-center text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {drawer === 'weapons' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {WEAPON_PROFILES.map((wp) => {
                    const active = optics.selectedWeapon === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => updateOptics('selectedWeapon', wp.id)}
                        className={`rounded-lg border overflow-hidden text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-400/14'
                            : 'border-white/12 bg-black/50 hover:border-white/30'
                        }`}
                      >
                        <WeaponProfileImage weaponId={wp.id} className="w-full h-16 bg-[#0a0e15]" />
                        <div className="px-2.5 py-1.5 flex items-center justify-between">
                          <span className={`text-xs font-semibold ${active ? 'text-amber-300' : 'text-white'}`}>
                            {wp.name}
                          </span>
                          <span className="text-[10px] text-zinc-400">{wp.caliber}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => updateOptics('tacticalDevice', 'flashlight')}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      optics.tacticalDevice === 'flashlight'
                        ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                        : 'bg-white/5 text-zinc-200 border-white/12'
                    }`}
                  >
                    <Flashlight className="w-3.5 h-3.5" />
                    Lanterna
                  </button>
                  <button
                    type="button"
                    onClick={() => updateOptics('tacticalDevice', 'laser')}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      optics.tacticalDevice === 'laser'
                        ? 'bg-red-500 text-white border-red-400 font-semibold'
                        : 'bg-white/5 text-zinc-200 border-white/12'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    Laser Vermelho
                  </button>
                </div>
              </div>
            )}

            {drawer === 'mode' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'normal', label: 'Solo · Trincheiras', Icon: Shield, activeCls: 'bg-amber-400 text-zinc-950 border-amber-300' },
                      { id: 'training', label: 'Treinamento', Icon: Target, activeCls: 'bg-sky-400 text-zinc-950 border-sky-300' },
                      { id: 'zombies', label: 'Horda Zumbi', Icon: Skull, activeCls: 'bg-rose-500 text-white border-rose-400' },
                      { id: 'multiplayer', label: 'Online PvP', Icon: Globe, activeCls: 'bg-emerald-400 text-zinc-950 border-emerald-300' },
                    ] as const
                  ).map(({ id, label, Icon, activeCls }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeGameMode(id)}
                      className={`min-h-[48px] px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                        gameMode === id
                          ? activeCls
                          : 'bg-white/5 text-zinc-200 border-white/12 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>

                {gameMode === 'training' && (
                  <div className="pt-2 border-t border-white/10">
                    <TrainingConfigPanel
                      config={trainingConfig}
                      onChange={onChangeTrainingConfig}
                      compact
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={onEnterCombat}
                  className="w-full min-h-[46px] rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Iniciar {modeMeta.title}
                </button>
              </div>
            )}

            {drawer === 'optics' && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-zinc-300 mb-1.5">Motor Gráfico</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeEngineMode('2d')}
                      className={`min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
                        engineMode === '2d'
                          ? 'bg-amber-400 text-zinc-950 border-amber-300'
                          : 'bg-white/5 text-zinc-200 border-white/12'
                      }`}
                    >
                      2D Realista (Doom)
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeEngineMode('3d')}
                      className={`min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
                        engineMode === '3d'
                          ? 'bg-amber-400 text-zinc-950 border-amber-300'
                          : 'bg-white/5 text-zinc-200 border-white/12'
                      }`}
                    >
                      3D Completo (WebGL)
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-zinc-300 mb-1.5">Resolução Interna</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {QUICK_RES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => updateOptics('resolutionPreset', r.id)}
                        className={`min-h-[36px] rounded border text-xs font-medium cursor-pointer ${
                          optics.resolutionPreset === r.id
                            ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                            : 'bg-white/5 text-zinc-200 border-white/12'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-zinc-300 mb-1.5">Qualidade e Memória</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {QUICK_GFX.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateOptics('graphicsQuality', g.id)}
                        className={`min-h-[36px] px-1 rounded border text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                          optics.graphicsQuality === g.id
                            ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                            : 'bg-white/5 text-zinc-200 border-white/12'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-zinc-300 mb-1.5">Clima</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'overcast', label: 'Nublado' },
                        { id: 'dusk', label: 'Entardecer' },
                        { id: 'night', label: 'Noturno' },
                      ] as Array<{ id: LightingPreset; label: string }>
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateOptics('lightingPreset', p.id)}
                        className={`min-h-[36px] rounded border text-xs font-medium cursor-pointer ${
                          optics.lightingPreset === p.id
                            ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                            : 'bg-white/5 text-zinc-200 border-white/12'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => updateOptics('audioEnabled', !optics.audioEnabled)}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
                      optics.audioEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                        : 'bg-white/5 border-white/12 text-zinc-300'
                    }`}
                  >
                    {optics.audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    {optics.audioEnabled ? 'Som On' : 'Mudo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateOptics('irNightMode', !optics.irNightMode)}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium cursor-pointer ${
                      optics.irNightMode
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                        : 'bg-white/5 border-white/12 text-zinc-300'
                    }`}
                  >
                    IR: {optics.irNightMode ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateOptics('touchControls', !optics.touchControls)}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium cursor-pointer ${
                      optics.touchControls
                        ? 'bg-amber-400/20 border-amber-400/55 text-amber-200'
                        : 'bg-white/5 border-white/12 text-zinc-300'
                    }`}
                  >
                    Touch: {optics.touchControls ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {drawer === 'radio' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">Apelido / Callsign</label>
                  <input
                    type="text"
                    maxLength={20}
                    value={callsign}
                    onChange={(e) => onChangeCallsign(e.target.value)}
                    onBlur={(e) => onCommitCallsign(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/18 text-xs font-mono text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onOpenHudCustomizer}
                    className="min-h-[42px] rounded-lg border border-white/15 bg-white/6 hover:bg-white/12 text-xs font-medium text-white cursor-pointer"
                  >
                    Editar HUD Touch
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    className="min-h-[42px] rounded-lg border border-amber-400/40 bg-amber-400/12 hover:bg-amber-400/22 text-xs font-medium text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    Ranking Global
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenFullMenu}
                  className="w-full min-h-[42px] rounded-lg border border-white/18 bg-white/8 hover:bg-white/14 text-xs font-semibold text-white cursor-pointer"
                >
                  Configurar Teclado, Controle USB e Conta Google
                </button>

                <a
                  href={resolvePublicAssetUrl('/classic-2d.html')}
                  className="w-full min-h-[42px] rounded-lg border border-emerald-400/45 bg-emerald-500/12 hover:bg-emerald-500/22 text-xs font-semibold text-emerald-200 inline-flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-4 h-4" />
                  Abrir Versão Standalone Android 4.2.2 (512MB RAM)
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
