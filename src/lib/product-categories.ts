import type { Workspace } from "@/context"

export const productCategories = [
  "Dairy",
  "Meat",
  "Vegetable",
  "Egg",
  "Pantry",
  "Fruit",
]

export function stockCategoryOptions(
  workspace: Pick<Workspace, "inventory" | "products">,
  currentCategory?: string
) {
  const categories = [
    ...new Set([
      ...productCategories,
      ...workspace.inventory.map((item) => item.category),
      ...workspace.products.map((listing) => listing.product.category),
    ]),
  ]
  if (currentCategory && !categories.includes(currentCategory)) {
    categories.unshift(currentCategory)
  }
  return categories.map((value) => ({ value, label: value }))
}
