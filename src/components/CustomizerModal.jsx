import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';
import { buildPersonalizedUrl } from '../utils/urlParams';

export default function CustomizerModal({ isOpen, initialValues, onApply, onClose }) {
  const [to, setTo] = useState(initialValues.to || '');
  const [from, setFrom] = useState(initialValues.from || '');
  const [reason, setReason] = useState(initialValues.reason || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTo(initialValues.to || '');
      setFrom(initialValues.from || '');
      setReason(initialValues.reason || '');
      setCopied(false);
    }
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const previewUrl = useMemo(
    () => buildPersonalizedUrl({ to, from, reason }),
    [to, from, reason]
  );

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = previewUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleApply = (e) => {
    e.preventDefault();
    onApply({ to: to.trim(), from: from.trim(), reason: reason.trim() });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal-sheet" onSubmit={handleApply}>
        <div className="modal-header">
          <div>
            <h2 id="customizer-title" className="modal-title">
              Personalize Guilt Link
            </h2>
            <p className="modal-sub">
              Send a custom link tailored to the friend who owes you a treat.
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="field-stack">
          <div className="field-group">
            <label htmlFor="field-to">Friend&apos;s Name (?to=)</label>
            <input
              id="field-to"
              type="text"
              placeholder="e.g. Ananya"
              maxLength={40}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="field-from">Your Name (?from=)</label>
            <input
              id="field-from"
              type="text"
              placeholder="e.g. Shourya"
              maxLength={40}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="field-for">Occasion / Reason (?for=)</label>
            <input
              id="field-for"
              type="text"
              placeholder="e.g. New Job, Birthday, Promotion"
              maxLength={50}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div>
          <span className="pass-field-label" style={{ color: 'rgba(199,210,254,0.65)' }}>
            Shareable Link Preview
          </span>
          <div className="url-preview-box">{previewUrl}</div>
        </div>

        <div className="modal-actions">
          <button type="button" className="pass-btn primary" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Link Copied!' : 'Copy Custom Link'}</span>
          </button>
          <button type="submit" className="pass-btn ghost">
            <Link2 size={15} />
            <span>Preview on Page</span>
          </button>
        </div>
      </form>
    </div>
  );
}
