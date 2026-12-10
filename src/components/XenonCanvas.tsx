'use client';

import { useEffect, useRef } from 'react';

/**
 * Apple 風のミニマルな品格を保ちつつ、キセノン (Xe) の青白いプラズマ光と
 * 宇宙の静けさを演出する超軽量 Canvas パーティクル背景。
 * 画面外では IntersectionObserver で自動停止し、prefers-reduced-motion にも対応します。
 */
export function XenonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = true;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const PARTICLE_COUNT = 42;
    const palette = [
      'rgba(56, 189, 248,',   // キセノンブルー
      'rgba(125, 211, 252,',  // アイスブルー
      'rgba(129, 140, 248,',  // バイオレットブルー
      'rgba(224, 242, 254,',  // 純白プラズマ
    ];

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
      phase: number;
      speed: number;
      color: string;
    }

    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.08 - Math.random() * 0.22,
        r: 0.9 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.015,
        color: palette[i % palette.length],
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const mx = pointerX * width;
      const my = pointerY * height;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;

          // ポインター付近の粒子だけがごく微かに呼応する
          const dx = mx - p.x;
          const dy = my - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 32000 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            p.x += (dx / dist) * 0.08;
            p.y += (dy / dist) * 0.08;
          }

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase);
        const a = p.alpha * twinkle;

        // 柔らかなハロー
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.2);
        grad.addColorStop(0, `${p.color} ${a.toFixed(3)})`);
        grad.addColorStop(0.35, `${p.color} ${(a * 0.35).toFixed(3)})`);
        grad.addColorStop(1, `${p.color} 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5.2, 0, Math.PI * 2);
        ctx.fill();

        // 中心の星核
        ctx.fillStyle = `rgba(240, 249, 255, ${(a * 1.15).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion && visible) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerX = (e.clientX - rect.left) / rect.width;
        pointerY = (e.clientY - rect.top) / rect.height;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reduceMotion && !rafId) {
          rafId = window.requestAnimationFrame(render);
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    render();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="xenon-canvas" aria-hidden="true" />;
}
