import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const CONFETTI_COLORS = [
  '#fef08a',
  '#fbbf24',
  '#f472b6',
  '#c084fc',
  '#38bdf8',
  '#34d399',
  '#fb7185',
  '#ffffff',
];

const StageCanvas = forwardRef(function StageCanvas(
  { dukhLevel, partyMode, pointerRef, faceRef, cryBurstToken },
  ref
) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    dukhLevel,
    partyMode,
    waterLevel: 0,
    tears: [],
    splashes: [],
    confetti: [],
    bubbles: [],
    motes: [],
    ripples: [],
    time: 0,
    lastAutoTear: 0,
    wasParty: false,
  });

  stateRef.current.dukhLevel = dukhLevel;
  stateRef.current.partyMode = partyMode;

  const spawnEyeTears = (countPerEye = 3, burstPower = 1) => {
    const eyes = faceRef?.current?.getEyePositions?.();
    const s = stateRef.current;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const sources = eyes
      ? [eyes.left, eyes.right]
      : [
          { x: w * 0.46, y: h * 0.34 },
          { x: w * 0.54, y: h * 0.34 },
        ];

    for (let i = 0; i < countPerEye; i++) {
      sources.forEach((src, idx) => {
        const dir = idx === 0 ? -1 : 1;
        s.tears.push({
          x: src.x + (Math.random() - 0.5) * 6,
          y: src.y + Math.random() * 4,
          vx: dir * (0.45 + Math.random() * 1.45) * burstPower + (Math.random() - 0.5) * 0.6,
          vy: (0.6 + Math.random() * 2.1) * burstPower,
          radius: 3.1 + Math.random() * 2.9,
          alpha: 0.72 + Math.random() * 0.28,
          isAmbient: false,
        });
      });
    }
  };

  const spawnConfettiExplosion = (originX, originY, count = 80) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.5 + Math.random() * 11.5;
      s.confetti.push({
        x: originX + (Math.random() - 0.5) * 26,
        y: originY + (Math.random() - 0.5) * 26,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        w: 6 + Math.random() * 7,
        h: 3.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.08 + Math.random() * 0.14,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: Math.random() < 0.22 ? 'circle' : Math.random() < 0.45 ? 'diamond' : 'ribbon',
        life: 1,
        decay: 0.0042 + Math.random() * 0.0048,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    triggerTearBurst(countPerEye = 4, power = 1.25) {
      spawnEyeTears(countPerEye, power);
    },
    triggerConfetti(x, y, count = 65) {
      spawnConfettiExplosion(x, y, count);
    },
  }));

  // Trigger sob burst whenever cryBurstToken increments
  useEffect(() => {
    if (cryBurstToken === 0 || partyMode) return;
    const intensity = Math.min(6, 2 + Math.floor(dukhLevel / 24));
    spawnEyeTears(intensity, 1.15 + dukhLevel / 140);
  }, [cryBurstToken, partyMode, dukhLevel]);

  // Trigger grand euphoria burst when entering Party Mode
  useEffect(() => {
    const s = stateRef.current;
    if (partyMode && !s.wasParty) {
      s.wasParty = true;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const eyes = faceRef?.current?.getEyePositions?.();
      const cx = eyes?.center?.x ?? w * 0.5;
      const cy = eyes?.center?.y ?? h * 0.34;

      spawnConfettiExplosion(cx, cy, 130);
      setTimeout(() => {
        spawnConfettiExplosion(w * 0.22, h * 0.45, 55);
        spawnConfettiExplosion(w * 0.78, h * 0.45, 55);
      }, 240);

      // Convert remaining tears into sparkling champagne bubbles
      for (let i = 0; i < 48; i++) {
        s.bubbles.push({
          x: Math.random() * w,
          y: h - Math.random() * Math.max(120, s.waterLevel * h),
          vy: -(1.2 + Math.random() * 2.8),
          vx: (Math.random() - 0.5) * 0.7,
          r: 2 + Math.random() * 5,
          alpha: 0.45 + Math.random() * 0.45,
        });
      }
      s.tears = [];
    } else if (!partyMode) {
      s.wasParty = false;
    }
  }, [partyMode, faceRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Seed atmospheric floating dust motes inside the spotlight
    const s = stateRef.current;
    s.motes = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.1 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId;

    const drawSpotlight = (time, sadness, isParty) => {
      const px = pointerRef?.current?.x ?? width * 0.5;
      const swayX = (px - width * 0.5) * 0.14;
      const topX = width * 0.5 + swayX * 0.22;
      const bottomCenterX = width * 0.5 + swayX;
      const beamSpread = isParty
        ? Math.min(width * 0.52, 560)
        : Math.min(width * (0.42 - sadness * 0.09), 440 - sadness * 70);

      ctx.save();
      const grad = ctx.createLinearGradient(topX, 0, bottomCenterX, height * 0.92);
      if (isParty) {
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
        grad.addColorStop(0.45, 'rgba(244, 114, 182, 0.09)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      } else {
        grad.addColorStop(0, `rgba(199, 210, 254, ${0.15 + sadness * 0.05})`);
        grad.addColorStop(0.45, `rgba(99, 102, 241, ${0.065 + sadness * 0.03})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }

      ctx.beginPath();
      ctx.moveTo(topX - 68, -20);
      ctx.lineTo(topX + 68, -20);
      ctx.lineTo(bottomCenterX + beamSpread, height);
      ctx.lineTo(bottomCenterX - beamSpread, height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Dust motes softly glimmering
      for (const m of s.motes) {
        m.x += m.vx + Math.sin(time * 0.01 + m.phase) * 0.12;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const distFromBeam = Math.abs(m.x - (width * 0.5 + swayX * (m.y / height)));
        const inLight = Math.max(0.15, 1 - distFromBeam / (beamSpread * 1.15));
        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.04 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = isParty
          ? `rgba(254, 240, 138, ${0.42 * inLight * twinkle})`
          : `rgba(224, 231, 255, ${0.34 * inLight * twinkle})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawTeardrop = (x, y, vx, vy, r, alpha) => {
      const angle = Math.atan2(vy, vx) - Math.PI / 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const g = ctx.createRadialGradient(-r * 0.25, r * 0.2, r * 0.1, 0, 0, r * 1.6);
      g.addColorStop(0, `rgba(240, 249, 255, ${alpha})`);
      g.addColorStop(0.55, `rgba(125, 211, 252, ${alpha * 0.9})`);
      g.addColorStop(1, `rgba(56, 189, 248, ${alpha * 0.45})`);

      ctx.beginPath();
      ctx.moveTo(0, -r * 1.85);
      ctx.bezierCurveTo(r * 1.05, -r * 0.35, r * 1.05, r * 0.8, 0, r * 1.05);
      ctx.bezierCurveTo(-r * 1.05, r * 0.8, -r * 1.05, -r * 0.35, 0, -r * 1.85);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();

      // Tiny specular highlight
      ctx.beginPath();
      ctx.arc(-r * 0.25, r * 0.22, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.88})`;
      ctx.fill();
      ctx.restore();
    };

    const drawWaterOcean = (time, levelFraction, isParty) => {
      if (levelFraction <= 0.002) return;
      const baseSurfaceY = height * (1 - levelFraction);

      const drawWaveLayer = (amp, freq, speed, yOffset, fillTop, fillBottom, crestColor) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        const step = 18;
        for (let x = 0; x <= width + step; x += step) {
          let rippleOffset = 0;
          for (const rip of s.ripples) {
            const dx = Math.abs(x - rip.x);
            if (dx < rip.radius) {
              rippleOffset +=
                Math.sin((1 - dx / rip.radius) * Math.PI * 2) * rip.strength * (1 - dx / rip.radius);
            }
          }
          const y =
            baseSurfaceY +
            yOffset +
            Math.sin(x * freq + time * speed) * amp +
            Math.cos(x * freq * 0.55 - time * speed * 0.7) * (amp * 0.55) +
            rippleOffset;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseSurfaceY - 12, 0, height);
        grad.addColorStop(0, fillTop);
        grad.addColorStop(1, fillBottom);
        ctx.fillStyle = grad;
        ctx.fill();

        // Moonlight / champagne crest highlight
        if (crestColor) {
          ctx.beginPath();
          for (let x = 0; x <= width + step; x += step) {
            let rippleOffset = 0;
            for (const rip of s.ripples) {
              const dx = Math.abs(x - rip.x);
              if (dx < rip.radius) {
                rippleOffset +=
                  Math.sin((1 - dx / rip.radius) * Math.PI * 2) *
                  rip.strength *
                  (1 - dx / rip.radius);
              }
            }
            const y =
              baseSurfaceY +
              yOffset +
              Math.sin(x * freq + time * speed) * amp +
              Math.cos(x * freq * 0.55 - time * speed * 0.7) * (amp * 0.55) +
              rippleOffset;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = crestColor;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      };

      // Back wave
      drawWaveLayer(
        7,
        0.0085,
        0.025,
        -5,
        isParty ? 'rgba(251, 191, 36, 0.22)' : 'rgba(56, 189, 248, 0.16)',
        isParty ? 'rgba(190, 24, 93, 0.34)' : 'rgba(30, 27, 75, 0.55)',
        null
      );

      // Front translucent glassy tear wave
      drawWaveLayer(
        5.5,
        0.0115,
        -0.033,
        4,
        isParty ? 'rgba(253, 224, 71, 0.28)' : 'rgba(125, 211, 252, 0.24)',
        isParty ? 'rgba(124, 45, 18, 0.42)' : 'rgba(15, 23, 58, 0.78)',
        isParty ? 'rgba(254, 249, 195, 0.52)' : 'rgba(186, 230, 253, 0.42)'
      );
    };

    const render = (now) => {
      s.time += 1;
      const sadness = Math.min(1, Math.max(0, s.dukhLevel / 100));
      const isParty = s.partyMode;

      // Target ocean height: up to 31% of viewport at peak sadness, drains to 0 in Party Mode
      const targetWater = isParty ? 0 : sadness === 0 ? 0.025 : 0.055 + sadness * 0.26;
      s.waterLevel += (targetWater - s.waterLevel) * (isParty ? 0.032 : 0.026);

      ctx.clearRect(0, 0, width, height);

      // 1. Volumetric spotlight + dust motes
      drawSpotlight(s.time, sadness, isParty);

      // 2. Periodic crying proportional to sadness
      if (!isParty) {
        const tearInterval = Math.max(210, 2400 - sadness * 2120);
        if (now - s.lastAutoTear > tearInterval) {
          s.lastAutoTear = now;
          spawnEyeTears(sadness > 0.65 ? 2 : 1, 0.72 + sadness * 0.45);
        }

        // Ambient melancholic rain streaks at high sadness
        if (sadness > 0.42 && Math.random() < sadness * 0.34) {
          s.tears.push({
            x: Math.random() * width,
            y: -15,
            vx: -0.35,
            vy: 4.5 + Math.random() * 4.5,
            radius: 1.9 + Math.random() * 1.4,
            alpha: 0.22 + Math.random() * 0.24,
            isAmbient: true,
          });
        }
      } else {
        // Gentle ambient golden celebration bubbles
        if (Math.random() < 0.22) {
          s.bubbles.push({
            x: Math.random() * width,
            y: height + 10,
            vy: -(0.9 + Math.random() * 1.8),
            vx: (Math.random() - 0.5) * 0.4,
            r: 1.6 + Math.random() * 3.4,
            alpha: 0.22 + Math.random() * 0.35,
          });
        }
      }

      const waterSurfaceY = height * (1 - s.waterLevel);

      // 3. Update & draw tears
      for (let i = s.tears.length - 1; i >= 0; i--) {
        const t = s.tears[i];
        t.vy += t.isAmbient ? 0.08 : 0.24;
        t.x += t.vx;
        t.y += t.vy;
        t.vx *= 0.992;

        drawTeardrop(t.x, t.y, t.vx, t.vy, t.radius, t.alpha);

        if (t.y >= waterSurfaceY) {
          // Spawn splash droplets + surface ripple
          if (!t.isAmbient || Math.random() < 0.4) {
            s.ripples.push({
              x: t.x,
              radius: 26 + t.radius * 8,
              strength: Math.min(8, t.radius * 1.4),
            });
            const splashCount = t.isAmbient ? 2 : 4;
            for (let k = 0; k < splashCount; k++) {
              s.splashes.push({
                x: t.x,
                y: waterSurfaceY,
                vx: (Math.random() - 0.5) * 4.2,
                vy: -(1.8 + Math.random() * 3.4),
                r: 1.2 + Math.random() * 1.5,
                alpha: 0.72,
              });
            }
          }
          s.tears.splice(i, 1);
        } else if (t.y > height + 30) {
          s.tears.splice(i, 1);
        }
      }

      // 4. Decay ripples
      for (let i = s.ripples.length - 1; i >= 0; i--) {
        s.ripples[i].strength *= 0.91;
        s.ripples[i].radius += 1.4;
        if (s.ripples[i].strength < 0.15) s.ripples.splice(i, 1);
      }

      // 5. Draw rising tear ocean
      drawWaterOcean(s.time, s.waterLevel, isParty);

      // 6. Update & draw splashes
      for (let i = s.splashes.length - 1; i >= 0; i--) {
        const sp = s.splashes[i];
        sp.vy += 0.22;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= 0.03;
        if (sp.alpha <= 0) {
          s.splashes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${sp.alpha})`;
        ctx.fill();
      }

      // 7. Champagne bubbles
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.y += b.vy;
        b.x += b.vx + Math.sin(s.time * 0.05 + i) * 0.25;
        b.alpha -= 0.004;
        if (b.y < -15 || b.alpha <= 0) {
          s.bubbles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(254, 240, 138, ${b.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 8. Metallic celebration confetti
      for (let i = s.confetti.length - 1; i >= 0; i--) {
        const c = s.confetti[i];
        c.vy += 0.16;
        c.vx *= 0.985;
        c.vy *= 0.99;
        c.x += c.vx + Math.sin(c.tilt) * 0.8;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > height + 40) {
          s.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.tilt));
        ctx.globalAlpha = Math.min(1, c.life * 1.4);
        ctx.fillStyle = c.color;

        if (c.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, c.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (c.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -c.w * 0.6);
          ctx.lineTo(c.h * 0.6, 0);
          ctx.lineTo(0, c.w * 0.6);
          ctx.lineTo(-c.h * 0.6, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [pointerRef, faceRef]);

  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
});

export default StageCanvas;
