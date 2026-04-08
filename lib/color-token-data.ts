import fs from 'node:fs'
import path from 'node:path'
import tokens from '../tokens.json'

type TokenLayer = 'primitive' | 'semantic' | 'mode' | 'custom'

type TokenLeaf = {
  canonicalPath: string
  figmaName: string
  layer: TokenLayer
}

type FigmaVariableEntry = {
  collection: string
  mode: string
  name: string
  type: string
  rawValue: string
}

export type ColorTokenItem = {
  canonicalPath: string
  figmaName: string
  layer: 'primitive' | 'semantic' | 'mode'
  value: string
}

export type ColorSectionKey =
  | 'primitives'
  | 'semantic-light'
  | 'semantic-dark'
  | 'modes-light'
  | 'modes-dark'

export type ColorTokenSectionData = {
  key: ColorSectionKey
  items: ColorTokenItem[]
}

const FIGMA_VARIABLES_PATH = path.join(process.cwd(), 'figma-variables-grouped.md')
const FIGMA_VARIABLES_TEXT = fs.readFileSync(FIGMA_VARIABLES_PATH, 'utf8')

const COLLECTIONS = {
  primitive: '1. TailwindCSS V2',
  semantic: '2. Theme V2',
  mode: '3. Mode V2'
} as const

function isTokenLeaf(value: unknown): value is TokenLeaf {
  if (!value || typeof value !== 'object') {
    return false
  }

  return (
    'canonicalPath' in value &&
    'figmaName' in value &&
    'layer' in value &&
    typeof (value as TokenLeaf).canonicalPath === 'string' &&
    typeof (value as TokenLeaf).figmaName === 'string' &&
    typeof (value as TokenLeaf).layer === 'string'
  )
}

function collectTokenLeaves(node: unknown, leaves: TokenLeaf[] = []): TokenLeaf[] {
  if (isTokenLeaf(node)) {
    leaves.push(node)
    return leaves
  }

  if (!node || typeof node !== 'object') {
    return leaves
  }

  for (const value of Object.values(node)) {
    collectTokenLeaves(value, leaves)
  }

  return leaves
}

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

function normalizeColorValue(value: string) {
  if (value === '#FFFFFF00') {
    return 'transparent'
  }

  return value
}

function getPreferredModes(variableName: string, mode: string) {
  const preferredModes = [mode]

  if (variableName.includes('-light')) {
    preferredModes.push('Light')
  }

  if (variableName.includes('-dark')) {
    preferredModes.push('Dark')
  }

  preferredModes.push('Default', 'Mode 1', 'Light', 'Dark')

  return [...new Set(preferredModes.filter(Boolean))]
}

function findVariableEntry(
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

function resolveVariableValue(
  entry: FigmaVariableEntry,
  seen = new Set<string>()
): string | undefined {
  const scopedKey = `${entry.collection}::${entry.mode}::${entry.name}`

  if (seen.has(scopedKey)) {
    return undefined
  }

  seen.add(scopedKey)

  if (!entry.rawValue.startsWith('alias:')) {
    return normalizeColorValue(entry.rawValue)
  }

  const aliasName = entry.rawValue.slice('alias:'.length)
  const aliasEntry = findVariableEntry(aliasName, entry.mode, entry.collection)

  if (!aliasEntry) {
    return undefined
  }

  return resolveVariableValue(aliasEntry, seen)
}

function getTokenSource(token: TokenLeaf) {
  if (token.layer === 'primitive') {
    return {
      collection: COLLECTIONS.primitive,
      mode: 'Default'
    }
  }

  if (token.layer === 'semantic') {
    return {
      collection: COLLECTIONS.semantic,
      mode: token.canonicalPath.endsWith('.dark') ? 'Dark' : 'Light'
    }
  }

  return {
    collection: COLLECTIONS.mode,
    mode: token.canonicalPath.startsWith('modes.dark.') ? 'Dark' : 'Light'
  }
}

function isColorToken(token: TokenLeaf) {
  if (token.layer === 'mode') {
    return true
  }

  return token.canonicalPath.includes('.color.')
}

function buildColorItems(layer: 'primitive' | 'semantic' | 'mode') {
  return collectTokenLeaves(tokens)
    .filter((token) => token.layer === layer)
    .filter(isColorToken)
    .map((token) => {
      const source = getTokenSource(token)
      const entry =
        figmaEntriesByScopedKey.get(
          `${source.collection}::${source.mode}::${token.figmaName}`
        ) ?? findVariableEntry(token.figmaName, source.mode, source.collection)

      const value = entry ? resolveVariableValue(entry) : undefined

      return {
        canonicalPath: token.canonicalPath,
        figmaName: token.figmaName,
        layer,
        value: value ?? 'unresolved'
      }
    })
    .sort((left, right) => left.canonicalPath.localeCompare(right.canonicalPath))
}

const primitiveItems = buildColorItems('primitive')
const semanticItems = buildColorItems('semantic')
const modeItems = buildColorItems('mode')

export const colorSections: ColorTokenSectionData[] = [
  {
    key: 'primitives',
    items: primitiveItems
  },
  {
    key: 'semantic-light',
    items: semanticItems.filter((token) => token.canonicalPath.endsWith('.light'))
  },
  {
    key: 'semantic-dark',
    items: semanticItems.filter((token) => token.canonicalPath.endsWith('.dark'))
  },
  {
    key: 'modes-light',
    items: modeItems.filter((token) => token.canonicalPath.startsWith('modes.light.'))
  },
  {
    key: 'modes-dark',
    items: modeItems.filter((token) => token.canonicalPath.startsWith('modes.dark.'))
  }
]

export function getColorSection(sectionKey: ColorSectionKey) {
  return colorSections.find((section) => section.key === sectionKey)
}
