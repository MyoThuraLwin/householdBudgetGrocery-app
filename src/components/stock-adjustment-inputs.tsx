import { useId, useState } from "react"
import { Label } from "@/components/ui/label"
import { StockQuantityInput } from "@/components/stock-quantity-input"

export function StockAdjustmentInputs({
  batches,
}: {
  batches: { id: string; label: string; unit: string }[]
}) {
  const id = useId()
  const [batchId, setBatchId] = useState("")
  const batch = batches.find((item) => item.id === batchId)

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={id}>Purchased batch to reconcile (optional)</Label>
        <select
          id={id}
          name="batchId"
          className="native-select"
          value={batchId}
          onChange={(event) => setBatchId(event.target.value)}
        >
          <option value="">No stock change — financial adjustment only</option>
          {batches.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      {batch && (
        <StockQuantityInput
          key={batch.id}
          unit={batch.unit}
          name="stockDelta"
          label={`Stock change (${batch.unit}; negative to remove; optional)`}
          initialValue="0"
          allowNegative
          required={false}
        />
      )}
    </div>
  )
}
