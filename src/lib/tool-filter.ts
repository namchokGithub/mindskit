type FilterableTool = { name: string; description: string; category: string }

/** Tools whose name, description, or category name contain every word of the query (case-insensitive). */
export function filterTools<T extends FilterableTool>(
  tools: readonly T[],
  categories: readonly { id: string; name: string }[],
  query: string,
): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return [...tools]
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))
  return tools.filter((tool) => {
    const haystack = `${tool.name} ${tool.description} ${categoryNames.get(tool.category) ?? ''}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
