import {
  Activity, Droplet, Leaf, Moon, TriangleAlert, ShieldCheck, Heart, Soup, Sparkles, Footprints, Pill, Flame, Smile, type LucideIcon,
} from 'lucide-react'
import type { SymptomInfo, TipIcon } from '../lib/content'

export const TIP_ICON: Record<TipIcon, LucideIcon> = {
  shield: ShieldCheck,
  moon: Moon,
  heart: Heart,
  drop: Droplet,
  bowl: Soup,
  sparkle: Sparkles,
  walk: Footprints,
  pill: Pill,
}

const SYMPTOM_ICON: Record<string, LucideIcon> = {
  back: Activity,
  swelling: Droplet,
  braxton: Activity,
  stretch: Leaf,
  itching: Leaf,
  sleep: Moon,
  cramps: Moon,
  fatigue: Moon,
  mood: Smile,
  heartburn: TriangleAlert,
  constipation: Flame,
}

export function symptomIcon(s: Pick<SymptomInfo, 'id' | 'category' | 'redFlag'>): LucideIcon {
  if (s.redFlag) return TriangleAlert
  return SYMPTOM_ICON[s.id] ?? (s.category === 'Skin' ? Leaf : s.category === 'Sleep' ? Moon : Activity)
}
