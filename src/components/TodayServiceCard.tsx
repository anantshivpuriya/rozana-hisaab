import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getQtyStep } from '../constants/categories';
import { Colors, Radius, Shadow, Spacing } from '../constants/theme';
import type { DeliveryLog, Service } from '../types';
import { getDayStatus } from '../utils/billing';
import { formatINR, formatQty, formatQtyWithUnit, round2 } from '../utils/format';
import { ServiceBadge } from './ServiceBadge';

interface TodayServiceCardProps {
  service: Service;
  log: DeliveryLog | undefined;
  onSetQty: (qty: number) => void;
  onEditDetails: () => void;
}

function triggerHaptic(type: 'light' | 'success' | 'warning') {
  if (Platform.OS === 'web') return;
  if (type === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (type === 'warning') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export function TodayServiceCard({
  service,
  log,
  onSetQty,
  onEditDetails,
}: TodayServiceCardProps) {
  const status = getDayStatus(log, service.defaultQty);
  const currentQty = log?.qty ?? 0;
  const step = getQtyStep(service.unit);
  const dayTotal = round2(currentQty * service.rate);

  const isDelivered = status === 'default' || status === 'modified';
  const isSkipped = status === 'skipped';

  const statusMeta =
    status === 'default'
      ? {
          label: `Delivered · ${formatQtyWithUnit(currentQty, service.unit)}`,
          text: Colors.delivered,
          bg: Colors.deliveredBg,
          border: Colors.deliveredBorder,
        }
      : status === 'modified'
      ? {
          label: `Modified · ${formatQtyWithUnit(currentQty, service.unit)}`,
          text: Colors.modified,
          bg: Colors.modifiedBg,
          border: Colors.modifiedBorder,
        }
      : status === 'skipped'
      ? {
          label: 'Skipped Today',
          text: Colors.skipped,
          bg: Colors.skippedBg,
          border: Colors.skippedBorder,
        }
      : {
          label: 'Not logged yet',
          text: Colors.unlogged,
          bg: Colors.unloggedBg,
          border: Colors.unloggedBorder,
        };

  const handleDelivered = () => {
    triggerHaptic('success');
    onSetQty(service.defaultQty);
  };

  const handleSkipped = () => {
    triggerHaptic('warning');
    onSetQty(0);
  };

  const handleIncrement = () => {
    triggerHaptic('light');
    const base = log ? currentQty : 0;
    onSetQty(round2(base + step));
  };

  const handleDecrement = () => {
    triggerHaptic('light');
    if (!log || currentQty <= 0) {
      onSetQty(0);
      return;
    }
    const next = round2(Math.max(0, currentQty - step));
    onSetQty(next);
  };

  return (
    <View style={[styles.card, { borderColor: status === 'unlogged' ? Colors.border : statusMeta.border }]}>
      {/* Top Row: Badge, Name, Rate & Today's Status Pill */}
      <Pressable
        onPress={onEditDetails}
        style={styles.headerRow}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${service.name} delivery details for today`}
      >
        <ServiceBadge category={service.category} size={46} />
        <View style={styles.titleBlock}>
          <Text style={styles.serviceName} numberOfLines={1}>
            {service.name}
          </Text>
          <Text style={styles.rateText}>
            {formatINR(service.rate)} / {service.unit} · Default{' '}
            {formatQtyWithUnit(service.defaultQty, service.unit)}
          </Text>
        </View>
        <View style={styles.amountBlock}>
          <Text style={[styles.dayAmount, currentQty > 0 && styles.dayAmountActive]}>
            {log ? formatINR(dayTotal) : '—'}
          </Text>
          <Text style={styles.noteHint}>
            {log?.note ? 'Has note' : 'Add note'}
          </Text>
        </View>
      </Pressable>

      {/* Status Chip */}
      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusPill,
            { backgroundColor: statusMeta.bg, borderColor: statusMeta.border },
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: statusMeta.text }]} />
          <Text style={[styles.statusText, { color: statusMeta.text }]}>
            {statusMeta.label}
          </Text>
        </View>
        {log?.note ? (
          <Text style={styles.notePreview} numberOfLines={1}>
            “{log.note}”
          </Text>
        ) : null}
      </View>

      {/* Quick Action Row */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={handleDelivered}
          style={({ pressed }) => [
            styles.quickBtn,
            isDelivered
              ? {
                  backgroundColor:
                    status === 'modified' ? Colors.modified : Colors.delivered,
                  borderColor:
                    status === 'modified' ? Colors.modified : Colors.delivered,
                }
              : styles.deliveredIdle,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Mark ${service.name} as delivered`}
        >
          <Ionicons
            name={isDelivered ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={20}
            color={isDelivered ? Colors.textInverse : Colors.delivered}
          />
          <Text
            style={[
              styles.quickBtnText,
              { color: isDelivered ? Colors.textInverse : Colors.delivered },
            ]}
          >
            Delivered
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSkipped}
          style={({ pressed }) => [
            styles.quickBtn,
            isSkipped
              ? {
                  backgroundColor: Colors.skipped,
                  borderColor: Colors.skipped,
                }
              : styles.skippedIdle,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Mark ${service.name} as skipped`}
        >
          <Ionicons
            name={isSkipped ? 'close-circle' : 'close-circle-outline'}
            size={20}
            color={isSkipped ? Colors.textInverse : Colors.skipped}
          />
          <Text
            style={[
              styles.quickBtnText,
              { color: isSkipped ? Colors.textInverse : Colors.skipped },
            ]}
          >
            Skipped
          </Text>
        </Pressable>
      </View>

      {/* Stepper Row for custom / extra quantity */}
      <View style={styles.stepperRow}>
        <Text style={styles.stepperLabel}>Custom qty (step {formatQty(step)})</Text>
        <View style={styles.stepperControl}>
          <Pressable
            onPress={handleDecrement}
            style={({ pressed }) => [
              styles.stepBtn,
              (!log || currentQty <= 0) && styles.stepBtnDisabled,
              pressed && styles.stepBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Decrease ${service.name} quantity`}
          >
            <Ionicons name="remove" size={20} color={Colors.text} />
          </Pressable>

          <View style={styles.qtyReadout}>
            <Text style={styles.qtyValue}>{log ? formatQty(currentQty) : '0'}</Text>
            <Text style={styles.qtyUnit}>{service.unit}</Text>
          </View>

          <Pressable
            onPress={handleIncrement}
            style={({ pressed }) => [
              styles.stepBtn,
              styles.stepBtnPlus,
              pressed && styles.stepBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Increase ${service.name} quantity`}
          >
            <Ionicons name="add" size={20} color={Colors.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  rateText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  amountBlock: {
    alignItems: 'flex-end',
    gap: 2,
  },
  dayAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  dayAmountActive: {
    color: Colors.text,
  },
  noteHint: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  notePreview: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
    color: Colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  deliveredIdle: {
    backgroundColor: Colors.deliveredBg,
    borderColor: Colors.deliveredBorder,
  },
  skippedIdle: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.borderStrong,
  },
  quickBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  stepperLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  stepperControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlus: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  stepBtnDisabled: {
    opacity: 0.45,
  },
  stepBtnPressed: {
    transform: [{ scale: 0.94 }],
  },
  qtyReadout: {
    minWidth: 56,
    alignItems: 'center',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  qtyUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
});
