"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

export type ScenePhase = "door" | "entering" | "inside" | "leaving";

interface ComputerSceneProps {
  phase: ScenePhase;
  /** Skip the camera move: land in one short step. */
  snap: boolean;
  onBegin: (fast?: boolean) => void;
  onArrive: () => void;
  onReturned: () => void;
}

/**
 * One live scene for the whole experience. The canvas is mounted once and never
 * unmounts: the camera flies to the glass, the terminal is composited inside that
 * same screen, and leaving pulls the camera back out. Nothing cuts.
 */
export default function ComputerScene({
  phase,
  snap,
  onBegin,
  onArrive,
  onReturned,
}: ComputerSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const phaseRef = useRef(phase);
  const callbacks = useRef({ onArrive, onReturned });
  callbacks.current = { onArrive, onReturned };

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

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
        renderer.domElement.setAttribute("aria-hidden", "true");
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050706);
        scene.fog = new THREE.FogExp2(0x050706, 0.075);

        const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60);
        const home = new THREE.Vector3(0.0, 1.42, 4.6);
        const homeTarget = new THREE.Vector3(0.0, 0.74, 0.1);
        camera.position.copy(home);
        camera.lookAt(homeTarget);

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

        const mug = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.065, 0.16, 22, 1, true),
          new THREE.MeshStandardMaterial({
            color: 0x3a3f37,
            roughness: 0.4,
            metalness: 0.5,
            side: THREE.DoubleSide,
          }),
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

        // --------------------------------------------------- framing geometry
        // The glass, in world space, is what the camera must fill. Everything is
        // derived from it so the terminal lands exactly on the screen.
        const glassCentre = new THREE.Vector3(
          monitor.position.x,
          monitor.position.y + 0.02 * monitor.scale.y,
          monitor.position.z + 0.375 * monitor.scale.z,
        );
        const halfHeight = 0.44 * monitor.scale.y;
        const halfWidth = 0.62 * monitor.scale.x;

        let mode: ScenePhase = phaseRef.current;
        let startedAt = 0;
        let duration = 1500;
        let lastPaint = 0;

        const insidePosition = new THREE.Vector3();
        // The terminal is laid exactly on the glass, so the bezel, the desk and
        // the room stay visible around it: still in the same scene, just seated.
        const GLASS_FILL = 1.2;

        const computeInside = () => {
          const vFov = THREE.MathUtils.degToRad(camera.fov) / 2;
          const width = host.clientWidth || 1;
          const height = host.clientHeight || 1;
          // Distance at which the glass covers the viewport on its tight axis.
          const dHeight = halfHeight / Math.tan(vFov);
          const dWidth = halfWidth / (Math.tan(vFov) * (width / height));
          const distance = Math.min(dHeight, dWidth) * GLASS_FILL;
          insidePosition.set(glassCentre.x, glassCentre.y, glassCentre.z + distance);

          // Project the glass back out to pixels so the DOM layer sits on it.
          const projectedHalfH = (halfHeight / (distance * Math.tan(vFov))) * (height / 2);
          const projectedHalfW =
            (halfWidth / (distance * Math.tan(vFov) * (width / height))) * (width / 2);
          const root = document.documentElement.style;
          const clampPx = (value: number) => `${Math.max(0, Math.round(value))}px`;
          root.setProperty("--glass-top", clampPx(height / 2 - projectedHalfH));
          root.setProperty("--glass-bottom", clampPx(height / 2 - projectedHalfH));
          const side = clampPx(width / 2 - projectedHalfW);
          root.setProperty("--glass-left", side);
          root.setProperty("--glass-right", side);
        };

        const resize = () => {
          const width = host.clientWidth || 1;
          const height = host.clientHeight || 1;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.fov = width / height < 0.9 ? 52 : 38;
          camera.updateProjectionMatrix();
          computeInside();
          if (mode === "inside") {
            camera.position.copy(insidePosition);
            camera.lookAt(glassCentre);
          }
        };
        resize();
        computeInside();

        const observer = new ResizeObserver(resize);
        observer.observe(host);

        // ---------------------------------------------------------- interaction
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let hovering = false;

        const hitScreen = (event: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          return raycaster.intersectObject(glass, false).length > 0;
        };

        const onPointerMove = (event: PointerEvent) => {
          if (phaseRef.current !== "door") return;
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

        // Any click on the desk boots the machine: forgiving, and the raycast is
        // only used for the hover glow.
        const onPointerDown = () => {
          if (phaseRef.current !== "door") return;
          onBeginRef.current(false);
        };

        renderer.domElement.addEventListener("pointermove", onPointerMove);
        renderer.domElement.addEventListener("pointerleave", onPointerLeave);
        renderer.domElement.addEventListener("pointerdown", onPointerDown);

        // ------------------------------------------------------------ animation
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const travel = new THREE.Vector3();

        const beginLeg = (next: ScenePhase) => {
          mode = next;
          startedAt = performance.now();
          travel.copy(camera.position);
          duration =
            next === "entering" ? (snapRef.current ? 320 : 1500) : snapRef.current ? 320 : 1100;
        };

        const start = performance.now();
        const render = (now: number) => {
          const want = phaseRef.current;

          if (want !== mode) {
            if (want === "entering" || want === "leaving") {
              beginLeg(want);
            } else if (want === "inside" && mode !== "inside") {
              // Jumped straight in (deep link): land without a flight.
              mode = "inside";
              camera.position.copy(insidePosition);
              camera.lookAt(glassCentre);
            } else if (want === "door" && mode !== "door") {
              mode = "door";
              camera.position.copy(home);
              camera.lookAt(homeTarget);
            }
          }

          if (mode === "entering" || mode === "leaving") {
            const p = Math.min(1, (now - startedAt) / duration);
            const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            const destination = mode === "entering" ? insidePosition : home;
            camera.position.lerpVectors(travel, destination, eased);
            const lookAt = mode === "entering" ? glassCentre : homeTarget;
            camera.lookAt(lookAt);

            if (mode === "entering") {
              screenMaterial.emissiveIntensity = 0.5 + eased * 1.6;
              screenMaterial.emissive.lerpColors(
                new THREE.Color(0xff9d18),
                new THREE.Color(0x2ee06a),
                Math.max(0, (eased - 0.45) / 0.55),
              );
              fill.intensity = 1.6 + eased * 4;
            } else {
              screenMaterial.emissiveIntensity = 0.5 + (1 - eased) * 1.6;
              screenMaterial.emissive.lerpColors(
                new THREE.Color(0xff9d18),
                new THREE.Color(0x2ee06a),
                Math.max(0, (1 - eased - 0.45) / 0.55),
              );
              fill.intensity = 1.6 + (1 - eased) * 4;
            }

            if (p >= 1) {
              mode = mode === "entering" ? "inside" : "door";
              if (mode === "inside") callbacks.current.onArrive();
              else callbacks.current.onReturned();
            }
          } else if (mode === "door") {
            const t = (now - start) / 1000;
            camera.position.x = home.x + Math.sin(t * 0.22) * 0.035;
            camera.position.y = home.y + Math.sin(t * 0.31) * 0.014;
            camera.lookAt(homeTarget);
            fill.intensity = 1.6 + Math.sin(t * 2.4) * 0.14;
            screenMaterial.emissiveIntensity = hovering ? 0.95 : 0.5;
            screenMaterial.emissive.setHex(0xff9d18);
          } else {
            // Inside: hold, and keep a slow phosphor breath so the frame behind
            // the terminal stays alive rather than freezing.
            const t = (now - start) / 1000;
            fill.intensity = 2.6 + Math.sin(t * 0.9) * 0.12;
          }

          // While the terminal covers the glass there is little to redraw.
          if (mode === "inside" && now - lastPaint < 66) {
            frame = requestAnimationFrame(render);
            return;
          }
          lastPaint = now;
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

  const onBeginRef = useRef(onBegin);
  onBeginRef.current = onBegin;
  const snapRef = useRef(snap);
  snapRef.current = snap;

  return (
    <section className={`scene is-${phase}`} aria-label="Opening scene">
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
        </div>
      ) : null}

      <button
        type="button"
        className="scene__hotspot"
        onClick={() => onBegin(false)}
        aria-label="Turn on the computer and enter the portfolio"
      >
        Enter the portfolio
      </button>

      <div className="scene__chrome" aria-hidden={phase !== "door"}>
        <p className="scene__id">
          <span className="scene__name">RJ FARRALES</span>
          <span className="scene__sub">NCAS Student Challenge · Career Portfolio</span>
        </p>
        <p className="scene__hint">
          {ready ? "Click the monitor to boot" : "Loading workstation"}
          <span className="scene__blink" aria-hidden="true">
            _
          </span>
          <button type="button" className="scene__skip" onClick={() => onBegin(true)}>
            Skip
          </button>
        </p>
      </div>

      {!ready && !failed ? <div className="scene__boot" aria-hidden="true" /> : null}
    </section>
  );
}
