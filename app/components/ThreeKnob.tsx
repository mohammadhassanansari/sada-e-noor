"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { UiTheme } from "../types/pedal";

interface ThreeKnobProps {
  label: string;
  readout: string;
  min: number;
  max: number;
  step: number;
  value: number;
  theme: UiTheme;
  onChange: (val: number) => void;
}

export function ThreeKnob({
  label,
  readout,
  min,
  max,
  step,
  value,
  theme,
  onChange,
}: ThreeKnobProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const knobGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const dragStartRef = useRef<{ y: number; x: number; startVal: number } | null>(
    null
  );

  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const angleRad = THREE.MathUtils.degToRad(135 - ratio * 270);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const size = 64;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(0, 1.35, 2.75);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    const keyLight = new THREE.DirectionalLight(0xfff1cc, 2.2);
    keyLight.position.set(2.5, 4, 3);
    const rimLight = new THREE.DirectionalLight(0x7cc4ff, 0.9);
    rimLight.position.set(-2.5, 1.5, -2);
    scene.add(ambient, keyLight, rimLight);

    const isMarshall = theme === "MARSHALL";
    const group = new THREE.Group();

    const baseGeo = new THREE.CylinderGeometry(0.92, 1.02, 0.42, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: isMarshall ? 0x241d16 : 0x1b88d8,
      metalness: isMarshall ? 0.65 : 0.35,
      roughness: isMarshall ? 0.32 : 0.25,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    group.add(baseMesh);

    const capGeo = new THREE.CylinderGeometry(0.76, 0.84, 0.14, 48);
    const capMat = new THREE.MeshStandardMaterial({
      color: isMarshall ? 0xd9a43b : 0x38b6ff,
      metalness: isMarshall ? 0.82 : 0.25,
      roughness: 0.22,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 0.24;
    group.add(capMesh);

    const pointerGeo = new THREE.BoxGeometry(0.11, 0.16, 0.52);
    const pointerMat = new THREE.MeshStandardMaterial({
      color: isMarshall ? 0xfff3c4 : 0x0b1017,
      emissive: isMarshall ? 0x4a3207 : 0x000000,
      roughness: 0.2,
    });
    const pointerMesh = new THREE.Mesh(pointerGeo, pointerMat);
    pointerMesh.position.set(0, 0.32, -0.24);
    group.add(pointerMesh);

    scene.add(group);
    knobGroupRef.current = group;
    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;

    renderer.render(scene, camera);

    return () => {
      renderer.dispose();
      baseGeo.dispose();
      baseMat.dispose();
      capGeo.dispose();
      capMat.dispose();
      pointerGeo.dispose();
      pointerMat.dispose();
    };
  }, [theme]);

  useEffect(() => {
    if (knobGroupRef.current) {
      knobGroupRef.current.rotation.y = angleRad;
    }
    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    }
  }, [angleRad]);

  const clampAndStep = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, raw));
    const stepped = Math.round(clamped / step) * step;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(4));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { y: e.clientY, x: e.clientX, startVal: value };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dy = dragStartRef.current.y - e.clientY;
    const dx = e.clientX - dragStartRef.current.x;
    const deltaPx = dy + dx * 0.65;
    const nextVal =
      dragStartRef.current.startVal + (deltaPx / 120) * (max - min);
    onChange(clampAndStep(nextVal));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
  };

  const isMarshall = theme === "MARSHALL";

  return (
    <div className="flex flex-col items-center min-w-0 select-none">
      <span
        className={`text-[10px] font-mono font-bold tracking-[0.14em] uppercase truncate max-w-full ${
          isMarshall ? "text-[#ecc972]" : "text-zinc-100"
        }`}
      >
        {label}
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            onChange(clampAndStep(value + step));
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            onChange(clampAndStep(value - step));
          }
        }}
        className="mt-1.5 h-16 w-16 rounded-full flex items-center justify-center touch-none cursor-ns-resize"
      >
        <div ref={containerRef} className="h-16 w-16" />
      </div>

      <span
        className={`mt-1 text-[11px] font-mono tabular-nums font-semibold truncate max-w-full ${
          isMarshall ? "text-amber-200/95" : "text-zinc-200"
        }`}
      >
        {readout}
      </span>
    </div>
  );
}