"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Photo360ViewerProps {
  src: string;
  alt?: string;
  className?: string;
}

export default function Photo360Viewer({ src, alt = "Foto 360 graus", className = "" }: Photo360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoading(true);
    setError(false);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1100);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    const texture = textureLoader.load(
      src,
      () => setLoading(false),
      undefined,
      () => {
        setLoading(false);
        setError(true);
      }
    );
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({ map: texture });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let isDragging = false;
    let onPointerDownX = 0;
    let onPointerDownY = 0;
    let lon = 0;
    let lat = 0;
    let onPointerDownLon = 0;
    let onPointerDownLat = 0;
    let userInteracted = false;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      userInteracted = true;
      onPointerDownX = e.clientX;
      onPointerDownY = e.clientY;
      onPointerDownLon = lon;
      onPointerDownLat = lat;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      lon = (onPointerDownX - e.clientX) * 0.18 + onPointerDownLon;
      lat = (e.clientY - onPointerDownY) * 0.18 + onPointerDownLat;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.05, 35, 100);
      camera.updateProjectionMatrix();
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 450;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);
    container.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!userInteracted) {
        lon += 0.08;
      }
      lat = Math.max(-85, Math.min(85, lat));
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);

      const target = new THREE.Vector3(
        500 * Math.sin(phi) * Math.cos(theta),
        500 * Math.cos(phi),
        500 * Math.sin(phi) * Math.sin(theta)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [src]);

  return (
    <div
      className={`relative w-full h-full select-none overflow-hidden bg-stone-950 ${className}`}
      aria-label={alt}
    >
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-stone-950/70 text-white text-xs font-medium pointer-events-none">
          Carregando panorama 360°...
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-stone-950/90 text-rose-300 text-xs font-medium p-4 text-center">
          Não foi possível carregar a imagem 360°.
        </div>
      )}
      <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/65 backdrop-blur-sm border border-white/20 px-3 py-1 text-[13px] font-bold text-white tracking-wide">
        360° INTERATIVO · ARRASTE PARA GIRAR
      </div>
    </div>
  );
}

