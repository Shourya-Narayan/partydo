import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import LivingFace from './components/LivingFace';
import StageCanvas from './components/StageCanvas';
import GuiltArena from './components/GuiltArena';
import TreatFeedbackBox from './components/TreatFeedbackBox';
import CustomizerModal from './components/CustomizerModal';
import { DRAMATIC_PLEAS, getDukhStage, POKE_LINES } from './data/copy';
import { readPersonalization, syncUrlParams } from './utils/urlParams';

export default function App() {
  const faceRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.45 : 360,
  });
  const pokeTimerRef = useRef(null);

  const [dukhLevel, setDukhLevel] = useState(12);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [partyMode, setPartyMode] = useState(false);
  const [cryBurstToken, setCryBurstToken] = useState(0);
  const [pokeMessage, setPokeMessage] = useState('');
  const [pokeIndex, setPokeIndex] = useState(0);
  const [personalization, setPersonalization] = useState(() => readPersonalization());
  const [customizerOpen, setCustomizerOpen] = useState(false);

  // Track pointer globally without triggering React re-renders
  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
    };
    const onTouch = (e) => {
      if (e.touches && e.touches[0]) {
        pointerRef.current.x = e.touches[0].clientX;
        pointerRef.current.y = e.touches[0].clientY;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);

  const showPokeBubble = useCallback((text) => {
    setPokeMessage(text);
    if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = setTimeout(() => {
      setPokeMessage('');
    }, 2000);
  }, []);

  const handleFacePoke = useCallback(() => {
    if (partyMode) {
      const pos = faceRef.current?.getEyePositions?.();
      if (pos?.center) {
        canvasRef.current?.triggerConfetti(pos.center.x, pos.center.y, 48);
      }
      showPokeBubble('party time!!');
      return;
    }

    setDukhLevel((prev) => Math.min(100, prev + 8));
    setCryBurstToken((t) => t + 1);
    canvasRef.current?.triggerTearBurst(4, 1.35);
    const nextLine = POKE_LINES[pokeIndex % POKE_LINES.length];
    setPokeIndex((i) => i + 1);
    showPokeBubble(nextLine);
  }, [partyMode, pokeIndex, showPokeBubble]);

  const handleRefuseAttempt = useCallback((nextNoPos) => {
    if (nextNoPos) {
      // Briefly pull the sad face's gaze toward the escaped button!
      pointerRef.current.x = nextNoPos.x + 80;
      pointerRef.current.y = nextNoPos.y + 24;
    }
    setDodgeCount((c) => c + 1);
    setDukhLevel((prev) => Math.min(100, prev + 14));
    setCryBurstToken((t) => t + 1);
  }, []);

  const handleAcceptParty = useCallback(() => {
    setPartyMode(true);
    setPokeMessage('');
  }, []);

  const handleReplay = useCallback(() => {
    setPartyMode(false);
    setDukhLevel(12);
    setDodgeCount(0);
    setCryBurstToken(0);
    setPokeMessage('');
  }, []);

  const handleCelebratePulse = useCallback(() => {
    const pos = faceRef.current?.getEyePositions?.();
    const cx = pos?.center?.x ?? window.innerWidth * 0.5;
    const cy = pos?.center?.y ?? window.innerHeight * 0.3;
    canvasRef.current?.triggerConfetti(cx, cy, 42);
  }, []);

  const handleStageBackgroundClick = (e) => {
    if (!partyMode) return;
    if (e.target.closest('button, a, input, textarea, .treat-card, .modal-sheet')) return;
    canvasRef.current?.triggerConfetti(e.clientX, e.clientY, 44);
  };

  const handleApplyPersonalization = (next) => {
    setPersonalization(next);
    syncUrlParams(next);
  };

  const dukhStage = getDukhStage(dukhLevel);
  const sadness = Math.min(1, Math.max(0, dukhLevel / 100));

  const dynamicSubtitle = partyMode
    ? personalization.to
      ? `${personalization.to} ne dil jeet liya — ab apni pasand ki treat specify kar do!`
      : 'Dil khush kar diya! Ab apni pasand ki treat neeche specify kar do.'
    : dodgeCount === 0 && personalization.to
      ? `${personalization.to}, ${
          personalization.reason
            ? `${personalization.reason} ki treat abhi tak pending hai.`
            : 'ek chhoti si treat se kya hi chala jayega?'
        }`
      : DRAMATIC_PLEAS[Math.min(dodgeCount, DRAMATIC_PLEAS.length - 1)];

  const hasPersonalization = Boolean(
    personalization.to || personalization.from || personalization.reason
  );

  return (
    <div
      className={`stage-root ${partyMode ? 'is-party' : 'is-noir'}`}
      style={{ '--sadness': sadness.toFixed(3) }}
      onClick={handleStageBackgroundClick}
    >
      {/* Atmospheric layers */}
      <div className="stage-disco-beams" aria-hidden="true" />
      <StageCanvas
        ref={canvasRef}
        dukhLevel={dukhLevel}
        partyMode={partyMode}
        pointerRef={pointerRef}
        faceRef={faceRef}
        cryBurstToken={cryBurstToken}
      />
      <div className="stage-vignette" aria-hidden="true" />
      <div className="stage-grain" aria-hidden="true" />

      {/* Top Theatrical Bar */}
      <header className="stage-topbar">
        <div className={`act-pill ${partyMode ? 'is-party' : ''}`}>
          <span className="act-dot" aria-hidden="true" />
          <span>{partyMode ? 'FINALE · PARTY PAKKI' : dukhStage.act}</span>
        </div>

        {hasPersonalization && (
          <div className="recipient-pill">
            {personalization.to && (
              <>
                <span>FOR</span>
                <strong>{personalization.to}</strong>
              </>
            )}
            {personalization.to && personalization.reason && <span>·</span>}
            {personalization.reason && (
              <>
                <span>RE:</span>
                <strong>{personalization.reason}</strong>
              </>
            )}
            {!personalization.to && !personalization.reason && personalization.from && (
              <>
                <span>FROM</span>
                <strong>{personalization.from}</strong>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          className="personalize-trigger"
          onClick={() => setCustomizerOpen(true)}
          aria-label="Personalize shareable link"
        >
          <SlidersHorizontal size={14} />
          <span className="personalize-label">Personalize Link</span>
        </button>
      </header>

      {/* Center Theatrical Stage */}
      <main className="stage-main">
        {hasPersonalization && (
          <div className="mobile-recipient-pill">
            {personalization.to && (
              <>
                <span>FOR</span> <strong>{personalization.to}</strong>
              </>
            )}
            {personalization.to && personalization.reason && <span> · </span>}
            {personalization.reason && (
              <>
                <span>RE:</span> <strong>{personalization.reason}</strong>
              </>
            )}
          </div>
        )}

        <LivingFace
          ref={faceRef}
          dukhLevel={dukhLevel}
          partyMode={partyMode}
          pointerRef={pointerRef}
          cryBurstToken={cryBurstToken}
          pokeMessage={pokeMessage}
          onPoke={handleFacePoke}
        />

        <div className="hero-copy">
          <h1 className="hero-headline">
            <span className="hero-party-word">&ldquo;party&rdquo;</span>
            <span className="hero-rest-words">
              {partyMode ? 'pakki ho gayi!' : 'chahiye mujhe'}
            </span>
          </h1>
          <p className="hero-subtitle">{dynamicSubtitle}</p>
        </div>

        {!partyMode ? (
          <GuiltArena
            dukhLevel={dukhLevel}
            dodgeCount={dodgeCount}
            faceRef={faceRef}
            onRefuseAttempt={handleRefuseAttempt}
            onAcceptParty={handleAcceptParty}
          />
        ) : (
          <TreatFeedbackBox
            personalization={personalization}
            dodgeCount={dodgeCount}
            onReplay={handleReplay}
            onCelebratePulse={handleCelebratePulse}
          />
        )}
      </main>

      {/* Subtle Footer Hint */}
      <footer className="stage-footer">
        {partyMode
          ? 'CLICK ANYWHERE ON THE STAGE FOR EXTRA CONFETTI · SPECIFY YOUR TREAT & SEND IT BACK'
          : 'TIP: POKE THE SAD FACE OR TRY CLICKING "NAHI DUNGI" IF YOU DARE'}
      </footer>

      <CustomizerModal
        isOpen={customizerOpen}
        initialValues={personalization}
        onApply={handleApplyPersonalization}
        onClose={() => setCustomizerOpen(false)}
      />
    </div>
  );
}
