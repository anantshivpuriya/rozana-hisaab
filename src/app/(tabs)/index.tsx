import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DayLogModal } from '../../components/DayLogModal';
import { EmptyState } from '../../components/EmptyState';
import { TodayServiceCard } from '../../components/TodayServiceCard';
import { Colors, Radius, Shadow, Spacing } from '../../constants/theme';
import { useData } from '../../context/DataContext';
import type { Service } from '../../types';
import { calculateMonthTotal } from '../../utils/billing';
import {
  formatMonthLabel,
  formatTodayHeading,
  getCurrentMonthKey,
  getTodayKey,
} from '../../utils/date';
import { formatINR } from '../../utils/format';

export default function TodayScreen() {
  const {
    activeServices,
    services,
    logs,
    storageError,
    getLog,
    setLog,
    clearLog,
  } = useData();

  const [editingService, setEditingService] = useState<Service | null>(null);

  const todayKey = getTodayKey();
  const currentMonthKey = getCurrentMonthKey();
  const { weekday, dateText } = formatTodayHeading(todayKey);

  const monthTotal = useMemo(
    () => calculateMonthTotal(services, logs, currentMonthKey),
    [services, logs, currentMonthKey]
  );

  const todayStats = useMemo(() => {
    let loggedCount = 0;
    let deliveredCount = 0;
    let skippedCount = 0;
    for (const svc of activeServices) {
      const log = getLog(svc.id, todayKey);
      if (!log) continue;
      loggedCount += 1;
      if (log.qty > 0) deliveredCount += 1;
      else skippedCount += 1;
    }
    return {
      loggedCount,
      deliveredCount,
      skippedCount,
      total: activeServices.length,
    };
  }, [activeServices, getLog, todayKey]);

  const handleMarkAllDelivered = () => {
    for (const svc of activeServices) {
      if (!getLog(svc.id, todayKey)) {
        setLog(svc.id, todayKey, svc.defaultQty);
      }
    }
  };

  const hasPendingServices = todayStats.loggedCount < todayStats.total;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Heading */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTag}>Rozana Hisaab</Text>
            <Text style={styles.weekday}>{weekday}</Text>
            <Text style={styles.dateText}>{dateText}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/services')}
            style={({ pressed }) => [
              styles.manageBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Manage services"
          >
            <Ionicons name="add" size={20} color={Colors.primary} />
            <Text style={styles.manageBtnText}>Services</Text>
          </Pressable>
        </View>

        {storageError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="warning-outline" size={18} color={Colors.danger} />
            <Text style={styles.errorBannerText}>{storageError}</Text>
          </View>
        ) : null}

        {/* Monthly Running Total Summary Card */}
        <Pressable
          onPress={() => router.push('/(tabs)/bills')}
          style={({ pressed }) => [
            styles.summaryCard,
            pressed && styles.summaryCardPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="View monthly bills"
        >
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.summaryLabel}>
                {formatMonthLabel(currentMonthKey)} Running Total
              </Text>
              <Text style={styles.summaryAmount}>{formatINR(monthTotal)}</Text>
            </View>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="wallet-outline" size={24} color={Colors.textInverse} />
            </View>
          </View>

          <View style={styles.summaryBottomRow}>
            <View style={styles.summaryPill}>
              <Ionicons name="checkmark-circle" size={14} color="#A7F3D0" />
              <Text style={styles.summaryPillText}>
                {todayStats.deliveredCount} Delivered
              </Text>
            </View>
            <View style={styles.summaryPill}>
              <Ionicons name="close-circle" size={14} color="#FECACA" />
              <Text style={styles.summaryPillText}>
                {todayStats.skippedCount} Skipped
              </Text>
            </View>
            <View style={styles.summaryLink}>
              <Text style={styles.summaryLinkText}>Bills</Text>
              <Ionicons name="chevron-forward" size={14} color="#CCFBF1" />
            </View>
          </View>
        </Pressable>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Today’s Deliveries ({todayStats.loggedCount}/{todayStats.total})
          </Text>
          {activeServices.length > 0 && hasPendingServices ? (
            <Pressable
              onPress={handleMarkAllDelivered}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Mark all unlogged services as delivered"
            >
              <Text style={styles.markAllText}>Mark pending done</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Service Cards or Empty State */}
        {activeServices.length === 0 ? (
          <EmptyState
            icon="basket-outline"
            title="No active services"
            description="Add daily recurring deliveries like Milk, 20L Water Jars, Tiffin, or Newspaper to start tracking."
            actionLabel="Add Service"
            onAction={() => router.push('/(tabs)/services')}
          />
        ) : (
          <View style={styles.cardsList}>
            {activeServices.map((service) => (
              <TodayServiceCard
                key={service.id}
                service={service}
                log={getLog(service.id, todayKey)}
                onSetQty={(qty) => setLog(service.id, todayKey, qty)}
                onEditDetails={() => setEditingService(service)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <DayLogModal
        visible={editingService !== null}
        service={editingService}
        dateKey={todayKey}
        existingLog={editingService ? getLog(editingService.id, todayKey) : undefined}
        onClose={() => setEditingService(null)}
        onSave={(qty, note) => {
          if (editingService) {
            setLog(editingService.id, todayKey, qty, note);
          }
        }}
        onClear={() => {
          if (editingService) {
            clearLog(editingService.id, todayKey);
          }
        }}
      />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandTag: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  weekday: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 2,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 1,
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    ...Shadow.card,
  },
  manageBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.skippedBorder,
    padding: Spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.danger,
  },
  summaryCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadow.floating,
  },
  summaryCardPressed: {
    backgroundColor: Colors.primaryDark,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#CCFBF1',
  },
  summaryAmount: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.textInverse,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  summaryIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  summaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  summaryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  summaryLink: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  summaryLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#CCFBF1',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  markAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  cardsList: {
    gap: Spacing.md,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
