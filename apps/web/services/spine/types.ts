export interface SpineEntity {
  id: string
  type: string
  attributes: Record<string, unknown>
  relationships?: Record<string, string[]>
}

export interface SpineQuery {
  projectionId: string
  params?: Record<string, unknown>
}
