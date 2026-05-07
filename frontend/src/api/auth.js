import { apiClient } from './client';

const BASE_URL = import.meta.env.VITE_API_URL;

export const login = async (email, password) => {
  const res = await fetch(`${BASE_URL}/api/auth/local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: email, password })
  });
  if (!res.ok) throw await res.json();
  const data = await res.json();
  localStorage.setItem('jwt', data.jwt);
  return data.user;
};

export const register = async (username, email, password) => {
  const res = await fetch(`${BASE_URL}/api/auth/local/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  if (!res.ok) throw await res.json();
  const data = await res.json();
  localStorage.setItem('jwt', data.jwt);
  return data.user;
};

export const logout = () => {
  localStorage.removeItem('jwt');
};

export const getMe = () => apiClient.get('/api/users/me');

