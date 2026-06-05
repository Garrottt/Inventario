'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/types'

export async function getProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name, description, created_at)')
    .eq('active', true)
    .order('name')

  if (error) throw new Error(error.message)
  return data as Product[]
}

export async function getProductById(id: string): Promise<Product | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name, description, created_at)')
    .eq('id', id)
    .single()

  if (error) return null
  return data as Product
}

export async function getProductByBarcode(barcode: string): Promise<Product | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name, description, created_at)')
    .eq('barcode', barcode)
    .eq('active', true)
    .single()

  if (error) return null
  return data as Product
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autorizado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Sin permisos')

  const product = {
    name: formData.get('name') as string,
    sku: (formData.get('sku') as string) || null,
    barcode: (formData.get('barcode') as string) || null,
    description: (formData.get('description') as string) || null,
    category_id: (formData.get('category_id') as string) || null,
    price: formData.get('price') ? Number(formData.get('price')) : null,
    cost: formData.get('cost') ? Number(formData.get('cost')) : null,
    stock: Number(formData.get('stock') || 0),
    stock_min: Number(formData.get('stock_min') || 0),
  }

  const { error } = await supabase.from('products').insert(product)
  if (error) throw new Error(error.message)

  revalidatePath('/products')
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autorizado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Sin permisos')

  const product = {
    name: formData.get('name') as string,
    sku: (formData.get('sku') as string) || null,
    barcode: (formData.get('barcode') as string) || null,
    description: (formData.get('description') as string) || null,
    category_id: (formData.get('category_id') as string) || null,
    price: formData.get('price') ? Number(formData.get('price')) : null,
    cost: formData.get('cost') ? Number(formData.get('cost')) : null,
    stock_min: Number(formData.get('stock_min') || 0),
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase.from('products').update(product).eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/products')
  revalidatePath(`/products/${id}`)
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autorizado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Sin permisos')

  const { error } = await supabase
    .from('products')
    .update({ active: false, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/products')
}
