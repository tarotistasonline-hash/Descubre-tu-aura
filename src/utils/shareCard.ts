export interface AuraShareCardParams {
  appName: string;
  subjectName: string;
  imageUrl: string;
  primaryColor: string;
  primaryColorHex: string;
  secondaryColor: string;
  secondaryColorHex: string;
  vibrationLevel: string;
  chakraDominant: string;
  personalitySummary: string;
  vibrationLabel: string;
  primaryLabel: string;
  secondaryLabel: string;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (!text.endsWith(last) && last.length > 3) {
      lines[maxLines - 1] = last.slice(0, -1).trimEnd() + '…';
    }
  }
  return lines;
}

export async function generateShareableAuraCardBlob(params: AuraShareCardParams): Promise<Blob> {
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Ignore font readiness check error
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Deep nocturnal celestial gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#070514');
  bgGrad.addColorStop(0.5, '#130b2e');
  bgGrad.addColorStop(1, '#090717');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Luminous primary & secondary aura glow orbs
  const glow1 = ctx.createRadialGradient(width * 0.5, 470, 40, width * 0.5, 470, 480);
  glow1.addColorStop(0, `${params.primaryColorHex}99`);
  glow1.addColorStop(0.5, `${params.primaryColorHex}33`);
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(width * 0.25, 1020, 20, width * 0.25, 1020, 420);
  glow2.addColorStop(0, `${params.secondaryColorHex}55`);
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Subtle concentric orbital rings around the portrait
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(width / 2, 475, 290, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([4, 12]);
  ctx.strokeStyle = `${params.secondaryColorHex}aa`;
  ctx.beginPath();
  ctx.arc(width / 2, 475, 325, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer subtle border frame
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Header brand title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(params.appName.toUpperCase(), width / 2, 118);

  // Circular portrait with multi-layered Kirlian aura halo
  const centerX = width / 2;
  const centerY = 475;
  const radius = 235;

  // Soft outer luminous halo radiating beyond the portrait edge
  const outerHalo = ctx.createRadialGradient(centerX, centerY, radius * 0.82, centerX, centerY, radius + 120);
  outerHalo.addColorStop(0, `${params.primaryColorHex}ee`);
  outerHalo.addColorStop(0.45, `${params.secondaryColorHex}aa`);
  outerHalo.addColorStop(0.75, `${params.primaryColorHex}44`);
  outerHalo.addColorStop(1, 'transparent');
  ctx.save();
  ctx.fillStyle = outerHalo;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const ringGrad = ctx.createLinearGradient(centerX - radius, centerY - radius, centerX + radius, centerY + radius);
  ringGrad.addColorStop(0, params.primaryColorHex);
  ringGrad.addColorStop(1, params.secondaryColorHex);

  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 8, 0, Math.PI * 2);
  ctx.fillStyle = ringGrad;
  ctx.fill();
  ctx.restore();

  try {
    const img = await loadImageElement(params.imageUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Object-cover square crop centered
    const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const sx = ((img.naturalWidth || img.width) - side) / 2;
    const sy = ((img.naturalHeight || img.height) - side) / 2;
    ctx.drawImage(img, sx, sy, side, side, centerX - radius, centerY - radius, radius * 2, radius * 2);

    // Edge-hugging aura veil (works on both light and dark photographs while keeping center crisp)
    const perimeterVeil = ctx.createRadialGradient(centerX, centerY, radius * 0.28, centerX, centerY, radius);
    perimeterVeil.addColorStop(0, 'transparent');
    perimeterVeil.addColorStop(0.55, `${params.primaryColorHex}38`);
    perimeterVeil.addColorStop(0.85, `${params.primaryColorHex}99`);
    perimeterVeil.addColorStop(1, `${params.secondaryColorHex}cc`);
    ctx.fillStyle = perimeterVeil;
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

    // Luminous screen bloom around crown & perimeter
    ctx.globalCompositeOperation = 'screen';
    const crownBloom = ctx.createRadialGradient(centerX, centerY - radius * 0.25, radius * 0.15, centerX, centerY, radius * 1.05);
    crownBloom.addColorStop(0, 'transparent');
    crownBloom.addColorStop(0.55, `${params.primaryColorHex}66`);
    crownBloom.addColorStop(1, `${params.secondaryColorHex}aa`);
    ctx.fillStyle = crownBloom;
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

    ctx.restore();
  } catch {
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.restore();
  }

  // Subject name
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 58px Philosopher, "Plus Jakarta Sans", sans-serif';
  ctx.fillText(params.subjectName.slice(0, 28), width / 2, 815);

  // Vibration & Chakra subtitle
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${params.vibrationLabel}: ${params.vibrationLevel}  ·  ${params.chakraDominant}`.slice(0, 56), width / 2, 868);

  // Color badges row (2 clean rounded cards)
  const cardW = 420;
  const cardH = 104;
  const gap = 36;
  const leftX = (width - cardW * 2 - gap) / 2;
  const cardY = 918;

  const drawColorCard = (x: number, label: string, colorName: string, hex: string) => {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, cardY, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 48, cardY + cardH / 2, 18, 0, Math.PI * 2);
    ctx.fillStyle = hex;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(label, x + 84, cardY + 40);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(colorName.slice(0, 22), x + 84, cardY + 75);
    ctx.restore();
  };

  drawColorCard(leftX, params.primaryLabel, params.primaryColor, params.primaryColorHex);
  drawColorCard(leftX + cardW + gap, params.secondaryLabel, params.secondaryColor, params.secondaryColorHex);

  // Personality Summary Quote
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ede9fe';
  ctx.font = 'italic 500 29px Raleway, "Plus Jakarta Sans", sans-serif';
  const quoteLines = wrapTextLines(ctx, `"${params.personalitySummary}"`, 880, 4);
  quoteLines.forEach((line, i) => {
    ctx.fillText(line, width / 2, 1105 + i * 44);
  });

  // Footer watermark
  ctx.fillStyle = 'rgba(226,232,240,0.5)';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(params.appName, width / 2, 1285);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode image'));
    }, 'image/png');
  });
}
