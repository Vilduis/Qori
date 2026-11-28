import Link from "next/link"

import { QoriMark } from "@/components/brand/qori-logo"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <div className="w-full max-w-md rounded-[28px] bg-card p-8 shadow-panel">
        <QoriMark />
        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">
          Esta página no existe
        </h1>
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">
          Puede que el enlace esté mal escrito o que la página se haya movido.
        </p>
        <Link
          href="/"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-6 h-11 rounded-xl px-4 font-semibold hover:bg-gold-deep"
          )}
        >
          Ir al panel
        </Link>
      </div>
    </main>
  )
}
