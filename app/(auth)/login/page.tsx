'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Boxes } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        toast.error('Email o contraseña incorrectos')
        return
      }
      router.push('/dashboard')
      router.refresh()
    })
  }

  return (
    <div className="w-full max-w-sm space-y-8 px-4">
      {/* Marca */}
      <div className="text-center space-y-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-sm">
          <Boxes className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-700 tracking-tight text-foreground">Inventario</h1>
          <p className="text-sm text-muted-foreground mt-1">Ingresá a tu cuenta para continuar</p>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-[13px] font-medium">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isPending}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-[13px] font-medium">
              Contraseña
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isPending}
              className="h-9 text-sm"
            />
          </div>
          <Button
            type="submit"
            className="w-full h-9 text-sm font-semibold mt-2"
            disabled={isPending}
          >
            {isPending ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </form>
      </div>
    </div>
  )
}
