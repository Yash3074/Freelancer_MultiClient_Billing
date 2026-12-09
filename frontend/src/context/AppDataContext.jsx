import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { clientApi, invoiceApi, expenseApi } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadClients = useCallback(async () => {
    const data = await clientApi.getAll();
    setClients(data);
    return data;
  }, []);

  const loadInvoices = useCallback(async () => {
    const data = await invoiceApi.getAll();
    setInvoices(data);
    return data;
  }, []);

  const loadExpenses = useCallback(async () => {
    const data = await expenseApi.getAll();
    setExpenses(data);
    return data;
  }, []);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      await Promise.all([loadClients(), loadInvoices(), loadExpenses()]);
    } catch (err) {
      toast.error(err.message || 'Failed to sync workspace data.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, loadClients, loadInvoices, loadExpenses, toast]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    } else {
      setClients([]);
      setInvoices([]);
      setExpenses([]);
    }
  }, [isAuthenticated, refreshAll]);

  // Real-time Socket.IO connection for live multi-device updates
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const userId = user._id || user.id;
    if (!userId) return;

    const socket = io('/', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      socket.emit('join_user_room', userId);
    });

    socket.on('invoice:created', (newInv) => {
      loadInvoices();
      toast.info(`New invoice ${newInv?.invoiceNumber || ''} synced live.`);
    });

    socket.on('invoice:updated', () => {
      loadInvoices();
    });

    socket.on('expense:created', () => {
      loadExpenses();
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user, loadInvoices, loadExpenses, toast]);

  return (
    <AppDataContext.Provider
      value={{
        clients,
        invoices,
        expenses,
        loading,
        refreshAll,
        loadClients,
        loadInvoices,
        loadExpenses,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
