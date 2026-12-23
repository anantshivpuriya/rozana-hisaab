import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createSeedServices, STORAGE_KEY } from '../constants/seed';
import type {
  DeliveryLog,
  PaymentRecord,
  PersistedAppData,
  Service,
  ServiceFormValues,
} from '../types';
import {
  generateId,
  makeLogKey,
  makePaymentKey,
  round2,
} from '../utils/format';

interface DataContextValue {
  isHydrated: boolean;
  storageError: string | null;
  services: Service[];
  activeServices: Service[];
  logs: Record<string, DeliveryLog>;
  payments: Record<string, PaymentRecord>;

  // Service CRUD
  addService: (values: ServiceFormValues) => Service;
  updateService: (id: string, values: ServiceFormValues) => void;
  deleteService: (id: string) => void;

  // Delivery logs
  getLog: (serviceId: string, dateKey: string) => DeliveryLog | undefined;
  setLog: (serviceId: string, dateKey: string, qty: number, note?: string) => void;
  clearLog: (serviceId: string, dateKey: string) => void;

  // Payment tracking
  isMonthPaid: (serviceId: string, monthKey: string) => boolean;
  toggleMonthPaid: (serviceId: string, monthKey: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

const EMPTY_DATA: PersistedAppData = {
  services: [],
  logs: {},
  payments: {},
  seeded: false,
};

function isValidPersistedData(value: unknown): value is PersistedAppData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.services) &&
    candidate.logs !== null &&
    typeof candidate.logs === 'object' &&
    candidate.payments !== null &&
    typeof candidate.payments === 'object'
  );
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedAppData>(EMPTY_DATA);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());

  const persist = useCallback((next: PersistedAppData) => {
    writeChainRef.current = writeChainRef.current
      .then(async () => {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setStorageError(null);
      })
      .catch(() => {
        setStorageError('Unable to save changes locally. Please check device storage.');
      });
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) return;

        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isValidPersistedData(parsed)) {
            if (!parsed.seeded && parsed.services.length === 0) {
              const seededData: PersistedAppData = {
                ...parsed,
                services: createSeedServices(),
                seeded: true,
              };
              setData(seededData);
              persist(seededData);
            } else {
              setData({ ...parsed, seeded: true });
            }
            setIsHydrated(true);
            return;
          }
        }

        // First launch: pre-load Milk & RO Water Jar
        const initial: PersistedAppData = {
          services: createSeedServices(),
          logs: {},
          payments: {},
          seeded: true,
        };
        setData(initial);
        persist(initial);
      } catch {
        if (!mounted) return;
        const fallback: PersistedAppData = {
          services: createSeedServices(),
          logs: {},
          payments: {},
          seeded: true,
        };
        setData(fallback);
        setStorageError('Local data could not be loaded. Started with default services.');
      } finally {
        if (mounted) {
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [persist]);

  const updateData = useCallback(
    (updater: (prev: PersistedAppData) => PersistedAppData) => {
      setData((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const addService = useCallback(
    (values: ServiceFormValues): Service => {
      const newService: Service = {
        id: generateId('svc'),
        name: values.name.trim(),
        category: values.category,
        unit: values.unit,
        rate: round2(Math.max(0.01, values.rate)),
        defaultQty: round2(Math.max(0.01, values.defaultQty)),
        isActive: values.isActive ?? true,
        createdAt: new Date().toISOString(),
      };
      updateData((prev) => ({
        ...prev,
        services: [...prev.services, newService],
      }));
      return newService;
    },
    [updateData]
  );

  const updateService = useCallback(
    (id: string, values: ServiceFormValues) => {
      updateData((prev) => ({
        ...prev,
        services: prev.services.map((svc) =>
          svc.id === id
            ? {
                ...svc,
                name: values.name.trim(),
                category: values.category,
                unit: values.unit,
                rate: round2(Math.max(0.01, values.rate)),
                defaultQty: round2(Math.max(0.01, values.defaultQty)),
                isActive: values.isActive ?? svc.isActive,
              }
            : svc
        ),
      }));
    },
    [updateData]
  );

  const deleteService = useCallback(
    (id: string) => {
      updateData((prev) => {
        const nextLogs: Record<string, DeliveryLog> = {};
        for (const [key, log] of Object.entries(prev.logs)) {
          if (log.serviceId !== id) nextLogs[key] = log;
        }
        const nextPayments: Record<string, PaymentRecord> = {};
        for (const [key, payment] of Object.entries(prev.payments)) {
          if (payment.serviceId !== id) nextPayments[key] = payment;
        }
        return {
          ...prev,
          services: prev.services.filter((svc) => svc.id !== id),
          logs: nextLogs,
          payments: nextPayments,
        };
      });
    },
    [updateData]
  );

  const getLog = useCallback(
    (serviceId: string, dateKey: string): DeliveryLog | undefined => {
      return data.logs[makeLogKey(serviceId, dateKey)];
    },
    [data.logs]
  );

  const setLog = useCallback(
    (serviceId: string, dateKey: string, qty: number, note?: string) => {
      const safeQty = round2(Math.max(0, qty));
      const key = makeLogKey(serviceId, dateKey);
      const trimmedNote = note?.trim();

      updateData((prev) => {
        const existing = prev.logs[key];
        const nextNote =
          note !== undefined ? (trimmedNote || undefined) : existing?.note;

        const nextLog: DeliveryLog = {
          serviceId,
          date: dateKey,
          qty: safeQty,
          ...(nextNote ? { note: nextNote } : {}),
          updatedAt: new Date().toISOString(),
        };

        return {
          ...prev,
          logs: {
            ...prev.logs,
            [key]: nextLog,
          },
        };
      });
    },
    [updateData]
  );

  const clearLog = useCallback(
    (serviceId: string, dateKey: string) => {
      const key = makeLogKey(serviceId, dateKey);
      updateData((prev) => {
        if (!(key in prev.logs)) return prev;
        const nextLogs = { ...prev.logs };
        delete nextLogs[key];
        return {
          ...prev,
          logs: nextLogs,
        };
      });
    },
    [updateData]
  );

  const isMonthPaid = useCallback(
    (serviceId: string, monthKey: string): boolean => {
      return data.payments[makePaymentKey(serviceId, monthKey)]?.isPaid ?? false;
    },
    [data.payments]
  );

  const toggleMonthPaid = useCallback(
    (serviceId: string, monthKey: string) => {
      const key = makePaymentKey(serviceId, monthKey);
      updateData((prev) => {
        const currentPaid = prev.payments[key]?.isPaid ?? false;
        const nextPaid = !currentPaid;
        return {
          ...prev,
          payments: {
            ...prev.payments,
            [key]: {
              serviceId,
              monthKey,
              isPaid: nextPaid,
              paidAt: nextPaid ? new Date().toISOString() : undefined,
            },
          },
        };
      });
    },
    [updateData]
  );

  const activeServices = useMemo(
    () => data.services.filter((s) => s.isActive),
    [data.services]
  );

  const value = useMemo<DataContextValue>(
    () => ({
      isHydrated,
      storageError,
      services: data.services,
      activeServices,
      logs: data.logs,
      payments: data.payments,
      addService,
      updateService,
      deleteService,
      getLog,
      setLog,
      clearLog,
      isMonthPaid,
      toggleMonthPaid,
    }),
    [
      isHydrated,
      storageError,
      data.services,
      activeServices,
      data.logs,
      data.payments,
      addService,
      updateService,
      deleteService,
      getLog,
      setLog,
      clearLog,
      isMonthPaid,
      toggleMonthPaid,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside <DataProvider>');
  }
  return ctx;
}
