import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useReducedMotion } from 'motion/react';
import { CAMERA_PRESETS, TIME_OF_DAY_PRESETS } from '@/config/company';
import type {
  CameraPresetId,
  ProjectConfig,
  TimeOfDay,
} from '@/types';
import { checkWebGLSupport } from '@/hooks/useEnvironment';
import { FallbackIllustration } from './FallbackIllustration';
import { ProjectArtwork } from '@/components/ui/ProjectArtwork';
import { getProjectForId } from '@/utils/pricing';
import { VillaModel } from './VillaModel';

interface SceneLightsProps {
  timeOfDay: TimeOfDay;
  mode: 'island' | 'landscape';
}

function SceneLights({ timeOfDay, mode }: SceneLightsProps) {
  const { gl, invalidate } = useThree();
  const preset =
    TIME_OF_DAY_PRESETS.find((item) => item.id === timeOfDay) ?? TIME_OF_DAY_PRESETS[1];

  useEffect(() => {
    gl.toneMappingExposure = preset.exposure;
    gl.setClearColor('#f5f3ee', mode === 'island' ? 0 : 1);
    invalidate();
  }, [gl, preset, mode, invalidate]);

  return (
    <>
      {mode === 'landscape' && <color attach="background" args={[preset.sky]} />}
      <fog
        attach="fog"
        args={mode === 'island' ? ['#f5f3ee', 86, 175] : [preset.fog, 46, 122]}
      />
      <ambientLight color={preset.ambientColor} intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />
      <directionalLight
        position={preset.sunPosition}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
      />
    </>
  );
}

interface CameraRigProps {
  preset: CameraPresetId;
  presetNonce: number;
  zoomEvent: { dir: 1 | -1; id: number };
  enableWheelZoom: boolean;
  touchRotate: boolean;
  interactive: boolean;
  intro: boolean;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function CameraRig({
  preset,
  presetNonce,
  zoomEvent,
  enableWheelZoom,
  touchRotate,
  interactive,
  intro,
}: CameraRigProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl, invalidate } = useThree();
  const reduceMotion = useReducedMotion();

  const tween = useRef({
    active: false,
    start: 0,
    duration: 1,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  });
  const mounted = useRef(false);

  useEffect(() => {
    gl.domElement.style.touchAction = touchRotate ? 'none' : 'pan-y';
  }, [gl, touchRotate]);

  const beginTween = (
    toPos: [number, number, number] | THREE.Vector3,
    toTarget: [number, number, number] | THREE.Vector3,
    duration: number,
  ) => {
    const c = controls.current;
    if (!c) return;
    tween.current.fromPos.copy(camera.position);
    tween.current.toPos.set(...(Array.isArray(toPos) ? toPos : toPos.toArray()));
    tween.current.fromTarget.copy(c.target);
    tween.current.toTarget.set(
      ...(Array.isArray(toTarget) ? toTarget : toTarget.toArray()),
    );
    tween.current.start = performance.now();
    tween.current.duration = duration;
    tween.current.active = true;
    invalidate();
  };

  // Вступительный подлёт камеры.
  useEffect(() => {
    const found = CAMERA_PRESETS.find((p) => p.id === preset) ?? CAMERA_PRESETS[0];
    if (!intro || reduceMotion) {
      camera.position.set(...found.position);
      if (controls.current) {
        controls.current.target.set(...found.target);
        controls.current.update();
      }
      invalidate();
    } else {
      camera.position.set(
        found.position[0] * 1.42 + 6,
        found.position[1] * 1.5 + 6,
        found.position[2] * 1.4 + 8,
      );
      if (controls.current) {
        controls.current.target.set(...found.target);
        beginTween(found.position, found.target, 2.1);
      }
    }
    mounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Переход на выбранный ракурс.
  useEffect(() => {
    if (!mounted.current) return;
    const found = CAMERA_PRESETS.find((p) => p.id === preset) ?? CAMERA_PRESETS[0];
    beginTween(
      found.position,
      found.target,
      reduceMotion ? 0.01 : 1.2,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetNonce]);

  // Плавный зум от кнопок «+» и «−».
  useEffect(() => {
    if (zoomEvent.id === 0 || !controls.current) return;
    const c = controls.current;
    const offset = camera.position.clone().sub(c.target);
    const currentLen = offset.length();
    const nextLen = THREE.MathUtils.clamp(
      currentLen * (zoomEvent.dir === 1 ? 0.8 : 1.25),
      11,
      54,
    );
    offset.normalize().multiplyScalar(nextLen);
    const destination = c.target.clone().add(offset);
    destination.y = Math.max(2.2, destination.y);
    beginTween(destination, c.target, reduceMotion ? 0.01 : 0.55);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomEvent.id]);

  useFrame(() => {
    const t = tween.current;
    if (!t.active) return;
    const raw = t.duration <= 0.02 ? 1 : (performance.now() - t.start) / (t.duration * 1000);
    const progress = Math.min(1, Math.max(0, raw));
    const eased = easeInOutCubic(progress);
    camera.position.lerpVectors(t.fromPos, t.toPos, eased);
    if (controls.current) {
      controls.current.target.lerpVectors(t.fromTarget, t.toTarget, eased);
      controls.current.update();
    }
    if (camera.position.y < 1.2) camera.position.y = 1.2;
    invalidate();
    if (progress >= 1) t.active = false;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={interactive}
      enableDamping
      dampingFactor={0.085}
      enablePan={false}
      enableRotate={touchRotate}
      enableZoom={enableWheelZoom}
      minDistance={11}
      maxDistance={54}
      minPolarAngle={0.2}
      maxPolarAngle={1.43}
      rotateSpeed={0.58}
      zoomSpeed={0.72}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        tween.current.active = false;
      }}
      onChange={() => invalidate()}
    />
  );
}

function ContextEvents({
  onReady,
  onLost,
  active,
}: {
  onReady: () => void;
  onLost: () => void;
  active: boolean;
}) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener('webglcontextlost', lost, false);
    onReady();
    invalidate();
    return () => canvas.removeEventListener('webglcontextlost', lost, false);
  }, [gl, onLost, onReady, invalidate]);

  return null;
}

interface BoundaryState {
  failed: boolean;
}

class ThreeErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  BoundaryState
> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export interface VillaCanvasProps {
  projectId?: string;
  config: ProjectConfig;
  timeOfDay?: TimeOfDay;
  preset?: CameraPresetId;
  presetNonce?: number;
  zoomEvent?: { dir: 1 | -1; id: number };
  active?: boolean;
  mode?: 'island' | 'landscape';
  enableWheelZoom?: boolean;
  touchRotate?: boolean;
  interactive?: boolean;
  intro?: boolean;
  posterVisible?: boolean;
  prefer2D?: boolean;
  className?: string;
}

export function VillaCanvas({
  projectId = 'monolith-01',
  config,
  timeOfDay = 'day',
  preset = 'facade',
  presetNonce = 0,
  zoomEvent = { dir: 1, id: 0 },
  active = true,
  mode = 'landscape',
  enableWheelZoom = false,
  touchRotate = true,
  interactive = true,
  intro = true,
  posterVisible = false,
  prefer2D = false,
  className = '',
}: VillaCanvasProps) {
  const [webglOk] = useState(() => checkWebGLSupport());
  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const handleReady = useRef(() => {
    window.setTimeout(() => setCanvasReady(true), 180);
  }).current;
  const handleLost = useRef(() => setRuntimeFailed(true)).current;

  const useFallback = prefer2D || !webglOk || runtimeFailed;
  const initialPreset = CAMERA_PRESETS[0];

  if (useFallback) {
    const artworkProject = getProjectForId(projectId);
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        {projectId !== 'monolith-01' ? (
          <ProjectArtwork project={artworkProject} className="h-full w-full" />
        ) : (
          <FallbackIllustration
            config={config}
            timeOfDay={timeOfDay}
            transparentSky={mode === 'island'}
          />
        )}
        <div
          className={`absolute top-3 left-3 border px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase backdrop-blur ${
            prefer2D
              ? 'border-obsidian/15 bg-ivory/90 text-obsidian'
              : 'border-champagne/40 bg-obsidian text-ivory'
          }`}
        >
          {prefer2D ? 'Архитектурная схема · 2D' : 'Архитектурная схема · WebGL недоступен'}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Мгновенная иллюстрация до первого сгенерированного кадра 3D */}
      {(!canvasReady || posterVisible) && (
        <div className="pointer-events-none absolute inset-0 z-10">
          {projectId !== 'monolith-01' ? (
            <ProjectArtwork project={getProjectForId(projectId)} className="h-full w-full" />
          ) : (
            <FallbackIllustration
              config={config}
              timeOfDay={timeOfDay}
              transparentSky={mode === 'island'}
            />
          )}
        </div>
      )}

      <ThreeErrorBoundary onError={handleLost}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={active ? 'demand' : 'never'}
          shadows={false}
          camera={{ position: initialPreset.position, fov: 35, near: 0.5, far: 360 }}
          gl={{
            antialias: true,
            alpha: mode === 'island',
            powerPreference: 'low-power',
            stencil: false,
          }}
          style={{
            width: '100%',
            height: '100%',
            touchAction: touchRotate ? 'none' : 'pan-y',
            background: 'transparent',
          }}
        >
          <Suspense fallback={null}>
            <SceneLights timeOfDay={timeOfDay} mode={mode} />
            <VillaModel
              projectId={projectId}
              config={config}
              timeOfDay={timeOfDay}
              active={active}
              mode={mode}
            />
            <CameraRig
              preset={preset}
              presetNonce={presetNonce}
              zoomEvent={zoomEvent}
              enableWheelZoom={enableWheelZoom}
              touchRotate={touchRotate}
              interactive={interactive}
              intro={intro}
            />
            <ContextEvents onReady={handleReady} onLost={handleLost} active={active} />
          </Suspense>
        </Canvas>
      </ThreeErrorBoundary>
    </div>
  );
}
