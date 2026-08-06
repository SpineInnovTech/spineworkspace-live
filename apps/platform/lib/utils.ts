type ClassValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | ClassArray
  | ClassDictionary

interface ClassDictionary {
  [key: string]: unknown
}

interface ClassArray extends Array<ClassValue> {}

function flatten(value: ClassValue): string[] {
  if (value === null || value === undefined || value === false || value === '') {
    return []
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return [String(value)]
  }

  if (Array.isArray(value)) {
    return value.flatMap(flatten)
  }

  if (typeof value === 'object') {
    return Object.entries(value)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
  }

  return []
}

export function cn(...inputs: ClassValue[]): string {
  return inputs.flatMap(flatten).filter(Boolean).join(' ')
}
