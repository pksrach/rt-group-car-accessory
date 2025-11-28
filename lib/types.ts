// Product types
export type ProductType = "tire" | "accessory"
export type TireType = "summer" | "winter" | "all-season"

export interface Product {
  id: string
  product_type: ProductType
  name: string
  brand_name: string
  origin_country: string
  product_code: string
  description: string | null
  unit_price: number
  status: string
  created_at: string
  updated_at: string
}

export interface TireDetails {
  id: string
  product_id: string
  tire_size: string | null
  tire_type: TireType | null
  tread_depth: number | null
  load_rating: string | null
  speed_rating: string | null
}

export interface Inventory {
  id: string
  product_id: string
  quantity_in_stock: number
  quantity_reserved: number
  quantity_available: number
  min_threshold: number
  last_restock_date: string | null
}

export interface Supplier {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  country: string | null
  status: string
  created_at: string
}

export interface Service {
  id: string
  service_name: string
  service_code: string
  service_type: string | null
  description: string | null
  base_price: number
  duration_minutes: number | null
  status: string
  created_at: string
}

export interface Customer {
  id: string
  customer_type: "general" | "mechanic"
  name: string
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  country: string | null
  vehicle_info: string | null
  status: string
  created_at: string
}

export interface Invoice {
  id: string
  invoice_number: string
  customer_id: string | null
  invoice_date: string
  invoice_type: "sale" | "service" | "mixed"
  subtotal: number
  tax: number
  discount: number
  total_amount: number
  payment_status: string
  payment_method: string | null
  notes: string | null
  created_by: string
  created_at: string
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  item_type: "product" | "service"
  product_id: string | null
  service_id: string | null
  quantity: number
  unit_price: number
  line_total: number
}

export interface User {
  id: string
  email: string
  full_name: string
  role: "admin" | "staff" | "viewer"
  status: string
  created_at: string
}
