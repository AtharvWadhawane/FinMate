import api from './api';

export const getTransactionStats = async () => {
  const response = await api.get('/transactions/stats');
  return response.data;
};

export const getRecentTransactions = async () => {
  const response = await api.get('/transactions?limit=5');
  return response.data;
};