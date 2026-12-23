import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { ServiceBadge } from '../../components/ServiceBadge';
import { ServiceFormModal } from '../../components/ServiceFormModal';
import { Colors, Radius, Shadow, Spacing } from '../../constants/theme';
import { useData } from '../../context/DataContext';
import type { Service, ServiceFormValues } from '../../types';
import { formatINR, formatQtyWithUnit } from '../../utils/format';

export default function ServicesScreen() {
  const { services, addService, updateService, deleteService } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const openAdd = () => {
    setEditingService(null);
    setModalVisible(true);
  };

  const openEdit = (service: Service) => {
    setEditingService(service);
    setModalVisible(true);
  };

  const handleSubmit = (values: ServiceFormValues) => {
    if (editingService) {
      updateService(editingService.id, values);
    } else {
      addService(values);
    }
  };

  const confirmDelete = (service: Service) => {
    Alert.alert(
      `Delete "${service.name}"?`,
      'This will permanently remove this service along with all its delivery logs and monthly bill history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteService(service.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Services</Text>
            <Text style={styles.subtitle}>
              Manage your daily recurring household deliveries
            </Text>
          </View>
          <Pressable
            onPress={openAdd}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Add new service"
          >
            <Ionicons name="add" size={20} color={Colors.textInverse} />
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>

        {services.length === 0 ? (
          <EmptyState
            icon="grid-outline"
            title="No services added"
            description="Tap Add to track Milk, 20L Water Jars, Tiffin, Newspaper, or any recurring delivery."
            actionLabel="Add Service"
            onAction={openAdd}
          />
        ) : (
          <View style={styles.list}>
            {services.map((service) => (
              <View
                key={service.id}
                style={[styles.card, !service.isActive && styles.cardPaused]}
              >
                <View style={styles.cardTop}>
                  <ServiceBadge category={service.category} size={48} />
                  <View style={styles.infoBlock}>
                    <View style={styles.nameRow}>
                      <Text style={styles.serviceName} numberOfLines={1}>
                        {service.name}
                      </Text>
                      {!service.isActive ? (
                        <View style={styles.pausedBadge}>
                          <Text style={styles.pausedBadgeText}>Paused</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.serviceMeta}>
                      Default: {formatQtyWithUnit(service.defaultQty, service.unit)} / day
                    </Text>
                    <Text style={styles.rateTag}>
                      {formatINR(service.rate)} per {service.unit}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Pressable
                    onPress={() => openEdit(service)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.editBtn,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${service.name}`}
                  >
                    <Ionicons
                      name="pencil-outline"
                      size={16}
                      color={Colors.primaryDark}
                    />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => confirmDelete(service)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.deleteBtn,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${service.name}`}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={Colors.danger}
                    />
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Helpful Tip Card */}
        <View style={styles.tipCard}>
          <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
          <Text style={styles.tipText}>
            All services, daily logs, and monthly bills are saved offline on your
            phone. No internet or login required.
          </Text>
        </View>
      </ScrollView>

      <ServiceFormModal
        visible={modalVisible}
        initialService={editingService}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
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
    gap: Spacing.md,
  },
  headerText: {
    flex: 1,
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: Radius.pill,
    ...Shadow.card,
  },
  addBtnText: {
    color: Colors.textInverse,
    fontSize: 15,
    fontWeight: '700',
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.card,
  },
  cardPaused: {
    opacity: 0.72,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  infoBlock: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    flexShrink: 1,
  },
  pausedBadge: {
    backgroundColor: Colors.unpaidBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  pausedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.unpaid,
  },
  serviceMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  rateTag: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  cardFooter: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  editBtn: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primaryLight,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  deleteBtn: {
    backgroundColor: Colors.dangerBg,
    borderColor: Colors.skippedBorder,
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.danger,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    padding: Spacing.lg,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.primaryDark,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
