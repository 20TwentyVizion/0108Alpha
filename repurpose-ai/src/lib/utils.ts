import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + '...' : str;
}

export const PLAN_LIMITS = {
  free: {
    generations: 10,
    tones: ['professional'] as const,
    history_days: 7,
    regenerate: false,
  },
  pro: {
    generations: 100,
    tones: ['professional', 'casual', 'witty', 'inspirational', 'educational'] as const,
    history_days: Infinity,
    regenerate: true,
  },
  business: {
    generations: Infinity,
    tones: ['professional', 'casual', 'witty', 'inspirational', 'educational'] as const,
    history_days: Infinity,
    regenerate: true,
  },
};
