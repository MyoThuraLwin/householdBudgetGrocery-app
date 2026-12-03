import type { ShoppingPlan } from "./models"

export const planGroupKey = (plan: Pick<ShoppingPlan, "listId" | "budgetId">) =>
  JSON.stringify([plan.listId, plan.budgetId])

export function groupShoppingPlans(plans: ShoppingPlan[]) {
  const groups = new Map<string, ShoppingPlan[]>()
  for (const plan of plans) {
    const key = planGroupKey(plan)
    const group = groups.get(key) ?? []
    group.push(plan)
    groups.set(key, group)
  }
  return [...groups]
    .map(([key, snapshots]) => {
      const sorted = [...snapshots].sort(
        (a, b) =>
          Number(!!a.supersededBy) - Number(!!b.supersededBy) ||
          b.createdAt.localeCompare(a.createdAt) ||
          b.id.localeCompare(a.id)
      )
      return {
        key,
        latest: sorted[0],
        history: sorted.slice(1),
        // Keep the frame's original position when a new calculation arrives.
        firstCreatedAt: snapshots.reduce(
          (oldest, p) => (p.createdAt < oldest ? p.createdAt : oldest),
          snapshots[0].createdAt
        ),
      }
    })
    .sort(
      (a, b) =>
        b.firstCreatedAt.localeCompare(a.firstCreatedAt) ||
        a.key.localeCompare(b.key)
    )
}
