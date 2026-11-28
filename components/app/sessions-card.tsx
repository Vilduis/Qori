"use client"

import * as React from "react"
import { LoaderCircle, MonitorSmartphone } from "lucide-react"
import { toast } from "sonner"

import { signOutOtherDevices } from "@/app/(app)/ajustes/actions"
import {
  SettingsBody,
  SettingsFooter,
  settingsAction,
} from "@/components/app/settings-card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SessionsCard() {
  const [confirm, setConfirm] = React.useState(false)
  const [pending, startTransition] = React.useTransition()

  function closeOthers() {
    setConfirm(false)
    startTransition(async () => {
      const res = await signOutOtherDevices()
      if (res.status === "success") toast.success(res.message)
      else toast.error(res.message)
    })
  }

  return (
    <>
      <SettingsBody>
        <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-3 pr-4 dark:bg-muted/40">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-ink dark:text-gold">
            <MonitorSmartphone
              className="size-[18px]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-medium">Este dispositivo</span>
            <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">
              Sesión actual · sigue activa
            </span>
          </span>
        </div>
      </SettingsBody>
      <SettingsFooter note="Por si dejaste Qori abierto en otra compu o celular.">
        <Button
          variant="outline"
          size="lg"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => setConfirm(true)}
          className={cn(settingsAction, "bg-card")}
        >
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
              Cerrando…
            </>
          ) : (
            "Cerrar las demás sesiones"
          )}
        </Button>
      </SettingsFooter>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cerrar las demás sesiones?</AlertDialogTitle>
            <AlertDialogDescription>
              Qori te pedirá iniciar sesión de nuevo en cualquier otro navegador
              o dispositivo donde lo tengas abierto. Esta sesión sigue activa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction className="rounded-xl" onClick={closeOthers}>
              Cerrar las demás
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
