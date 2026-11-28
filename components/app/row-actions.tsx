"use client"

import * as React from "react"
import Link from "next/link"
import { MoreHorizontal, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export type RowAction = {
  label: string
  icon: LucideIcon
  onSelect?: () => void
  href?: string
  tone?: "default" | "danger"
  disabled?: boolean
  hidden?: boolean
}

export function RowActions({
  label,
  actions,
  className,
}: {
  label: string
  actions: RowAction[]
  className?: string
}) {
  const visible = actions.filter((a) => !a.hidden)
  const normal = visible.filter((a) => a.tone !== "danger")
  const danger = visible.filter((a) => a.tone === "danger")
  if (!visible.length) return null

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Acciones de ${label}`}
                  className={cn(
                    "rounded-lg text-muted-foreground data-popup-open:bg-muted data-popup-open:text-foreground",
                    className
                  )}
                />
              }
            />
          }
        >
          <MoreHorizontal className="size-4" strokeWidth={1.75} />
        </TooltipTrigger>
        <TooltipContent>Acciones</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-auto min-w-44 rounded-xl p-1 shadow-float ring-foreground/5"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5">Acciones</DropdownMenuLabel>
          {normal.map((a) => (
            <ActionItem key={a.label} action={a} />
          ))}
        </DropdownMenuGroup>
        {normal.length && danger.length ? <DropdownMenuSeparator /> : null}
        {danger.map((a) => (
          <ActionItem key={a.label} action={a} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ActionItem({ action: a }: { action: RowAction }) {
  const Icon = a.icon
  const className =
    "min-h-9 gap-2.5 rounded-lg px-2.5 text-[0.875rem] focus:bg-muted data-highlighted:bg-muted"
  const content = (
    <>
      <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
      {a.label}
    </>
  )
  return (
    <DropdownMenuItem
      variant={a.tone === "danger" ? "destructive" : "default"}
      disabled={a.disabled}
      onClick={a.onSelect}
      className={className}
      render={a.href ? <Link href={a.href} /> : undefined}
    >
      {content}
    </DropdownMenuItem>
  )
}
