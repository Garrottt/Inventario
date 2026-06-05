import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Package, AlertTriangle, ArrowLeftRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [
    { count: totalProducts },
    { data: lowStockProducts },
    { count: todayMovements },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('active', true),
    supabase
      .from('products')
      .select('id, name, stock, stock_min')
      .eq('active', true)
      .filter('stock', 'lte', 'stock_min')
      .order('stock')
      .limit(8),
    supabase
      .from('inventory_movements')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
  ])

  const stats = [
    {
      label: 'Productos activos',
      value: totalProducts ?? 0,
      icon: Package,
      iconColor: 'text-sky-600',
      iconBg: 'bg-sky-50',
    },
    {
      label: 'Con stock bajo',
      value: lowStockProducts?.length ?? 0,
      icon: AlertTriangle,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50',
      alert: (lowStockProducts?.length ?? 0) > 0,
    },
    {
      label: 'Movimientos hoy',
      value: todayMovements ?? 0,
      icon: ArrowLeftRight,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
    },
  ]

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground">Inicio</h1>
      </header>

      <main className="p-4 sm:p-6 space-y-6">
        {/* Stats */}
        <div className="grid gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border/60 bg-card px-5 py-4 flex items-start gap-4"
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${s.iconBg}`}>
                <s.icon className={`h-4.5 w-4.5 ${s.iconColor}`} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-muted-foreground leading-none mb-2">
                  {s.label}
                </p>
                <p
                  data-slot="stat"
                  className={`text-2xl font-700 leading-none tracking-tight ${s.alert ? 'text-amber-600' : 'text-foreground'}`}
                >
                  {s.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Alertas de stock bajo */}
        {(lowStockProducts?.length ?? 0) > 0 && (
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/60">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-amber-200/60">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              <h2 className="text-[13px] font-semibold text-amber-800">
                Productos con stock bajo
              </h2>
            </div>
            <ul className="divide-y divide-amber-100/80">
              {lowStockProducts!.map((p) => (
                <li key={p.id} className="flex items-center justify-between px-5 py-2.5">
                  <span className="text-[13px] font-medium text-amber-900">{p.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-amber-600/70">mín {p.stock_min}</span>
                    <span
                      data-slot="stat"
                      className="text-sm font-bold text-amber-700 tabular-nums"
                    >
                      {p.stock} uds
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </>
  )
}
