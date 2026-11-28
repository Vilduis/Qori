import { QoriMark } from "@/components/brand/qori-logo"

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="grid min-h-svh place-items-center bg-background"
    >
      <QoriMark className="size-10 animate-pulse" />
    </div>
  )
}
