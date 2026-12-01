import { validCode } from './rates.ts';

export function readFavorites(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(value) ? [...new Set(value.filter(validCode))] : [];
  } catch {
    return [];
  }
}
