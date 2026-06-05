export type Role = 'admin' | 'employee' | 'viewer'

export type MovementType = 'entrada' | 'salida' | 'ajuste'

export interface Profile {
  id: string
  full_name: string | null
  role: Role
  created_at: string
}

export interface Category {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  sku: string | null
  barcode: string | null
  description: string | null
  category_id: string | null
  price: number | null
  cost: number | null
  stock: number
  stock_min: number
  image_url: string | null
  active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Supplier {
  id: string
  name: string
  contact: string | null
  phone: string | null
  email: string | null
  created_at: string
}

export interface InventoryMovement {
  id: string
  product_id: string
  type: MovementType
  quantity: number
  stock_before: number
  stock_after: number
  reason: string | null
  supplier_id: string | null
  user_id: string
  created_at: string
  product?: Product
  supplier?: Supplier
  profile?: Profile
}
