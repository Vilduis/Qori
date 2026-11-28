"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type IconActionProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
  label: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  tone?: "default" | "danger"
  side?: React.ComponentProps<typeof TooltipContent>["side"]
}

export function IconAction({
  label,
  icon: Icon,
  tone = "default",
  side = "top",
  className,
  ...props
}: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className={cn(
              "rounded-lg text-muted-foreground",
              tone === "danger" &&
                "hover:bg-destructive/10 hover:text-destructive",
              className
            )}
            {...props}
          />
        }
      >
        <Icon className="size-4" strokeWidth={1.75} />
      </TooltipTrigger>
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}

export function WithTooltip({
  label,
  side = "top",
  children,
}: {
  label: string
  side?: React.ComponentProps<typeof TooltipContent>["side"]
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}
