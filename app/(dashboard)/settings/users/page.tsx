import { redirect } from 'next/navigation'
import { getProfiles, getCurrentProfile } from '@/lib/actions/users'
import { UsersManager } from '@/components/users-manager'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'

export default async function UsersPage() {
  const profile = await getCurrentProfile()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const profiles = await getProfiles()

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-4">
        <SidebarTrigger className="text-muted-foreground" />
        <Separator orientation="vertical" className="h-4 bg-border/60" />
        <h1 className="text-sm font-semibold text-foreground">Usuarios</h1>
      </header>
      <main className="p-6 max-w-2xl">
        <UsersManager profiles={profiles} currentUserId={profile.id} />
      </main>
    </>
  )
}
