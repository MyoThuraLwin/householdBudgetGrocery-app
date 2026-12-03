import { useId, useState } from "react"
import { Label } from "@/components/ui/label"
import { StockQuantityInput } from "@/components/stock-quantity-input"

const units = ["kg", "g", "l", "ml", "each"]

export function StockUnitInputs({
  initialUnit = "kg",
  initialQuantity,
  quantityName = "quantity",
  quantityLabel = "Quantity",
  unitLabel = "Unit",
  positive = true,
}: {
  initialUnit?: string
  initialQuantity?: string
  quantityName?: string
  quantityLabel?: string
  unitLabel?: string
  positive?: boolean
}) {
  const id = useId()
  const [unit, setUnit] = useState(initialUnit)
  const [savedQuantity, setSavedQuantity] = useState(initialQuantity)

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={id}>{unitLabel}</Label>
        <select
          id={id}
          name="unit"
          className="native-select"
          value={unit}
          onChange={(event) => {
            setUnit(event.target.value)
            setSavedQuantity(undefined)
          }}
          required
        >
          {units.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <StockQuantityInput
        key={unit}
        unit={unit}
        name={quantityName}
        label={quantityLabel}
        initialValue={savedQuantity}
        positive={positive}
      />
    </div>
  )
}
