import Link from 'next/link'
import { getProducts } from '@/lib/actions/products'
import { getCurrentProfile } from '@/lib/actions/users'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, AlertTriangle } from 'lucide-react'

export default async function ProductsPage() {
  const [products, profile] = await Promise.all([getProducts(), getCurrentProfile()])
  const isAdmin = profile?.role === 'admin'
  const lowCount = products.filter((p) => p.stock <= p.stock_min).length

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground flex-1">Productos</h1>
        {lowCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            <AlertTriangle className="h-3 w-3" />
            {lowCount} con stock bajo
          </span>
        )}
        {isAdmin && (
          <Button
            render={<Link href="/products/new" />}
            size="sm"
            nativeButton={false}
            className="h-8 gap-1.5 text-[13px]"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo producto
          </Button>
        )}
      </header>

      <main className="p-6">
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10">
                  Nombre
                </TableHead>
                <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden sm:table-cell">
                  SKU / Barcode
                </TableHead>
                <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden md:table-cell">
                  Categoría
                </TableHead>
                <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right">
                  Stock
                </TableHead>
                <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right hidden sm:table-cell">
                  Precio
                </TableHead>
                <TableHead className="h-10 w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-16">
                    No hay productos.{isAdmin && ' Creá el primero.'}
                  </TableCell>
                </TableRow>
              ) : (
                products.map((p) => {
                  const isLow = p.stock <= p.stock_min
                  return (
                    <TableRow key={p.id} className="border-border/40 hover:bg-muted/40">
                      <TableCell className="py-3">
                        <span className="text-[13px] font-semibold text-foreground">{p.name}</span>
                        {p.description && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                            {p.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-[12px] font-mono text-muted-foreground">
                          {p.sku || p.barcode || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {p.category?.name ? (
                          <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {p.category.name}
                          </span>
                        ) : (
                          <span className="text-[12px] text-muted-foreground/40">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isLow && <AlertTriangle className="h-3 w-3 text-amber-500" />}
                          <span
                            data-slot="stat"
                            className={`text-sm font-bold tabular-nums ${isLow ? 'text-amber-600' : 'text-foreground'}`}
                          >
                            {p.stock}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right hidden sm:table-cell">
                        <span className="text-[13px] tabular-nums text-muted-foreground">
                          {p.price != null ? `$${p.price.toFixed(2)}` : '—'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <Button
                          render={<Link href={`/products/${p.id}`} />}
                          variant="ghost"
                          size="sm"
                          nativeButton={false}
                          className="h-7 px-2.5 text-[12px] text-muted-foreground hover:text-foreground"
                        >
                          Ver
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </>
  )
}
