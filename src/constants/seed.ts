import type { Service } from '../types';

export const STORAGE_KEY = '@rozana_hisaab/v1';

export function createSeedServices(): Service[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'seed-milk',
      name: 'Milk',
      category: 'milk',
      unit: 'Litre',
      rate: 65,
      defaultQty: 1,
      isActive: true,
      createdAt: now,
    },
    {
      id: 'seed-ro-water',
      name: 'RO Water Jar',
      category: 'water',
      unit: 'Jar',
      rate: 30,
      defaultQty: 1,
      isActive: true,
      createdAt: now,
    },
  ];
}
