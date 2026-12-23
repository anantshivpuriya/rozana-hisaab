import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import type { MonthlyBill } from '../types';
import { formatINR, formatQtyWithUnit } from '../utils/format';
import { ServiceBadge } from './ServiceBadge';

interface BillCardProps {
  bill: MonthlyBill;
  onTogglePaid: () => void;
  onShare: () => void;
}

export function BillCard({ bill, onTogglePaid, onShare }: BillCardProps) {
  return (
    <View style={[styles.card, bill.isPaid && styles.cardPaid]}>
      {/* Header */}
      <View style={styles.header}>
        <ServiceBadge category={bill.service.category} size={44} />
        <View style={styles.headerText}>
          <Text style={styles.serviceName} numberOfLines={1}>
            {bill.service.name}
          </Text>
          <Text style={styles.rateMeta}>
            {formatINR(bill.rate)} / {bill.service.unit}
          </Text>
        </View>
        <View
          style={[
            styles.statusPill,
            bill.isPaid ? styles.paidPill : styles.unpaidPill,
          ]}
        >
          <Ionicons
            name={bill.isPaid ? 'checkmark-circle' : 'time-outline'}
            size={14}
            color={bill.isPaid ? Colors.paid : Colors.unpaid}
          />
          <Text
            style={[
              styles.statusPillText,
              { color: bill.isPaid ? Colors.paid : Colors.unpaid },
            ]}
          >
            {bill.isPaid ? 'Paid' : 'Unpaid'}
          </Text>
        </View>
      </View>

      {/* Metrics Grid */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>{bill.deliveredDays}</Text>
          <Text style={styles.metricLabel}>Delivered Days</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricBox}>
          <Text
            style={[
              styles.metricValue,
              bill.skippedDays > 0 && { color: Colors.skipped },
            ]}
          >
            {bill.skippedDays}
          </Text>
          <Text style={styles.metricLabel}>Skipped Days</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>
            {formatQtyWithUnit(bill.totalQty, bill.service.unit)}
          </Text>
          <Text style={styles.metricLabel}>Total Qty</Text>
        </View>
      </View>

      {/* Skipped dates preview */}
      {bill.skippedDates.length > 0 ? (
        <View style={styles.skippedRow}>
          <Ionicons name="calendar-clear-outline" size={14} color={Colors.skipped} />
          <Text style={styles.skippedText} numberOfLines={2}>
            Skipped: {bill.skippedDates.join(', ')}
          </Text>
        </View>
      ) : null}

      {/* Total Payable */}
      <View style={styles.totalRow}>
        <View>
          <Text style={styles.totalLabel}>Total Payable</Text>
          <Text style={styles.totalFormula}>
            {formatQtyWithUnit(bill.totalQty, bill.service.unit)} × {formatINR(bill.rate)}
          </Text>
        </View>
        <Text style={[styles.totalAmount, bill.isPaid && { color: Colors.paid }]}>
          {formatINR(bill.totalAmount)}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={onTogglePaid}
          style={({ pressed }) => [
            styles.togglePaidBtn,
            bill.isPaid ? styles.markUnpaidBtn : styles.markPaidBtn,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            bill.isPaid
              ? `Mark ${bill.service.name} bill as unpaid`
              : `Mark ${bill.service.name} bill as paid`
          }
        >
          <Ionicons
            name={bill.isPaid ? 'arrow-undo-outline' : 'checkmark-done-outline'}
            size={18}
            color={bill.isPaid ? Colors.textSecondary : Colors.paid}
          />
          <Text
            style={[
              styles.togglePaidText,
              { color: bill.isPaid ? Colors.textSecondary : Colors.paid },
            ]}
          >
            {bill.isPaid ? 'Mark Unpaid' : 'Mark as Paid'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onShare}
          style={({ pressed }) => [styles.shareBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Share ${bill.service.name} bill`}
        >
          <Ionicons name="share-social-outline" size={18} color={Colors.textInverse} />
          <Text style={styles.shareBtnText}>Share Bill</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.card,
  },
  cardPaid: {
    borderColor: Colors.deliveredBorder,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  rateMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  paidPill: {
    backgroundColor: Colors.paidBg,
  },
  unpaidPill: {
    backgroundColor: Colors.unpaidBg,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.borderStrong,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  skippedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: Colors.skippedBg,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  skippedText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.skipped,
    lineHeight: 17,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  totalFormula: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  togglePaidBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  markPaidBtn: {
    backgroundColor: Colors.paidBg,
    borderColor: Colors.deliveredBorder,
  },
  markUnpaidBtn: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.borderStrong,
  },
  togglePaidText: {
    fontSize: 14,
    fontWeight: '700',
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
  },
  shareBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
