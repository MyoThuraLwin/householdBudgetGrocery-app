import { useState } from "react"
import { Input } from "@/components/ui/input"

type CurrencyInputProps = {
  id: string
  name: string
  label: string
  increment: number
  defaultValue?: string | number
  value?: string
  onValueChange?: (value: string) => void
  required?: boolean
  "aria-describedby"?: string
}

export function CurrencyInput({
  id,
  name,
  label,
  increment,
  defaultValue = "",
  value,
  onValueChange,
  required = true,
  "aria-describedby": describedBy,
}: CurrencyInputProps) {
  const [draft, setDraft] = useState(() =>
    defaultValue === "" ? "" : Number(defaultValue).toFixed(2)
  )
  const amount = value ?? draft
  const change = (next: string) => {
    setDraft(next)
    onValueChange?.(next)
  }
  const step = (direction: number) => {
    const cents = Math.round(Number(amount || 0) * 100)
    if (!Number.isFinite(cents)) return
    change(
      (
        Math.min(
          99999999999999,
          Math.max(0, cents + direction * increment * 100)
        ) / 100
      ).toFixed(2)
    )
  }
  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type="number"
        min="0"
        max="999999999999.99"
        step="0.01"
        required={required}
        value={amount}
        aria-describedby={describedBy}
        className="[appearance:textfield] pr-12 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        onChange={(e) => change(e.target.value)}
        onBlur={() => {
          if (amount !== "" && Number.isFinite(Number(amount)))
            change(Number(amount).toFixed(2))
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault()
            step(e.key === "ArrowUp" ? 1 : -1)
          }
        }}
      />
      <div className="absolute inset-y-1 right-2 grid w-7 grid-rows-2">
        <button
          type="button"
          aria-label={`Increase ${label} by ${increment}`}
          onClick={() => step(1)}
          className="rounded-t-md text-xs leading-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
        >
          ▴
        </button>
        <button
          type="button"
          aria-label={`Decrease ${label} by ${increment}`}
          onClick={() => step(-1)}
          className="rounded-b-md text-xs leading-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
        >
          ▾
        </button>
      </div>
    </div>
  )
}
