const BENGALI_TO_ASCII: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const ASCII_TO_BENGALI = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toAsciiDigits(str: string): string {
  return str.replace(/[০-৯]/g, (d) => BENGALI_TO_ASCII[d] ?? d);
}

function toBengaliDigits(str: string): string {
  return str.replace(/\d/g, (d) => ASCII_TO_BENGALI[Number(d)] ?? d);
}

function formatScaledValue(val: number): string {
  const rounded = Math.round(val * 4) / 4;
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const fracStr =
    Math.abs(frac - 0.25) < 0.01
      ? '1/4'
      : Math.abs(frac - 0.5) < 0.01
        ? '1/2'
        : Math.abs(frac - 0.75) < 0.01
          ? '3/4'
          : '';

  if (whole === 0 && fracStr) return fracStr;
  if (whole > 0 && fracStr) return `${whole} ${fracStr}`;
  return String(Math.round(val * 10) / 10);
}

/**
 * Scales leading quantities such as "1/2 cup", "2 large", "150g", or "১/২ কাপ".
 */
export function scaleQuantity(quantity: string, servings: number): string {
  if (!quantity || servings === 1) return quantity;

  const hasBengali = /[০-৯]/.test(quantity);
  const ascii = toAsciiDigits(quantity).trim();

  // Match mixed fraction "1 1/2", simple fraction "3/4", or decimal/integer "1.5"
  const match = ascii.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(.*)$/);
  if (!match) return quantity;

  const rawNum = match[1].trim();
  const rest = match[2];

  let numeric = 0;
  if (rawNum.includes(' ') && rawNum.includes('/')) {
    const [wholePart, fracPart] = rawNum.split(/\s+/);
    const [num, den] = fracPart.split('/').map(Number);
    numeric = Number(wholePart) + (den ? num / den : 0);
  } else if (rawNum.includes('/')) {
    const [num, den] = rawNum.split('/').map(Number);
    numeric = den ? num / den : 0;
  } else {
    numeric = Number(rawNum);
  }

  if (!Number.isFinite(numeric) || numeric <= 0) return quantity;

  const formatted = formatScaledValue(numeric * servings);
  const out = `${formatted}${rest}`;
  return hasBengali ? toBengaliDigits(out) : out;
}

export function extractStepMinutes(stepText: string): number | null {
  const ascii = toAsciiDigits(stepText);
  const match = ascii.match(/(\d+)\s*(?:–|-|to)?\s*(\d+)?\s*(?:min|minute|minutes|মিনিট)/i);
  if (!match) return null;
  const target = Number(match[2] || match[1]);
  if (!Number.isFinite(target) || target <= 0 || target > 60) return null;
  return target;
}
