import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductById } from '@/lib/actions/products'
import { getMovements } from '@/lib/actions/movements'
import { getCategories } from '@/lib/actions/categories'
import { getCurrentProfile } from '@/lib/actions/users'
import { ProductForm } from '@/components/product-form'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params
  const [product, profile, categories, movements] = await Promise.all([
    getProductById(id),
    getCurrentProfile(),
    getCategories(),
    getMovements(id),
  ])

  if (!product) notFound()

  const isAdmin = profile?.role === 'admin'
  const isLowStock = product.stock <= product.stock_min

  return (
    <>
      <header className="flex h-14 items-center gap-2 border-b px-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-5" />
        <Button variant="ghost" size="sm" render={<Link href="/products" />} className="-ml-1" nativeButton={false}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Productos
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <h1 className="font-semibold flex-1 truncate">{product.name}</h1>
        {isLowStock && (
          <Badge variant="outline" className="text-amber-600 border-amber-300 gap-1">
            <AlertTriangle className="h-3 w-3" />
            Stock bajo
          </Badge>
        )}
      </header>

      <main className="p-4 sm:p-6 space-y-6 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Stock actual</CardTitle>
            </CardHeader>
            <CardContent>
              <span className={`text-3xl font-bold ${isLowStock ? 'text-amber-600' : ''}`}>
                {product.stock}
              </span>
              <span className="text-sm text-muted-foreground ml-2">/ mín {product.stock_min}</span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Precio venta</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold">
                {product.price != null ? `$${product.price.toFixed(2)}` : '—'}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Costo</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold">
                {product.cost != null ? `$${product.cost.toFixed(2)}` : '—'}
              </span>
            </CardContent>
          </Card>
        </div>

        {isAdmin && (
          <div>
            <h2 className="font-semibold mb-4">Editar producto</h2>
            <ProductForm product={product} categories={categories} />
          </div>
        )}

        <div>
          <h2 className="font-semibold mb-4">Historial de movimientos</h2>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Cantidad</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="hidden sm:table-cell">Razón</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                      Sin movimientos registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  movements.slice(0, 20).map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(m.created_at).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell>
                        <MovementBadge type={m.type} />
                      </TableCell>
                      <TableCell className="text-right font-medium">{m.quantity}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {m.stock_before} → {m.stock_after}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                        {m.reason ?? '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </>
  )
}

function MovementBadge({ type }: { type: string }) {
  const config = {
    entrada: { label: 'Entrada', className: 'bg-green-100 text-green-700' },
    salida: { label: 'Salida', className: 'bg-red-100 text-red-700' },
    ajuste: { label: 'Ajuste', className: 'bg-blue-100 text-blue-700' },
  }[type] ?? { label: type, className: '' }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
