"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { asset } from "@/lib/asset";

/**
 * The door: a procedurally built 3D workstation. Everything is geometry and
 * light, so it stays a real scene rather than a flat mockup. If WebGL cannot
 * start, the same framing is served as a still plate.
 */
export default function ComputerScene({ onEnter }: { onEnter: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [ready, setReady] = useState(false);
  const enterRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let frame = 0;
    let dispose = () => {};

    void (async () => {
      try {
        const THREE = await import("three");
        if (cancelled) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.98;
        renderer.domElement.className = "scene__canvas";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x070808);
        scene.fog = new THREE.FogExp2(0x070808, 0.085);

        const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60);
        const home = new THREE.Vector3(0.0, 1.42, 4.60);
        const target = new THREE.Vector3(0.0, 0.74, 0.10);
        camera.position.copy(home);
        camera.lookAt(target);

        const key = new THREE.SpotLight(0xfff0d8, 22, 12, 0.9, 0.6, 1.4);
        key.position.set(-2.1, 4.2, 2.6);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.bias = -0.0012;
        scene.add(key);

        const rim = new THREE.SpotLight(0x6fa8ff, 4.5, 14, 1.0, 0.9, 1.2);
        rim.position.set(2.4, 2.8, -3.6);
        scene.add(rim);

        const fill = new THREE.PointLight(0xff9a2e, 1.7, 5.5, 1.8);
        fill.position.set(0, 1.38, 0.72);
        scene.add(fill);

        scene.add(new THREE.AmbientLight(0x22301f, 0.55));

        const deskMaterial = new THREE.MeshStandardMaterial({
          color: 0x2a2119,
          roughness: 0.72,
          metalness: 0.08,
        });
        const shellMaterial = new THREE.MeshStandardMaterial({
          color: 0x9c9a8e,
          roughness: 0.66,
          metalness: 0.12,
        });
        const darkMaterial = new THREE.MeshStandardMaterial({
          color: 0x141512,
          roughness: 0.85,
          metalness: 0.05,
        });
        const keyMaterial = new THREE.MeshStandardMaterial({
          color: 0xb9b6a8,
          roughness: 0.55,
          metalness: 0.1,
        });

        const desk = new THREE.Mesh(new THREE.BoxGeometry(9, 0.14, 4.2), deskMaterial);
        desk.position.set(0, -0.07, 0.5);
        desk.receiveShadow = true;
        scene.add(desk);

        const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), darkMaterial);
        backdrop.position.set(0, 3, -5.2);
        scene.add(backdrop);

        // ------------------------------------------------------------ monitor
        const monitor = new THREE.Group();
        // The foot sits on the desk once the group is scaled and lifted.
        monitor.scale.setScalar(1.25);
        monitor.position.set(0, 0.875, -0.05);

        const body = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.16, 0.62), shellMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        monitor.add(body);

        const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.2, 0.14), shellMaterial);
        bezel.position.set(0, 0, 0.27);
        bezel.castShadow = true;
        monitor.add(bezel);

        // The recess that makes the glass sit inside the casing.
        const recess = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.94, 0.06), darkMaterial);
        recess.position.set(0, 0.02, 0.35);
        monitor.add(recess);

        // Curved CRT glass: a plane displaced by a shallow spherical cap.
        const glassGeometry = new THREE.PlaneGeometry(1.24, 0.88, 40, 30);
        const position = glassGeometry.attributes.position as import("three").BufferAttribute;
        for (let i = 0; i < position.count; i += 1) {
          const x = position.getX(i) / 0.62;
          const y = position.getY(i) / 0.44;
          position.setZ(i, 0.055 * (1 - Math.min(1, x * x + y * y)));
        }
        glassGeometry.computeVertexNormals();

        const screenCanvas = document.createElement("canvas");
        screenCanvas.width = 512;
        screenCanvas.height = 384;
        const ctx = screenCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#b06f0d";
          ctx.fillRect(0, 0, 512, 384);
          const gradient = ctx.createRadialGradient(256, 192, 60, 256, 192, 430);
          gradient.addColorStop(0, "rgba(255,196,104,0.22)");
          gradient.addColorStop(1, "rgba(40,22,0,0.30)");
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 512, 384);
          ctx.fillStyle = "rgba(38,21,0,0.86)";
          ctx.font = "600 15px ui-monospace, Menlo, Consolas, monospace";
          const lines = [
            "AEROTYPE DEVELOPMENTAL SYSTEMS",
            "",
            "POST ....... GUIDANCE / NAV",
            "POST ....... PERCEPTION",
            "POST ....... SYSTEMS TEST",
            "",
            "CAREER PORTFOLIO",
            "[ CLICK THE SCREEN ]",
          ];
          lines.forEach((line, index) => ctx.fillText(line, 40, 78 + index * 30));
          ctx.strokeStyle = "rgba(38,21,0,0.22)";
          for (let y = 0; y < 384; y += 4) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(512, y);
            ctx.stroke();
          }
        }
        const screenTexture = new THREE.CanvasTexture(screenCanvas);
        screenTexture.colorSpace = THREE.SRGBColorSpace;

        const screenMaterial = new THREE.MeshStandardMaterial({
          map: screenTexture,
          emissive: new THREE.Color(0xff9d18),
          emissiveMap: screenTexture,
          emissiveIntensity: 0.5,
          roughness: 0.62,
          metalness: 0.0,
        });
        const glass = new THREE.Mesh(glassGeometry, screenMaterial);
        glass.position.set(0, 0.02, 0.375);
        glass.name = "screen";
        monitor.add(glass);

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 20), shellMaterial);
        neck.position.set(0, -0.62, -0.02);
        monitor.add(neck);

        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.5), shellMaterial);
        foot.position.set(0, -0.7, 0.02);
        foot.castShadow = true;
        foot.receiveShadow = true;
        monitor.add(foot);

        scene.add(monitor);

        // ----------------------------------------------------------- keyboard
        const keyboard = new THREE.Group();
        keyboard.position.set(0, 0.035, 0.92);
        keyboard.rotation.x = -0.06;

        const board = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.07, 0.56), shellMaterial);
        board.castShadow = true;
        board.receiveShadow = true;
        keyboard.add(board);

        const keyGeometry = new THREE.BoxGeometry(0.098, 0.035, 0.098);
        const keys = new THREE.InstancedMesh(keyGeometry, keyMaterial, 5 * 14);
        keys.castShadow = true;
        const matrix = new THREE.Matrix4();
        let count = 0;
        for (let row = 0; row < 5; row += 1) {
          for (let col = 0; col < 14; col += 1) {
            matrix.makeTranslation(-0.66 + col * 0.101, 0.052, -0.19 + row * 0.096);
            keys.setMatrixAt(count, matrix);
            count += 1;
          }
        }
        keys.count = count;
        keyboard.add(keys);

        const spacebar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.098), keyMaterial);
        spacebar.position.set(0, 0.052, 0.19);
        keyboard.add(spacebar);

        scene.add(keyboard);

        // A couple of props so the desk reads as a workspace, not a void.
        const mug = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.065, 0.16, 22, 1, true),
          new THREE.MeshStandardMaterial({ color: 0x3a3f37, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }),
        );
        mug.position.set(0.98, 0.08, 1.02);
        mug.castShadow = true;
        scene.add(mug);

        const notebook = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.035, 0.56),
          new THREE.MeshStandardMaterial({ color: 0x1d2320, roughness: 0.9 }),
        );
        notebook.position.set(-1.05, 0.018, 0.86);
        notebook.rotation.y = 0.18;
        notebook.receiveShadow = true;
        scene.add(notebook);

        // ------------------------------------------------------------- resize
        const resize = () => {
          const width = host.clientWidth || 1;
          const height = host.clientHeight || 1;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          // Widen the field of view on narrow screens so the monitor still fits.
          camera.fov = width / height < 0.9 ? 52 : 38;
          camera.updateProjectionMatrix();
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(host);

        // ---------------------------------------------------------- interaction
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let hovering = false;

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const hitScreen = (event: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          return raycaster.intersectObject(glass, false).length > 0;
        };

        const onPointerMove = (event: PointerEvent) => {
          if (pushing) return;
          const hit = hitScreen(event);
          if (hit !== hovering) {
            hovering = hit;
            renderer.domElement.style.cursor = hit ? "pointer" : "default";
          }
        };

        const onPointerLeave = () => {
          hovering = false;
          renderer.domElement.style.cursor = "default";
        };

        let startTime = 0;
        let entering = false;

        const enter = () => {
          if (entering) return;
          entering = true;
          startTime = performance.now();
          setPushing(true);
          if (prefersReduced) {
            window.setTimeout(() => onEnter(), 120);
            return;
          }
          window.setTimeout(() => onEnter(), 1450);
        };

        const onPointerDown = (event: PointerEvent) => {
          if (hitScreen(event)) enter();
        };

        renderer.domElement.addEventListener("pointermove", onPointerMove);
        renderer.domElement.addEventListener("pointerleave", onPointerLeave);
        renderer.domElement.addEventListener("pointerdown", onPointerDown);

        enterRef.current = enter;

        // ------------------------------------------------------------ animate
        const start = performance.now();
        const render = (now: number) => {
          const t = (now - start) / 1000;
          if (!entering && !prefersReduced) {
            camera.position.x = home.x + Math.sin(t * 0.22) * 0.035;
            camera.position.y = home.y + Math.sin(t * 0.31) * 0.014;
            camera.lookAt(target);
            fill.intensity = 1.6 + Math.sin(t * 2.4) * 0.14;
          }

          if (entering) {
            const p = Math.min(1, (now - startTime) / 1350);
            const eased = 1 - Math.pow(1 - p, 3);
            camera.position.lerpVectors(home, new THREE.Vector3(0, 0.92, 1.15), eased);
            camera.lookAt(target);
            screenMaterial.emissiveIntensity = 0.5 + eased * 1.2;
            fill.intensity = 2.3 + eased * 4;
            if (p > 0.55) {
              screenMaterial.emissive.lerpColors(
                new THREE.Color(0xff9d18),
                new THREE.Color(0x2ee06a),
                (p - 0.55) / 0.45,
              );
            }
          }

          if (hovering && !entering) {
            screenMaterial.emissiveIntensity = 0.95;
          } else if (!entering) {
            screenMaterial.emissiveIntensity = 0.5;
          }

          renderer.render(scene, camera);
          frame = requestAnimationFrame(render);
        };
        frame = requestAnimationFrame(render);
        setReady(true);

        dispose = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          renderer.domElement.removeEventListener("pointermove", onPointerMove);
          renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
          renderer.domElement.removeEventListener("pointerdown", onPointerDown);
          scene.traverse((object) => {
            const candidate = object as unknown as {
              geometry?: { dispose?: () => void };
              material?: { dispose?: () => void } | { dispose?: () => void }[];
            };
            candidate.geometry?.dispose?.();
            if (Array.isArray(candidate.material)) {
              candidate.material.forEach((m) => m.dispose?.());
            } else {
              candidate.material?.dispose?.();
            }
          });
          screenTexture.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
        };
      } catch (error) {
        console.warn("3D scene unavailable; using the still plate.", error);
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enterFromFallback = useCallback(() => {
    if (pushing) return;
    setPushing(true);
    window.setTimeout(() => onEnter(), reduceMotion ? 60 : 420);
  }, [onEnter, pushing, reduceMotion]);

  return (
    <section className={`scene${pushing ? " is-pushing" : ""}`} aria-label="Opening scene">
      <div className="scene__stage" ref={hostRef} aria-hidden="true" />

      {failed ? (
        <div className="scene__plate-wrap">
          <img
            className="scene__plate"
            src={asset("/plate.jpg")}
            alt="An amber-lit industrial computer on a dark desk."
            width={1392}
            height={752}
          />
          <button
            type="button"
            className="scene__plate-hotspot"
            onClick={enterFromFallback}
            aria-label="Turn on the computer and enter the portfolio"
          />
        </div>
      ) : null}

      <button
        type="button"
        className="scene__hotspot"
        onClick={() => {
          if (enterRef.current) enterRef.current();
          else enterFromFallback();
        }}
        aria-label="Turn on the computer and enter the portfolio"
      />

      <div className="scene__chrome">
        <p className="scene__id">
          <span className="scene__name">RJ FARRALES</span>
          <span className="scene__sub">NCAS Student Challenge · Career Portfolio</span>
        </p>
        <p className="scene__hint">
          {ready ? "Click the monitor to boot" : "Loading workstation"}
          <span className="scene__blink" aria-hidden="true">
            _
          </span>
          <button type="button" className="scene__skip" onClick={onEnter}>
            Skip
          </button>
        </p>
      </div>

      {!ready && !failed ? <div className="scene__boot" aria-hidden="true" /> : null}
    </section>
  );
}
