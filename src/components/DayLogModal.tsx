import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getQtyStep } from '../constants/categories';
import { Colors, Radius, Spacing } from '../constants/theme';
import type { DeliveryLog, Service } from '../types';
import { formatFullDate } from '../utils/date';
import { formatINR, formatQty, round2 } from '../utils/format';
import { ServiceBadge } from './ServiceBadge';

interface DayLogModalProps {
  visible: boolean;
  service: Service | null;
  dateKey: string | null;
  existingLog: DeliveryLog | undefined;
  onClose: () => void;
  onSave: (qty: number, note?: string) => void;
  onClear: () => void;
}

export function DayLogModal({
  visible,
  service,
  dateKey,
  existingLog,
  onClose,
  onSave,
  onClear,
}: DayLogModalProps) {
  const [qtyText, setQtyText] = useState('0');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible || !service) return;
    if (existingLog) {
      setQtyText(formatQty(existingLog.qty));
      setNote(existingLog.note ?? '');
    } else {
      setQtyText(formatQty(service.defaultQty));
      setNote('');
    }
    setError(null);
  }, [visible, service, existingLog, dateKey]);

  if (!service || !dateKey) return null;

  const step = getQtyStep(service.unit);
  const parsedQty = Number(qtyText);
  const isValidQty =
    qtyText.trim() !== '' && Number.isFinite(parsedQty) && parsedQty >= 0;
  const previewAmount = isValidQty ? round2(parsedQty * service.rate) : 0;

  const quickPresets = Array.from(
    new Set([0, 0.5, service.defaultQty, round2(service.defaultQty + 0.5), round2(service.defaultQty + 1)])
  )
    .filter((v) => v >= 0)
    .sort((a, b) => a - b);

  const adjustQty = (delta: number) => {
    const base = Number.isFinite(parsedQty) && parsedQty >= 0 ? parsedQty : 0;
    const next = round2(Math.max(0, base + delta));
    setQtyText(formatQty(next));
    setError(null);
  };

  const handleSave = () => {
    if (qtyText.trim() === '') {
      setError('Please enter a quantity (use 0 for skipped).');
      return;
    }
    const numeric = Number(qtyText);
    if (!Number.isFinite(numeric) || numeric < 0) {
      setError('Quantity cannot be negative.');
      return;
    }
    if (numeric > 100) {
      setError('Please enter a realistic quantity (100 or less).');
      return;
    }
    onSave(round2(numeric), note.trim() || undefined);
    onClose();
  };

  const handleClear = () => {
    onClear();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <ServiceBadge category={service.category} size={42} />
            <View style={styles.headerText}>
              <Text style={styles.title}>{service.name}</Text>
              <Text style={styles.subtitle}>{formatFullDate(dateKey)}</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
            >
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {/* Quantity Stepper + Direct Input */}
            <View style={styles.section}>
              <Text style={styles.label}>Quantity ({service.unit})</Text>
              <View style={styles.stepperBox}>
                <Pressable
                  onPress={() => adjustQty(-step)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                >
                  <Ionicons name="remove" size={24} color={Colors.text} />
                </Pressable>

                <TextInput
                  value={qtyText}
                  onChangeText={(val) => {
                    setQtyText(val.replace(/[^0-9.]/g, ''));
                    setError(null);
                  }}
                  keyboardType="decimal-pad"
                  style={styles.qtyInput}
                  placeholder="0"
                  placeholderTextColor={Colors.textMuted}
                  selectTextOnFocus
                />

                <Pressable
                  onPress={() => adjustQty(step)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    styles.stepperBtnPrimary,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                >
                  <Ionicons name="add" size={24} color={Colors.primary} />
                </Pressable>
              </View>

              {/* Quick Chips */}
              <View style={styles.chipsRow}>
                {quickPresets.map((preset) => {
                  const selected =
                    isValidQty && Math.abs(parsedQty - preset) < 0.001;
                  return (
                    <Pressable
                      key={preset}
                      onPress={() => {
                        setQtyText(formatQty(preset));
                        setError(null);
                      }}
                      style={[
                        styles.chip,
                        preset === 0 && styles.chipSkip,
                        selected &&
                          (preset === 0 ? styles.chipSkipActive : styles.chipActive),
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          preset === 0 && styles.chipSkipText,
                          selected && styles.chipTextActive,
                        ]}
                      >
                        {preset === 0
                          ? 'Skip (0)'
                          : `${formatQty(preset)}${
                              Math.abs(preset - service.defaultQty) < 0.001
                                ? ' ★'
                                : ''
                            }`}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            {/* Optional Note */}
            <View style={styles.section}>
              <Text style={styles.label}>Note (Optional)</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="e.g. Guests at home, out of station"
                placeholderTextColor={Colors.textMuted}
                style={styles.noteInput}
                maxLength={80}
                returnKeyType="done"
              />
            </View>

            {/* Amount Preview */}
            <View style={styles.previewBox}>
              <Text style={styles.previewLabel}>
                {isValidQty && parsedQty === 0
                  ? 'Marked as Skipped / Holiday'
                  : `Calculated Day Charge (${formatINR(service.rate)} / ${service.unit})`}
              </Text>
              <Text
                style={[
                  styles.previewAmount,
                  isValidQty && parsedQty === 0 && { color: Colors.skipped },
                ]}
              >
                {formatINR(previewAmount)}
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.footerBtns}>
              {existingLog ? (
                <Pressable
                  onPress={handleClear}
                  style={({ pressed }) => [
                    styles.clearBtn,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Remove log for this day"
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                  <Text style={styles.clearBtnText}>Clear</Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveBtn,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Save delivery log"
              >
                <Ionicons name="checkmark" size={20} color={Colors.textInverse} />
                <Text style={styles.saveBtnText}>Save Entry</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 36 : Spacing.xl,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderStrong,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  section: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperBtn: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnPrimary: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  qtyInput: {
    flex: 1,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipSkip: {
    backgroundColor: Colors.skippedBg,
    borderColor: Colors.skippedBorder,
  },
  chipSkipActive: {
    backgroundColor: Colors.skipped,
    borderColor: Colors.skipped,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  chipSkipText: {
    color: Colors.skipped,
  },
  chipTextActive: {
    color: Colors.textInverse,
  },
  errorText: {
    fontSize: 13,
    color: Colors.danger,
    fontWeight: '600',
  },
  noteInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  previewLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    paddingRight: Spacing.sm,
  },
  previewAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  footerBtns: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    minHeight: 50,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.skippedBorder,
    backgroundColor: Colors.dangerBg,
  },
  clearBtnText: {
    color: Colors.danger,
    fontSize: 15,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
  },
  saveBtnText: {
    color: Colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
