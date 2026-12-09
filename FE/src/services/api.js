import axios from 'axios';

const TOKEN_KEY = 'taxpulse_token';
const USER_KEY = 'taxpulse_user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Shared Axios instance configured for both Vite proxy (dev) and Express static build (prod)
const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
});

// Attach JWT token automatically on every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API errors and handle expired JWT sessions globally
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new Error('Cannot connect to TaxPulse backend. Make sure the Express server is running on port 5000.')
      );
    }

    const { status, data } = error.response;
    if (status === 401) {
      clearSession();
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }

    const message = data?.message || `Request failed with status ${status}`;
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: async (email, password) => {
    const res = await apiClient.post('/auth/login', { email, password });
    if (res.token) {
      setToken(res.token);
      setStoredUser(res.user);
    }
    return res;
  },

  register: async (payload) => {
    const res = await apiClient.post('/auth/register', payload);
    if (res.token) {
      setToken(res.token);
      setStoredUser(res.user);
    }
    return res;
  },

  getMe: async () => {
    const res = await apiClient.get('/auth/me');
    if (res.user) setStoredUser(res.user);
    return res.user;
  },

  updateProfile: async (payload) => {
    const res = await apiClient.put('/auth/profile', payload);
    if (res.user) setStoredUser(res.user);
    return res.user;
  },

  uploadLogo: async (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    const res = await apiClient.post('/auth/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res;
  },

  logout: () => {
    clearSession();
  },
};

export const clientApi = {
  getAll: async () => {
    const res = await apiClient.get('/clients');
    return res.clients || [];
  },

  getById: async (id) => {
    const res = await apiClient.get(`/clients/${id}`);
    return res.client;
  },

  create: async (payload) => {
    const res = await apiClient.post('/clients', payload);
    return res.client;
  },

  update: async (id, payload) => {
    const res = await apiClient.put(`/clients/${id}`, payload);
    return res.client;
  },

  delete: async (id) => {
    return await apiClient.delete(`/clients/${id}`);
  },
};

export const invoiceApi = {
  getAll: async (filters = {}) => {
    const res = await apiClient.get('/invoices', { params: filters });
    return res.invoices || [];
  },

  getById: async (id) => {
    return await apiClient.get(`/invoices/${id}`);
  },

  create: async (payload) => {
    const res = await apiClient.post('/invoices', payload);
    return res.invoice;
  },

  updateStatus: async (id, status, amountPaid) => {
    const res = await apiClient.patch(`/invoices/${id}/payment`, { status, amountPaid });
    return res.invoice;
  },

  delete: async (id) => {
    return await apiClient.delete(`/invoices/${id}`);
  },

  getPublic: async (token) => {
    return await apiClient.get(`/invoices/public/${token}`);
  },
};

export const expenseApi = {
  getAll: async (category = '') => {
    const params = category ? { category } : {};
    const res = await apiClient.get('/expenses', { params });
    return res.expenses || [];
  },

  create: async (formData) => {
    const res = await apiClient.post('/expenses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.expense;
  },

  update: async (id, formData) => {
    const res = await apiClient.put(`/expenses/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.expense;
  },

  delete: async (id) => {
    return await apiClient.delete(`/expenses/${id}`);
  },

  getSummary: async () => {
    return await apiClient.get('/expenses/summary');
  },
};

export const taxApi = {
  getDashboard: async (cashPercent = 0) => {
    return await apiClient.get('/tax/dashboard', { params: { cashPercent } });
  },
};

export const aiApi = {
  categorizeExpense: async (description) => {
    return await apiClient.post('/ai/categorize-expense', { description });
  },

  predictClientRisk: async (clientId) => {
    return await apiClient.get(`/ai/client-risk/${clientId}`);
  },
};

export default apiClient;
