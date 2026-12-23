import type { ServiceUnit } from '../types';

/** Rounds to 2 decimal places to prevent floating-point drift (e.g. 0.1 + 0.2). */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Formats a number using the Indian numbering system (12,34,567.50)
 * deterministically across Android Hermes, iOS, and Web.
 */
function groupIndianNumber(intPart: string): string {
  if (intPart.length <= 3) return intPart;
  const lastThree = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${groupedRest},${lastThree}`;
}

export function formatINR(amount: number, showDecimalsWhenWhole = false): string {
  const safe = Number.isFinite(amount) ? round2(amount) : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const hasDecimals = Math.abs(abs - Math.round(abs)) > 0.001;

  const fixed = abs.toFixed(hasDecimals || showDecimalsWhenWhole ? 2 : 0);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = groupIndianNumber(intPart);
  const sign = isNegative ? '-' : '';

  return decPart !== undefined
    ? `${sign}₹${formattedInt}.${decPart}`
    : `${sign}₹${formattedInt}`;
}

export function formatQty(qty: number): string {
  const rounded = round2(qty);
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

export function pluralizeUnit(qty: number, unit: ServiceUnit): string {
  return Math.abs(qty) === 1 ? unit : `${unit}s`;
}

export function formatQtyWithUnit(qty: number, unit: ServiceUnit): string {
  return `${formatQty(qty)} ${pluralizeUnit(qty, unit)}`;
}

export function makeLogKey(serviceId: string, dateKey: string): string {
  return `${serviceId}__${dateKey}`;
}

export function makePaymentKey(serviceId: string, monthKey: string): string {
  return `${serviceId}__${monthKey}`;
}

export function generateId(prefix = 'svc'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
