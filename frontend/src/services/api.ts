import axios from 'axios';
import {
  QueryAnalyzeResponse,
  HistoryItem,
  NormalizeResponse,
  ReportItem,
  DashboardSummary,
  User
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sqo_auth_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Auth
  register: async (data: { name: string; email: string; password: string }) => {
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await apiClient.post('/auth/login', data);
    return res.data;
  },
  getProfile: async (): Promise<User> => {
    const res = await apiClient.get('/auth/profile');
    return res.data;
  },

  // Query Analyzer
  analyzeQuery: async (query: string, saveHistory: boolean = true): Promise<QueryAnalyzeResponse> => {
    const res = await apiClient.post('/query/analyze', { query, save_history: saveHistory });
    return res.data;
  },
  getSampleQueries: async () => {
    const res = await apiClient.get('/query/samples');
    return res.data;
  },

  // History
  getHistory: async (params?: { search?: string; category?: string; query_type?: string }): Promise<HistoryItem[]> => {
    const res = await apiClient.get('/history', { params });
    return res.data;
  },
  getHistoryDetail: async (id: number): Promise<QueryAnalyzeResponse> => {
    const res = await apiClient.get(`/history/${id}`);
    return res.data;
  },
  deleteHistoryItem: async (id: number) => {
    const res = await apiClient.delete(`/history/${id}`);
    return res.data;
  },

  // Normalization
  checkNormalization: async (relation: string, functionalDependencies?: string): Promise<NormalizeResponse> => {
    const res = await apiClient.post('/normalize/check', {
      relation,
      functionalDependencies: functionalDependencies || undefined,
    });
    return res.data;
  },
  getNormalizationSamples: async () => {
    const res = await apiClient.get('/normalize/samples');
    return res.data;
  },

  // Reports
  generateReport: async (analysisData: any, queryHistoryId?: number, title?: string): Promise<ReportItem> => {
    const res = await apiClient.post('/report/generate', {
      analysisData,
      queryHistoryId,
      title: title || 'SQL Performance Audit Report',
    });
    return res.data;
  },
  getReports: async (): Promise<ReportItem[]> => {
    const res = await apiClient.get('/report');
    return res.data;
  },
  getReportDetail: async (id: number): Promise<ReportItem> => {
    const res = await apiClient.get(`/report/${id}`);
    return res.data;
  },

  // Analytics
  getAnalyticsSummary: async (): Promise<DashboardSummary> => {
    const res = await apiClient.get('/analytics/summary');
    return res.data;
  },
};
