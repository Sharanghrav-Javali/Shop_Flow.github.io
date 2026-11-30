export interface Product {
  id: number;
  name: string;
  sku?: string | null;
  category?: string | null;
  price: number;
  stock: number;
  low_stock_threshold?: number | null;
}

export interface Customer {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface BillSummary {
  id: number;
  bill_number: string;
  customer_name: string;
  item_count?: number;
  subtotal: number;
  gst_rate: number;
  gst_amount: number;
  total: number;
  created_at: string;
}

export interface BillItem {
  id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  amount: number;
}

export interface BillDetail extends BillSummary {
  customer: Customer | null;
  items: BillItem[];
}

export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  totalSales: number;
  totalBills: number;
  totalCustomers: number;
  recentBills: BillSummary[];
  lowStock: Product[];
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Request failed';
}
