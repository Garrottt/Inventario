'use client'

import { useTransition } from 'react'
import { updateUserRole } from '@/lib/actions/users'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import type { Profile, Role } from '@/types'

interface UsersManagerProps {
  profiles: Profile[]
  currentUserId: string
}

export function UsersManager({ profiles, currentUserId }: UsersManagerProps) {
  const [isPending, startTransition] = useTransition()

  function handleRoleChange(userId: string, role: Role) {
    startTransition(async () => {
      try {
        await updateUserRole(userId, role)
        toast.success('Rol actualizado')
      } catch {
        toast.error('Error al actualizar el rol')
      }
    })
  }

  return (
    <ul className="space-y-3">
      {profiles.map((p) => {
        const initials = p.full_name
          ? p.full_name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
          : '?'

        return (
          <li key={p.id} className="flex items-center gap-4 rounded-md border px-4 py-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="text-sm">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{p.full_name ?? 'Sin nombre'}</p>
              {p.id === currentUserId && (
                <Badge variant="secondary" className="text-xs">Vos</Badge>
              )}
            </div>
            <Select
              defaultValue={p.role}
              onValueChange={(v) => handleRoleChange(p.id, v as Role)}
              disabled={isPending || p.id === currentUserId}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="employee">Empleado</SelectItem>
                <SelectItem value="viewer">Visor</SelectItem>
              </SelectContent>
            </Select>
          </li>
        )
      })}
    </ul>
  )
}
