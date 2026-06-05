import { createClient } from '@/lib/supabase/server'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { StockReportTable } from '@/components/stock-report-table'

export default async function ReportsPage() {
  const supabase = await createClient()

  const { data: rawProducts } = await supabase
    .from('products')
    .select('id, name, sku, barcode, stock, stock_min, price, cost, category:categories(name)')
    .eq('active', true)
    .order('name')

  const products = (rawProducts ?? []).map((p) => ({
    ...p,
    category: Array.isArray(p.category) ? (p.category[0] ?? null) : p.category,
  }))

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground">Reportes</h1>
      </header>
      <main className="p-6">
        <StockReportTable products={products ?? []} />
      </main>
    </>
  )
}
