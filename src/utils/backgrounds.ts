import demonSlayerWisteriaImg from '../assets/images/demon_slayer_wisteria_1796181089468.jpg';
import demonSlayerWaterImg from '../assets/images/demon_slayer_water_1796181089688.jpg';
import type { BackgroundPreset } from './types';

export interface BackgroundOption {
  id: BackgroundPreset;
  label: string;
  subtitle: string;
  imageUrl: string | null;
}

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  {
    id: 'demon-slayer-wisteria',
    label: 'Demon Slayer · Wisteria Night',
    subtitle: 'Midnight wisteria forest under crescent moon',
    imageUrl: demonSlayerWisteriaImg,
  },
  {
    id: 'demon-slayer-water',
    label: 'Demon Slayer · Water Breathing',
    subtitle: 'Ocean wave study with distant shrine lanterns',
    imageUrl: demonSlayerWaterImg,
  },
  {
    id: 'corporate-obsidian',
    label: 'Minimalist Corporate Slate',
    subtitle: 'Clean neutral executive backdrop without artwork',
    imageUrl: null,
  },
];

export function getBackgroundOption(preset: BackgroundPreset): BackgroundOption {
  return (
    BACKGROUND_OPTIONS.find((item) => item.id === preset) ?? BACKGROUND_OPTIONS[0]
  );
}
