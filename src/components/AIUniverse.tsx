'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

type UniverseAgent = {
  id: string;
  name: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
  favoriteCount?: number;
};

async function fetchUniverseAgents(): Promise<UniverseAgent[]> {
  try {
    const res = await fetch('/api/agents?limit=80');
    if (!res.ok) return [];
    const { data } = await res.json();
    if (!Array.isArray(data)) return [];
    return data as UniverseAgent[];
  } catch {
    return [];
  }
}

type HoverLabel = { name: string; x: number; y: number } | null;

export function AIUniverse() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<HoverLabel>(null);
  const router = useRouter();

  const { data: agents = [] } = useQuery({
    queryKey: ['agents', 'universe'],
    queryFn: fetchUniverseAgents,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container || webglFailed) return;

    const width = container.clientWidth || container.offsetWidth || 800;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 500);
    camera.position.set(0, 0, 35);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      console.warn('AIUniverse: WebGL initialization failed.', error);
      setWebglFailed(true);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 10;
    controls.maxDistance = 80;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const keyLight = new THREE.PointLight(0x6366f1, 1.0, 140);
    keyLight.position.set(30, 30, 40);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x22c55e, 0.6, 110);
    fillLight.position.set(-25, -20, -30);
    scene.add(fillLight);

    // Starfield
    const starCount = 2000;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 90;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.3,
      color: 0xe5e7eb,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Galaxy group
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const nodeColors = [0x6366f1, 0xf97316, 0x22c55e, 0xec4899, 0x0ea5e9];
    const planetMeshes: THREE.Mesh[] = [];

    const maxNodes = Math.min(agents.length || 0, 80);
    const visibleAgents = (maxNodes > 0 ? agents.slice(0, maxNodes) : []).map((a, i) => ({
      ...a,
      index: i,
    }));

    visibleAgents.forEach((agent, i) => {
      const arm = i % 4;
      const t = i / Math.max(maxNodes, 1);
      const radius = 6 + t * 13 + Math.random() * 1.5;
      const angle = t * Math.PI * 4 + arm * (Math.PI / 2) + Math.random() * 0.3;
      const y = (Math.random() - 0.5) * 4;

      const x = radius * Math.cos(angle);
      const z = radius * Math.sin(angle);

      const baseSize = 0.7;
      const ratingBoost = Math.min((agent.rating ?? 0) / 5, 1) * 0.5;
      const size = baseSize + ratingBoost;

      const color = new THREE.Color(nodeColors[arm % nodeColors.length]);
      const geo = new THREE.SphereGeometry(size, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.9,
        metalness: 0.2,
        roughness: 0.4,
      });
      const mesh = new THREE.Mesh(geo, mat) as THREE.Mesh & {
        userData: { agentId?: string; agentName?: string; baseY?: number };
      };
      mesh.position.set(x, y, z);
      mesh.userData.agentId = agent.id;
      mesh.userData.agentName = agent.name;
      mesh.userData.baseY = y;
      galaxyGroup.add(mesh);
      planetMeshes.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const projectVector = new THREE.Vector3();

    function onPointerMove(event: MouseEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planetMeshes);

      planetMeshes.forEach((m) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.9;
      });

      if (intersects.length === 0) {
        setHoverLabel(null);
        container.style.cursor = 'default';
        return;
      }

      container.style.cursor = 'pointer';
      const hit = intersects[0].object as THREE.Mesh & {
        userData: { agentName?: string };
      };
      const mat = hit.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.4;

      const name = hit.userData.agentName ?? 'Agent';
      projectVector.copy(intersects[0].point);
      projectVector.project(camera);
      const x = (projectVector.x * 0.5 + 0.5) * rect.width;
      const y = (-projectVector.y * 0.5 + 0.5) * rect.height;
      setHoverLabel({ name, x, y });
    }

    function onClick(event: MouseEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planetMeshes);
      if (intersects.length === 0) return;

      const hit = intersects[0].object as THREE.Mesh & {
        userData: { agentId?: string };
      };
      const id = hit.userData.agentId;
      if (id) {
        router.push(`/discover/${id}`);
      }
    }

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const clock = new THREE.Clock();
    let animationId = 0;

    function animate() {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      galaxyGroup.rotation.y = t * 0.07;
      galaxyGroup.rotation.x = Math.sin(t * 0.1) * 0.08;
      stars.rotation.y = t * 0.02;

      planetMeshes.forEach((m, idx) => {
        const mesh = m as THREE.Mesh & { userData: { baseY?: number } };
        const baseY = mesh.userData.baseY ?? mesh.position.y;
        mesh.position.y = baseY + Math.sin(t + idx * 0.3) * 0.2;
      });

      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function onResize() {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const w = rect.width || width;
      const h = rect.height || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      starGeo.dispose();
      starMat.dispose();
      galaxyGroup.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else if (mesh.material) {
          (mesh.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [agents, router, webglFailed]);

  return (
    <div
      ref={containerRef}
      className="relative mb-8 h-[360px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80"
    >
      {webglFailed && (
        <div className="pointer-events-none flex h-full items-center justify-center">
          <p className="animate-pulse text-sm text-slate-400 text-center px-6">
            3D AI ecosystem visualization is not supported on this device.
          </p>
        </div>
      )}
      {hoverLabel && !webglFailed && (
        <div
          className="pointer-events-none absolute z-10 rounded-md border border-slate-600 bg-slate-900/95 px-2.5 py-1 text-xs text-slate-100 shadow-lg"
          style={{
            left: hoverLabel.x,
            top: hoverLabel.y,
            transform: 'translate(-50%, -120%)',
          }}
        >
          {hoverLabel.name}
        </div>
      )}
    </div>
  );
}

