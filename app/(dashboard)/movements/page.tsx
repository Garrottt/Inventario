import Link from 'next/link'
import { getMovements } from '@/lib/actions/movements'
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
import { Plus } from 'lucide-react'

const movementConfig = {
  entrada: { label: 'Entrada', className: 'bg-emerald-50 text-emerald-700', sign: '+' },
  salida:  { label: 'Salida',  className: 'bg-red-50 text-red-600',       sign: '−' },
  ajuste:  { label: 'Ajuste',  className: 'bg-sky-50 text-sky-700',       sign: '±' },
} as const

export default async function MovementsPage() {
  const [movements, profile] = await Promise.all([getMovements(), getCurrentProfile()])
  const canCreate = profile?.role !== 'viewer'

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground flex-1">Movimientos</h1>
        {canCreate && (
          <Button
            render={<Link href="/movements/new" />}
            size="sm"
            nativeButton={false}
            className="h-8 gap-1.5 text-[13px]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Registrar</span>
          </Button>
        )}
      </header>

      <main className="p-4 sm:p-6">
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          {movements.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-16">
              No hay movimientos registrados
            </p>
          ) : (
            <>
              {/* Mobile: lista táctil */}
              <div className="sm:hidden divide-y divide-border/40">
                {movements.map((m) => {
                  const cfg = movementConfig[m.type as keyof typeof movementConfig] ?? { label: m.type, className: '', sign: '' }
                  return (
                    <div key={m.id} className="flex items-start gap-3 px-4 py-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${cfg.className}`}>
                            {cfg.label}
                          </span>
                          <Link
                            href={`/products/${m.product_id}`}
                            className="text-[14px] font-semibold text-foreground truncate hover:text-primary"
                          >
                            {m.product?.name ?? '—'}
                          </Link>
                        </div>
                        <p className="text-[12px] text-muted-foreground mt-1">
                          {new Date(m.created_at).toLocaleDateString('es-AR', {
                            day: '2-digit', month: '2-digit', year: '2-digit',
                            hour: '2-digit', minute: '2-digit',
                          })}
                          {m.reason && <> · {m.reason}</>}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[15px] font-bold tabular-nums text-foreground">
                          {cfg.sign}{m.quantity}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {m.stock_before}→{m.stock_after}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Desktop: tabla */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/60 hover:bg-transparent">
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10">Fecha</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10">Producto</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10">Tipo</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right">Cantidad</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 text-right hidden md:table-cell">Stock</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden lg:table-cell">Razón</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 h-10 hidden lg:table-cell">Usuario</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {movements.map((m) => {
                      const cfg = movementConfig[m.type as keyof typeof movementConfig] ?? { label: m.type, className: '', sign: '' }
                      return (
                        <TableRow key={m.id} className="border-border/40 hover:bg-muted/40">
                          <TableCell className="py-3 text-[12px] text-muted-foreground whitespace-nowrap tabular-nums">
                            {new Date(m.created_at).toLocaleDateString('es-AR', {
                              day: '2-digit', month: '2-digit', year: '2-digit',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </TableCell>
                          <TableCell>
                            <Link href={`/products/${m.product_id}`} className="text-[13px] font-semibold text-foreground hover:text-primary transition-colors">
                              {m.product?.name ?? '—'}
                            </Link>
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cfg.className}`}>
                              {cfg.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm font-bold tabular-nums text-foreground">{m.quantity}</span>
                          </TableCell>
                          <TableCell className="text-right hidden md:table-cell">
                            <span className="text-[12px] tabular-nums text-muted-foreground">
                              {m.stock_before} → {m.stock_after}
                            </span>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-[12px] text-muted-foreground">
                            {m.reason ?? '—'}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-[12px] text-muted-foreground">
                            {m.profile?.full_name ?? '—'}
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
