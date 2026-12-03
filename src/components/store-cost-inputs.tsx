import { useId, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function StoreCostInputs() {
  const id = useId()
  const [mode, setMode] = useState("pickup")
  const fields = [
    {
      name: "minimum",
      label: "Minimum merchandise order (NZD)",
      value: "0",
    },
    {
      name: "delivery",
      label: "Delivery charge (blank = unknown)",
      value: "0",
      required: false,
      mode: "delivery",
    },
    {
      name: "freeThreshold",
      label: "Free delivery threshold (optional)",
      required: false,
      mode: "delivery",
    },
    {
      name: "travel",
      label: "Travel cost per visited store (NZD)",
      value: "0",
      mode: "pickup",
    },
    {
      name: "source",
      label: "Rule source or assumption",
      value: "User-entered assumption",
    },
  ]

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-mode`}>Fulfilment mode</Label>
        <select
          id={`${id}-mode`}
          name="mode"
          value={mode}
          onChange={(event) => setMode(event.target.value)}
          required
          className="native-select"
        >
          <option value="pickup">pickup</option>
          <option value="delivery">delivery</option>
        </select>
      </div>
      {fields.map((field) => {
        const inactive = field.mode !== undefined && field.mode !== mode
        return (
          <fieldset
            key={field.name}
            hidden={inactive}
            disabled={inactive}
            className="space-y-1.5"
          >
            <Label htmlFor={`${id}-${field.name}`}>{field.label}</Label>
            <Input
              id={`${id}-${field.name}`}
              name={field.name}
              type={field.name === "source" ? "text" : "number"}
              defaultValue={field.value ?? ""}
              required={field.required !== false}
              min={field.name === "source" ? undefined : "0"}
              step={field.name === "source" ? undefined : "0.01"}
            />
          </fieldset>
        )
      })}
    </div>
  )
}
