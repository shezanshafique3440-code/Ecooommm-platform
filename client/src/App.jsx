import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import SellerLayout from './layouts/SellerLayout';
import { useAuth } from './lib/auth';

import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductReviews from './pages/ProductReviews';
import Storehouse from './pages/Storehouse';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import { PackagesPage, PurchasePackagesPage } from './pages/Packages';
import Login from './pages/Login';
import Placeholder from './pages/Placeholder';

/** Sends signed-out visitors to the login screen, remembering where they were. */
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-ink-line border-t-brand-500" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

/** Screens still waiting on their reference design. */
const PENDING = [
  ['/traffic', 'Traffic Packages', '/api/packages/traffic'],
  ['/traffic/purchases', 'Purchase Traffic', '/api/packages/traffic'],
  ['/affiliate', 'Affiliate System', null],
  ['/withdraw', 'Money Withdraw', '/api/finance/withdraws'],
  ['/conversations', 'Conversations', '/api/support/conversations'],
  ['/shop-setting', 'Shop Setting', '/api/shop'],
  ['/refunds', 'Received Refund Request', '/api/support/refunds'],
  ['/commissions', 'Commission History', '/api/finance/commissions'],
  ['/queries', 'Product Queries', '/api/support/queries'],
  ['/tickets', 'Support Ticket', '/api/support/tickets'],
  ['/files', 'Uploaded Files', '/api/support/files'],
  ['/transaction-password', 'Transaction Password', '/api/shop/transaction-password'],
];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RequireAuth>
            <SellerLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/reviews" element={<ProductReviews />} />
        <Route path="storehouse" element={<Storehouse />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetails />} />
        <Route path="packages" element={<PackagesPage />} />
        <Route path="packages/purchases" element={<PurchasePackagesPage />} />

        {PENDING.map(([path, title, endpoint]) => (
          <Route key={path} path={path.slice(1)} element={<Placeholder title={title} endpoint={endpoint} />} />
        ))}

        <Route path="*" element={<Placeholder title="Page not found" summary="That screen does not exist in the seller panel." />} />
      </Route>
    </Routes>
  );
}
