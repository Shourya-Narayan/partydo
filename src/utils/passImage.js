export function downloadPartyPassPng({
  passCode,
  treat,
  when,
  to,
  from,
  reason,
  dodgeCount,
}) {
  const width = 1200;
  const height = 680;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Rich midnight-gold backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#120b16');
  bg.addColorStop(0.5, '#1c1022');
  bg.addColorStop(1, '#0d0911');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ambient golden & rose radial glows
  const glow1 = ctx.createRadialGradient(220, 120, 20, 220, 120, 460);
  glow1.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
  glow1.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(980, 560, 20, 980, 560, 460);
  glow2.addColorStop(0, 'rgba(244, 114, 182, 0.22)');
  glow2.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Outer VIP ticket frame with side notches
  const pad = 42;
  const r = 28;
  const notchY = height / 2;
  const notchR = 26;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(width - pad - r, pad);
  ctx.quadraticCurveTo(width - pad, pad, width - pad, pad + r);
  ctx.lineTo(width - pad, notchY - notchR);
  ctx.arc(width - pad, notchY, notchR, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(width - pad, height - pad - r);
  ctx.quadraticCurveTo(width - pad, height - pad, width - pad - r, height - pad);
  ctx.lineTo(pad + r, height - pad);
  ctx.quadraticCurveTo(pad, height - pad, pad, height - pad - r);
  ctx.lineTo(pad, notchY + notchR);
  ctx.arc(pad, notchY, notchR, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  const cardFill = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  cardFill.addColorStop(0, 'rgba(28, 19, 34, 0.94)');
  cardFill.addColorStop(0.55, 'rgba(21, 14, 27, 0.96)');
  cardFill.addColorStop(1, 'rgba(34, 21, 31, 0.94)');
  ctx.fillStyle = cardFill;
  ctx.fill();

  const borderGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  borderGrad.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
  borderGrad.addColorStop(0.5, 'rgba(244, 114, 182, 0.45)');
  borderGrad.addColorStop(1, 'rgba(251, 191, 36, 0.7)');
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();
  ctx.restore();

  // Inner subtle perforated divider on the right stub
  const stubX = 875;
  ctx.save();
  ctx.setLineDash([7, 9]);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stubX, pad + 32);
  ctx.lineTo(stubX, height - pad - 32);
  ctx.stroke();
  ctx.restore();

  // Top left label
  ctx.fillStyle = '#fcd34d';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('OFFICIAL VIP TREAT PASS  ·  NO BACKING OUT', 96, 112);

  // Main headline
  const titleGrad = ctx.createLinearGradient(96, 150, 620, 230);
  titleGrad.addColorStop(0, '#fef08a');
  titleGrad.addColorStop(0.5, '#fde047');
  titleGrad.addColorStop(1, '#f9a8d4');
  ctx.fillStyle = titleGrad;
  ctx.font = 'italic 76px "Instrument Serif", Georgia, serif';
  ctx.fillText('"party" pakki!', 94, 204);

  ctx.fillStyle = 'rgba(248, 244, 255, 0.72)';
  ctx.font = '500 22px "Space Grotesk", system-ui, sans-serif';
  const sub =
    dodgeCount > 0
      ? `Signed & sealed after trying to refuse ${dodgeCount} ${dodgeCount === 1 ? 'time' : 'times'}.`
      : 'Agreed instantly like a true legend. Respect.';
  ctx.fillText(sub, 96, 250);

  // Horizontal rule
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 286);
  ctx.lineTo(stubX - 42, 286);
  ctx.stroke();

  // Details grid
  const drawField = (label, value, x, y, highlight = false) => {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(label, x, y);

    ctx.fillStyle = highlight ? '#fef08a' : '#f8f5ff';
    ctx.font = highlight
      ? '700 34px "Space Grotesk", system-ui, sans-serif'
      : '600 26px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(value, x, y + 40);
  };

  drawField('LOCKED TREAT', treat || 'Full Party', 96, 340, true);
  drawField('WHEN', when || 'Aaj Shaam', 475, 340, true);

  drawField('PROMISED BY', to || 'Certified Party Host', 96, 456);
  drawField('OWED TO', from || 'No Longer Sad Face', 475, 456);

  if (reason) {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(`OCCASION: ${reason.toUpperCase()}`, 96, 566);
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('STATUS: SAD FACE RESOLVED  →  PARTY MODE ACTIVE', 96, 566);
  }

  // Right stub: Happy face badge + pass code + seal
  const cx = 1018;
  const cy = 248;

  // Mini glowing happy face emblem
  const orbGrad = ctx.createRadialGradient(cx - 22, cy - 26, 8, cx, cy, 74);
  orbGrad.addColorStop(0, '#fef9c3');
  orbGrad.addColorStop(0.55, '#f59e0b');
  orbGrad.addColorStop(1, '#be185d');
  ctx.beginPath();
  ctx.arc(cx, cy, 68, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();

  // Happy eyes & smile
  ctx.strokeStyle = '#140b18';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 22, cy - 6, 10, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 22, cy - 6, 10, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + 8, 24, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Pass code on stub
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('PASS CODE', cx, 384);

  ctx.fillStyle = '#fef08a';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText(passCode, cx, 420);

  // Stamp seal
  ctx.save();
  ctx.translate(cx, 520);
  ctx.rotate(-0.08);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-96, -30, 192, 60);
  ctx.fillStyle = '#fde047';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('PARTY PAKKI ✓', 0, 7);
  ctx.restore();

  const link = document.createElement('a');
  link.download = `party-pakki-${passCode.toLowerCase()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
