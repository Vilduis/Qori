"use client"

import * as React from "react"
import {
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const fieldInput =
  "h-11 rounded-xl bg-card px-3.5 text-[0.9375rem] shadow-none md:text-[0.9375rem] dark:bg-input/20"

type FieldProps = Omit<React.ComponentProps<"input">, "id" | "name"> & {
  name: string
  label: string
  error?: string
  labelAside?: React.ReactNode
  hint?: string
}

export function Field({
  name,
  label,
  error,
  labelAside,
  hint,
  className,
  ...props
}: FieldProps) {
  const id = `f-${name}`
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="grid content-start gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      <Input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldInput, className)}
        {...props}
      />
      <FieldNote id={id} error={error} hint={hint} />
    </div>
  )
}

export function PasswordField({
  name,
  label,
  error,
  labelAside,
  hint,
  className,
  ...props
}: FieldProps) {
  const [visible, setVisible] = React.useState(false)
  const id = `f-${name}`
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="grid content-start gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldInput, "pr-12", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          className="absolute inset-y-1 right-1 grid w-10 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? (
            <EyeOff className="size-[18px]" strokeWidth={1.75} />
          ) : (
            <Eye className="size-[18px]" strokeWidth={1.75} />
          )}
        </button>
      </div>
      <FieldNote id={id} error={error} hint={hint} />
    </div>
  )
}

function FieldNote({
  id,
  error,
  hint,
}: {
  id: string
  error?: string
  hint?: string
}) {
  if (error) {
    return (
      <p id={`${id}-error`} className="text-[0.8125rem] text-destructive">
        {error}
      </p>
    )
  }
  if (hint) {
    return (
      <p id={`${id}-hint`} className="text-[0.8125rem] text-muted-foreground">
        {hint}
      </p>
    )
  }
  return null
}

export function FormAlert({
  tone,
  children,
}: {
  tone: "error" | "success"
  children: React.ReactNode
}) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-xl px-3.5 py-3 text-sm leading-snug",
        tone === "error"
          ? "bg-destructive/8 text-destructive dark:bg-destructive/15"
          : "bg-income/10 text-foreground dark:bg-income/15"
      )}
    >
      <Icon
        className={cn(
          "mt-px size-[18px] shrink-0",
          tone === "success" && "text-income"
        )}
        strokeWidth={1.75}
      />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function SubmitButton({
  pending,
  children,
  pendingLabel,
  className,
}: {
  pending: boolean
  children: React.ReactNode
  pendingLabel: string
  className?: string
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(
        "h-11 w-full rounded-xl text-[0.9375rem] font-semibold hover:bg-gold-deep disabled:opacity-70",
        className
      )}
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
