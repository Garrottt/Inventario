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
import { Plus, AlertTriangle, ChevronRight } from 'lucide-react'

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
            <span className="hidden sm:inline">{lowCount} con stock bajo</span>
            <span className="sm:hidden">{lowCount}</span>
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
            <span className="hidden sm:inline">Nuevo producto</span>
          </Button>
        )}
      </header>

      <main className="p-4 sm:p-6">
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          {products.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-16">
              No hay productos.{isAdmin && ' Creá el primero.'}
            </p>
          ) : (
            <>
              {/* Mobile: lista táctil */}
              <div className="sm:hidden divide-y divide-border/40">
                {products.map((p) => {
                  const isLow = p.stock <= p.stock_min
                  return (
                    <Link
                      key={p.id}
                      href={`/products/${p.id}`}
                      className="flex items-center gap-3 px-4 py-4 hover:bg-muted/40 active:bg-muted/60 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-foreground truncate">{p.name}</p>
                        {p.category?.name && (
                          <p className="text-[12px] text-muted-foreground mt-0.5">{p.category.name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isLow && <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />}
                        <span className={`text-sm font-bold tabular-nums ${isLow ? 'text-amber-600' : 'text-foreground'}`}>
                          {p.stock}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    </Link>
                  )
                })}
              </div>

              {/* Desktop: tabla */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/60 hover:bg-transparent">
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10">
                        Nombre
                      </TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden md:table-cell">
                        SKU / Barcode
                      </TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden lg:table-cell">
                        Categoría
                      </TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right">
                        Stock
                      </TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right hidden md:table-cell">
                        Precio
                      </TableHead>
                      <TableHead className="h-10 w-16" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((p) => {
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
                          <TableCell className="hidden md:table-cell">
                            <span className="text-[12px] font-mono text-muted-foreground">
                              {p.sku || p.barcode || '—'}
                            </span>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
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
                          <TableCell className="text-right hidden md:table-cell">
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
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}
