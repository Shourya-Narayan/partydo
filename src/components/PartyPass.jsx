import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, MessageCircle, RotateCcw } from 'lucide-react';
import { TREAT_OPTIONS, WHEN_OPTIONS } from '../data/copy';
import { downloadPartyPassPng } from '../utils/passImage';

export default function PartyPass({
  personalization,
  dodgeCount,
  onReplay,
  onCelebratePulse,
}) {
  const cardRef = useRef(null);
  const [selectedTreatId, setSelectedTreatId] = useState('biryani');
  const [customTreat, setCustomTreat] = useState('');
  const [selectedWhen, setSelectedWhen] = useState('Aaj Shaam');
  const [copied, setCopied] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const passCode = useMemo(() => {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `PRTY-${num}`;
  }, []);

  const resolvedTreat =
    selectedTreatId === 'custom'
      ? customTreat.trim() || 'Surprise Treat'
      : TREAT_OPTIONS.find((t) => t.id === selectedTreatId)?.label || 'Biryani';

  const handleCardMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 11,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const replyMessage = useMemo(() => {
    const parts = [
      `PARTY PAKKI! Official Pass #${passCode} locked in:`,
      `Treat: ${resolvedTreat} · When: ${selectedWhen}`,
    ];
    if (personalization.reason) {
      parts.push(`Occasion: ${personalization.reason}`);
    }
    if (dodgeCount > 0) {
      parts.push(`(Tried saying no ${dodgeCount} ${dodgeCount === 1 ? 'time' : 'times'}, failed!)`);
    } else {
      parts.push('(Agreed instantly like a true legend!)');
    }
    parts.push('No backing out now!');
    return parts.join('\n');
  }, [passCode, resolvedTreat, selectedWhen, personalization.reason, dodgeCount]);

  const handleCopyReply = async () => {
    try {
      await navigator.clipboard.writeText(replyMessage);
      setCopied(true);
      onCelebratePulse?.();
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for non-secure contexts
      const ta = document.createElement('textarea');
      ta.value = replyMessage;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadPng = () => {
    downloadPartyPassPng({
      passCode,
      treat: resolvedTreat,
      when: selectedWhen,
      to: personalization.to,
      from: personalization.from,
      reason: personalization.reason,
      dodgeCount,
    });
    onCelebratePulse?.();
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(replyMessage)}`;

  return (
    <section className="pass-section" aria-label="Official VIP Party Pass">
      {/* Treat & Timing Selector */}
      <div className="picker-group">
        <div className="picker-row">
          <span className="picker-label">1. Lock in the Treat</span>
          {TREAT_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip-btn ${selectedTreatId === item.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedTreatId(item.id);
                onCelebratePulse?.();
              }}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`chip-btn ${selectedTreatId === 'custom' ? 'active' : ''}`}
            onClick={() => setSelectedTreatId('custom')}
          >
            + Custom
          </button>
        </div>

        {selectedTreatId === 'custom' && (
          <div className="picker-row">
            <input
              type="text"
              className="custom-treat-input"
              placeholder="Type your treat (e.g. Momos + Shake)..."
              value={customTreat}
              maxLength={32}
              onChange={(e) => setCustomTreat(e.target.value)}
              autoFocus
            />
          </div>
        )}

        <div className="picker-row" style={{ marginTop: 4 }}>
          <span className="picker-label">2. Kab Mil Rahi Hai Party?</span>
          {WHEN_OPTIONS.map((w) => (
            <button
              key={w}
              type="button"
              className={`chip-btn ${selectedWhen === w ? 'active' : ''}`}
              onClick={() => setSelectedWhen(w)}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Holographic 3D VIP Pass */}
      <div className="vip-pass-wrap">
        <div
          ref={cardRef}
          className="vip-pass-card"
          onMouseMove={handleCardMove}
          onMouseLeave={resetTilt}
          style={{
            '--prx': `${tilt.rx.toFixed(2)}deg`,
            '--pry': `${tilt.ry.toFixed(2)}deg`,
            '--gx': `${tilt.gx.toFixed(1)}%`,
            '--gy': `${tilt.gy.toFixed(1)}%`,
          }}
        >
          <div className="pass-top-meta">
            <span className="pass-eyebrow">OFFICIAL VIP TREAT PASS</span>
            <span className="pass-code">#{passCode}</span>
          </div>

          <div className="pass-main-row">
            <div className="pass-headline">&ldquo;party&rdquo; pakki!</div>
            <div className="pass-seal">VERIFIED · NO BACKING OUT</div>
          </div>

          <div className="pass-grid">
            <div>
              <span className="pass-field-label">Locked Treat</span>
              <div className="pass-field-val highlight">{resolvedTreat}</div>
            </div>
            <div>
              <span className="pass-field-label">Schedule</span>
              <div className="pass-field-val highlight">{selectedWhen}</div>
            </div>
            <div>
              <span className="pass-field-label">Promised By</span>
              <div className="pass-field-val">
                {personalization.to || 'Certified Party Host'}
              </div>
            </div>
            <div>
              <span className="pass-field-label">Owed To</span>
              <div className="pass-field-val">
                {personalization.from || 'No Longer Sad Face'}
              </div>
            </div>
          </div>

          <div className="pass-footer-note">
            <span>
              {dodgeCount > 0
                ? `Tried saying no ${dodgeCount} ${dodgeCount === 1 ? 'time' : 'times'} before caving.`
                : 'Agreed on the very first click. Pure royalty.'}
            </span>
            {personalization.reason && (
              <span>RE: {personalization.reason.toUpperCase()}</span>
            )}
          </div>
        </div>
      </div>

      {/* Share & Save Action Bar */}
      <div className="pass-actions">
        <button type="button" className="pass-btn primary" onClick={handleCopyReply}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Reply Copied!' : 'Copy WhatsApp Reply'}</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pass-btn whatsapp"
        >
          <MessageCircle size={15} />
          <span>Send on WhatsApp</span>
        </a>

        <button type="button" className="pass-btn ghost" onClick={handleDownloadPng}>
          <Download size={15} />
          <span>Save Pass PNG</span>
        </button>

        <button type="button" className="pass-btn ghost" onClick={onReplay}>
          <RotateCcw size={15} />
          <span>Replay Drama</span>
        </button>
      </div>
    </section>
  );
}
