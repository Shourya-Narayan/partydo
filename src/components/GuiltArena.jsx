import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Zap } from 'lucide-react';
import { getDukhStage, GOLDEN_EXCUSE_INDEX, NO_EXCUSES } from '../data/copy';

export default function GuiltArena({
  dukhLevel,
  dodgeCount,
  isSilenced,
  faceRef,
  onRefuseAttempt,
  onAcceptParty,
  onSilence,
}) {
  const yesBtnRef = useRef(null);
  const noBtnRef = useRef(null);
  const lastDodgeTimeRef = useRef(0);

  const [noPos, setNoPos] = useState(null);

  const stage = getDukhStage(dukhLevel);
  const excuseIndex = Math.min(dodgeCount, NO_EXCUSES.length - 1);
  const excuseLabel = NO_EXCUSES[excuseIndex];
  const isGoldenExcuse = excuseIndex === GOLDEN_EXCUSE_INDEX;
  const warmth = Math.min(1, dukhLevel / 100);
  const noScale = isGoldenExcuse ? 1.02 : Math.max(0.78, 1 - dodgeCount * 0.022);
  const noOpacity = isGoldenExcuse ? 1 : Math.max(0.72, 1 - dodgeCount * 0.028);

  const computeSafePosition = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const btnRect = noBtnRef.current?.getBoundingClientRect();
    // Reserve width for the widest excuse label (e.g. "Kuch Blinkit krdu?") so it never clips
    const bw = Math.max(btnRect ? btnRect.width : 0, 240);
    const bh = btnRect ? btnRect.height : 50;

    const padX = 20;
    const minY = 74;
    const maxY = Math.max(minY + 40, vh - bh - 34);
    const maxX = Math.max(padX + 20, vw - bw - padX);

    const yesRect = yesBtnRef.current?.getBoundingClientRect();
    const faceRect = faceRef?.current?.getFaceRect?.();
    const curX = noPos?.x ?? btnRect?.left ?? vw * 0.5;
    const curY = noPos?.y ?? btnRect?.top ?? vh * 0.72;

    const overlaps = (x, y, rect, buffer = 24) => {
      if (!rect) return false;
      return !(
        x + bw + buffer < rect.left ||
        x - buffer > rect.right ||
        y + bh + buffer < rect.top ||
        y - buffer > rect.bottom
      );
    };

    let best = null;
    let bestScore = -1;

    for (let i = 0; i < 42; i++) {
      const rx = padX + Math.random() * (maxX - padX);
      const ry = minY + Math.random() * (maxY - minY);

      if (overlaps(rx, ry, yesRect, 28)) continue;
      if (overlaps(rx, ry, faceRect, 20)) continue;

      const dist = Math.hypot(rx - curX, ry - curY);
      const score = dist + (ry > vh * 0.35 && ry < vh * 0.85 ? 80 : 0);
      if (dist > 110 && score > bestScore) {
        best = { x: rx, y: ry };
        bestScore = score;
      }
    }

    if (!best) {
      // Deterministic safe corner fallback
      const corners = [
        { x: padX, y: minY + 12 },
        { x: maxX, y: minY + 12 },
        { x: padX, y: maxY - 12 },
        { x: maxX, y: maxY - 12 },
      ];
      best = corners.reduce((furthest, c) => {
        const d1 = Math.hypot(c.x - curX, c.y - curY);
        const d2 = Math.hypot(furthest.x - curX, furthest.y - curY);
        return d1 > d2 ? c : furthest;
      }, corners[0]);
    }

    return best;
  }, [faceRef, noPos]);

  const handleDodge = useCallback(
    (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const now = performance.now();
      if (now - lastDodgeTimeRef.current < 160) return;
      lastDodgeTimeRef.current = now;

      const nextPos = computeSafePosition();
      setNoPos(nextPos);
      onRefuseAttempt?.(nextPos);
    },
    [computeSafePosition, onRefuseAttempt]
  );

  // Keep escaped button safely within viewport on window resize
  useEffect(() => {
    if (!noPos) return;
    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bw = noBtnRef.current?.offsetWidth || 170;
      const bh = noBtnRef.current?.offsetHeight || 48;
      setNoPos((prev) =>
        prev
          ? {
              x: Math.min(Math.max(16, prev.x), Math.max(16, vw - bw - 16)),
              y: Math.min(Math.max(70, prev.y), Math.max(70, vh - bh - 24)),
            }
          : null
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [noPos]);

  return (
    <section className="guilt-panel" aria-label="Party decision controls">
      {/* Live Dukh Meter */}
      <div className="dukh-meter-card">
        <div className="dukh-header">
          <div className="dukh-title-group">
            <span>DUKH METER</span>
            <span>·</span>
            <span className="dukh-stage-tag">{stage.label}</span>
          </div>
          <span className="dukh-percent">{Math.round(dukhLevel)}%</span>
        </div>
        <div
          className="dukh-track"
          role="progressbar"
          aria-valuenow={Math.round(dukhLevel)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Dukh Meter"
        >
          <div
            className="dukh-fill"
            style={{ width: `${Math.max(4, Math.min(100, dukhLevel))}%` }}
          />
        </div>
        <div className="dukh-footnote">
          <span>
            {dodgeCount === 0
              ? 'Ek "Haan" se yeh rona band ho sakta hai.'
              : `${dodgeCount} baar mana kar chuki ho... aansu badh rahe hain.`}
          </span>
          <span>{dukhLevel >= 85 ? 'FLOOD ALERT' : 'TEAR LEVEL'}</span>
        </div>
      </div>

      {/* Primary Yes vs Evasive No */}
      <div className="action-row">
        <button
          ref={yesBtnRef}
          type="button"
          className="btn-yes"
          style={{ '--warmth': warmth.toFixed(3) }}
          onClick={onAcceptParty}
        >
          <Sparkles size={18} strokeWidth={2.2} />
          <span>Haan, Party Dungi</span>
        </button>

        <button
          ref={noBtnRef}
          type="button"
          className={`btn-no ${noPos ? 'is-escaped' : ''} ${
            isGoldenExcuse ? 'is-golden-excuse' : ''
          }`}
          style={
            noPos
              ? {
                  left: `${noPos.x}px`,
                  top: `${noPos.y}px`,
                  transform: `scale(${noScale.toFixed(3)})`,
                  opacity: noOpacity,
                }
              : undefined
          }
          onMouseEnter={handleDodge}
          onTouchStart={handleDodge}
          onClick={handleDodge}
        >
          {isGoldenExcuse && <Zap size={14} strokeWidth={2.4} />}
          <span>{excuseLabel}</span>
        </button>
      </div>

      {/* Playful "Chup Raho Tum 🔪" threat button */}
      <div className="silence-row">
        <button
          type="button"
          className={`btn-silence ${isSilenced ? 'is-active' : ''}`}
          onClick={onSilence}
        >
          <span>Chup Raho Tum</span>
          <span className="knife-emoji" aria-hidden="true">
            🔪
          </span>
        </button>
      </div>
    </section>
  );
}
