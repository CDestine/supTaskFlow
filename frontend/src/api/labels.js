import { apiClient } from './client';

export const getLabels = () =>
  apiClient.get('/api/labels');
