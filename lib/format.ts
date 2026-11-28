const pen = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const penCompact = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  maximumFractionDigits: 0,
})

export function formatPEN(amount: number) {
  return pen.format(amount)
}

export function formatPENRounded(amount: number) {
  return penCompact.format(amount)
}
