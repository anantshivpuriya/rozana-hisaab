import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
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
import { getCategoryMeta } from '../../constants/categories';
import { Colors, Radius, Shadow, Spacing } from '../../constants/theme';
import { useData } from '../../context/DataContext';
import { calculateMonthlyBill, getDayStatus } from '../../utils/billing';
import {
  buildCalendarWeeks,
  formatMonthLabel,
  getCurrentMonthKey,
  getTodayKey,
  isFutureDate,
  isFutureMonth,
  shiftMonthKey,
  SHORT_WEEKDAY_LABELS,
} from '../../utils/date';
import { formatINR, formatQty, formatQtyWithUnit } from '../../utils/format';

export default function CalendarScreen() {
  const { services, logs, payments, getLog, setLog, clearLog } = useData();
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    services[0]?.id ?? null
  );
  const [monthKey, setMonthKey] = useState<string>(getCurrentMonthKey());
  const [activeDateKey, setActiveDateKey] = useState<string | null>(null);

  useEffect(() => {
    if (services.length === 0) {
      setSelectedServiceId(null);
      return;
    }
    const stillExists = services.some((s) => s.id === selectedServiceId);
    if (!stillExists) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId]
  );

  const weeks = useMemo(() => buildCalendarWeeks(monthKey), [monthKey]);
  const todayKey = getTodayKey();
  const currentMonthKey = getCurrentMonthKey();
  const canGoNext = !isFutureMonth(shiftMonthKey(monthKey, 1), currentMonthKey);

  const monthBill = useMemo(() => {
    if (!selectedService) return null;
    return calculateMonthlyBill(selectedService, logs, payments, monthKey);
  }, [selectedService, logs, payments, monthKey]);

  const monthNotes = useMemo(() => {
    if (!selectedService) return [];
    const prefix = `${monthKey}-`;
    return Object.values(logs)
      .filter(
        (l) =>
          l.serviceId === selectedService.id &&
          l.date.startsWith(prefix) &&
          Boolean(l.note)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [selectedService, logs, monthKey]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Calendar</Text>
          <Text style={styles.subtitle}>
            Tap any past or present date to log or edit quantity
          </Text>
        </View>

        {services.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No services to show"
            description="Add a recurring service first to view its monthly delivery calendar."
            actionLabel="Add Service"
            onAction={() => router.push('/(tabs)/services')}
          />
        ) : (
          <>
            {/* Service Pill Selector */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pillRow}
            >
              {services.map((svc) => {
                const selected = svc.id === selectedService?.id;
                const meta = getCategoryMeta(svc.category);
                return (
                  <Pressable
                    key={svc.id}
                    onPress={() => setSelectedServiceId(svc.id)}
                    style={[
                      styles.servicePill,
                      selected && styles.servicePillActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <MaterialCommunityIcons
                      name={meta.icon}
                      size={18}
                      color={selected ? Colors.textInverse : meta.color}
                    />
                    <Text
                      style={[
                        styles.servicePillText,
                        selected && styles.servicePillTextActive,
                      ]}
                    >
                      {svc.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Calendar Card */}
            <View style={styles.calendarCard}>
              {/* Month Switcher */}
              <View style={styles.monthBar}>
                <Pressable
                  onPress={() => setMonthKey((m) => shiftMonthKey(m, -1))}
                  style={({ pressed }) => [
                    styles.navBtn,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Previous month"
                >
                  <Ionicons name="chevron-back" size={20} color={Colors.text} />
                </Pressable>

                <Text style={styles.monthTitle}>
                  {formatMonthLabel(monthKey)}
                </Text>

                <Pressable
                  onPress={() => {
                    if (canGoNext) {
                      setMonthKey((m) => shiftMonthKey(m, 1));
                    }
                  }}
                  disabled={!canGoNext}
                  style={({ pressed }) => [
                    styles.navBtn,
                    !canGoNext && styles.navBtnDisabled,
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

              {/* Weekday Headers */}
              <View style={styles.weekdaysRow}>
                {SHORT_WEEKDAY_LABELS.map((label) => (
                  <Text key={label} style={styles.weekdayLabel}>
                    {label}
                  </Text>
                ))}
              </View>

              {/* Date Grid */}
              <View style={styles.grid}>
                {weeks.map((week, rowIdx) => (
                  <View key={`week-${rowIdx}`} style={styles.weekRow}>
                    {week.map((cell) => {
                      if (!cell.dateKey || !cell.day || !selectedService) {
                        return <View key={cell.key} style={styles.emptyCell} />;
                      }

                      const log = getLog(selectedService.id, cell.dateKey);
                      const status = getDayStatus(log, selectedService.defaultQty);
                      const future = isFutureDate(cell.dateKey, todayKey);
                      const isToday = cell.dateKey === todayKey;

                      const cellStyle =
                        status === 'default'
                          ? {
                              bg: Colors.deliveredBg,
                              border: Colors.deliveredBorder,
                              text: Colors.delivered,
                            }
                          : status === 'modified'
                          ? {
                              bg: Colors.modifiedBg,
                              border: Colors.modifiedBorder,
                              text: Colors.modified,
                            }
                          : status === 'skipped'
                          ? {
                              bg: Colors.skippedBg,
                              border: Colors.skippedBorder,
                              text: Colors.skipped,
                            }
                          : {
                              bg: future ? Colors.surface : Colors.unloggedBg,
                              border: future ? Colors.border : Colors.unloggedBorder,
                              text: future ? Colors.textMuted : Colors.text,
                            };

                      return (
                        <Pressable
                          key={cell.key}
                          disabled={future}
                          onPress={() => setActiveDateKey(cell.dateKey)}
                          style={({ pressed }) => [
                            styles.dayCell,
                            {
                              backgroundColor: cellStyle.bg,
                              borderColor: isToday
                                ? Colors.primary
                                : cellStyle.border,
                              borderWidth: isToday ? 2 : 1,
                              opacity: future ? 0.45 : 1,
                            },
                            pressed && !future && styles.dayCellPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`${cell.dateKey}, ${status}`}
                        >
                          <Text
                            style={[styles.dayNumber, { color: cellStyle.text }]}
                          >
                            {cell.day}
                          </Text>
                          {log ? (
                            <Text
                              style={[styles.dayQty, { color: cellStyle.text }]}
                              numberOfLines={1}
                            >
                              {log.qty === 0 ? 'Off' : formatQty(log.qty)}
                            </Text>
                          ) : (
                            <Text style={styles.dayQtyPlaceholder}> </Text>
                          )}
                          {log?.note ? <View style={styles.noteDot} /> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>

              {/* Color Legend */}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      {
                        backgroundColor: Colors.deliveredBg,
                        borderColor: Colors.delivered,
                      },
                    ]}
                  />
                  <Text style={styles.legendText}>Default</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      {
                        backgroundColor: Colors.modifiedBg,
                        borderColor: Colors.modified,
                      },
                    ]}
                  />
                  <Text style={styles.legendText}>Extra/Edited</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      {
                        backgroundColor: Colors.skippedBg,
                        borderColor: Colors.skipped,
                      },
                    ]}
                  />
                  <Text style={styles.legendText}>Skipped</Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      {
                        backgroundColor: Colors.unloggedBg,
                        borderColor: Colors.unloggedBorder,
                      },
                    ]}
                  />
                  <Text style={styles.legendText}>Unlogged</Text>
                </View>
              </View>
            </View>

            {/* Quick Month Snapshot */}
            {monthBill && selectedService ? (
              <View style={styles.snapshotCard}>
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotValue}>
                    {monthBill.deliveredDays}
                  </Text>
                  <Text style={styles.snapshotLabel}>Delivered</Text>
                </View>
                <View style={styles.snapshotDivider} />
                <View style={styles.snapshotItem}>
                  <Text
                    style={[
                      styles.snapshotValue,
                      monthBill.skippedDays > 0 && { color: Colors.skipped },
                    ]}
                  >
                    {monthBill.skippedDays}
                  </Text>
                  <Text style={styles.snapshotLabel}>Skipped</Text>
                </View>
                <View style={styles.snapshotDivider} />
                <View style={styles.snapshotItem}>
                  <Text style={styles.snapshotValue}>
                    {formatQtyWithUnit(monthBill.totalQty, selectedService.unit)}
                  </Text>
                  <Text style={styles.snapshotLabel}>Total Qty</Text>
                </View>
                <View style={styles.snapshotDivider} />
                <View style={styles.snapshotItem}>
                  <Text style={[styles.snapshotValue, { color: Colors.primaryDark }]}>
                    {formatINR(monthBill.totalAmount)}
                  </Text>
                  <Text style={styles.snapshotLabel}>Total</Text>
                </View>
              </View>
            ) : null}

            {/* Recent Notes for this Month */}
            {monthNotes.length > 0 && selectedService ? (
              <View style={styles.notesCard}>
                <Text style={styles.notesTitle}>Notes in {formatMonthLabel(monthKey)}</Text>
                {monthNotes.map((entry) => (
                  <Pressable
                    key={entry.date}
                    onPress={() => setActiveDateKey(entry.date)}
                    style={styles.noteRow}
                  >
                    <View style={styles.noteDateBadge}>
                      <Text style={styles.noteDateText}>
                        {entry.date.slice(8, 10)}
                      </Text>
                    </View>
                    <View style={styles.noteContent}>
                      <Text style={styles.noteText}>{entry.note}</Text>
                      <Text style={styles.noteMeta}>
                        {entry.qty === 0
                          ? 'Skipped'
                          : formatQtyWithUnit(entry.qty, selectedService.unit)}
                      </Text>
                    </View>
                    <Ionicons
                      name="pencil-outline"
                      size={16}
                      color={Colors.textMuted}
                    />
                  </Pressable>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <DayLogModal
        visible={activeDateKey !== null && selectedService !== null}
        service={selectedService}
        dateKey={activeDateKey}
        existingLog={
          selectedService && activeDateKey
            ? getLog(selectedService.id, activeDateKey)
            : undefined
        }
        onClose={() => setActiveDateKey(null)}
        onSave={(qty, note) => {
          if (selectedService && activeDateKey) {
            setLog(selectedService.id, activeDateKey, qty, note);
          }
        }}
        onClear={() => {
          if (selectedService && activeDateKey) {
            clearLog(selectedService.id, activeDateKey);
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
  pillRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  servicePillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  servicePillText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  servicePillTextActive: {
    color: Colors.textInverse,
  },
  calendarCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadow.card,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  weekdaysRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  grid: {
    gap: 6,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 6,
  },
  emptyCell: {
    flex: 1,
    height: 50,
  },
  dayCell: {
    flex: 1,
    height: 50,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayCellPressed: {
    transform: [{ scale: 0.94 }],
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  dayQty: {
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  dayQtyPlaceholder: {
    fontSize: 10,
    marginTop: 1,
  },
  noteDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.primaryDark,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  snapshotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    ...Shadow.card,
  },
  snapshotItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 2,
  },
  snapshotDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  snapshotValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  snapshotLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  notesCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadow.card,
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 2,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  noteDateBadge: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteDateText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  noteContent: {
    flex: 1,
  },
  noteText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  noteMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
