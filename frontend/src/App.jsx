import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderDetailPage from './pages/OrderDetailPage';
import NotFoundPage from './pages/NotFoundPage';

import WeaverLayout from './pages/weaver/WeaverLayout';
import DashboardHome from './pages/weaver/DashboardHome';
import MyProductsPage from './pages/weaver/MyProductsPage';
import ProductFormPage from './pages/weaver/ProductFormPage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public storefront */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Buyer flows */}
        <Route path="/cart" element={<ProtectedRoute requireRole="BUYER"><CartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute requireRole="BUYER"><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute requireRole="BUYER"><OrderHistoryPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute requireRole="BUYER"><OrderDetailPage /></ProtectedRoute>} />

        {/* Weaver dashboard */}
        <Route path="/weaver" element={<ProtectedRoute requireRole="WEAVER"><WeaverLayout /></ProtectedRoute>}>
          <Route index element={<DashboardHome />} />
          <Route path="products" element={<MyProductsPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
