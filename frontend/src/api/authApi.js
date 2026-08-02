import axiosClient from './axiosClient';

export const registerUser = (payload) =>
  axiosClient.post('/api/users/auth/register', payload).then((r) => r.data);

export const loginUser = (payload) =>
  axiosClient.post('/api/users/auth/login', payload).then((r) => r.data);

export const getMyProfile = () =>
  axiosClient.get('/api/users/me').then((r) => r.data);
