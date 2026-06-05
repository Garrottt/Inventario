'use client'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AlertTriangle, Download } from 'lucide-react'

interface ReportProduct {
  id: string
  name: string
  sku: string | null
  barcode: string | null
  stock: number
  stock_min: number
  price: number | null
  cost: number | null
  category: { name: string } | null
}

interface StockReportTableProps {
  products: ReportProduct[]
}

export function StockReportTable({ products }: StockReportTableProps) {
  function exportCsv() {
    const header = 'Nombre,SKU,Categoría,Stock,Stock Mín,Precio,Costo\n'
    const rows = products.map((p) =>
      [
        `"${p.name}"`,
        p.sku ?? '',
        p.category?.name ?? '',
        p.stock,
        p.stock_min,
        p.price ?? '',
        p.cost ?? '',
      ].join(',')
    )
    const csv = header + rows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `stock-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const lowStock = products.filter((p) => p.stock <= p.stock_min)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {products.length} productos &nbsp;·&nbsp;
          <span className="text-amber-600 font-medium">{lowStock.length} con stock bajo</span>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4 mr-1" />
          Exportar CSV
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden sm:table-cell">Categoría</TableHead>
              <TableHead className="hidden sm:table-cell">SKU</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right hidden md:table-cell">Mín</TableHead>
              <TableHead className="text-right hidden md:table-cell">Precio</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                  {p.category?.name ?? '—'}
                </TableCell>
                <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                  {p.sku ?? '—'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {p.stock <= p.stock_min && (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    <span className={p.stock <= p.stock_min ? 'text-amber-600 font-medium' : ''}>
                      {p.stock}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground hidden md:table-cell">
                  {p.stock_min}
                </TableCell>
                <TableCell className="text-right text-muted-foreground hidden md:table-cell">
                  {p.price != null ? `$${p.price.toFixed(2)}` : '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
