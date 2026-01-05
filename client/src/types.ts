export type LoginResponse = {
  token: string;
  role: string;
  email: string;
  name: string;
};

export type Item = {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  quantity: number;
  quantityRental?: number;
  rentalPriceDaily?: number;
  isRentable?: boolean;
  isReturnable?: boolean;
};

export type Employee = {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'CASHIER';
  is_active: boolean;
  created_at: string;
};

export type Rental = {
  id: string;
  item_name: string;
  customer_name: string;
  customer_phone: string;
  rental_start: string;
  due_date: string;
  returned_date: string | null;
  daily_rate: number;
  late_fee: number;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
};

export type ReturnRequest = {
  id: string;
  item_name: string;
  sale_id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string;
  refund_amount: number;
  requested_at: string;
};

export type Sale = {
  id: string;
  total: number;
  tax: number;
  discount: number;
  created_at: string;
  items: number;
};
