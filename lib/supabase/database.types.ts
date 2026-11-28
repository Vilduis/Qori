/**
 * Tipos del esquema de Supabase (scripts/esquema.sql).
 * Escritos a mano con el formato de `supabase gen types typescript`.
 * Cuando tengas la CLI, regénéralos con:
 *   npx supabase gen types typescript --project-id <id> > lib/supabase/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type AccountType = "cash" | "bank" | "credit_card" | "wallet"
export type CategoryKind = "income" | "expense"
export type TransactionKind = "income" | "expense" | "transfer"
export type BudgetStatus = "ok" | "cerca" | "superado" | "sin_presupuesto"

type Timestamps = { created_at: string; updated_at: string }

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null } & Timestamps
        Insert: { id: string; full_name?: string | null } & Partial<Timestamps>
        Update: { id?: string; full_name?: string | null } & Partial<Timestamps>
        Relationships: []
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          name: string
          type: AccountType
          initial_balance: number
          color: string
          archived: boolean
        } & Timestamps
        Insert: {
          id?: string
          user_id?: string
          name: string
          type: AccountType
          initial_balance?: number
          color?: string
          archived?: boolean
        } & Partial<Timestamps>
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: AccountType
          initial_balance?: number
          color?: string
          archived?: boolean
        } & Partial<Timestamps>
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          kind: CategoryKind
          color: string
          icon: string
          archived: boolean
        } & Timestamps
        Insert: {
          id?: string
          user_id?: string
          name: string
          kind: CategoryKind
          color?: string
          icon?: string
          archived?: boolean
        } & Partial<Timestamps>
        Update: {
          id?: string
          user_id?: string
          name?: string
          kind?: CategoryKind
          color?: string
          icon?: string
          archived?: boolean
        } & Partial<Timestamps>
        Relationships: []
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          kind: TransactionKind
          amount: number
          account_id: string
          transfer_account_id: string | null
          category_id: string | null
          occurred_on: string
          note: string | null
          recurring_id: string | null
        } & Timestamps
        Insert: {
          id?: string
          user_id?: string
          kind: TransactionKind
          amount: number
          account_id: string
          transfer_account_id?: string | null
          category_id?: string | null
          occurred_on?: string
          note?: string | null
          recurring_id?: string | null
        } & Partial<Timestamps>
        Update: {
          id?: string
          user_id?: string
          kind?: TransactionKind
          amount?: number
          account_id?: string
          transfer_account_id?: string | null
          category_id?: string | null
          occurred_on?: string
          note?: string | null
          recurring_id?: string | null
        } & Partial<Timestamps>
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_user_id_fkey"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "transactions_transfer_account_id_user_id_fkey"
            columns: ["transfer_account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "transactions_category_id_user_id_kind_fkey"
            columns: ["category_id", "user_id", "kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "user_id", "kind"]
          },
          {
            foreignKeyName: "transactions_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_transactions: {
        Row: {
          id: string
          user_id: string
          account_id: string
          category_id: string
          kind: CategoryKind
          amount: number
          note: string | null
          day_of_month: number
          starts_on: string
          ends_on: string | null
          next_run_on: string | null
          last_run_on: string | null
          active: boolean
        } & Timestamps
        Insert: {
          id?: string
          user_id?: string
          account_id: string
          category_id: string
          kind: CategoryKind
          amount: number
          note?: string | null
          day_of_month: number
          starts_on?: string
          ends_on?: string | null
          active?: boolean
        } & Partial<Timestamps>
        Update: {
          id?: string
          account_id?: string
          category_id?: string
          kind?: CategoryKind
          amount?: number
          note?: string | null
          day_of_month?: number
          starts_on?: string
          ends_on?: string | null
          active?: boolean
        } & Partial<Timestamps>
        Relationships: [
          {
            foreignKeyName: "recurring_transactions_account_id_user_id_fkey"
            columns: ["account_id", "user_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "recurring_transactions_category_id_user_id_kind_fkey"
            columns: ["category_id", "user_id", "kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "user_id", "kind"]
          },
        ]
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          category_id: string
          category_kind: "expense"
          month: string
          amount: number
        } & Timestamps
        Insert: {
          id?: string
          user_id?: string
          category_id: string
          category_kind?: "expense"
          month: string
          amount: number
        } & Partial<Timestamps>
        Update: {
          id?: string
          category_id?: string
          month?: string
          amount?: number
        } & Partial<Timestamps>
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_user_id_category_kind_fkey"
            columns: ["category_id", "user_id", "category_kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id", "user_id", "kind"]
          },
        ]
      }
    }
    Views: {
      account_balances: {
        Row: {
          account_id: string
          user_id: string
          name: string
          type: AccountType
          color: string
          archived: boolean
          initial_balance: number
          /** Saldo hasta hoy (sin programados). */
          balance: number
          /** Neto de los movimientos programados (fecha futura). */
          scheduled_net: number
          /** Saldo cuando ocurran todos los programados. */
          projected_balance: number
        }
        Relationships: []
      }
      monthly_cashflow: {
        Row: {
          user_id: string
          month: string
          income: number
          expense: number
          savings: number
        }
        Relationships: []
      }
    }
    Functions: {
      budget_status: {
        Args: { p_month?: string }
        Returns: {
          category_id: string
          name: string
          color: string
          icon: string
          budget: number | null
          spent: number
          remaining: number | null
          ratio: number | null
          status: BudgetStatus
        }[]
      }
      process_my_recurring: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      today_lima: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"]
export type Views<T extends keyof PublicSchema["Views"]> =
  PublicSchema["Views"][T]["Row"]
