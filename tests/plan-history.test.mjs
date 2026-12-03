import test from "node:test"
import assert from "node:assert/strict"
import { groupShoppingPlans } from "../src/lib/plan-history.ts"

const plan = (id, createdAt, extra = {}) => ({
  id,
  createdAt,
  listId: "list-a",
  budgetId: "budget-a",
  ...extra,
})

test("recalculations replace the visible result and keep earlier calculations in history", () => {
  const original = plan("original", "2026-12-01T01:00:00Z")
  const otherList = plan("other", "2026-12-02T01:00:00Z", { listId: "list-b" })
  const before = groupShoppingPlans([otherList, original])
  const recalculated = plan("new", "2026-12-03T01:00:00Z")
  const after = groupShoppingPlans([recalculated, otherList, original])
  assert.equal(after.length, 2)
  assert.deepEqual(
    after.map((g) => g.key),
    before.map((g) => g.key)
  )
  assert.equal(after[1].latest.id, "new")
  assert.deepEqual(
    after[1].history.map((p) => p.id),
    ["original"]
  )
  assert.deepEqual(
    [original, otherList].map((p) => p.id),
    ["original", "other"]
  )
})

test("different budgets and lists remain separate even when list names are equal", () => {
  const plans = [
    plan("a", "2026-12-01", { listName: "Weekly shop" }),
    plan("b", "2026-12-02", { budgetId: "budget-b", listName: "Weekly shop" }),
    plan("c", "2026-12-03", { listId: "list-b", listName: "Weekly shop" }),
  ]
  assert.equal(groupShoppingPlans(plans).length, 3)
  assert.deepEqual(groupShoppingPlans([]), [])
})

test("superseded approval and purchase snapshots stay intact, including equal timestamps", () => {
  const old = plan("z-old", "2026-12-01T01:00:00Z", {
    supersededBy: "a-new",
    previousState: "approved",
    state: "superseded",
    purchaseState: "confirmed",
    purchaseId: "purchase-a",
    best: { total: "25.00" },
  })
  const current = plan("a-new", old.createdAt, {
    state: "draft",
    best: { total: "30.00" },
  })
  const frozen = JSON.stringify([old, current])
  const [group] = groupShoppingPlans([old, current])
  assert.equal(group.latest.id, "a-new")
  assert.equal(group.history[0].purchaseId, "purchase-a")
  assert.equal(group.history[0].best.total, "25.00")
  assert.equal(JSON.stringify([old, current]), frozen)
})
