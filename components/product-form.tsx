'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createProduct, updateProduct, deleteProduct } from '@/lib/actions/products'
import { BarcodeScanner } from '@/components/barcode-scanner'
import { ProductCameraDetector, type DetectedProduct } from '@/components/product-camera-detector'
import { BarcodeCameraDetector } from '@/components/barcode-camera-detector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { ScanLine, Trash2, Camera, ScanSearch } from 'lucide-react'
import type { Category, Product } from '@/types'

interface ProductFormProps {
  product?: Product
  categories: Category[]
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showScanner, setShowScanner] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [showBarcodeCamera, setShowBarcodeCamera] = useState(false)
  const [barcode, setBarcode] = useState(product?.barcode ?? '')
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('barcode', barcode)
    formData.set('category_id', categoryId)

    startTransition(async () => {
      try {
        if (product) {
          await updateProduct(product.id, formData)
          toast.success('Producto actualizado')
        } else {
          await createProduct(formData)
          toast.success('Producto creado')
          router.push('/products')
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error al guardar')
      }
    })
  }

  function handleDelete() {
    if (!product) return
    if (!confirm('¿Eliminar este producto?')) return
    startTransition(async () => {
      try {
        await deleteProduct(product.id)
        toast.success('Producto eliminado')
        router.push('/products')
      } catch {
        toast.error('Error al eliminar')
      }
    })
  }

  function handleDetect(detected: DetectedProduct) {
    setName(detected.name)
    setDescription(detected.description)
    if (detected.barcode) setBarcode(detected.barcode)
    setShowCamera(false)
    const parts = []
    if (detected.category_suggestion) parts.push(`Categoría sugerida: ${detected.category_suggestion}`)
    if (detected.barcode) parts.push(`Código: ${detected.barcode}`)
    toast.success(`Producto detectado${parts.length ? ` · ${parts.join(' · ')}` : ''}`, { duration: 5000 })
  }

  return (
    <>
      {showScanner && (
        <BarcodeScanner
          onScan={(code) => { setBarcode(code); setShowScanner(false) }}
          onClose={() => setShowScanner(false)}
        />
      )}
      {showCamera && (
        <ProductCameraDetector
          onDetect={handleDetect}
          onClose={() => setShowCamera(false)}
        />
      )}
      {showBarcodeCamera && (
        <BarcodeCameraDetector
          onDetect={(code) => { setBarcode(code); setShowBarcodeCamera(false) }}
          onClose={() => setShowBarcodeCamera(false)}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <div className="flex gap-2">
              <Input
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Nombre del producto"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setShowCamera(true)}
                title="Detectar con cámara"
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Categoría</Label>
            <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? '')}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Sin categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Sin categoría</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" name="sku" defaultValue={product?.sku ?? ''} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode">Código de barras</Label>
            <div className="flex gap-2">
              <Input
                id="barcode"
                name="barcode"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="Escaneá o ingresá manualmente"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setShowScanner(true)}
                title="Escanear código"
              >
                <ScanLine className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setShowBarcodeCamera(true)}
                title="Detectar código con IA"
              >
                <ScanSearch className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="price">Precio venta</Label>
            <Input id="price" name="price" type="number" step="0.01" min="0" defaultValue={product?.price ?? ''} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cost">Costo</Label>
            <Input id="cost" name="cost" type="number" step="0.01" min="0" defaultValue={product?.cost ?? ''} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock_min">Stock mínimo</Label>
            <Input id="stock_min" name="stock_min" type="number" min="0" defaultValue={product?.stock_min ?? 0} />
          </div>
        </div>

        {!product && (
          <div className="space-y-2">
            <Label htmlFor="stock">Stock inicial</Label>
            <Input id="stock" name="stock" type="number" min="0" defaultValue={0} />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="description">Descripción</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Guardando...' : product ? 'Actualizar' : 'Crear producto'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
            Cancelar
          </Button>
          {product && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={handleDelete}
              disabled={isPending}
              className="ml-auto"
              title="Eliminar producto"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>
    </>
  )
}
