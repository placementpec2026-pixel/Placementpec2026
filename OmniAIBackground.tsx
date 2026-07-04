import React, { useEffect, useRef } from "react";
import { motion } from "motion/react";

export default function OmniAIBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationFrameId: number;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        width = w;
        height = h;
        canvas.width = w * window.devicePixelRatio;
        canvas.height = h * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Animation constants
    const nodeCount = 40; // Reduced for performance and subtleness
    const nodes: { x: number; y: number; vx: number; vy: number; size: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * 2000,
        y: Math.random() * 2000,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        size: Math.random() * 1.2 + 0.4,
      });
    }

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX - width / 2) / 40;
      mouse.targetY = (e.clientY - height / 2) / 40;
    };
    window.addEventListener("mousemove", handleMouseMove);

    let time = 0;

    const draw = () => {
      const isDark = document.documentElement.classList.contains('dark');
      time += 0.004;
      
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = isDark ? "#050505" : "#FDFDFE";
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width / 2 + mouse.x, height / 2 + mouse.y);

      // 1. Quantum Network
      ctx.beginPath();
      ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)";
      ctx.lineWidth = 0.5;

      const gridSize = 120;
      const rows = 12;
      const cols = 20;
      
      for (let i = -rows; i <= rows; i++) {
        for (let j = -cols; j <= cols; j++) {
          const x = j * gridSize;
          const y = i * gridSize;
          const z = Math.sin(time + (i + j) * 0.3) * 15;

          const px = x;
          const py = y + z;

          if (j > -cols) {
            const prevX = (j - 1) * gridSize;
            const prevZ = Math.sin(time + (i + j - 1) * 0.3) * 15;
            ctx.moveTo(prevX, y + prevZ);
            ctx.lineTo(px, py);
          }
          if (i > -rows) {
            const prevY = (i - 1) * gridSize;
            const prevZ = Math.sin(time + (i - 1 + j) * 0.3) * 15;
            ctx.moveTo(x, prevY + prevZ);
            ctx.lineTo(px, py);
          }
        }
      }
      ctx.stroke();

      // 2. Generative Streams
      const renderRibbon = (offset: number, color: string) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = isDark ? 0.1 : 0.05;
        
        ctx.moveTo(-width, Math.sin(time + offset) * 80);
        for (let x = -width; x < width; x += 40) {
          const y = Math.sin(time + x * 0.0015 + offset) * 120 + 
                    Math.cos(time * 0.4 + x * 0.004) * 40;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      const cyan = isDark ? "#22d3ee" : "#06b6d4";
      const violet = isDark ? "#8b5cf6" : "#7c3aed";
      
      renderRibbon(0, cyan);
      renderRibbon(Math.PI * 0.5, violet);
      ctx.globalAlpha = 1.0;

      // 3. Floating Nodes
      ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)";
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        
        const nx = ((node.x + mouse.x * 2) % 2000) - 1000;
        const ny = ((node.y + mouse.y * 2) % 2000) - 1000;

        ctx.beginPath();
        ctx.arc(nx, ny, node.size, 0, Math.PI * 2);
        ctx.fill();
        
        nodes.forEach((other) => {
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) {
            ctx.beginPath();
            ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)";
            ctx.moveTo(nx, ny);
            const ox = ((other.x + mouse.x * 2) % 2000) - 1000;
            const oy = ((other.y + mouse.y * 2) % 2000) - 1000;
            ctx.lineTo(ox, oy);
            ctx.stroke();
          }
        });
      });

      // 4. Center Assistant Orb
      const pulse = Math.sin(time * 2) * 5 + 80;
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, pulse);
      if (isDark) {
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.2)");
        gradient.addColorStop(0.2, "rgba(34, 211, 238, 0.05)");
        gradient.addColorStop(1, "rgba(5, 5, 5, 0)");
      } else {
        gradient.addColorStop(0, "rgba(0, 0, 0, 0.05)");
        gradient.addColorStop(0.2, "rgba(6, 182, 212, 0.02)");
        gradient.addColorStop(1, "rgba(253, 253, 254, 0)");
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.fill();

      // Core
      ctx.fillStyle = isDark ? "rgba(34, 211, 238, 0.4)" : "rgba(6, 182, 212, 0.3)";
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 -z-10 bg-[#FDFDFE] dark:bg-[#050505] overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full opacity-40 dark:opacity-60"
        style={{ filter: "blur(0.5px)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FDFDFE] dark:to-[#050505]" />
    </div>
  );
}
