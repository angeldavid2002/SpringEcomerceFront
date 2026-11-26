import { useState } from 'react'
import { Power, Trash2, Users as UsersIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ErrorBox } from '@/components/common/error-box'
import { EmptyState } from '@/components/common/empty-state'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { ActiveBadge } from '@/components/common/status-badge'
import { RoleBadge } from '@/components/common/status-badge'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useDeactivateUser, useDeleteUser, useUsers } from '../hooks/use-user'
import { ROLE_LABEL } from '@/types'
import { ApiError } from '@/types'

export const AdminUsersPage = () => {
  const { data: users, isLoading, isError, error, refetch } = useUsers()
  const deactivate = useDeactivateUser()
  const remove = useDeleteUser()
  const { user: currentUser } = useAuth()
  const { success, error: toastError } = useToast()
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; email: string } | null>(null)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Usuarios</h1>
        <p className="text-sm text-muted-foreground">Clientes y administradores registrados.</p>
      </header>

      {isError ? (
        <ErrorBox error={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Cargando usuarios" />
        </div>
      ) : (users?.length ?? 0) === 0 ? (
        <EmptyState icon={<UsersIcon className="size-6" />} title="Sin usuarios" />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <THead>
              <TR>
                <TH>Nombre</TH>
                <TH>Email</TH>
                <TH>Rol</TH>
                <TH>Estado</TH>
                <TH className="text-right">Acciones</TH>
              </TR>
            </THead>
            <TBody>
              {users?.map((user) => (
                <TR key={user.id}>
                  <TD className="font-medium">
                    {user.name} {user.lastName}
                    {user.id === currentUser?.id ? (
                      <span className="ml-2 text-xs text-muted-foreground">(tú)</span>
                    ) : null}
                  </TD>
                  <TD className="text-muted-foreground">{user.email}</TD>
                  <TD><RoleBadge role={user.role} label={ROLE_LABEL[user.role]} /></TD>
                  <TD><ActiveBadge active={user.active} /></TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Desactivar ${user.email}`}
                        disabled={!user.active || deactivate.isPending || user.id === currentUser?.id}
                        onClick={() => deactivate.mutate(user.id)}
                      >
                        <Power className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Eliminar ${user.email}`}
                        disabled={user.id === currentUser?.id}
                        onClick={() => setDeleteTarget({ id: user.id, email: user.email })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`¿Eliminar al usuario ${deleteTarget?.email ?? ''}?`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={remove.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await remove.mutateAsync(deleteTarget.id)
            success('Usuario eliminado')
          } catch (err) {
            toastError('No se pudo eliminar', err instanceof ApiError ? err.message : undefined)
          } finally {
            setDeleteTarget(null)
          }
        }}
      />
    </div>
  )
}