import axiosClient from './axiosClient';

export const createOrder = (payload) =>
  axiosClient.post('/api/orders', payload).then((r) => r.data);

export const getOrderById = (id) =>
  axiosClient.get(`/api/orders/${id}`).then((r) => r.data);

export const getOrdersByBuyer = (buyerId) =>
  axiosClient.get(`/api/orders/buyer/${buyerId}`).then((r) => r.data);
