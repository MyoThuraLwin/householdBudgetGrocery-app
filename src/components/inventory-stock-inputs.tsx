import { StockUnitInputs } from "@/components/stock-unit-inputs"

export function InventoryStockInputs({
  item,
}: {
  item?: { unit: string; minimum: string }
}) {
  return (
    <StockUnitInputs
      initialUnit={item?.unit}
      initialQuantity={item?.minimum}
      quantityName="minimum"
      quantityLabel="Minimum usable stock"
      unitLabel="Stock unit"
      positive={false}
    />
  )
}
