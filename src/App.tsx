import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import CustomerForm from './pages/CustomerForm';
import Billing from './pages/Billing';
import Invoice from './pages/Invoice';
import Sales from './pages/Sales';
import SalesDetail from './pages/SalesDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/edit/:id" element={<ProductForm />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/new" element={<CustomerForm />} />
          <Route path="/customers/edit/:id" element={<CustomerForm />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/billing/invoice/:id" element={<Invoice />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/sales/:id" element={<SalesDetail />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
