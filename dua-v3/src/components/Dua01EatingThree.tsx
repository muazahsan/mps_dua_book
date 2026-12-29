import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Option B: Procedural Three.js 3D Cartoon Scene for Dua 1 (Eating & Drinking).
 * Same brief as Option A (4-year-old boy in cream jubba + mint cap covering
 * forehead hair, sitting on a dastarkhwan floor mat eating with his RIGHT hand)
 * so the user can compare 2D Vector SVG vs. Three.js 3D side-by-side.
 */
export const Dua01EatingThree: React.FC = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = host.clientWidth || 640;
    const height = host.clientHeight || 432;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#fff7e8');

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 2.3, 6.2);
    camera.lookAt(0, 1.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 2, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    // Warm storybook lighting
    const hemi = new THREE.HemisphereLight('#fffdf8', '#f0d5b0', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff6e5', 1.1);
    key.position.set(3.5, 6, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const mat = (color: string, roughness = 0.72) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });

    // Room floor & wall
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mat('#eccba3', 0.9));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), mat('#fffaf0', 0.95));
    wall.position.set(0, 4, -2.2);
    scene.add(wall);

    // Dastarkhwan floor mat
    const dastarkhwan = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.05, 2.8), mat('#86efac', 0.85));
    dastarkhwan.position.set(0, 0.025, 0.4);
    dastarkhwan.receiveShadow = true;
    scene.add(dastarkhwan);

    const innerMat = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.055, 2.3), mat('#dcfce7', 0.85));
    innerMat.position.set(0, 0.028, 0.4);
    innerMat.receiveShadow = true;
    scene.add(innerMat);

    // ===== 4-YEAR-OLD BOY (CREAM JUBBA + MINT CAP) =====
    const boy = new THREE.Group();
    boy.position.set(0, 0.05, -0.35);

    // Crossed legs
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 16), mat('#f6ebd8'));
    legL.rotation.z = Math.PI / 2.2;
    legL.rotation.y = -0.35;
    legL.position.set(0.45, 0.22, 0.2);
    legL.castShadow = true;
    boy.add(legL);

    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 16), mat('#f6ebd8'));
    legR.rotation.z = -Math.PI / 2.2;
    legR.rotation.y = 0.35;
    legR.position.set(-0.45, 0.22, 0.2);
    legR.castShadow = true;
    boy.add(legR);

    // Cream jubba torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.66, 1.18, 24), mat('#fff8eb'));
    torso.position.set(0, 0.82, 0);
    torso.castShadow = true;
    boy.add(torso);

    // Gold placket detail
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.04), mat('#d97706', 0.4));
    placket.position.set(0, 1.12, 0.48);
    boy.add(placket);

    // Right arm (viewer's left — raised politely toward food)
    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.52, 8, 14), mat('#fff8eb'));
    rightArm.position.set(-0.56, 0.96, 0.28);
    rightArm.rotation.z = 0.45;
    rightArm.rotation.x = 0.65;
    rightArm.castShadow = true;
    boy.add(rightArm);

    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), mat('#f6c7a0'));
    rightHand.position.set(-0.4, 0.72, 0.64);
    boy.add(rightHand);

    // Left arm (viewer's right — resting politely)
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.5, 8, 14), mat('#fff8eb'));
    leftArm.position.set(0.56, 0.9, 0.14);
    leftArm.rotation.z = -0.38;
    leftArm.rotation.x = 0.25;
    leftArm.castShadow = true;
    boy.add(leftArm);

    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), mat('#f6c7a0'));
    leftHand.position.set(0.54, 0.58, 0.34);
    boy.add(leftHand);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 28), mat('#f6c7a0'));
    head.position.set(0, 1.88, 0.02);
    head.castShadow = true;
    boy.add(head);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const earL = new THREE.Mesh(earGeo, mat('#f6c7a0'));
    earL.position.set(0.54, 1.86, 0);
    const earR = new THREE.Mesh(earGeo, mat('#f6c7a0'));
    earR.position.set(-0.54, 1.86, 0);
    boy.add(earL, earR);

    // Mint knit prayer cap covering forehead hair
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
      mat('#6ee7b7', 0.8)
    );
    cap.position.set(0, 1.94, 0.01);
    cap.rotation.x = -0.14;
    cap.castShadow = true;
    boy.add(cap);

    const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.045, 12, 32), mat('#34d399', 0.75));
    capRim.position.set(0, 2.02, 0.02);
    capRim.rotation.x = Math.PI / 2 - 0.14;
    boy.add(capRim);

    // Eyes & cheeks & smile
    const eyeGeo = new THREE.SphereGeometry(0.068, 16, 16);
    const eyeMat = mat('#2b1a12', 0.2);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(0.2, 1.9, 0.51);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(-0.2, 1.9, 0.51);
    boy.add(eyeL, eyeR);

    const cheekGeo = new THREE.SphereGeometry(0.08, 14, 14);
    const cheekMat = mat('#fca5a5', 0.85);
    const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
    cheekL.scale.set(1.2, 0.7, 0.4);
    cheekL.position.set(0.32, 1.76, 0.46);
    const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
    cheekR.scale.set(1.2, 0.7, 0.4);
    cheekR.position.set(-0.32, 1.76, 0.46);
    boy.add(cheekL, cheekR);

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.026, 10, 20, Math.PI),
      mat('#3b2c26', 0.5)
    );
    smile.position.set(0, 1.72, 0.51);
    smile.rotation.z = Math.PI;
    boy.add(smile);

    scene.add(boy);

    // ===== PLATE, FOOD & WATER CUP =====
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.54, 0.08, 28), mat('#ffffff', 0.35));
    plate.position.set(-0.1, 0.1, 0.88);
    plate.castShadow = true;
    plate.receiveShadow = true;
    scene.add(plate);

    const roti = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 20), mat('#fde68a', 0.85));
    roti.position.set(-0.28, 0.16, 0.88);
    scene.add(roti);

    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), mat('#ef4444', 0.35));
    apple.position.set(0.18, 0.25, 0.82);
    apple.castShadow = true;
    scene.add(apple);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.38, 20), mat('#60a5fa', 0.3));
    cup.position.set(1.02, 0.24, 0.85);
    cup.castShadow = true;
    scene.add(cup);

    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      mat('#fb923c', 0.4)
    );
    bowl.position.set(-1.15, 0.33, 0.82);
    scene.add(bowl);

    renderer.render(scene, camera);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 432;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="scene-three-host"
      role="img"
      aria-label="Three.js 3D cartoon scene of a 4-year-old Muslim boy in a cream jubba and mint cap sitting on a floor mat eating with his right hand"
    />
  );
};
