"use client"

import { useEffect } from "react"
import { RotateCcw } from "lucide-react"

import { QoriMark } from "@/components/brand/qori-logo"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <div className="w-full max-w-md rounded-[28px] bg-card p-8 shadow-panel">
        <QoriMark />
        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">
          Algo falló al cargar esta página
        </h1>
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">
          Tus datos están a salvo. Vuelve a intentarlo; si sigue pasando,
          recarga la página.
        </p>
        <Button
          onClick={reset}
          size="lg"
          className="mt-6 h-11 rounded-xl px-4 font-semibold hover:bg-gold-deep"
        >
          <RotateCcw className="size-4" strokeWidth={2} />
          Reintentar
        </Button>
      </div>
    </main>
  )
}
