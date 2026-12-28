import { useEffect, useRef } from 'react';
import type {
  MultiplayerViewportBridge,
  TabletInteractionBridge,
  TrainingViewportBridge,
} from './BodycamViewport';
import { createDoomEngine2D, type DoomEngine2DInstance } from '../engine2d/doomEngine2d';
import type { PlayerControllerHandle } from '../engine/playerController';
import type { MultiplayerClient } from '../net/multiplayerClient';
import {
  createDefaultTrainingConfig,
  type BootLoadProgress,
  type ControlSettings,
  type OpticsConfig,
  type TabletScreenProjection,
  type TelemetryState,
  type TrainingConfig,
  type WeaponId,
} from '../types/bodycam';
import type { GameMode } from '../types/multiplayer';

interface DoomViewport2DProps {
  optics: OpticsConfig;
  controls: ControlSettings;
  isLocked: boolean;
  isMenuOpen: boolean;
  gameMode: GameMode;
  trainingConfig?: TrainingConfig;
  trainingBridgeRef?: React.RefObject<TrainingViewportBridge | null>;
  multiplayerClientRef?: React.RefObject<MultiplayerClient | null>;
  multiplayerBridgeRef?: React.RefObject<MultiplayerViewportBridge | null>;
  onLockChange: (locked: boolean) => void;
  onTelemetry: (telemetry: TelemetryState) => void;
  onSoldierLoadState: (state: 'loading' | 'ready' | 'error') => void;
  onBootProgress: (progress: BootLoadProgress) => void;
  onTabletProjectionFrame?: (proj: TabletScreenProjection | null) => void;
  tabletBridgeRef?: React.RefObject<TabletInteractionBridge | null>;
  onToggleWeapon: () => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onOpenMenu: () => void;
  resetSignal: number;
  retryLoadSignal: number;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  controllerRef: React.RefObject<PlayerControllerHandle | null>;
  reticleRef?: React.RefObject<HTMLDivElement | null>;
  magCheckRef?: React.RefObject<HTMLDivElement | null>;
}

export function DoomViewport2D({
  optics,
  controls,
  isLocked,
  isMenuOpen,
  gameMode,
  trainingConfig = createDefaultTrainingConfig(),
  trainingBridgeRef,
  multiplayerClientRef,
  multiplayerBridgeRef,
  onLockChange,
  onTelemetry,
  onSoldierLoadState,
  onBootProgress,
  onTabletProjectionFrame,
  tabletBridgeRef,
  onToggleWeapon,
  onSelectWeapon,
  onOpenMenu,
  resetSignal,
  canvasRef,
  controllerRef,
}: DoomViewport2DProps) {
  const engineRef = useRef<DoomEngine2DInstance | null>(null);
  const opticsRef = useRef(optics);
  const controlsRef = useRef(controls);
  const trainingCfgRef = useRef(trainingConfig);
  const callbacksRef = useRef({
    onLockChange,
    onTelemetry,
    onSoldierLoadState,
    onBootProgress,
    onToggleWeapon,
    onSelectWeapon,
    onOpenMenu,
  });

  opticsRef.current = optics;
  controlsRef.current = controls;
  trainingCfgRef.current = trainingConfig;
  callbacksRef.current = {
    onLockChange,
    onTelemetry,
    onSoldierLoadState,
    onBootProgress,
    onToggleWeapon,
    onSelectWeapon,
    onOpenMenu,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const emptyMpRef: React.RefObject<MultiplayerClient | null> = multiplayerClientRef ?? {
      current: null,
    };

    const instance = createDoomEngine2D(
      canvas,
      opticsRef.current,
      controlsRef.current,
      gameMode,
      trainingCfgRef.current,
      emptyMpRef,
      {
        onLockChange: (l) => callbacksRef.current.onLockChange(l),
        onTelemetry: (t) => callbacksRef.current.onTelemetry(t),
        onSoldierLoadState: (s) => callbacksRef.current.onSoldierLoadState(s),
        onBootProgress: (p) => callbacksRef.current.onBootProgress(p),
        onToggleWeapon: () => callbacksRef.current.onToggleWeapon(),
        onSelectWeapon: (w) => callbacksRef.current.onSelectWeapon(w),
        onOpenMenu: () => callbacksRef.current.onOpenMenu(),
      }
    );

    engineRef.current = instance;
    controllerRef.current = instance.controller;

    if (tabletBridgeRef) {
      tabletBridgeRef.current = {
        setPointer: () => undefined,
        triggerTap: () => undefined,
      };
    }

    if (trainingBridgeRef) {
      trainingBridgeRef.current = {
        pickupBenchWeapon: () => instance.pickupBenchWeapon(),
        resetRange: () => instance.resetTrainingRange(),
      };
    }

    if (multiplayerBridgeRef) {
      multiplayerBridgeRef.current = {
        syncRemotePlayers: (players, localId) => instance.syncRemotePlayers(players, localId),
        triggerRemoteFire: (id, w, ox, oy, oz, dx, dy, dz) =>
          instance.triggerRemoteFire(id, w, ox, oy, oz, dx, dy, dz),
        triggerRemoteDamaged: (id, hp, zone, hx, hy, hz, ax, az, helmet) =>
          instance.triggerRemoteDamaged(id, hp, zone, hx, hy, hz, ax, az, helmet),
        triggerRemoteKilled: (id, kx, kz, zone, hx, hy, hz, hs) =>
          instance.triggerRemoteKilled(id, kx, kz, zone, hx, hy, hz, hs),
        triggerRemoteRespawn: (id, x, y, z, yaw, w) =>
          instance.triggerRemoteRespawn(id, x, y, z, yaw, w),
        applyLocalIncomingHit: (dmg, fx, fz, zone, w, serverHp) =>
          instance.applyLocalIncomingHit(dmg, fx, fz, zone, w, serverHp),
        markLocalDead: () => instance.markLocalDead(),
        respawnLocalPlayer: (x, z, yaw, hp) => instance.respawnLocalPlayer(x, z, yaw, hp),
        resetLocalMatchLoadout: (x, z, yaw) => instance.resetLocalMatchLoadout(x, z, yaw),
      };
    }

    // No 3D angled tablet mesh in 2D mode — keep PauseOpticsOverlay in crisp fullscreen flat mode
    onTabletProjectionFrame?.(null);

    return () => {
      instance.dispose();
      engineRef.current = null;
      if (controllerRef.current === instance.controller) {
        controllerRef.current = null;
      }
      if (trainingBridgeRef) trainingBridgeRef.current = null;
      if (multiplayerBridgeRef) multiplayerBridgeRef.current = null;
    };
  }, [
    gameMode,
    canvasRef,
    controllerRef,
    multiplayerClientRef,
    multiplayerBridgeRef,
    trainingBridgeRef,
    tabletBridgeRef,
    onTabletProjectionFrame,
  ]);

  useEffect(() => {
    engineRef.current?.updateOptics(optics);
  }, [optics]);

  useEffect(() => {
    engineRef.current?.updateControls(controls);
  }, [controls]);

  useEffect(() => {
    engineRef.current?.updateTrainingConfig(trainingConfig);
  }, [trainingConfig]);

  useEffect(() => {
    engineRef.current?.setLocked(isLocked);
  }, [isLocked]);

  useEffect(() => {
    engineRef.current?.setMenuOpen(isMenuOpen);
    if (isMenuOpen) {
      onTabletProjectionFrame?.(null);
    }
  }, [isMenuOpen, onTabletProjectionFrame]);

  useEffect(() => {
    if (resetSignal > 0) {
      engineRef.current?.resetAll();
    }
  }, [resetSignal]);

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      className="block w-full h-full bg-zinc-950 outline-none cursor-crosshair touch-none"
      aria-label="BODYCAM 2D Doom-style First-Person Viewport"
    />
  );
}
