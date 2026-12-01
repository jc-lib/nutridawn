import type { Language, RecipeOption } from '../types/nutridawn';
import { NUTRIDAWN_LOGO_URL } from '../data/config';
import { scaleQuantity } from './scaling';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderRecipeCardToDataUrl(
  recipe: RecipeOption,
  imageSrc: string,
  servings: number,
  lang: Language
): Promise<string> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Original NutriDawn warm blush surface
  ctx.fillStyle = '#fff8f7';
  ctx.fillRect(0, 0, width, height);

  // Sunrise header banner at top of card
  const grad = ctx.createLinearGradient(0, 0, width, 128);
  grad.addColorStop(0, '#9e1f12');
  grad.addColorStop(0.5, '#c93722');
  grad.addColorStop(1, '#e05a2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 128);

  // Subtle coral bottom accent under header
  ctx.fillStyle = '#ffdad4';
  ctx.fillRect(0, 128, width, 4);

  // Load both logo and dish image
  const [logoImg, dishImg] = await Promise.all([
    loadImage(NUTRIDAWN_LOGO_URL),
    loadImage(imageSrc),
  ]);

  // Circular NutriDawn logo filled cleanly inside white badge
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(98, 64, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
    const zoom = 1.24;
    const size = 84 * zoom;
    ctx.drawImage(logoImg, 98 - size / 2, 64 - size / 2, size, size);
    ctx.restore();
  }

  // Brand title in header
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText('NutriDawn', 158, 76);

  // Meta on right of sunrise header
  ctx.fillStyle = '#ffdad4';
  ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  const metaRight = `${recipe.prepMinutes} ${lang === 'bn' ? 'মিনিট' : 'min'}  ·  ${servings}×`;
  const rightWidth = ctx.measureText(metaRight).width;
  ctx.fillText(metaRight, width - 64 - rightWidth, 74);

  // Outer subtle border on body
  ctx.strokeStyle = '#e2bfb8';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 154, width - 56, height - 182);

  // Dish photo block
  const imgX = 64;
  const imgY = 182;
  const imgW = width - 128;
  const imgH = 385;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgW, imgH, 16);
  ctx.clip();
  if (dishImg) {
    const scale = Math.max(imgW / dishImg.width, imgH / dishImg.height);
    const drawW = dishImg.width * scale;
    const drawH = dishImg.height * scale;
    ctx.drawImage(
      dishImg,
      imgX + (imgW - drawW) / 2,
      imgY + (imgH - drawH) / 2,
      drawW,
      drawH
    );
  } else {
    ctx.fillStyle = '#ffe9e9';
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }
  ctx.restore();

  // Category line
  let y = imgY + imgH + 44;
  ctx.fillStyle = '#ae2818';
  ctx.font = '600 19px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  ctx.fillText(recipe.categoryTag, 64, y);

  // Recipe Title
  y += 46;
  ctx.fillStyle = '#2d0b10';
  ctx.font =
    lang === 'bn'
      ? '700 38px "Noto Sans Bengali", Georgia, serif'
      : '700 42px Georgia, serif';
  const titleLines = wrapLines(ctx, recipe.title, width - 128, 2);
  for (const line of titleLines) {
    ctx.fillText(line, 64, y);
    y += 50;
  }

  // Subtitle
  ctx.fillStyle = '#4f3733';
  ctx.font = '400 22px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  const subLines = wrapLines(ctx, recipe.subtitle, width - 128, 2);
  for (const line of subLines) {
    ctx.fillText(line, 64, y);
    y += 32;
  }

  // Macro bar
  y += 14;
  ctx.fillStyle = '#fff0f0';
  ctx.strokeStyle = '#e2bfb8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(64, y, width - 128, 86, 12);
  ctx.fill();
  ctx.stroke();

  const metrics = [
    { label: lang === 'bn' ? 'ক্যালরি' : 'Calories', value: `${recipe.calories} kcal` },
    { label: lang === 'bn' ? 'প্রোটিন' : 'Protein', value: `${recipe.proteinGrams}g` },
    { label: lang === 'bn' ? 'শর্করা' : 'Carbs', value: `${recipe.carbsGrams}g` },
    { label: lang === 'bn' ? 'ফ্যাট' : 'Fat', value: `${recipe.fatGrams}g` },
  ];
  const colW = (width - 128) / 4;
  metrics.forEach((m, idx) => {
    const cx = 64 + colW * idx + 24;
    ctx.fillStyle = '#8e706b';
    ctx.font = '600 16px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
    ctx.fillText(m.label, cx, y + 32);
    ctx.fillStyle = idx === 1 ? '#ae2818' : '#2d0b10';
    ctx.font = '700 25px "JetBrains Mono", monospace';
    ctx.fillText(m.value, cx, y + 66);
  });

  // Two-column bottom section: Ingredients + Steps
  y += 126;
  const colGap = 44;
  const leftW = 430;
  const rightX = 64 + leftW + colGap;
  const rightW = width - 64 - rightX;

  ctx.fillStyle = '#ae2818';
  ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  ctx.fillText(lang === 'bn' ? 'প্রয়োজনীয় উপকরণ' : 'Key Ingredients', 64, y);

  let ingY = y + 34;
  ctx.fillStyle = '#2d0b10';
  ctx.font = '400 19px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  recipe.ingredients.slice(0, 6).forEach((ing) => {
    const line = `• ${scaleQuantity(ing.quantity, servings)} ${ing.displayName}`;
    const wrapped = wrapLines(ctx, line, leftW, 2);
    wrapped.forEach((wl) => {
      ctx.fillText(wl, 64, ingY);
      ingY += 27;
    });
    ingY += 5;
  });

  ctx.fillStyle = '#ae2818';
  ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  ctx.fillText(lang === 'bn' ? 'সংক্ষিপ্ত প্রণালী' : 'Quick Method', rightX, y);

  let stepY = y + 34;
  ctx.fillStyle = '#4f3733';
  ctx.font = '400 18.5px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  recipe.steps.slice(0, 4).forEach((step, idx) => {
    const wrapped = wrapLines(ctx, `${idx + 1}. ${step}`, rightW, 2);
    wrapped.forEach((wl) => {
      ctx.fillText(wl, rightX, stepY);
      stepY += 26;
    });
    stepY += 8;
  });

  // Footer attribution
  ctx.strokeStyle = '#e2bfb8';
  ctx.beginPath();
  ctx.moveTo(64, height - 84);
  ctx.lineTo(width - 64, height - 84);
  ctx.stroke();

  ctx.fillStyle = '#a33948';
  ctx.font = '600 17px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  ctx.fillText(
    lang === 'bn'
      ? 'NutriDawn · আপনার স্বাস্থ্যের উপযোগী সকালের জলখাবার'
      : 'NutriDawn · Smart, simple breakfasts tailored to your health',
    64,
    height - 50
  );

  return canvas.toDataURL('image/png');
}
