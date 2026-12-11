import { FoodUnit } from './food-item.model';

/** Mirrors the Spring RecipeIngredient entity */
export interface RecipeIngredient {
  id?: number;
  name: string;
  quantity: number;
  unit: FoodUnit;
}

/** Mirrors the Spring Recipe entity (what the API returns) */
export interface Recipe {
  id: number;
  name: string;
  instructions: string;
  preparationTime: string;
  servings: number;
  image?: string | null; // URL, data URL or raw base64
  ingredients: RecipeIngredient[];
}

/**
 * The backend stores instructions as one text block.
 * Splits it into steps: one per line, or one per sentence if it is a single paragraph.
 * Leading numbering ("1.", "2)", "Step 3:") and bullets are removed.
 */
export function parseSteps(text?: string | null): string[] {
  if (!text) return [];

  let parts = text.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
  if (parts.length <= 1) {
    parts = text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map(s => s.trim()).filter(Boolean);
  }

  return parts
    .map(s => s.replace(/^\s*(?:step\s*)?\d+\s*[.):\-]\s*/i, '').replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);
}

/** Guesses the image type from the first characters of a base64 string (JPEG by default) */
function mimeFromBase64(b64: string): string {
  if (b64.startsWith('/9j/')) return 'image/jpeg';
  if (b64.startsWith('iVBOR')) return 'image/png';
  if (b64.startsWith('R0lGOD')) return 'image/gif';
  if (b64.startsWith('UklGR')) return 'image/webp';
  return 'image/jpeg';
}

/**
 * Turns the stored image value into something an <img> can display (null = no image).
 * Handles: http(s) URLs, full data URLs, and raw base64 (JPEG, PNG, GIF, WEBP),
 * including long strings with line breaks, spaces, quotes or URL-safe characters
 * (Angular blocks any data URL that contains those).
 */
export function imageSrc(image?: string | null): string | null {
  let v = image?.trim().replace(/^["']+|["']+$/g, '');
  if (!v) return null;

  // A raw base64 JPEG always starts with "/9j/", so detect base64 BEFORE treating "/..." as a URL path
  const looksLikeBase64 = /^(\/9j\/|iVBOR|R0lGOD|UklGR)/.test(v);
  if (!looksLikeBase64 && (/^https?:\/\//i.test(v) || v.startsWith('/'))) return v;

  // remove every whitespace / line break inside the base64
  v = v.replace(/\s+/g, '');

  let mime: string;
  let b64: string;

  const dataUrl = v.match(/^data:([^;,]*)(?:;base64)?,(.*)$/i);
  if (dataUrl) {
    b64 = dataUrl[2];
    mime = dataUrl[1] || mimeFromBase64(b64);
  } else {
    b64 = v;
    mime = mimeFromBase64(b64);
  }

  // URL-safe base64 -> standard base64
  b64 = b64.replace(/-/g, '+').replace(/_/g, '/');

  return `data:${mime};base64,${b64}`;
}