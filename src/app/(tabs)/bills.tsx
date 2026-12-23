import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BillCard } from '../../components/BillCard';
import { EmptyState } from '../../components/EmptyState';
import { Colors, Radius, Shadow, Spacing } from '../../constants/theme';
import { useData } from '../../context/DataContext';
import type { MonthlyBill } from '../../types';
import {
  calculateMonthlyBill,
  formatAllBillsShareText,
  formatSingleBillShareText,
} from '../../utils/billing';
import {
  formatMonthLabel,
  getCurrentMonthKey,
  isFutureMonth,
  shiftMonthKey,
} from '../../utils/date';
import { formatINR, round2 } from '../../utils/format';

export default function BillsScreen() {
  const { services, logs, payments, toggleMonthPaid } = useData();
  const currentMonthKey = getCurrentMonthKey();
  const [monthKey, setMonthKey] = useState<string>(currentMonthKey);

  const canGoNext = !isFutureMonth(shiftMonthKey(monthKey, 1), currentMonthKey);
  const monthLabel = formatMonthLabel(monthKey);

  const recentMonths = useMemo(
    () => [0, -1, -2, -3].map((offset) => shiftMonthKey(currentMonthKey, offset)),
    [currentMonthKey]
  );

  const bills: MonthlyBill[] = useMemo(
    () =>
      services.map((svc) =>
        calculateMonthlyBill(svc, logs, payments, monthKey)
      ),
    [services, logs, payments, monthKey]
  );

  const totals = useMemo(() => {
    const grandTotal = round2(bills.reduce((sum, b) => sum + b.totalAmount, 0));
    const paidTotal = round2(
      bills.filter((b) => b.isPaid).reduce((sum, b) => sum + b.totalAmount, 0)
    );
    const pendingTotal = round2(grandTotal - paidTotal);
    const paidCount = bills.filter((b) => b.isPaid).length;
    return { grandTotal, paidTotal, pendingTotal, paidCount };
  }, [bills]);

  const handleShareSingle = async (bill: MonthlyBill) => {
    try {
      await Share.share({
        title: `${bill.service.name} — ${bill.monthLabel} Bill`,
        message: formatSingleBillShareText(bill),
      });
    } catch {
      Alert.alert(
        'Unable to Share',
        'Something went wrong while opening the share sheet. Please try again.'
      );
    }
  };

  const handleShareAll = async () => {
    if (bills.length === 0) return;
    try {
      await Share.share({
        title: `Rozana Hisaab — ${monthLabel} Summary`,
        message: formatAllBillsShareText(bills, monthLabel),
      });
    } catch {
      Alert.alert(
        'Unable to Share',
        'Something went wrong while opening the share sheet. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Monthly Bills</Text>
            <Text style={styles.subtitle}>
              Review totals, mark paid, and share on WhatsApp
            </Text>
          </View>
        </View>

        {/* Month Selector Bar */}
        <View style={styles.monthSelectorCard}>
          <Pressable
            onPress={() => setMonthKey((m) => shiftMonthKey(m, -1))}
            style={({ pressed }) => [styles.monthNavBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
          >
            <Ionicons name="chevron-back" size={20} color={Colors.text} />
          </Pressable>

          <Text style={styles.monthHeading}>{monthLabel}</Text>

          <Pressable
            onPress={() => {
              if (canGoNext) {
                setMonthKey((m) => shiftMonthKey(m, 1));
              }
            }}
            disabled={!canGoNext}
            style={({ pressed }) => [
              styles.monthNavBtn,
              !canGoNext && styles.monthNavDisabled,
              pressed && canGoNext && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Next month"
          >
            <Ionicons
              name="chevron-forward"
              size={20}
              color={canGoNext ? Colors.text : Colors.textMuted}
            />
          </Pressable>
        </View>

        {/* Quick Recent Month Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickMonthsRow}
        >
          {recentMonths.map((mk) => {
            const active = mk === monthKey;
            const shortLabel = formatMonthLabel(mk).replace(
              /^(\w{3})\w+\s(\d{4})$/,
              '$1 $2'
            );
            return (
              <Pressable
                key={mk}
                onPress={() => setMonthKey(mk)}
                style={[
                  styles.monthPill,
                  active && styles.monthPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.monthPillText,
                    active && styles.monthPillTextActive,
                  ]}
                >
                  {shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {services.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="No bills generated yet"
            description="Add your recurring household deliveries to calculate monthly bills automatically."
            actionLabel="Add Service"
            onAction={() => router.push('/(tabs)/services')}
          />
        ) : (
          <>
            {/* Grand Total Overview */}
            <View style={styles.overviewCard}>
              <View style={styles.overviewTop}>
                <View>
                  <Text style={styles.overviewLabel}>Total Monthly Bill</Text>
                  <Text style={styles.overviewAmount}>
                    {formatINR(totals.grandTotal)}
                  </Text>
                </View>
                <Pressable
                  onPress={handleShareAll}
                  style={({ pressed }) => [
                    styles.shareAllBtn,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Share full monthly bill summary"
                >
                  <Ionicons
                    name="logo-whatsapp"
                    size={16}
                    color={Colors.textInverse}
                  />
                  <Text style={styles.shareAllText}>Share All</Text>
                </Pressable>
              </View>

              <View style={styles.overviewStats}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Paid</Text>
                  <Text style={[styles.statValue, { color: '#A7F3D0' }]}>
                    {formatINR(totals.paidTotal)}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Pending</Text>
                  <Text style={[styles.statValue, { color: '#FDE68A' }]}>
                    {formatINR(totals.pendingTotal)}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Settled</Text>
                  <Text style={styles.statValue}>
                    {totals.paidCount}/{bills.length}
                  </Text>
                </View>
              </View>
            </View>

            {/* Per-Service Bill Cards */}
            <View style={styles.billsList}>
              {bills.map((bill) => (
                <BillCard
                  key={bill.service.id}
                  bill={bill}
                  onTogglePaid={() => toggleMonthPaid(bill.service.id, monthKey)}
                  onShare={() => handleShareSingle(bill)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  header: {
    gap: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  monthSelectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    ...Shadow.card,
  },
  monthNavBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthNavDisabled: {
    opacity: 0.4,
  },
  monthHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  quickMonthsRow: {
    gap: Spacing.sm,
    marginTop: -Spacing.sm,
  },
  monthPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  monthPillActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  monthPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  monthPillTextActive: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  overviewCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadow.floating,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  overviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#CCFBF1',
  },
  overviewAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.textInverse,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  shareAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.whatsapp,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  shareAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  overviewStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#CCFBF1',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textInverse,
    fontVariant: ['tabular-nums'],
  },
  billsList: {
    gap: Spacing.md,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
