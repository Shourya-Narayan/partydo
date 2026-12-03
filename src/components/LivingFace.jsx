import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

const LivingFace = forwardRef(function LivingFace(
  {
    dukhLevel,
    partyMode,
    isSilenced,
    pointerRef,
    cryBurstToken,
    pokeMessage,
    onPoke,
  },
  ref
) {
  const containerRef = useRef(null);
  const leftEyeAnchorRef = useRef(null);
  const rightEyeAnchorRef = useRef(null);

  const [look, setLook] = useState({ x: 0, y: 0, rx: 0, ry: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isSqueezing, setIsSqueezing] = useState(false);
  const [isSquishing, setIsSquishing] = useState(false);
  const [quiverPhase, setQuiverPhase] = useState(0);

  // Expose live viewport positions of the eyes & face center for tear/confetti physics
  useImperativeHandle(ref, () => ({
    getEyePositions() {
      const leftRect = leftEyeAnchorRef.current?.getBoundingClientRect();
      const rightRect = rightEyeAnchorRef.current?.getBoundingClientRect();
      const boxRect = containerRef.current?.getBoundingClientRect();
      if (!leftRect || !rightRect) {
        if (!boxRect) return null;
        return {
          left: { x: boxRect.left + boxRect.width * 0.36, y: boxRect.top + boxRect.height * 0.52 },
          right: { x: boxRect.left + boxRect.width * 0.64, y: boxRect.top + boxRect.height * 0.52 },
          center: { x: boxRect.left + boxRect.width * 0.5, y: boxRect.top + boxRect.height * 0.5 },
        };
      }
      return {
        left: {
          x: leftRect.left + leftRect.width * 0.5,
          y: leftRect.top + leftRect.height * 0.85,
        },
        right: {
          x: rightRect.left + rightRect.width * 0.5,
          y: rightRect.top + rightRect.height * 0.85,
        },
        center: boxRect
          ? { x: boxRect.left + boxRect.width * 0.5, y: boxRect.top + boxRect.height * 0.5 }
          : { x: (leftRect.left + rightRect.left) * 0.5, y: leftRect.top },
      };
    },
    getFaceRect() {
      return containerRef.current?.getBoundingClientRect() || null;
    },
  }));

  // Smooth cursor-tracking & subtle 3D stage tilt
  useEffect(() => {
    let rafId;
    let curX = 0;
    let curY = 0;
    let t = 0;

    const tick = () => {
      t += 0.08;
      const box = containerRef.current?.getBoundingClientRect();
      let targetX = 0;
      let targetY = 0;

      if (box && pointerRef?.current) {
        const cx = box.left + box.width * 0.5;
        const cy = box.top + box.height * 0.5;
        const dx = pointerRef.current.x - cx;
        const dy = pointerRef.current.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const clamped = Math.min(dist, 360) / 360;
        targetX = (dx / dist) * clamped;
        targetY = (dy / dist) * clamped;
      }

      curX += (targetX - curX) * 0.11;
      curY += (targetY - curY) * 0.11;

      setLook({
        x: curX,
        y: curY,
        rx: -curY * 9,
        ry: curX * 11,
      });

      if (!partyMode && dukhLevel >= 40) {
        setQuiverPhase(Math.sin(t * 2.9));
      } else {
        setQuiverPhase(0);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef, dukhLevel, partyMode]);

  // Natural randomized blinking
  useEffect(() => {
    let timeoutId;
    let innerId;
    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 3400;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        innerId = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };
    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(innerId);
    };
  }, []);

  // Brief wince whenever a refusal burst happens
  useEffect(() => {
    if (cryBurstToken === 0 || partyMode) return;
    setIsSqueezing(true);
    const id = setTimeout(() => setIsSqueezing(false), 320);
    return () => clearTimeout(id);
  }, [cryBurstToken, partyMode]);

  const handleFaceClick = () => {
    setIsSquishing(true);
    setTimeout(() => setIsSquishing(false), 360);
    if (!partyMode) {
      setIsSqueezing(true);
      setTimeout(() => setIsSqueezing(false), 260);
    }
    onPoke?.();
  };

  const sadness = Math.min(1, Math.max(0, dukhLevel / 100));
  const pupilShiftX = look.x * 7.5;
  const pupilShiftY = look.y * 6.5 + (partyMode ? -1 : sadness * 2.2);
  const pupilScale = 1 + sadness * 0.16;

  // Dynamic tragic brow geometry
  const browDrop = sadness * 8;
  const browLiftInner = sadness * 7;
  const browTremor = quiverPhase * sadness * 1.1;

  // Dynamic quivering mouth curve
  const mouthDroop = 16 + sadness * 14;
  const mouthQuiverY = quiverPhase * sadness * 2.1;
  const mouthWidth = 34 - sadness * 4;
  const mouthBaseY = 148 + sadness * 3;

  // Tear well swelling
  const tearWellHeight = 3 + sadness * 7.5;
  const beadScale = Math.max(0, (sadness - 0.12) / 0.88);

  return (
    <div className="face-stage-wrap">
      {/* Whispered plea bubble when poked or silenced */}
      <div
        className={`poke-bubble ${pokeMessage ? 'visible' : ''} ${partyMode ? 'party' : ''} ${
          isSilenced && !partyMode ? 'silenced' : ''
        }`}
        aria-live="polite"
      >
        {pokeMessage}
      </div>

      <button
        ref={containerRef}
        type="button"
        onClick={handleFaceClick}
        className={`living-face-btn ${partyMode ? 'is-party' : 'is-sad'} ${
          isSilenced && !partyMode ? 'is-silenced' : ''
        } ${isSquishing ? 'is-squishing' : ''}`}
        aria-label={
          partyMode
            ? 'Happy party face — click for extra confetti'
            : isSilenced
              ? 'Startled silenced sad face'
              : 'Interactive sad face — click to poke'
        }
        style={{
          '--rx': `${look.rx.toFixed(2)}deg`,
          '--ry': `${look.ry.toFixed(2)}deg`,
          '--sadness': sadness.toFixed(3),
        }}
      >
        {/* Outer atmospheric halo */}
        <span className="face-halo" aria-hidden="true" />
        <span className="face-ring" aria-hidden="true" />

        <svg
          viewBox="0 0 240 240"
          className="living-face-svg"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Velvet Noir Moonstone Orb Gradients */}
            <radialGradient id="sadOrbBase" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#eef2ff" />
              <stop offset="28%" stopColor="#c7d2fe" />
              <stop offset="62%" stopColor="#6366f1" />
              <stop offset="88%" stopColor="#2e2a6b" />
              <stop offset="100%" stopColor="#141133" />
            </radialGradient>

            <radialGradient id="sadOrbDeep" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="28%" stopColor="#93c5fd" />
              <stop offset="62%" stopColor="#4338ca" />
              <stop offset="88%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#0c0a24" />
            </radialGradient>

            {/* Party Euphoria Champagne Gold-Rose Orb */}
            <radialGradient id="partyOrbBase" cx="34%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#fefce8" />
              <stop offset="26%" stopColor="#fde047" />
              <stop offset="58%" stopColor="#f59e0b" />
              <stop offset="86%" stopColor="#db2777" />
              <stop offset="100%" stopColor="#701a75" />
            </radialGradient>

            {/* Specular Top Glass Crescent */}
            <linearGradient id="orbSheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Bottom Rim Bounce Light */}
            <radialGradient id="orbBounce" cx="55%" cy="88%" r="48%">
              <stop
                offset="0%"
                stopColor={partyMode ? '#fde047' : '#7dd3fc'}
                stopOpacity={partyMode ? '0.42' : 0.22 + sadness * 0.22}
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Glossy Tear Meniscus */}
            <linearGradient id="tearGloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.45" />
            </linearGradient>

            {/* Cheek Blush */}
            <radialGradient id="sadBlush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.28 + sadness * 0.18} />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="partyBlush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb7185" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
            </radialGradient>

            {/* Party Hat Gold Gradient */}
            <linearGradient id="hatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>

            <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Party Euphoria Orbiting Sparkles */}
          {partyMode && (
            <g className="party-sparkles" filter="url(#softGlow)">
              <path
                className="sparkle-star s1"
                d="M30 58 L33 66 L41 69 L33 72 L30 80 L27 72 L19 69 L27 66 Z"
                fill="#fef08a"
              />
              <path
                className="sparkle-star s2"
                d="M210 66 L212.5 73 L219.5 75.5 L212.5 78 L210 85 L207.5 78 L200.5 75.5 L207.5 73 Z"
                fill="#f9a8d4"
              />
              <path
                className="sparkle-star s3"
                d="M204 176 L206 181 L211 183 L206 185 L204 190 L202 185 L197 183 L202 181 Z"
                fill="#fde047"
              />
              <circle cx="38" cy="176" r="3.5" fill="#7dd3fc" className="sparkle-dot" />
            </g>
          )}

          {/* Main Dimensional Face Orb */}
          <g className="orb-group">
            <circle
              cx="120"
              cy="126"
              r="86"
              fill={partyMode ? 'url(#partyOrbBase)' : 'url(#sadOrbBase)'}
            />
            {!partyMode && (
              <circle
                cx="120"
                cy="126"
                r="86"
                fill="url(#sadOrbDeep)"
                opacity={sadness * 0.85}
              />
            )}

            {/* Rim bounce illumination */}
            <circle cx="120" cy="126" r="86" fill="url(#orbBounce)" />

            {/* Subtle velvet-glass rim stroke */}
            <circle
              cx="120"
              cy="126"
              r="85.2"
              fill="none"
              stroke={partyMode ? 'rgba(254, 240, 138, 0.55)' : 'rgba(224, 231, 255, 0.34)'}
              strokeWidth="1.6"
            />

            {/* Specular upper dome highlight */}
            <ellipse
              cx={108 - look.x * 5}
              cy={74 - look.y * 4}
              rx="46"
              ry="24"
              transform={`rotate(-14 ${108 - look.x * 5} ${74 - look.y * 4})`}
              fill="url(#orbSheen)"
            />

            {/* Cheek Blush */}
            <ellipse
              cx="66"
              cy="140"
              rx="18"
              ry="11"
              fill={partyMode ? 'url(#partyBlush)' : 'url(#sadBlush)'}
            />
            <ellipse
              cx="174"
              cy="140"
              rx="18"
              ry="11"
              fill={partyMode ? 'url(#partyBlush)' : 'url(#sadBlush)'}
            />

            {/* FACIAL FEATURES SHIFT WITH GAZE */}
            <g transform={`translate(${look.x * 4.5}, ${look.y * 3.5})`}>
              {/* Nervous Sweat Drop when threatened with knife */}
              {!partyMode && isSilenced && (
                <g className="sweat-drop">
                  <path
                    d="M 183 68 C 190 80, 191 90, 183 94 C 175 90, 176 80, 183 68 Z"
                    fill="url(#tearGloss)"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1"
                  />
                  <circle cx="180.8" cy="85" r="2" fill="#ffffff" opacity="0.88" />
                </g>
              )}

              {/* EYEBROWS */}
              {!partyMode ? (
                isSilenced ? (
                  <g
                    stroke="#13102b"
                    strokeWidth="5"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.94"
                  >
                    {/* Startled high arched brows */}
                    <path d="M 64 85 Q 81 73 98 82" />
                    <path d="M 176 85 Q 159 73 142 82" />
                  </g>
                ) : (
                  <g
                    stroke="#13102b"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.92"
                  >
                    {/* Left tragic brow (high inner corner, drooping outer) */}
                    <path
                      d={`M ${63} ${95 + browDrop + browTremor} Q ${79} ${89 - browLiftInner * 0.4} ${98} ${83 - browLiftInner + browTremor}`}
                    />
                    {/* Right tragic brow */}
                    <path
                      d={`M ${177} ${95 + browDrop - browTremor} Q ${161} ${89 - browLiftInner * 0.4} ${142} ${83 - browLiftInner - browTremor}`}
                    />
                  </g>
                )
              ) : (
                <g
                  stroke="#3b0764"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.72"
                >
                  <path d="M 67 89 Q 84 78 100 88" />
                  <path d="M 140 88 Q 156 78 173 89" />
                </g>
              )}

              {/* EYES */}
              {partyMode ? (
                /* Ecstatic Joyful Eyes */
                <g>
                  {/* Happy curved gleaming eyes */}
                  <g
                    stroke="#1c0a24"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    fill="none"
                  >
                    <path d="M 68 119 Q 84 100 100 119" />
                    <path d="M 140 119 Q 156 100 172 119" />
                  </g>
                  {/* Tiny golden twinkle accents near corners */}
                  <circle cx="84" cy="104" r="2.2" fill="#fef9c3" opacity="0.9" />
                  <circle cx="156" cy="104" r="2.2" fill="#fef9c3" opacity="0.9" />
                </g>
              ) : isSqueezing ? (
                /* Tight Sobbing Wince Eyes (> <) */
                <g
                  stroke="#120f29"
                  strokeWidth="5.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                >
                  <path d="M 70 107 L 95 117 L 70 127" />
                  <path d="M 170 107 L 145 117 L 170 127" />
                  {/* Squeezed tear glints */}
                  <circle
                    ref={leftEyeAnchorRef}
                    cx="73"
                    cy="126"
                    r="4.5"
                    fill="url(#tearGloss)"
                    stroke="none"
                  />
                  <circle
                    ref={rightEyeAnchorRef}
                    cx="167"
                    cy="126"
                    r="4.5"
                    fill="url(#tearGloss)"
                    stroke="none"
                  />
                </g>
              ) : (
                /* Expressive Glossy Puppy-Dog Eyes */
                <g>
                  {/* LEFT EYE */}
                  <g transform="translate(84, 117)">
                    <ellipse
                      cx="0"
                      cy="0"
                      rx="16.5"
                      ry={isBlinking ? 1.8 : 18.5}
                      fill="#0b091c"
                      className="eye-socket"
                    />
                    {!isBlinking && (
                      <>
                        {/* Subtle iris rim */}
                        <circle
                          cx={pupilShiftX * 0.45}
                          cy={pupilShiftY * 0.45}
                          r={11.5 * pupilScale}
                          fill="#1e1b4b"
                          opacity="0.7"
                        />
                        <circle
                          cx={pupilShiftX * 0.55}
                          cy={pupilShiftY * 0.55}
                          r={8.8 * pupilScale}
                          fill="#05040d"
                        />
                        {/* Twin lustrous catchlights */}
                        <ellipse
                          cx={-5.2 + pupilShiftX * 0.35}
                          cy={-6.4 + pupilShiftY * 0.35}
                          rx={5.2}
                          ry={4.2}
                          transform="rotate(-18)"
                          fill="#ffffff"
                          opacity="0.96"
                        />
                        <circle
                          cx={5.6 + pupilShiftX * 0.35}
                          cy={4.2 + pupilShiftY * 0.35}
                          r={2.2 + sadness * 0.9}
                          fill="#bae6fd"
                          opacity="0.92"
                        />
                        {/* Glistening tear pool along lower lash line */}
                        <path
                          d={`M -14 ${9 - tearWellHeight * 0.2} Q 0 ${17 + tearWellHeight * 0.4} 14 ${9 - tearWellHeight * 0.2} Q 0 ${13 - tearWellHeight * 0.45} -14 ${9 - tearWellHeight * 0.2} Z`}
                          fill="url(#tearGloss)"
                          opacity={0.58 + sadness * 0.42}
                        />
                      </>
                    )}
                    {/* Invisible anchor for exact Canvas tear spawn */}
                    <circle
                      ref={leftEyeAnchorRef}
                      cx="-6"
                      cy="17"
                      r={2.2 + beadScale * 2.8}
                      fill="url(#tearGloss)"
                      opacity={beadScale > 0.05 ? 0.85 : 0}
                    />
                  </g>

                  {/* RIGHT EYE */}
                  <g transform="translate(156, 117)">
                    <ellipse
                      cx="0"
                      cy="0"
                      rx="16.5"
                      ry={isBlinking ? 1.8 : 18.5}
                      fill="#0b091c"
                      className="eye-socket"
                    />
                    {!isBlinking && (
                      <>
                        <circle
                          cx={pupilShiftX * 0.45}
                          cy={pupilShiftY * 0.45}
                          r={11.5 * pupilScale}
                          fill="#1e1b4b"
                          opacity="0.7"
                        />
                        <circle
                          cx={pupilShiftX * 0.55}
                          cy={pupilShiftY * 0.55}
                          r={8.8 * pupilScale}
                          fill="#05040d"
                        />
                        <ellipse
                          cx={-5.2 + pupilShiftX * 0.35}
                          cy={-6.4 + pupilShiftY * 0.35}
                          rx={5.2}
                          ry={4.2}
                          transform="rotate(-18)"
                          fill="#ffffff"
                          opacity="0.96"
                        />
                        <circle
                          cx={5.6 + pupilShiftX * 0.35}
                          cy={4.2 + pupilShiftY * 0.35}
                          r={2.2 + sadness * 0.9}
                          fill="#bae6fd"
                          opacity="0.92"
                        />
                        <path
                          d={`M -14 ${9 - tearWellHeight * 0.2} Q 0 ${17 + tearWellHeight * 0.4} 14 ${9 - tearWellHeight * 0.2} Q 0 ${13 - tearWellHeight * 0.45} -14 ${9 - tearWellHeight * 0.2} Z`}
                          fill="url(#tearGloss)"
                          opacity={0.58 + sadness * 0.42}
                        />
                      </>
                    )}
                    <circle
                      ref={rightEyeAnchorRef}
                      cx="6"
                      cy="17"
                      r={2.2 + beadScale * 2.8}
                      fill="url(#tearGloss)"
                      opacity={beadScale > 0.05 ? 0.85 : 0}
                    />
                  </g>
                </g>
              )}

              {/* MOUTH */}
              {partyMode ? (
                <g className="party-mouth">
                  {/* Radiant Open Smile */}
                  <path
                    d="M 86 144 Q 120 184 154 144 Q 120 151 86 144 Z"
                    fill="#3b0764"
                    stroke="#1c0a24"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  {/* Joyful tongue highlight */}
                  <path
                    d="M 103 161 Q 120 173 137 161 Q 120 155 103 161 Z"
                    fill="#fb7185"
                    opacity="0.9"
                  />
                </g>
              ) : isSilenced ? (
                /* Silenced Criss-Cross Tape Seal */
                <g className="mouth-tape">
                  <rect
                    x="86"
                    y="148"
                    width="68"
                    height="15"
                    rx="4"
                    transform="rotate(-14 120 155.5)"
                    fill="rgba(241, 245, 249, 0.86)"
                    stroke="rgba(15, 23, 42, 0.45)"
                    strokeWidth="1.6"
                  />
                  <rect
                    x="86"
                    y="148"
                    width="68"
                    height="15"
                    rx="4"
                    transform="rotate(14 120 155.5)"
                    fill="rgba(226, 232, 240, 0.92)"
                    stroke="rgba(15, 23, 42, 0.45)"
                    strokeWidth="1.6"
                  />
                  <line
                    x1="108"
                    y1="155.5"
                    x2="132"
                    y2="155.5"
                    stroke="rgba(15, 23, 42, 0.25)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  {/* Quivering Dramatic Frown */}
                  <path
                    d={`M ${120 - mouthWidth} ${mouthBaseY + 12 + mouthQuiverY * 0.4} Q 120 ${mouthBaseY - mouthDroop + mouthQuiverY} ${120 + mouthWidth} ${mouthBaseY + 12 - mouthQuiverY * 0.4}`}
                    fill="none"
                    stroke="#120f29"
                    strokeWidth="5.4"
                    strokeLinecap="round"
                  />
                  {/* Subtle trembling lower lip reflection */}
                  <path
                    d={`M ${120 - mouthWidth * 0.42} ${mouthBaseY + 9 + mouthQuiverY * 0.6} Q 120 ${mouthBaseY - mouthDroop * 0.45 + 9 + mouthQuiverY} ${120 + mouthWidth * 0.42} ${mouthBaseY + 9 + mouthQuiverY * 0.6}`}
                    fill="none"
                    stroke="rgba(224, 242, 254, 0.35)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>

            {/* Luxury Tilted Gold Party Hat (drops in on Party Mode) */}
            {partyMode && (
              <g className="party-hat" transform="translate(150, 38) rotate(22)">
                <path
                  d="M 0 -22 L -32 34 Q 0 42 32 34 Z"
                  fill="url(#hatGrad)"
                  stroke="#fef08a"
                  strokeWidth="1.8"
                />
                {/* Diagonal party stripe */}
                <path
                  d="M -14 2 L 18 14 L 24 26 L -22 14 Z"
                  fill="rgba(255, 255, 255, 0.28)"
                />
                <path
                  d="M -7 -10 L 9 -4 L 13 4 L -11 -2 Z"
                  fill="rgba(254, 240, 138, 0.45)"
                />
                {/* Glowing pom-pom */}
                <circle cx="0" cy="-24" r="9.5" fill="#fef08a" filter="url(#softGlow)" />
                <circle cx="-2.5" cy="-26.5" r="3" fill="#ffffff" opacity="0.8" />
              </g>
            )}
          </g>
        </svg>

        {/* Grounded floating stage shadow */}
        <span className="face-floor-shadow" aria-hidden="true" />
      </button>

      {/* Stylized Theatrical "SAD FACE" Stamp */}
      <div
        className={`sad-face-stamp ${partyMode ? 'is-party' : ''} ${
          isSilenced && !partyMode ? 'is-silenced' : ''
        }`}
      >
        <span className="stamp-rule" aria-hidden="true" />
        <span className="stamp-dot" aria-hidden="true" />
        <span className="stamp-text">
          {partyMode
            ? 'SAD FACE RESOLVED · PARTY FACE'
            : isSilenced
              ? 'SILENCED · SAD FACE'
              : 'SAD FACE'}
        </span>
        <span className="stamp-dot" aria-hidden="true" />
        <span className="stamp-rule" aria-hidden="true" />
      </div>
    </div>
  );
});

export default LivingFace;
