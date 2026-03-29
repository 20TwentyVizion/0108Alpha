export type Platform = 'linkedin' | 'twitter' | 'instagram' | 'newsletter';

export type Tone = 'professional' | 'casual' | 'witty' | 'inspirational' | 'educational';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: 'free' | 'pro' | 'business';
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  generations_used_this_month: number;
  current_period_start: string;
  created_at: string;
  updated_at: string;
}

export interface Generation {
  id: string;
  user_id: string;
  title: string | null;
  original_content: string;
  platform: Platform;
  generated_content: string;
  tone: Tone;
  word_count: number;
  is_favorite: boolean;
  created_at: string;
}

export interface GenerationRequest {
  content: string;
  title?: string;
  platforms: Platform[];
  tone: Tone;
  audience?: string;
}

export interface PlanLimits {
  generations: number;
  tones: Tone[];
  history_days: number;
  regenerate: boolean;
}
