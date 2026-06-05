import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentProfile } from '@/lib/actions/users'
import { getCategories } from '@/lib/actions/categories'
import { ProductForm } from '@/components/product-form'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function NewProductPage() {
  const profile = await getCurrentProfile()
  if (profile?.role !== 'admin') redirect('/products')

  const categories = await getCategories()

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/products" />}
          nativeButton={false}
          className="h-7 gap-1.5 text-[12px] text-muted-foreground hover:text-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Productos
        </Button>
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground">Nuevo producto</h1>
      </header>
      <main className="p-4 sm:p-6 max-w-2xl">
        <ProductForm categories={categories} />
      </main>
    </>
  )
}
