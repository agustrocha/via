'use client'

import { useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/shared/components/ui/Button'
import { Input } from '@/shared/components/ui/Input'
import { useCreateDriver, useUpdateDriver } from '../hooks/useDrivers'
import { driverFormSchema } from '../schemas/driver.schema'
import type { DriverFormValues } from '../schemas/driver.schema'
import type { Driver } from '@/domain/drivers/driver.types'

interface DriverModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  driver?:      Driver
}

export function DriverModal({ open, onOpenChange, driver }: DriverModalProps) {
  const isEdit         = Boolean(driver)
  const createMutation = useCreateDriver()
  const updateMutation = useUpdateDriver(driver?.id ?? '')

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DriverFormValues>({
    resolver:      zodResolver(driverFormSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', email: '' },
  })

  useEffect(() => {
    if (open) {
      reset(driver
        ? { firstName: driver.firstName, lastName: driver.lastName, phone: driver.phone, email: driver.email ?? '' }
        : { firstName: '', lastName: '', phone: '', email: '' },
      )
    }
  }, [open, driver, reset])

  async function onSubmit(values: DriverFormValues) {
    if (isEdit) {
      await updateMutation.mutateAsync(values)
    } else {
      await createMutation.mutateAsync(values)
    }
    onOpenChange(false)
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-bg-elev p-5 shadow-2">
          <Dialog.Title className="text-md font-semibold text-text">
            {isEdit ? 'Editar conductor' : 'Nuevo conductor'}
          </Dialog.Title>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre" error={errors.firstName?.message}>
                <Input {...register('firstName')} placeholder="Juan" error={Boolean(errors.firstName)} />
              </Field>
              <Field label="Apellidos" error={errors.lastName?.message}>
                <Input {...register('lastName')} placeholder="García López" error={Boolean(errors.lastName)} />
              </Field>
            </div>
            <Field label="Teléfono" error={errors.phone?.message}>
              <Input {...register('phone')} placeholder="+34 600 000 000" error={Boolean(errors.phone)} />
            </Field>
            <Field label="Email (opcional)" error={errors.email?.message}>
              <Input {...register('email')} type="email" placeholder="conductor@empresa.com" error={Boolean(errors.email)} />
            </Field>

            <div className="mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="ghost" size="sm" type="button">Cancelar</Button>
              </Dialog.Close>
              <Button variant="primary" size="sm" type="submit" disabled={isPending}>
                {isPending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear conductor'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-text-muted">{label}</label>
      {children}
      {error && <p className="text-xs text-crit-text">{error}</p>}
    </div>
  )
}
