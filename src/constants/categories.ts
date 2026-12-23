import type { ServiceCategory, ServiceUnit } from '../types';

export interface CategoryMeta {
  id: ServiceCategory;
  label: string;
  /** Icon name from MaterialCommunityIcons */
  icon:
    | 'cup-water'
    | 'water'
    | 'silverware-fork-knife'
    | 'newspaper-variant-outline'
    | 'basket-outline'
    | 'package-variant-closed';
  color: string;
  bg: string;
  defaultUnit: ServiceUnit;
}

export const SERVICE_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'milk',
    label: 'Milk',
    icon: 'cup-water',
    color: '#0369A1',
    bg: '#E0F2FE',
    defaultUnit: 'Litre',
  },
  {
    id: 'water',
    label: 'Water Jar',
    icon: 'water',
    color: '#0E7490',
    bg: '#CFFAFE',
    defaultUnit: 'Jar',
  },
  {
    id: 'tiffin',
    label: 'Tiffin',
    icon: 'silverware-fork-knife',
    color: '#C2410C',
    bg: '#FFEDD5',
    defaultUnit: 'Meal',
  },
  {
    id: 'newspaper',
    label: 'Newspaper',
    icon: 'newspaper-variant-outline',
    color: '#4338CA',
    bg: '#E0E7FF',
    defaultUnit: 'Packet',
  },
  {
    id: 'grocery',
    label: 'Grocery',
    icon: 'basket-outline',
    color: '#15803D',
    bg: '#DCFCE7',
    defaultUnit: 'Packet',
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'package-variant-closed',
    color: '#475569',
    bg: '#F1F5F9',
    defaultUnit: 'Packet',
  },
] as const;

export const SERVICE_UNITS: readonly ServiceUnit[] = [
  'Litre',
  'Jar',
  'Meal',
  'Packet',
] as const;

export function getCategoryMeta(category: ServiceCategory): CategoryMeta {
  return (
    SERVICE_CATEGORIES.find((item) => item.id === category) ??
    SERVICE_CATEGORIES[SERVICE_CATEGORIES.length - 1]
  );
}

export function getQtyStep(unit: ServiceUnit): number {
  return unit === 'Litre' ? 0.5 : 1;
}
