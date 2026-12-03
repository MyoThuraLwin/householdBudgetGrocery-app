import { useEffect, useId, useState } from "react"
import { useWorkspace } from "@/context"
import { api, money, type Budget } from "@/lib/api"
import type { BudgetDetail } from "@/lib/models"
import { monthlyExpensePreview } from "@/lib/expense-amount"
import { ExpenseInputs } from "@/components/expense-inputs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

function previousMonth(month: string) {
  const date = new Date(`${month}-01T12:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() - 1)
  return date.toISOString().slice(0, 7)
}

function PreviousExpenses({
  source,
  month,
}: {
  source?: Budget
  month: string
}) {
  const [loaded, setLoaded] = useState<{
    budget?: BudgetDetail
    error?: string
  } | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  useEffect(() => {
    if (!source) return
    let active = true
    api<BudgetDetail>(`/budgets/${source.id}`).then(
      (budget) => {
        if (active) setLoaded({ budget })
      },
      (error: Error) => {
        if (active) setLoaded({ error: error.message })
      }
    )
    return () => {
      active = false
    }
  }, [source])
  const expenses = loaded?.budget?.commitments ?? []
  return (
    <div className="space-y-3">
      <input type="hidden" name="sourceBudgetId" value={source?.id ?? ""} />
      <input
        type="hidden"
        name="sourceRevision"
        value={loaded?.budget?.revision ?? ""}
      />
      <input
        type="hidden"
        name="reuseSelection"
        value={JSON.stringify(selected)}
      />
      {!source ? (
        <p className="text-sm text-muted-foreground">
          No budget exists for this month. Choose another previous month.
        </p>
      ) : !loaded ? (
        <p role="status" className="text-sm">
          Loading previous expenses…
        </p>
      ) : loaded.error ? (
        <p role="alert" className="text-sm text-destructive">
          {loaded.error}
        </p>
      ) : !expenses.length ? (
        <p className="text-sm text-muted-foreground">
          No expenses were recorded for this month.
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm">
              {selected.length} selected · amounts for {month}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setSelected(
                  selected.length === Math.min(expenses.length, 100)
                    ? []
                    : expenses.slice(0, 100).map((c) => c.id)
                )
              }
            >
              {selected.length === Math.min(expenses.length, 100)
                ? "Clear selection"
                : "Select all"}
            </Button>
          </div>
          <div className="max-h-64 divide-y overflow-y-auto rounded-xl border">
            {expenses.map((c) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-center gap-3 p-3"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={selected.includes(c.id)}
                  disabled={!selected.includes(c.id) && selected.length >= 100}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, c.id]
                        : selected.filter((id) => id !== c.id)
                    )
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{c.description}</span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {c.category} · {c.frequency} input
                  </span>
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {money(
                    monthlyExpensePreview(
                      c.inputAmount ?? c.planned,
                      c.frequency === "weekly",
                      month
                    )
                  )}
                </span>
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Selected expenses become new unpaid plans. Past payments and
            settlement states stay in their original month.
          </p>
        </>
      )}
    </div>
  )
}

export function ExpenseEntryFields({ month }: { month: string }) {
  const w = useWorkspace()
  const id = useId()
  const [mode, setMode] = useState("new")
  const lastMonth = previousMonth(month)
  const [sourceMonth, setSourceMonth] = useState(lastMonth)
  const previous = w.budgets.filter((b) => b.month < month)
  const months = [...new Set([lastMonth, ...previous.map((b) => b.month)])]
    .sort()
    .reverse()
  return (
    <div className="space-y-4">
      <input type="hidden" name="entryMode" value={mode} />
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-mode`}>Add expense by</Label>
        <select
          id={`${id}-mode`}
          className="native-select"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="new">Enter a new expense</option>
          <option value="reuse">Reuse previous expenses</option>
        </select>
      </div>
      {mode === "new" ? (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-description`}>Expense name</Label>
            <Input
              id={`${id}-description`}
              name="description"
              required
              maxLength={160}
            />
          </div>
          <ExpenseInputs month={month} />
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-subcategory`}>Subcategory (optional)</Label>
            <Input id={`${id}-subcategory`} name="subcategory" maxLength={60} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="recurring"
              type="checkbox"
              defaultChecked
              className="size-4 accent-primary"
            />
            Recurring expense
          </label>
        </>
      ) : (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-source`}>Previous month</Label>
            <select
              id={`${id}-source`}
              className="native-select"
              value={sourceMonth}
              onChange={(e) => setSourceMonth(e.target.value)}
            >
              {months.map((value) => (
                <option key={value} value={value}>
                  {new Intl.DateTimeFormat("en-NZ", {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${value}-01T12:00:00Z`))}
                </option>
              ))}
            </select>
          </div>
          <PreviousExpenses
            key={sourceMonth}
            source={previous.find((b) => b.month === sourceMonth)}
            month={month}
          />
        </>
      )}
    </div>
  )
}
