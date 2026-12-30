import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createCodeScreenTexture,
  createContactShadowTexture,
  createKeyboardTexture,
  createSymbolTileTexture,
} from './three/workspaceTextures';

function makeRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

export function HeroWorkspace3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect software WebGL safely using renderer string (never user agent)
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }

    const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER;
    const gpuString = String(probeGl.getParameter(rendererParam) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuString);
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B0D10');
    scene.fog = new THREE.Fog('#0B0D10', 10, 22);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.35, 1.85, 6.9);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Three-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#B9D2FF', '#181C24', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E6', 2.4);
    keyLight.position.set(4.5, 6.2, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#568BFF', 1.55);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const screenBounce = new THREE.PointLight('#568BFF', 2.1, 6, 2);
    screenBounce.position.set(0, 1.0, 0.9);
    scene.add(screenBounce);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // PBR material library (varied roughness >= 0.25 between adjacent components)
    const chassisMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#2A313D',
        metalness: 0.88,
        roughness: 0.28,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
      })
    );

    const darkDeckMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#12161D',
        metalness: 0.25,
        roughness: 0.72,
      })
    );

    const trackpadMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#1E242E',
        metalness: 0.35,
        roughness: 0.14,
        clearcoat: 0.65,
        clearcoatRoughness: 0.12,
      })
    );

    const bezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0A0C10',
        metalness: 0.1,
        roughness: 0.58,
      })
    );

    const hingeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1A1F28',
        metalness: 0.9,
        roughness: 0.24,
      })
    );

    const accentTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#568BFF',
        emissive: '#568BFF',
        emissiveIntensity: 0.55,
        metalness: 0.3,
        roughness: 0.3,
      })
    );

    const screenTex = trackTex(createCodeScreenTexture(maxAnisotropy));
    const keyboardTex = trackTex(createKeyboardTexture(maxAnisotropy));
    const shadowTex = trackTex(createContactShadowTexture());

    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissive: '#FFFFFF',
        emissiveMap: screenTex,
        emissiveIntensity: 0.72,
        roughness: 0.18,
        metalness: 0.05,
      })
    );

    const keyboardMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: keyboardTex,
        roughness: 0.78,
        metalness: 0.08,
      })
    );

    // Master workspace group
    const workspaceGroup = new THREE.Group();
    scene.add(workspaceGroup);

    // Subtle grounded contact shadow beneath laptop
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(5.6, 4.4));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.82;
    workspaceGroup.add(contactShadow);

    // Subtle architectural desk grid ring under laptop
    const ringGeo = trackGeo(new THREE.RingGeometry(2.15, 2.165, 96));
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#252B34',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      })
    );
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -0.81;
    workspaceGroup.add(floorRing);

    // Composite laptop group
    const laptop = new THREE.Group();
    workspaceGroup.add(laptop);

    const baseW = 3.16;
    const baseD = 2.12;
    const baseH = 0.085;

    // 1. Machined unibody base
    const baseShape = makeRoundedRectShape(baseW, baseD, 0.11);
    const baseGeo = trackGeo(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: baseH,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 4,
      })
    );
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    laptop.add(baseMesh);

    // 2. Rubberized corner feet underneath base
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.085, 0.025, 20));
    const footPositions = [
      [-1.25, -0.022, -0.78],
      [1.25, -0.022, -0.78],
      [-1.25, -0.022, 0.78],
      [1.25, -0.022, 0.78],
    ];
    footPositions.forEach(([fx, fy, fz]) => {
      const foot = new THREE.Mesh(footGeo, bezelMat);
      foot.position.set(fx, fy, fz);
      laptop.add(foot);
    });

    // 3. Recessed keyboard well & procedural keyboard surface
    const wellGeo = trackGeo(new THREE.PlaneGeometry(2.74, 1.08));
    const well = new THREE.Mesh(wellGeo, darkDeckMat);
    well.rotation.x = -Math.PI / 2;
    well.position.set(0, baseH + 0.019, -0.25);
    laptop.add(well);

    const kbGeo = trackGeo(new THREE.PlaneGeometry(2.68, 1.02));
    const kbMesh = new THREE.Mesh(kbGeo, keyboardMat);
    kbMesh.rotation.x = -Math.PI / 2;
    kbMesh.position.set(0, baseH + 0.022, -0.25);
    laptop.add(kbMesh);

    // 4. Precision glass trackpad with offset to avoid z-fighting
    const tpGeo = trackGeo(new THREE.PlaneGeometry(1.06, 0.64));
    const trackpad = new THREE.Mesh(tpGeo, trackpadMat);
    trackpad.rotation.x = -Math.PI / 2;
    trackpad.position.set(0, baseH + 0.021, 0.64);
    laptop.add(trackpad);

    // 5. Front lip notch indicator
    const notchGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.018, 0.024));
    const notch = new THREE.Mesh(notchGeo, darkDeckMat);
    notch.position.set(0, baseH - 0.005, baseD / 2 + 0.012);
    laptop.add(notch);

    // 6. Side USB-C port cutouts (subtle accent detail)
    const portGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.026, 0.1));
    [-0.55, -0.36].forEach((pz) => {
      const port = new THREE.Mesh(portGeo, bezelMat);
      port.position.set(-baseW / 2 - 0.016, baseH * 0.55, pz);
      laptop.add(port);
    });

    // 7. Cylindrical aluminum hinge assembly
    const hingeGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 2.26, 28));
    hingeGeo.rotateZ(Math.PI / 2);
    const hinge = new THREE.Mesh(hingeGeo, hingeMat);
    hinge.position.set(0, baseH + 0.022, -baseD / 2 + 0.06);
    laptop.add(hinge);

    // 8. Lid pivot group (opens at ~108 degrees)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, baseH + 0.026, -baseD / 2 + 0.06);
    lidPivot.rotation.x = -0.32;
    laptop.add(lidPivot);

    const lidW = 3.16;
    const lidH = 2.02;
    const lidDepth = 0.042;
    const lidShape = makeRoundedRectShape(lidW, lidH, 0.1);
    const lidGeo = trackGeo(
      new THREE.ExtrudeGeometry(lidShape, {
        depth: lidDepth,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 3,
      })
    );
    const lidMesh = new THREE.Mesh(lidGeo, chassisMat);
    lidMesh.position.set(0, lidH / 2 + 0.01, -lidDepth / 2);
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    lidPivot.add(lidMesh);

    // 9. Dark display bezel frame
    const bezelGeo = trackGeo(new THREE.PlaneGeometry(lidW - 0.08, lidH - 0.08));
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, lidH / 2 + 0.01, lidDepth / 2 + 0.0155);
    lidPivot.add(bezelMesh);

    // 10. Crisp illuminated code editor screen
    const displayGeo = trackGeo(new THREE.PlaneGeometry(lidW - 0.19, lidH - 0.24));
    const displayMesh = new THREE.Mesh(displayGeo, screenMat);
    displayMesh.position.set(0, lidH / 2 + 0.025, lidDepth / 2 + 0.0185);
    lidPivot.add(displayMesh);

    // 11. Subtle hairline camera notch
    const camGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.008, 16));
    camGeo.rotateX(Math.PI / 2);
    const cameraDot = new THREE.Mesh(camGeo, accentTrimMat);
    cameraDot.position.set(0, lidH - 0.06, lidDepth / 2 + 0.0185);
    lidPivot.add(cameraDot);

    // 12. Floating minimal programming symbol tiles orbiting around laptop
    const symbolSpecs = [
      { sym: '{}', x: -2.28, y: 1.58, z: 0.48, rotY: 0.36, scale: 0.52, phase: 0.0 },
      { sym: '</>', x: 2.25, y: 1.82, z: -0.25, rotY: -0.4, scale: 0.56, phase: 1.6 },
      { sym: '=>', x: 2.18, y: 0.36, z: 0.92, rotY: -0.28, scale: 0.44, phase: 3.1 },
      { sym: 'λ', x: -2.1, y: 0.25, z: 0.85, rotY: 0.32, scale: 0.42, phase: 4.5 },
    ];

    const tileShape = makeRoundedRectShape(1, 1, 0.16);
    const tileBodyGeo = trackGeo(
      new THREE.ExtrudeGeometry(tileShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    const tileFaceGeo = trackGeo(new THREE.PlaneGeometry(0.92, 0.92));

    const floatingTiles: Array<{
      group: THREE.Group;
      baseY: number;
      baseRotY: number;
      phase: number;
    }> = [];

    symbolSpecs.forEach((spec) => {
      const group = new THREE.Group();
      const body = new THREE.Mesh(tileBodyGeo, hingeMat);
      body.position.z = -0.05;
      group.add(body);

      const faceTex = trackTex(createSymbolTileTexture(spec.sym, maxAnisotropy));
      const faceMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: faceTex,
          emissive: '#568BFF',
          emissiveMap: faceTex,
          emissiveIntensity: 0.28,
          roughness: 0.35,
          metalness: 0.2,
        })
      );
      const face = new THREE.Mesh(tileFaceGeo, faceMat);
      face.position.z = 0.072;
      group.add(face);

      const backFace = new THREE.Mesh(tileFaceGeo, darkDeckMat);
      backFace.rotation.y = Math.PI;
      backFace.position.z = -0.072;
      group.add(backFace);

      group.position.set(spec.x, spec.y, spec.z);
      group.rotation.y = spec.rotY;
      group.scale.setScalar(spec.scale);
      workspaceGroup.add(group);

      floatingTiles.push({
        group,
        baseY: spec.y,
        baseRotY: spec.rotY,
        phase: spec.phase,
      });
    });

    // Subtle resting orientation facing viewer-left slightly toward headline
    const restRotY = -0.34;
    const restRotX = 0.08;
    laptop.rotation.set(restRotX, restRotY, 0);
    laptop.position.y = -0.18;

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse-responsive parallax & optional drag-to-inspect
    const pointerTarget = { x: 0, y: 0 };
    const dragOffset = { x: 0, y: 0 };
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let entranceProgress = prefersReducedMotion ? 1 : 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragOffset.y = THREE.MathUtils.clamp(dragOffset.y + dx * 0.008, -0.75, 0.75);
        dragOffset.x = THREE.MathUtils.clamp(dragOffset.x + dy * 0.005, -0.25, 0.25);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      container.style.cursor = 'grabbing';
    };

    const onPointerUp = () => {
      isDragging = false;
      container.style.cursor = 'grab';
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerTarget.x = 0;
      pointerTarget.y = 0;
      container.style.cursor = 'grab';
    };

    container.style.cursor = 'grab';
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (entranceProgress < 1) {
        entranceProgress = Math.min(1, entranceProgress + delta * 1.45);
      }
      const eased = 1 - Math.pow(1 - entranceProgress, 3);
      workspaceGroup.scale.setScalar(0.9 + eased * 0.1);
      workspaceGroup.position.y = (1 - eased) * -0.45;

      // Gently relax drag offset back toward neutral when released
      if (!isDragging) {
        dragOffset.x = THREE.MathUtils.damp(dragOffset.x, 0, 1.8, delta);
        dragOffset.y = THREE.MathUtils.damp(dragOffset.y, 0, 1.8, delta);
      }

      const ambientFloat = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.075;
      laptop.position.y = -0.18 + ambientFloat;

      const targetY =
        restRotY +
        pointerTarget.x * 0.22 +
        dragOffset.y +
        (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.42) * 0.04);
      const targetX = restRotX + pointerTarget.y * 0.1 + dragOffset.x;

      laptop.rotation.y = THREE.MathUtils.damp(laptop.rotation.y, targetY, 4.2, delta);
      laptop.rotation.x = THREE.MathUtils.damp(laptop.rotation.x, targetX, 4.2, delta);

      // Smooth lid breathing angle
      const targetLidAngle = -0.32 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.5) * 0.015);
      lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLidAngle, 3.0, delta);

      // Orbiting developer symbol tiles
      floatingTiles.forEach((tile) => {
        const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.05 + tile.phase) * 0.11;
        tile.group.position.y = tile.baseY + bob;
        tile.group.rotation.y =
          tile.baseRotY +
          pointerTarget.x * 0.18 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.65 + tile.phase) * 0.12);
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="flex h-[380px] w-full items-center justify-center rounded-xl border border-[#252B34] bg-[#11151B] p-8 sm:h-[460px]">
        <div className="w-full max-w-md rounded-lg border border-[#252B34] bg-[#0B0D10] p-5 font-mono text-xs text-[#9299A3]">
          <div className="mb-3 flex items-center justify-between border-b border-[#252B34] pb-2">
            <span className="text-[#F5F5F5]">PortfolioApplication.java</span>
            <span>Java</span>
          </div>
          <pre className="leading-relaxed">
            <code>{`public class PortfolioApplication {
  private final String dev = "Ashish Bhoite";
  private final String focus = "Java · DevOps · ML";
}`}</code>
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[340px] w-full sm:h-[440px] lg:h-[520px]">
      <div
        ref={containerRef}
        className="h-full w-full touch-none select-none overflow-hidden rounded-xl"
        aria-label="Interactive 3D developer laptop workspace. Move pointer or drag to tilt."
        role="img"
      />
      <p className="pointer-events-none mt-2 text-center text-xs text-[#9299A3] lg:text-right">
        Move cursor or drag to inspect the 3D workspace
      </p>
    </div>
  );
}
