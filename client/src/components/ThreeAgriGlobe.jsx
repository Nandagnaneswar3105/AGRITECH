import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeAgriGlobe = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();

    // Inner glowing agricultural sphere
    const geo = new THREE.IcosahedronGeometry(1.55, 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      emissive: 0x0d3b1e,
      roughness: 0.45,
      metalness: 0.15,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(geo, mat);
    group.add(coreMesh);

    // Outer fresh-green wireframe lattice representing connected farms & sensors
    const wireGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    // Orbiting nutrient / satellite nodes
    const ringGeo = new THREE.TorusGeometry(2.2, 0.02, 12, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.55,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    ring.rotation.y = Math.PI / 6;
    group.add(ring);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight.position.set(4, 5, 5);
    scene.add(dirLight);
    scene.add(new THREE.AmbientLight(0xdcfce7, 0.9));
    scene.add(group);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      coreMesh.rotation.y += 0.005;
      wireMesh.rotation.y -= 0.003;
      wireMesh.rotation.x += 0.002;
      ring.rotation.z += 0.004;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geo.dispose();
      mat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-64 sm:h-72 lg:h-80 flex items-center justify-center"
      aria-label="Interactive 3D Smart Agriculture Network"
    />
  );
};

export default ThreeAgriGlobe;
