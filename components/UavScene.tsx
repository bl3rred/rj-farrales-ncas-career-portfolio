"use client";

import { useEffect, useRef, useState } from "react";
import UavFallback from "./UavFallback";

/**
 * The only 3D surface on the site. It is mounted lazily, never blocks content,
 * and degrades to a static SVG if WebGL is unavailable.
 */
export default function UavScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let frame = 0;
    let dispose = () => {};

    void (async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !host) return;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        camera.position.set(0, 3.4, 7);
        camera.lookAt(0, 1.15, 0);

        renderer.domElement.className = "uav__canvas";
        renderer.domElement.setAttribute("aria-hidden", "true");
        host.appendChild(renderer.domElement);

        const grid = new THREE.GridHelper(18, 18, 0x4fae72, 0x25332c);
        const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
        gridMaterials.forEach((material) => {
          material.transparent = true;
          material.opacity = 0.32;
        });
        grid.position.y = 0;
        scene.add(grid);

        const lineMaterial = new THREE.LineBasicMaterial({
          color: 0x7df3a3,
          transparent: true,
          opacity: 0.8,
        });

        const uav = new THREE.Group();

        const addEdges = (
          geometry: import("three").BufferGeometry,
          position?: [number, number, number],
          rotation?: [number, number, number],
        ) => {
          const edges = new THREE.EdgesGeometry(geometry);
          const line = new THREE.LineSegments(edges, lineMaterial);
          if (position) line.position.set(...position);
          if (rotation) line.rotation.set(...rotation);
          uav.add(line);
        };

        addEdges(new THREE.BoxGeometry(0.52, 0.15, 0.52));

        const armGeometry = new THREE.BoxGeometry(0.05, 0.035, 0.86);
        const rotorGeometry = new THREE.TorusGeometry(0.2, 0.008, 6, 28);

        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((angle) => {
          const dx = Math.sin(angle) * 0.42;
          const dz = Math.cos(angle) * 0.42;
          addEdges(armGeometry, [dx, 0, dz], [0, angle, 0]);
          addEdges(rotorGeometry, [dx * 1.9, 0.055, dz * 1.9], [Math.PI / 2, 0, 0]);
        });

        uav.position.y = 1.72;
        scene.add(uav);

        // Conceptual sensor footprint: four lines fanning to the ground.
        const coneMaterial = new THREE.LineBasicMaterial({
          color: 0xffb000,
          transparent: true,
          opacity: 0.28,
        });
        const conePoints: number[] = [];
        [
          [-1.1, 0.05, 1.1],
          [1.1, 0.05, 1.1],
          [-1.1, 0.05, -1.1],
          [1.1, 0.05, -1.1],
        ].forEach(([x, , z]) => {
          conePoints.push(0, 1.6, 0, x, 0.02, z);
        });
        const coneGeometry = new THREE.BufferGeometry();
        coneGeometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(conePoints, 3),
        );
        const cone = new THREE.LineSegments(coneGeometry, coneMaterial);
        scene.add(cone);

        const resize = () => {
          const width = host.clientWidth || 1;
          const height = host.clientHeight || 1;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        resize();

        const observer = new ResizeObserver(resize);
        observer.observe(host);

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const start = performance.now();

        const render = (now: number) => {
          const t = (now - start) / 1000;
          uav.position.y = 1.72 + Math.sin(t * 1.05) * 0.055;
          uav.rotation.y = t * 0.08;
          renderer.render(scene, camera);
          if (!reduced) frame = requestAnimationFrame(render);
        };
        frame = requestAnimationFrame(render);

        dispose = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          scene.traverse((object) => {
            const candidate = object as unknown as {
              geometry?: { dispose?: () => void };
              material?: { dispose?: () => void } | { dispose?: () => void }[];
            };
            candidate.geometry?.dispose?.();
            if (Array.isArray(candidate.material)) {
              candidate.material.forEach((material) => material.dispose?.());
            } else {
              candidate.material?.dispose?.();
            }
          });
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch (error) {
        // Any failure (no WebGL, lost context, blocked module) degrades to the
        // static figure rather than leaving an empty frame.
        console.warn("UAV scene unavailable; showing the static figure.", error);
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      dispose();
    };
  }, []);

  if (failed) return <UavFallback />;

  return <div ref={hostRef} className="uav__host" aria-hidden="true" />;
}
