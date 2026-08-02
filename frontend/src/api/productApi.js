import axiosClient from './axiosClient';

export const getAllProducts = () =>
  axiosClient.get('/api/products').then((r) => r.data);

export const getProductById = (id) =>
  axiosClient.get(`/api/products/${id}`).then((r) => r.data);

export const getProductsByCategory = (category) =>
  axiosClient.get(`/api/products/category/${category}`).then((r) => r.data);

export const getProductsByWeaver = (weaverId) =>
  axiosClient.get(`/api/products/weaver/${weaverId}`).then((r) => r.data);

export const createProduct = (payload) =>
  axiosClient.post('/api/products', payload).then((r) => r.data);

export const updateProduct = (id, payload) =>
  axiosClient.put(`/api/products/${id}`, payload).then((r) => r.data);

export const deleteProduct = (id) =>
  axiosClient.delete(`/api/products/${id}`).then((r) => r.data);
