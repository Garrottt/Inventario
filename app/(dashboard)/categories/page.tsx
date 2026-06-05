import { getCategories } from '@/lib/actions/categories'
import { getCurrentProfile } from '@/lib/actions/users'
import { CategoryManager } from '@/components/category-manager'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'

export default async function CategoriesPage() {
  const [categories, profile] = await Promise.all([getCategories(), getCurrentProfile()])
  const isAdmin = profile?.role === 'admin'

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground">Categorías</h1>
      </header>
      <main className="p-6 max-w-xl">
        <CategoryManager categories={categories} isAdmin={isAdmin} />
      </main>
    </>
  )
}
