"use client"

import * as React from "react"
import { CalendarDays } from "lucide-react"
import { es } from "react-day-picker/locale"

import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { dateWithYear, todayLima } from "@/lib/finance/month"
import { cn } from "@/lib/utils"

import { controlClass } from "./fields"

function toDate(iso: string | undefined): Date | undefined {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number]
  return new Date(y, m - 1, d)
}

function toIso(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function DateField({
  name,
  label,
  value,
  onChange,
  min,
  error,
  hint,
  placeholder = "Elige una fecha",
}: {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  min?: string
  error?: string
  hint?: string
  placeholder?: string
}) {
  const [open, setOpen] = React.useState(false)
  const id = `f-${name}`
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const selected = toDate(value)
  const minDate = toDate(min)
  const today = toDate(todayLima())!

  return (
    <div className="grid content-start gap-2">
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
      </Label>
      <input type="hidden" name={name} value={value} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          aria-labelledby={`${id}-label ${id}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlClass,
            "flex items-center justify-between gap-2 text-left data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/50",
            !selected && "text-muted-foreground"
          )}
        >
          <span className="truncate">
            {selected ? dateWithYear(value) : placeholder}
          </span>
          <CalendarDays
            className="size-4 shrink-0 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto rounded-xl p-0 shadow-float ring-foreground/5"
        >
          <Calendar
            mode="single"
            locale={es}
            weekStartsOn={1}
            captionLayout="dropdown"
            selected={selected}
            defaultMonth={selected ?? today}
            today={today}
            startMonth={new Date(today.getFullYear() - 10, 0)}
            endMonth={new Date(today.getFullYear() + 5, 11)}
            disabled={minDate ? { before: minDate } : undefined}
            onSelect={(date) => {
              if (!date) return
              onChange(toIso(date))
              setOpen(false)
            }}
            className="rounded-xl"
          />
          <div className="flex justify-end border-t px-3 py-2">
            <button
              type="button"
              disabled={Boolean(minDate && today < minDate)}
              onClick={() => {
                onChange(toIso(today))
                setOpen(false)
              }}
              className="rounded-md px-2 py-1 text-[0.8125rem] font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40"
            >
              Hoy
            </button>
          </div>
        </PopoverContent>
      </Popover>
      {error ? (
        <p id={`${id}-error`} className="text-[0.8125rem] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[0.8125rem] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
