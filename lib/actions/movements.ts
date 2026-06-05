'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { InventoryMovement } from '@/types'

export async function getMovements(productId?: string): Promise<InventoryMovement[]> {
  const supabase = await createClient()
  let query = supabase
    .from('inventory_movements')
    .select(`
      *,
      product:products(id, name, sku, barcode),
      supplier:suppliers(id, name),
      profile:profiles(id, full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(200)

  if (productId) query = query.eq('product_id', productId)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data as InventoryMovement[]
}

export async function createMovement(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autorizado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'viewer') throw new Error('Sin permisos')

  const productId = formData.get('product_id') as string
  const type = formData.get('type') as string
  const quantity = Number(formData.get('quantity'))
  const reason = (formData.get('reason') as string) || null
  const supplierId = (formData.get('supplier_id') as string) || null

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .single()

  if (productError || !product) throw new Error('Producto no encontrado')

  const stockBefore = product.stock
  let stockAfter: number

  if (type === 'entrada') {
    stockAfter = stockBefore + quantity
  } else if (type === 'salida') {
    if (quantity > stockBefore) throw new Error('Stock insuficiente')
    stockAfter = stockBefore - quantity
  } else {
    stockAfter = quantity
  }

  const { error } = await supabase.from('inventory_movements').insert({
    product_id: productId,
    type,
    quantity,
    stock_before: stockBefore,
    stock_after: stockAfter,
    reason,
    supplier_id: supplierId || null,
    user_id: user.id,
  })

  if (error) throw new Error(error.message)

  revalidatePath('/movements')
  revalidatePath('/products')
  revalidatePath('/')
}
