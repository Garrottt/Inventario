'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createMovement } from '@/lib/actions/movements'
import { getProductByBarcode } from '@/lib/actions/products'
import { BarcodeScanner } from '@/components/barcode-scanner'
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
import { ScanLine } from 'lucide-react'
import type { Product } from '@/types'

interface MovementFormProps {
  products: Product[]
}

export function MovementForm({ products }: MovementFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [productId, setProductId] = useState('')
  const [type, setType] = useState<string>('')
  const [showScanner, setShowScanner] = useState(false)

  function handleScan(code: string) {
    setShowScanner(false)
    startTransition(async () => {
      const product = await getProductByBarcode(code)
      if (product) {
        setProductId(product.id)
        toast.success(`Producto encontrado: ${product.name}`)
      } else {
        toast.error(`No se encontró producto con código ${code}`)
      }
    })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('product_id', productId)
    formData.set('type', type)

    startTransition(async () => {
      try {
        await createMovement(formData)
        toast.success('Movimiento registrado')
        router.push('/movements')
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error al registrar')
      }
    })
  }

  const selectedProduct = products.find((p) => p.id === productId)

  return (
    <>
      {showScanner && (
        <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label>Producto *</Label>
          <div className="flex gap-2">
            <Select value={productId} onValueChange={(v) => v && setProductId(v)}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Seleccioná un producto" />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} — stock: {p.stock}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setShowScanner(true)}
              title="Buscar por código de barras"
            >
              <ScanLine className="h-4 w-4" />
            </Button>
          </div>
          {selectedProduct && (
            <p className="text-xs text-muted-foreground">
              Stock actual: <strong>{selectedProduct.stock}</strong> | Mínimo: {selectedProduct.stock_min}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Tipo *</Label>
          <Select value={type} onValueChange={(v) => v && setType(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Tipo de movimiento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="entrada">Entrada (agrega stock)</SelectItem>
              <SelectItem value="salida">Salida (reduce stock)</SelectItem>
              <SelectItem value="ajuste">Ajuste (establece stock)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">
            {type === 'ajuste' ? 'Nuevo stock total' : 'Cantidad'} *
          </Label>
          <Input id="quantity" name="quantity" type="number" min="0" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reason">Razón / observaciones</Label>
          <Textarea id="reason" name="reason" rows={2} />
        </div>

        <div className="flex gap-3 pt-1">
          <Button type="submit" disabled={isPending || !productId || !type}>
            {isPending ? 'Registrando...' : 'Registrar movimiento'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
            Cancelar
          </Button>
        </div>
      </form>
    </>
  )
}
