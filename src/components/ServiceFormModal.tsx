import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SERVICE_CATEGORIES,
  SERVICE_UNITS,
} from '../constants/categories';
import { Colors, Radius, Spacing } from '../constants/theme';
import type {
  Service,
  ServiceCategory,
  ServiceFormValues,
  ServiceUnit,
} from '../types';
import { formatQty } from '../utils/format';

interface ServiceFormModalProps {
  visible: boolean;
  initialService: Service | null;
  onClose: () => void;
  onSubmit: (values: ServiceFormValues) => void;
}

export function ServiceFormModal({
  visible,
  initialService,
  onClose,
  onSubmit,
}: ServiceFormModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('milk');
  const [unit, setUnit] = useState<ServiceUnit>('Litre');
  const [rateText, setRateText] = useState('');
  const [defaultQtyText, setDefaultQtyText] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    if (initialService) {
      setName(initialService.name);
      setCategory(initialService.category);
      setUnit(initialService.unit);
      setRateText(String(initialService.rate));
      setDefaultQtyText(formatQty(initialService.defaultQty));
      setIsActive(initialService.isActive);
    } else {
      setName('');
      setCategory('tiffin');
      setUnit('Meal');
      setRateText('');
      setDefaultQtyText('1');
      setIsActive(true);
    }
    setError(null);
  }, [visible, initialService]);

  const handleSelectCategory = (nextCat: ServiceCategory) => {
    setCategory(nextCat);
    if (!initialService) {
      const meta = SERVICE_CATEGORIES.find((c) => c.id === nextCat);
      if (meta) setUnit(meta.defaultUnit);
    }
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a service name (e.g. Milk, Tiffin, Newspaper).');
      return;
    }

    const parsedRate = Number(rateText);
    if (rateText.trim() === '' || !Number.isFinite(parsedRate) || parsedRate <= 0) {
      setError('Rate must be a positive number greater than ₹0.');
      return;
    }

    const parsedQty = Number(defaultQtyText);
    if (
      defaultQtyText.trim() === '' ||
      !Number.isFinite(parsedQty) ||
      parsedQty <= 0
    ) {
      setError('Default daily quantity must be greater than 0.');
      return;
    }

    if (parsedQty > 50) {
      setError('Default daily quantity seems unusually high (max 50).');
      return;
    }

    onSubmit({
      name: trimmedName,
      category,
      unit,
      rate: parsedRate,
      defaultQty: parsedQty,
      isActive,
    });
    onClose();
  };

  const isEditing = Boolean(initialService);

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

          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditing ? 'Edit Service' : 'Add New Service'}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close form"
            >
              <Ionicons name="close" size={22} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.form}
          >
            {/* Name */}
            <View style={styles.field}>
              <Text style={styles.label}>Service Name</Text>
              <TextInput
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setError(null);
                }}
                placeholder="e.g. Buffalo Milk, 20L Water Jar, Tiffin"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
                maxLength={40}
              />
            </View>

            {/* Category / Icon */}
            <View style={styles.field}>
              <Text style={styles.label}>Icon / Category</Text>
              <View style={styles.categoryGrid}>
                {SERVICE_CATEGORIES.map((item) => {
                  const selected = category === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => handleSelectCategory(item.id)}
                      style={[
                        styles.categoryChip,
                        selected && {
                          borderColor: item.color,
                          backgroundColor: item.bg,
                        },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={18}
                        color={selected ? item.color : Colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.categoryLabel,
                          selected && { color: item.color, fontWeight: '700' },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Unit */}
            <View style={styles.field}>
              <Text style={styles.label}>Unit</Text>
              <View style={styles.unitRow}>
                {SERVICE_UNITS.map((u) => {
                  const selected = unit === u;
                  return (
                    <Pressable
                      key={u}
                      onPress={() => setUnit(u)}
                      style={[styles.unitChip, selected && styles.unitChipActive]}
                    >
                      <Text
                        style={[
                          styles.unitText,
                          selected && styles.unitTextActive,
                        ]}
                      >
                        {u}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Rate & Default Daily Qty */}
            <View style={styles.rowTwo}>
              <View style={[styles.field, styles.half]}>
                <Text style={styles.label}>Rate (₹ / {unit})</Text>
                <View style={styles.prefixInputWrap}>
                  <Text style={styles.currencyPrefix}>₹</Text>
                  <TextInput
                    value={rateText}
                    onChangeText={(val) => {
                      setRateText(val.replace(/[^0-9.]/g, ''));
                      setError(null);
                    }}
                    placeholder="65"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="decimal-pad"
                    style={styles.prefixInput}
                  />
                </View>
              </View>

              <View style={[styles.field, styles.half]}>
                <Text style={styles.label}>Default Daily Qty</Text>
                <TextInput
                  value={defaultQtyText}
                  onChangeText={(val) => {
                    setDefaultQtyText(val.replace(/[^0-9.]/g, ''));
                    setError(null);
                  }}
                  placeholder="1"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Active toggle when editing */}
            {isEditing ? (
              <View style={styles.switchRow}>
                <View style={styles.switchTextBlock}>
                  <Text style={styles.switchTitle}>Show in Today’s Logger</Text>
                  <Text style={styles.switchHint}>
                    Turn off to pause this service without deleting history.
                  </Text>
                </View>
                <Switch
                  value={isActive}
                  onValueChange={setIsActive}
                  trackColor={{ false: Colors.borderStrong, true: Colors.primary }}
                  thumbColor={Colors.surface}
                />
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={isEditing ? 'Update service' : 'Add service'}
            >
              <Ionicons name="checkmark" size={20} color={Colors.textInverse} />
              <Text style={styles.submitText}>
                {isEditing ? 'Save Changes' : 'Add Service'}
              </Text>
            </Pressable>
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
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderStrong,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
    fontVariant: ['tabular-nums'],
  },
  prefixInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
    height: 48,
    paddingHorizontal: Spacing.md,
    gap: 6,
  },
  currencyPrefix: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  prefixInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  unitRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  unitChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  unitText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  unitTextActive: {
    color: Colors.textInverse,
    fontWeight: '700',
  },
  rowTwo: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  half: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  switchTextBlock: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  switchHint: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: Colors.skippedBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.danger,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    marginTop: Spacing.xs,
  },
  submitText: {
    color: Colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
