import type { Metadata } from "next"

import { PageHeader, Panel } from "@/components/app/page-header"
import {
  AccountList,
  NewAccountButton,
  type AccountItem,
} from "@/components/finance/accounts-view"
import { getAccounts, processRecurring } from "@/lib/data/finance"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Cuentas" }

export default async function AccountsPage() {
  await processRecurring()

  const rows = await getAccounts()
  const accounts: AccountItem[] = rows.map((r) => ({
    account_id: r.account_id,
    name: r.name,
    type: r.type,
    initial_balance: Number(r.initial_balance),
    balance: Number(r.balance),
    scheduled: Number(r.scheduled_net ?? 0),
    archived: r.archived,
  }))

  const active = accounts.filter((a) => !a.archived)
  const archived = accounts.filter((a) => a.archived)

  const total = active.reduce((s, a) => s + a.balance, 0)
  const available = active
    .filter((a) => a.type !== "credit_card")
    .reduce((s, a) => s + a.balance, 0)
  const cardDebt = active
    .filter((a) => a.type === "credit_card" && a.balance < 0)
    .reduce((s, a) => s - a.balance, 0)

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Cuentas">
        <NewAccountButton />
      </PageHeader>

      <Panel aria-labelledby="resumen-cuentas">
        <h2 id="resumen-cuentas" className="sr-only">
          Resumen
        </h2>
        <dl className="grid gap-6 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
          <div>
            <dt className="text-[0.8125rem] font-medium text-muted-foreground">
              Saldo total
            </dt>
            <dd
              className={cn(
                "mt-2 text-[2.5rem] leading-none font-semibold tracking-[-0.035em] tabular-nums",
                total < 0 && "text-expense"
              )}
            >
              {formatPEN(total)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] font-medium text-muted-foreground">
              Disponible
            </dt>
            <dd className="mt-1.5 text-lg font-semibold tabular-nums">
              {formatPEN(available)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] font-medium text-muted-foreground">
              Deuda en tarjetas
            </dt>
            <dd
              className={cn(
                "mt-1.5 text-lg font-semibold tabular-nums",
                cardDebt > 0 && "text-expense"
              )}
            >
              {formatPEN(cardDebt)}
            </dd>
          </div>
        </dl>
      </Panel>

      <Panel aria-labelledby="lista-cuentas">
        <h2 id="lista-cuentas" className="text-base font-semibold">
          Tus cuentas
        </h2>
        {active.length ? (
          <div className="mt-2">
            <AccountList accounts={active} />
          </div>
        ) : (
          <p className="mt-3 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
            Aún no tienes cuentas activas. Crea la primera con “Nueva cuenta”.
          </p>
        )}
      </Panel>

      {archived.length ? (
        <Panel aria-labelledby="cuentas-archivadas">
          <h2 id="cuentas-archivadas" className="text-base font-semibold">
            Archivadas
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No aparecen al registrar movimientos, pero su historial se conserva.
          </p>
          <div className="mt-2">
            <AccountList accounts={archived} archived />
          </div>
        </Panel>
      ) : null}
    </div>
  )
}
