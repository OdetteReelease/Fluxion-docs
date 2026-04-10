import fs from 'node:fs'
import path from 'node:path'

export type FigmaVariableEntry = {
  collection: string
  mode: string
  name: string
  type: string
  rawValue: string
}

const FIGMA_VARIABLES_PATH = path.join(process.cwd(), 'figma-variables-grouped.md')
const FIGMA_VARIABLES_TEXT = fs.readFileSync(FIGMA_VARIABLES_PATH, 'utf8')

function parseFigmaEntries(source: string): FigmaVariableEntry[] {
  const entries: FigmaVariableEntry[] = []
  let currentCollection = ''
  let currentMode = ''

  for (const line of source.split('\n')) {
    if (line.startsWith('## ')) {
      currentCollection = line.slice(3).trim()
      continue
    }

    if (line.startsWith('### ')) {
      currentMode = line.slice(4).trim()
      continue
    }

    if (!line.includes(' | ')) {
      continue
    }

    const parts = line.split(' | ')
    if (parts.length !== 3) {
      continue
    }

    const [name, type, rawValue] = parts

    entries.push({
      collection: currentCollection,
      mode: currentMode,
      name: name.trim(),
      type: type.trim(),
      rawValue: rawValue.trim()
    })
  }

  return entries
}

const figmaEntries = parseFigmaEntries(FIGMA_VARIABLES_TEXT)
const figmaEntriesByScopedKey = new Map<string, FigmaVariableEntry>()
const figmaEntriesByName = new Map<string, FigmaVariableEntry[]>()

for (const entry of figmaEntries) {
  figmaEntriesByScopedKey.set(
    `${entry.collection}::${entry.mode}::${entry.name}`,
    entry
  )

  const existingEntries = figmaEntriesByName.get(entry.name) ?? []
  existingEntries.push(entry)
  figmaEntriesByName.set(entry.name, existingEntries)
}

function getPreferredModes(variableName: string, mode: string) {
  const preferredModes = [mode]

  if (variableName.includes('-light')) {
    preferredModes.push('Light')
  }

  if (variableName.includes('-dark')) {
    preferredModes.push('Dark')
  }

  preferredModes.push('Default', 'Mode 1', 'Light', 'Dark', 'Desktop', 'Mobile')

  return [...new Set(preferredModes.filter(Boolean))]
}

function normalizeVariableValue(value: string) {
  if (value === '#FFFFFF00') {
    return 'transparent'
  }

  return value
}

export function getFigmaScopedEntry(
  collection: string,
  mode: string,
  name: string
) {
  return figmaEntriesByScopedKey.get(`${collection}::${mode}::${name}`)
}

export function findFigmaVariableEntry(
  variableName: string,
  preferredMode: string,
  preferredCollection?: string
) {
  const entries = figmaEntriesByName.get(variableName) ?? []

  if (!entries.length) {
    return undefined
  }

  if (preferredCollection) {
    const exactScopedEntry = entries.find(
      (entry) =>
        entry.collection === preferredCollection && entry.mode === preferredMode
    )

    if (exactScopedEntry) {
      return exactScopedEntry
    }
  }

  const preferredModes = getPreferredModes(variableName, preferredMode)

  for (const mode of preferredModes) {
    const exactModeEntry = entries.find((entry) => entry.mode === mode)
    if (exactModeEntry) {
      return exactModeEntry
    }
  }

  if (entries.length === 1) {
    return entries[0]
  }

  return entries[0]
}

export function resolveFigmaVariableValue(
  entry: FigmaVariableEntry,
  seen = new Set<string>()
): string | undefined {
  const scopedKey = `${entry.collection}::${entry.mode}::${entry.name}`

  if (seen.has(scopedKey)) {
    return undefined
  }

  seen.add(scopedKey)

  if (!entry.rawValue.startsWith('alias:')) {
    return normalizeVariableValue(entry.rawValue)
  }

  const aliasName = entry.rawValue.slice('alias:'.length)
  const aliasEntry = findFigmaVariableEntry(aliasName, entry.mode, entry.collection)

  if (!aliasEntry) {
    return undefined
  }

  return resolveFigmaVariableValue(aliasEntry, seen)
}
