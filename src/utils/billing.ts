import type {
  DayStatus,
  DeliveryLog,
  ModifiedDayEntry,
  MonthlyBill,
  PaymentRecord,
  Service,
} from '../types';
import { formatMonthLabel, formatShortDate } from './date';
import {
  formatINR,
  formatQtyWithUnit,
  makePaymentKey,
  round2,
} from './format';

export function getDayStatus(
  log: DeliveryLog | undefined,
  defaultQty: number
): DayStatus {
  if (!log) return 'unlogged';
  if (log.qty === 0) return 'skipped';
  if (Math.abs(log.qty - defaultQty) > 0.001) return 'modified';
  return 'default';
}

export function calculateMonthlyBill(
  service: Service,
  logs: Record<string, DeliveryLog>,
  payments: Record<string, PaymentRecord>,
  monthKey: string
): MonthlyBill {
  const prefix = `${monthKey}-`;
  const matchingLogs: DeliveryLog[] = [];

  for (const log of Object.values(logs)) {
    if (log.serviceId === service.id && log.date.startsWith(prefix)) {
      matchingLogs.push(log);
    }
  }

  matchingLogs.sort((a, b) => a.date.localeCompare(b.date));

  let deliveredDays = 0;
  let skippedDays = 0;
  let extraDays = 0;
  let totalQty = 0;
  const skippedDates: string[] = [];
  const modifiedEntries: ModifiedDayEntry[] = [];

  for (const log of matchingLogs) {
    if (log.qty === 0) {
      skippedDays += 1;
      skippedDates.push(formatShortDate(log.date));
    } else {
      deliveredDays += 1;
      totalQty = round2(totalQty + log.qty);
      if (Math.abs(log.qty - service.defaultQty) > 0.001) {
        extraDays += 1;
        modifiedEntries.push({
          date: log.date,
          label: formatShortDate(log.date),
          qty: log.qty,
          note: log.note,
        });
      }
    }
  }

  const totalAmount = round2(totalQty * service.rate);
  const payment = payments[makePaymentKey(service.id, monthKey)];

  return {
    service,
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    deliveredDays,
    skippedDays,
    extraDays,
    totalQty,
    rate: service.rate,
    totalAmount,
    skippedDates,
    modifiedEntries,
    isPaid: payment?.isPaid ?? false,
    paidAt: payment?.paidAt,
  };
}

export function calculateMonthTotal(
  services: Service[],
  logs: Record<string, DeliveryLog>,
  monthKey: string
): number {
  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const prefix = `${monthKey}-`;
  let total = 0;

  for (const log of Object.values(logs)) {
    if (!log.date.startsWith(prefix) || log.qty <= 0) continue;
    const svc = serviceMap.get(log.serviceId);
    if (!svc) continue;
    total = round2(total + log.qty * svc.rate);
  }

  return round2(total);
}

export function formatSingleBillShareText(bill: MonthlyBill): string {
  const lines: string[] = [
    '*Rozana Hisaab — Monthly Bill*',
    '────────────────────',
    `Service: ${bill.service.name}`,
    `Month: ${bill.monthLabel}`,
    `Status: ${bill.isPaid ? 'PAID ✅' : 'Pending'}`,
    '',
    `Days Delivered: ${bill.deliveredDays}`,
    `Skipped Days: ${bill.skippedDays}${
      bill.skippedDates.length > 0 ? ` (${bill.skippedDates.join(', ')})` : ''
    }`,
    `Total Quantity: ${formatQtyWithUnit(bill.totalQty, bill.service.unit)}`,
    `Rate: ${formatINR(bill.rate)} / ${bill.service.unit}`,
  ];

  if (bill.modifiedEntries.length > 0) {
    lines.push('');
    lines.push('Extra / Custom Days:');
    for (const entry of bill.modifiedEntries) {
      const noteText = entry.note ? ` — ${entry.note}` : '';
      lines.push(
        `• ${entry.label}: ${formatQtyWithUnit(entry.qty, bill.service.unit)}${noteText}`
      );
    }
  }

  lines.push('────────────────────');
  lines.push(`*Total Payable: ${formatINR(bill.totalAmount)}*`);
  lines.push('');
  lines.push('Shared via Rozana Hisaab');

  return lines.join('\n');
}

export function formatAllBillsShareText(
  bills: MonthlyBill[],
  monthLabel: string
): string {
  const grandTotal = round2(bills.reduce((acc, b) => acc + b.totalAmount, 0));
  const pendingTotal = round2(
    bills.filter((b) => !b.isPaid).reduce((acc, b) => acc + b.totalAmount, 0)
  );

  const lines: string[] = [
    `*Rozana Hisaab — ${monthLabel} Summary*`,
    '────────────────────',
  ];

  for (const bill of bills) {
    const status = bill.isPaid ? 'PAID' : 'Pending';
    lines.push(
      `• *${bill.service.name}* (${status})\n  ${bill.deliveredDays} days | ${formatQtyWithUnit(
        bill.totalQty,
        bill.service.unit
      )} × ${formatINR(bill.rate)} = *${formatINR(bill.totalAmount)}*`
    );
    if (bill.skippedDates.length > 0) {
      lines.push(`  Skipped: ${bill.skippedDates.join(', ')}`);
    }
  }

  lines.push('────────────────────');
  lines.push(`*Total Bill: ${formatINR(grandTotal)}*`);
  if (pendingTotal !== grandTotal) {
    lines.push(`Pending Amount: ${formatINR(pendingTotal)}`);
  }
  lines.push('');
  lines.push('Shared via Rozana Hisaab');

  return lines.join('\n');
}
