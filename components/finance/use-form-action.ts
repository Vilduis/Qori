"use client"

import * as React from "react"

import type { ActionState } from "@/lib/finance/schemas"

/**
 * Como useActionState, pero envía con onSubmit para que React no vacíe el
 * formulario cuando hay errores de validación.
 */
export function useFormAction(
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>,
  initial: ActionState
) {
  const [state, dispatch, pending] = React.useActionState(action, initial)
  const [, startTransition] = React.useTransition()

  const onSubmit = React.useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const formData = new FormData(e.currentTarget)
      startTransition(() => dispatch(formData))
    },
    [dispatch]
  )

  return [state, onSubmit, pending] as const
}

/** Ejecuta `cb` una sola vez por cada éxito nuevo (según `state.at`). */
export function useOnSuccess(state: ActionState, cb: (s: ActionState) => void) {
  const handled = React.useRef<number | undefined>(undefined)
  const cbRef = React.useRef(cb)
  React.useEffect(() => {
    cbRef.current = cb
  })
  React.useEffect(() => {
    if (state.status === "success" && state.at && state.at !== handled.current) {
      handled.current = state.at
      cbRef.current(state)
    }
  }, [state])
}
