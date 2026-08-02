import axiosClient from './axiosClient';

export const getPaymentByOrder = (orderId) =>
  axiosClient.get(`/api/payments/order/${orderId}`).then((r) => r.data);

export const confirmPayment = (paymentId, payload) =>
  axiosClient.post(`/api/payments/${paymentId}/confirm`, payload).then((r) => r.data);

export const getPaymentById = (id) =>
  axiosClient.get(`/api/payments/${id}`).then((r) => r.data);
