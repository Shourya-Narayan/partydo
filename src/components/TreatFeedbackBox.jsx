import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';

const MAX_CHARS = 280;

export default function TreatFeedbackBox({
  personalization,
  dodgeCount,
  onReplay,
  onCelebratePulse,
}) {
  const cardRef = useRef(null);
  const textareaRef = useRef(null);

  const [treatText, setTreatText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [nudgeEmpty, setNudgeEmpty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [glow, setGlow] = useState({ gx: 50, gy: 50 });

  const trimmed = treatText.trim();

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setGlow({
      gx: ((e.clientX - rect.left) / rect.width) * 100,
      gy: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const liveMoodHint = useMemo(() => {
    if (!trimmed) return 'Waiting for your treat plan...';
    if (trimmed.toLowerCase().includes('blinkit')) {
      return 'Hey!! Blinkit nahi chalega, proper party likho!';
    }
    if (trimmed.length < 15) return 'Ooh, keep going...';
    if (trimmed.length < 55) return 'Sounds delicious already!';
    return 'Now THAT is a proper party!';
  }, [trimmed]);

  const replyMessage = useMemo(() => {
    const lines = [
      'PARTY PAKKI!!',
      `My Treat Plan: ${trimmed}`,
    ];
    if (personalization.reason) {
      lines.push(`Occasion: ${personalization.reason}`);
    }
    if (dodgeCount > 0) {
      lines.push(
        `(Tried refusing ${dodgeCount} ${dodgeCount === 1 ? 'time' : 'times'} before giving in!)`
      );
    } else {
      lines.push('(Agreed on the very first click!)');
    }
    return lines.join('\n');
  }, [trimmed, personalization.reason, dodgeCount]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmed) {
      setNudgeEmpty(true);
      textareaRef.current?.focus();
      setTimeout(() => setNudgeEmpty(false), 600);
      return;
    }
    setSubmitted(true);
    onCelebratePulse?.();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(replyMessage);
      setCopied(true);
      onCelebratePulse?.();
      setTimeout(() => setCopied(false), 2200);
    } catch {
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

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(replyMessage)}`;

  return (
    <section className="treat-section" aria-label="Specify your treat">
      <div
        ref={cardRef}
        className={`treat-card ${nudgeEmpty ? 'is-nudged' : ''}`}
        onMouseMove={handleMouseMove}
        style={{
          '--gx': `${glow.gx.toFixed(1)}%`,
          '--gy': `${glow.gy.toFixed(1)}%`,
        }}
      >
        <div className="treat-top-meta">
          <span className="treat-eyebrow">
            <Sparkles size={12} />
            <span>PARTY CONFIRMED · YOUR CALL</span>
          </span>
          <span className="treat-dodge-badge">
            {dodgeCount > 0
              ? `Tried saying no ${dodgeCount}x`
              : 'Agreed instantly!'}
          </span>
        </div>

        <div className="treat-heading-block">
          <h2 className="treat-heading">Specify Your Treat</h2>
          <p className="treat-sub">
            {submitted
              ? 'Deal locked! Copy or send your treat plan back so there is zero backing out.'
              : 'Jo dil kare woh likh do — food, cafe, place, time, sab tumhari marzi.'}
          </p>
        </div>

        {!submitted ? (
          <form className="treat-form" onSubmit={handleSubmit}>
            <div className="treat-textarea-shell">
              <textarea
                ref={textareaRef}
                id="treat-feedback-input"
                className="treat-textarea"
                rows={4}
                maxLength={MAX_CHARS}
                value={treatText}
                onChange={(e) => setTreatText(e.target.value)}
                placeholder="Write your party plan here... what treat, where & when? (No Blinkit excuses allowed!)"
                aria-label="Specify your treat"
              />
              <div className="treat-textarea-bar">
                <span
                  className={`treat-mood-hint ${
                    trimmed.toLowerCase().includes('blinkit') ? 'is-warning' : ''
                  }`}
                >
                  {liveMoodHint}
                </span>
                <span className="treat-char-count">
                  {treatText.length}/{MAX_CHARS}
                </span>
              </div>
            </div>

            <div className="treat-actions">
              <button type="submit" className="pass-btn primary">
                <Send size={15} />
                <span>Lock In My Treat</span>
              </button>
              <button type="button" className="pass-btn ghost" onClick={onReplay}>
                <RotateCcw size={15} />
                <span>Replay Drama</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="treat-locked-wrap">
            <div className="treat-quote-box">
              <span className="treat-quote-label">LOCKED TREAT RESPONSE</span>
              <p className="treat-quote-text">&ldquo;{trimmed}&rdquo;</p>
              {(personalization.to || personalization.reason) && (
                <div className="treat-quote-meta">
                  {personalization.to && <span>BY {personalization.to.toUpperCase()}</span>}
                  {personalization.to && personalization.reason && <span>·</span>}
                  {personalization.reason && (
                    <span>FOR {personalization.reason.toUpperCase()}</span>
                  )}
                </div>
              )}
            </div>

            <div className="treat-actions">
              <button type="button" className="pass-btn primary" onClick={handleCopy}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copied!' : 'Copy Reply'}</span>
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

              <button
                type="button"
                className="pass-btn ghost"
                onClick={() => setSubmitted(false)}
              >
                <Pencil size={15} />
                <span>Edit</span>
              </button>

              <button type="button" className="pass-btn ghost" onClick={onReplay}>
                <RotateCcw size={15} />
                <span>Replay</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
