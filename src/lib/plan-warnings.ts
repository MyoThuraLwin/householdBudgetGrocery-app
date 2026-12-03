import type { PlanComparison } from "./models"

// Older saved calculations contain IDs in their warnings. Use the saved store
// snapshot so historical results stay readable without using today's cost rules.
export function planWarning(warning: string, stores: PlanComparison["stores"]) {
  const minimum = warning.match(/^Minimum order not reached at (.+)$/)
  if (minimum) {
    const store = stores.find((s) => s.storeId === minimum[1])
    return `${store?.name || "This store"}: the item subtotal is below this store's minimum order. Delivery and travel costs do not count toward the minimum. Review Store costs and recalculate for the current amounts.`
  }
  const missing = warning.match(/^Missing fulfilment rule for (.+)$/)
  if (missing) {
    const store = stores.find((s) => s.storeId === missing[1])
    return `${store?.name || "This store"}: fulfilment costs have not been set for the selected mode. Set them in Store costs and recalculate.`
  }
  const unknown = warning.match(/^Unknown delivery fee at (.+)$/)
  if (unknown) {
    const store = stores.find((s) => s.storeId === unknown[1])
    return `${store?.name || "This store"}: delivery charge is unknown. Set it in Store costs and recalculate.`
  }
  return warning
}
