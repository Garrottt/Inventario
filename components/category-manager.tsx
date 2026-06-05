'use client'

import { useState, useTransition } from 'react'
import { createCategory, deleteCategory } from '@/lib/actions/categories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import type { Category } from '@/types'

interface CategoryManagerProps {
  categories: Category[]
  isAdmin: boolean
}

export function CategoryManager({ categories: initial, isAdmin }: CategoryManagerProps) {
  const [isPending, startTransition] = useTransition()
  const [name, setName] = useState('')

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const formData = new FormData()
    formData.set('name', name)
    startTransition(async () => {
      try {
        await createCategory(formData)
        setName('')
        toast.success('Categoría creada')
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error')
      }
    })
  }

  function handleDelete(id: string, catName: string) {
    if (!confirm(`¿Eliminar categoría "${catName}"?`)) return
    startTransition(async () => {
      try {
        await deleteCategory(id)
        toast.success('Categoría eliminada')
      } catch {
        toast.error('No se puede eliminar (tiene productos asociados)')
      }
    })
  }

  return (
    <div className="space-y-6">
      {isAdmin && (
        <form onSubmit={handleCreate} className="flex gap-2">
          <Input
            placeholder="Nombre de categoría"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />
          <Button type="submit" disabled={isPending || !name.trim()}>
            <Plus className="h-4 w-4 mr-1" />
            Agregar
          </Button>
        </form>
      )}

      <Separator />

      <ul className="space-y-2">
        {initial.length === 0 ? (
          <li className="text-muted-foreground text-sm">No hay categorías aún</li>
        ) : (
          initial.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-md border px-4 py-2">
              <span className="font-medium">{c.name}</span>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(c.id, c.name)}
                  disabled={isPending}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
