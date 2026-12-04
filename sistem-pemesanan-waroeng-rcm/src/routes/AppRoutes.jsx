import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';

import HomePage from '../pages/public/HomePage';
import MenuPage from '../pages/public/MenuPage';
import MenuDetailPage from '../pages/public/MenuDetailPage';
import CartPage from '../pages/public/CartPage';
import CheckoutPage from '../pages/public/CheckoutPage';
import OrderStatusPage from '../pages/public/OrderStatusPage';
import AboutPage from '../pages/public/AboutPage';

import AdminLoginPage from '../pages/admin/AdminLoginPage';
import DashboardPage from '../pages/admin/DashboardPage';
import OrdersPage from '../pages/admin/OrdersPage';
import KitchenPage from '../pages/admin/KitchenPage';
import PosPage from '../pages/admin/PosPage';
import CashierPage from '../pages/admin/CashierPage';
import CashDrawerPage from '../pages/admin/CashDrawerPage';
import ProductsPage from '../pages/admin/ProductsPage';
import StockPage from '../pages/admin/StockPage';
import CategoriesPage from '../pages/admin/CategoriesPage';
import TablesPage from '../pages/admin/TablesPage';
import ReportsPage from '../pages/admin/ReportsPage';
import AuditLogPage from '../pages/admin/AuditLogPage';
import ProfilePage from '../pages/admin/ProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rute Publik Pelanggan */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/menu/:id" element={<MenuDetailPage />} />
        <Route path="/keranjang" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/status-pesanan" element={<OrderStatusPage />} />
        <Route path="/tentang-kami" element={<AboutPage />} />
      </Route>

      {/* Login Admin */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Rute Admin / Kasir (Terproteksi) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="pesanan" element={<OrdersPage />} />
        <Route path="dapur" element={<KitchenPage />} />
        <Route path="pos" element={<PosPage />} />
        <Route path="kasir" element={<CashierPage />} />
        <Route path="laci-kas" element={<CashDrawerPage />} />
        <Route path="menu" element={<ProductsPage />} />
        <Route path="stok" element={<StockPage />} />
        <Route path="kategori" element={<CategoriesPage />} />
        <Route path="meja" element={<TablesPage />} />
        <Route path="laporan" element={<ReportsPage />} />
        <Route path="audit" element={<AuditLogPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
