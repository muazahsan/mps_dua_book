import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createDuaBoyCharacter,
  CHARACTER_PALETTE,
  type CharacterExpression,
  type CharacterPose,
  type DuaBoyRig,
} from '../three/DuaBoyCharacter';
import '../styles/studio.css';

type CameraPreset = 'front' | 'threeQuarter' | 'side' | 'backThreeQuarter' | 'back' | 'face';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { label: 'Front', pos: [0, 1.38, 4.1], target: [0, 1.15, 0] },
  threeQuarter: { label: '3/4 Front', pos: [2.25, 1.42, 3.45], target: [0, 1.15, 0] },
  side: { label: 'Side', pos: [4.1, 1.38, 0.05], target: [0, 1.15, 0] },
  backThreeQuarter: { label: '3/4 Back', pos: [2.3, 1.42, -3.4], target: [0, 1.15, 0] },
  back: { label: 'Back', pos: [0, 1.38, -4.1], target: [0, 1.15, 0] },
  face: { label: 'Face Close-up', pos: [0, 1.78, 1.75], target: [0, 1.74, 0.08] },
};

const POSES: Array<{ id: CharacterPose; label: string; sub: string }> = [
  { id: 'wave', label: 'Wave', sub: 'Hero Intro' },
  { id: 'stand', label: 'Stand', sub: 'Turnaround' },
  { id: 'dua', label: 'Dua', sub: 'Raising Hands' },
  { id: 'sit', label: 'Sit', sub: 'Listening' },
  { id: 'teach', label: 'Teach', sub: 'Explain' },
  { id: 'read', label: 'Read', sub: 'Recite Book' },
];

const EXPRESSIONS: Array<{ id: CharacterExpression; label: string }> = [
  { id: 'happy', label: 'Happy' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'excited', label: 'Excited' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'calm', label: 'Calm' },
  { id: 'dua', label: 'Dua' },
  { id: 'listening', label: 'Listening' },
];

const SWATCHES = [
  { name: 'Skin', hex: CHARACTER_PALETTE.skin },
  { name: 'Robe', hex: CHARACTER_PALETTE.robe },
  { name: 'Cap', hex: CHARACTER_PALETTE.cap },
  { name: 'Sandals', hex: CHARACTER_PALETTE.sandal },
  { name: 'Eyes', hex: CHARACTER_PALETTE.eyeIris },
  { name: 'Brow', hex: CHARACTER_PALETTE.browHair },
];

export const CharacterStudio: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rigRef = useRef<DuaBoyRig | null>(null);
  const glbRootRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<THREE.AnimationAction[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const camGoalPos = useRef<THREE.Vector3 | null>(null);
  const camGoalTarget = useRef<THREE.Vector3 | null>(null);

  const [pose, setPose] = useState<CharacterPose>('wave');
  const [expression, setExpression] = useState<CharacterExpression>('happy');
  const [activeCam, setActiveCam] = useState<CameraPreset>('front');
  const [turntable, setTurntable] = useState(false);
  const [idleMotion, setIdleMotion] = useState(true);
  const [showRef, setShowRef] = useState(false);
  const [modelMode, setModelMode] = useState<'procedural' | 'glb'>('procedural');
  const [glbName, setGlbName] = useState<string>('');
  const [clipNames, setClipNames] = useState<string[]>([]);
  const [activeClip, setActiveClip] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const turntableRef = useRef(turntable);
  turntableRef.current = turntable;

  const loadGlbFromUrl = (url: string, label: string, revokeAfter = false) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (revokeAfter) URL.revokeObjectURL(url);

        // Remove previous GLB if any
        if (glbRootRef.current) {
          scene.remove(glbRootRef.current);
          glbRootRef.current = null;
        }
        if (mixerRef.current) {
          mixerRef.current.stopAllAction();
          mixerRef.current = null;
        }
        actionsRef.current = [];

        const model = gltf.scene;
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        // Auto-normalize height to 2.2 units standing on y = 0
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.y, 0.001);
        const scale = 2.2 / maxDim;
        model.scale.setScalar(scale);

        box.setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;

        const wrapper = new THREE.Group();
        wrapper.add(model);
        scene.add(wrapper);
        glbRootRef.current = wrapper;

        if (rigRef.current) {
          rigRef.current.group.visible = false;
        }

        // Play embedded animations if present
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixerRef.current = mixer;
          const actions = gltf.animations.map((clip) => mixer.clipAction(clip));
          actionsRef.current = actions;
          actions[0].play();
          setClipNames(gltf.animations.map((c, i) => c.name || `Clip ${i + 1}`));
          setActiveClip(0);
        } else {
          setClipNames([]);
        }

        setModelMode('glb');
        setGlbName(label);
      },
      undefined,
      () => {
        if (revokeAfter) URL.revokeObjectURL(url);
      }
    );
  };

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = 4;
    bgCanvas.height = 512;
    const bctx = bgCanvas.getContext('2d')!;
    const bgGrad = bctx.createLinearGradient(0, 0, 0, 512);
    bgGrad.addColorStop(0, '#726d6e');
    bgGrad.addColorStop(0.55, '#9d9694');
    bgGrad.addColorStop(1, '#b8b0ad');
    bctx.fillStyle = bgGrad;
    bctx.fillRect(0, 0, 4, 512);
    const bgTex = new THREE.CanvasTexture(bgCanvas);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    scene.background = bgTex;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.front.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 2, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    rendererRef.current = renderer;

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.5;

    const hemi = new THREE.HemisphereLight('#fffaf5', '#9e8f85', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff5ea', 1.85);
    keyLight.position.set(2.8, 4.8, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dfe9ff', 0.65);
    fillLight.position.set(-3.2, 2.4, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#fff2e0', 0.85);
    rimLight.position.set(-1.5, 3.6, -3.5);
    scene.add(rimLight);

    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 64),
      new THREE.ShadowMaterial({ opacity: 0.24 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const rig = createDuaBoyCharacter();
    scene.add(rig.group);
    rigRef.current = rig;

    // Auto-load sculpted GLB if placed at public/models/dua-boy.glb
    loadGlbFromUrl('/models/dua-boy.glb', 'dua-boy.glb');

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.front.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.25;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.update();
    controlsRef.current = controls;

    const cancelTween = () => {
      camGoalPos.current = null;
      camGoalTarget.current = null;
    };
    controls.addEventListener('start', cancelTween);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();

      rig.update(dt);
      if (mixerRef.current) {
        mixerRef.current.update(dt);
      }

      const activeRoot = glbRootRef.current ?? rig.group;
      if (turntableRef.current) {
        activeRoot.rotation.y += dt * 0.65;
      } else {
        activeRoot.rotation.y = THREE.MathUtils.lerp(activeRoot.rotation.y, 0, Math.min(1, dt * 6));
      }

      if (camGoalPos.current && camGoalTarget.current) {
        const lerpAlpha = 1 - Math.exp(-dt * 7);
        camera.position.lerp(camGoalPos.current, lerpAlpha);
        controls.target.lerp(camGoalTarget.current, lerpAlpha);
        if (camera.position.distanceTo(camGoalPos.current) < 0.01) {
          camGoalPos.current = null;
          camGoalTarget.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelTween);
      controls.dispose();
      rig.dispose();
      bgTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.glb') && !file.name.toLowerCase().endsWith('.gltf')) {
      return;
    }
    const url = URL.createObjectURL(file);
    loadGlbFromUrl(url, file.name, true);
  };

  const handleResetToProcedural = () => {
    if (glbRootRef.current && sceneRef.current) {
      sceneRef.current.remove(glbRootRef.current);
      glbRootRef.current = null;
    }
    if (mixerRef.current) {
      mixerRef.current.stopAllAction();
      mixerRef.current = null;
    }
    actionsRef.current = [];
    setClipNames([]);
    if (rigRef.current) {
      rigRef.current.group.visible = true;
    }
    setModelMode('procedural');
    setGlbName('');
  };

  const handleSelectClip = (idx: number) => {
    setActiveClip(idx);
    actionsRef.current.forEach((act, i) => {
      if (i === idx) {
        act.reset().play();
      } else {
        act.stop();
      }
    });
  };

  const handlePoseChange = (nextPose: CharacterPose) => {
    setPose(nextPose);
    rigRef.current?.setPose(nextPose);
    if (nextPose === 'dua') {
      setExpression('dua');
      rigRef.current?.setExpression('dua');
    } else if (nextPose === 'read') {
      setExpression('calm');
      rigRef.current?.setExpression('calm');
    } else if (nextPose === 'wave' || nextPose === 'stand' || nextPose === 'teach') {
      setExpression('happy');
      rigRef.current?.setExpression('happy');
    }
  };

  const handleExpressionChange = (nextExpr: CharacterExpression) => {
    setExpression(nextExpr);
    rigRef.current?.setExpression(nextExpr);
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    setActiveCam(preset);
    setTurntable(false);
    const p = CAMERA_PRESETS[preset];
    camGoalPos.current = new THREE.Vector3(...p.pos);
    camGoalTarget.current = new THREE.Vector3(...p.target);
  };

  const handleToggleIdle = () => {
    const next = !idleMotion;
    setIdleMotion(next);
    rigRef.current?.setIdleEnabled(next);
  };

  const handleSnapshot = (transparent: boolean) => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    const prevBg = scene.background;
    if (transparent) {
      scene.background = null;
      renderer.setClearAlpha(0);
    }
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    if (transparent) {
      scene.background = prevBg;
      renderer.setClearAlpha(1);
      renderer.render(scene, camera);
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = `dua-boy-${modelMode === 'glb' ? 'glb' : `${pose}-${expression}`}${
      transparent ? '-transparent' : ''
    }.png`;
    a.click();
  };

  return (
    <div
      className={`character-studio ${isDragging ? 'is-dragging' : ''}`}
      dir="ltr"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFilePicked(e.dataTransfer.files?.[0]);
      }}
    >
      <div className="studio-viewport" ref={mountRef} />

      <div className="studio-badge">
        <strong>
          Dua Book v3 — 3D Studio {modelMode === 'glb' ? `(${glbName})` : '(Procedural Rig)'}
        </strong>
        <span>Drag & drop any .GLB model here · Orbit to inspect · Scroll to zoom</span>
      </div>

      {showRef && (
        <div className="studio-ref-overlay">
          <img src="/reference/character-sheet-full.jpg" alt="Character reference sheet" />
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        hidden
        onChange={(e) => handleFilePicked(e.target.files?.[0])}
      />

      <aside className="studio-panel">
        <div className="studio-section">
          <h3>3D Model (.GLB / .GLTF)</h3>
          <div className="studio-grid studio-grid--2">
            <button
              type="button"
              className="studio-btn studio-btn--accent"
              onClick={() => fileInputRef.current?.click()}
            >
              Load .GLB Model
            </button>
            <button
              type="button"
              className={`studio-btn ${showRef ? 'is-active' : ''}`}
              onClick={() => setShowRef((v) => !v)}
            >
              {showRef ? 'Hide Ref Sheet' : 'Show Ref Sheet'}
            </button>
          </div>
          {modelMode === 'glb' && (
            <button
              type="button"
              className="studio-btn"
              style={{ width: '100%', marginTop: 6 }}
              onClick={handleResetToProcedural}
            >
              Back to Built-in Rig
            </button>
          )}
        </div>

        {clipNames.length > 0 && (
          <div className="studio-section">
            <h3>GLB Animations</h3>
            <div className="studio-grid studio-grid--2">
              {clipNames.map((name, idx) => (
                <button
                  key={name}
                  type="button"
                  className={`studio-btn ${activeClip === idx ? 'is-active' : ''}`}
                  onClick={() => handleSelectClip(idx)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="studio-section">
          <h3>Turnaround Camera</h3>
          <div className="studio-grid studio-grid--3">
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`studio-btn ${activeCam === key ? 'is-active' : ''}`}
                onClick={() => handleCameraPreset(key)}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>

        {modelMode === 'procedural' && (
          <>
            <div className="studio-section">
              <h3>Key Poses</h3>
              <div className="studio-grid studio-grid--2">
                {POSES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`studio-btn studio-btn--tall ${pose === p.id ? 'is-active' : ''}`}
                    onClick={() => handlePoseChange(p.id)}
                  >
                    <span>{p.label}</span>
                    <small>{p.sub}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-section">
              <h3>Facial Expressions</h3>
              <div className="studio-grid studio-grid--2">
                {EXPRESSIONS.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`studio-btn ${expression === e.id ? 'is-active' : ''}`}
                    onClick={() => handleExpressionChange(e.id)}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="studio-section">
          <h3>Studio Controls</h3>
          <div className="studio-grid studio-grid--2">
            <button
              type="button"
              className={`studio-btn ${turntable ? 'is-active' : ''}`}
              onClick={() => setTurntable((v) => !v)}
            >
              {turntable ? 'Stop Spin' : '360° Turntable'}
            </button>
            {modelMode === 'procedural' && (
              <button
                type="button"
                className={`studio-btn ${idleMotion ? 'is-active' : ''}`}
                onClick={handleToggleIdle}
              >
                {idleMotion ? 'Idle: ON' : 'Idle: OFF'}
              </button>
            )}
            <button
              type="button"
              className="studio-btn studio-btn--accent"
              onClick={() => handleSnapshot(false)}
            >
              Save Studio PNG
            </button>
            <button
              type="button"
              className="studio-btn studio-btn--accent"
              onClick={() => handleSnapshot(true)}
            >
              Save Cutout PNG
            </button>
          </div>
        </div>

        <div className="studio-section">
          <h3>Color Palette</h3>
          <div className="studio-swatches">
            {SWATCHES.map((s) => (
              <div key={s.name} className="studio-swatch">
                <span className="studio-swatch-dot" style={{ backgroundColor: s.hex }} />
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
