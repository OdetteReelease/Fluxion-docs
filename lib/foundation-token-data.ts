import tokens from '../tokens.json'
import {
  findFigmaVariableEntry,
  getFigmaScopedEntry,
  resolveFigmaVariableValue
} from './figma-token-source'

type TokenLayer = 'primitive' | 'semantic' | 'mode' | 'custom'

type TokenLeaf = {
  canonicalPath: string
  figmaName: string
  layer: TokenLayer
}

type ResolvedTokenLeaf = TokenLeaf & {
  type: string
  value: string
  numericValue?: number
}

type TypographyScaleItem = {
  name: string
  fontSize: ResolvedTokenLeaf
  lineHeight: ResolvedTokenLeaf
}

type TypographyPresetItem = {
  name: string
  fontFamily: ResolvedTokenLeaf
  fontSize: ResolvedTokenLeaf
  fontWeight: ResolvedTokenLeaf
  letterSpacing: ResolvedTokenLeaf
  lineHeight: ResolvedTokenLeaf
}

const COLLECTIONS = {
  primitive: '1. TailwindCSS V2',
  semantic: '2. Theme V2',
  custom: '4. Custom V2'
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
      mode: 'Default'
    }
  }

  if (token.layer === 'custom') {
    return {
      collection: COLLECTIONS.custom,
      mode: token.canonicalPath.startsWith('custom.desktop.') ? 'Desktop' : 'Mobile'
    }
  }

  return undefined
}

function parseNumericValue(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function resolveTokenLeaf(token: TokenLeaf): ResolvedTokenLeaf {
  const source = getTokenSource(token)

  if (!source) {
    return {
      ...token,
      type: 'UNRESOLVED',
      value: 'unresolved'
    }
  }

  const entry =
    getFigmaScopedEntry(source.collection, source.mode, token.figmaName) ??
    findFigmaVariableEntry(token.figmaName, source.mode, source.collection)

  const value = entry ? resolveFigmaVariableValue(entry) : undefined

  return {
    ...token,
    type: entry?.type ?? 'UNRESOLVED',
    value: value ?? 'unresolved',
    numericValue: value ? parseNumericValue(value) : undefined
  }
}

function getResolvedTokens(filter: (token: TokenLeaf) => boolean) {
  return collectTokenLeaves(tokens)
    .filter(filter)
    .map(resolveTokenLeaf)
    .sort((left, right) => left.canonicalPath.localeCompare(right.canonicalPath))
}

function getSemanticScaleItems() {
  const tokensByPath = new Map(
    getResolvedTokens(
      (token) =>
        token.layer === 'semantic' &&
        token.canonicalPath.startsWith('semantic.typography.scale.')
    ).map((token) => [token.canonicalPath, token] as const)
  )

  const scales = [
    'xxs',
    'xs',
    'sm',
    'base',
    'lg',
    'xl',
    '2xl',
    '3xl',
    '4xl',
    '5xl',
    '6xl',
    '7xl',
    '8xl',
    '9xl'
  ]

  return scales
    .map((name) => {
      const fontSize = tokensByPath.get(`semantic.typography.scale.${name}.fontSize`)
      const lineHeight = tokensByPath.get(`semantic.typography.scale.${name}.lineHeight`)

      if (!fontSize || !lineHeight) {
        return undefined
      }

      return {
        name,
        fontSize,
        lineHeight
      }
    })
    .filter(Boolean) as TypographyScaleItem[]
}

function getTypographyPresetItems(viewport: 'desktop' | 'mobile') {
  const tokensByPath = new Map(
    getResolvedTokens(
      (token) =>
        token.layer === 'custom' &&
        token.canonicalPath.startsWith(`custom.${viewport}.typography.heading.`)
    ).map((token) => [token.canonicalPath, token] as const)
  )

  const sizes = ['sm', 'md', 'lg', 'xl']

  return sizes
    .map((name) => {
      const basePath = `custom.${viewport}.typography.heading.${name}`
      const fontFamily = tokensByPath.get(`${basePath}.fontFamily`)
      const fontSize = tokensByPath.get(`${basePath}.fontSize`)
      const fontWeight = tokensByPath.get(`${basePath}.fontWeight`)
      const lineHeight = tokensByPath.get(`${basePath}.lineHeight`)
      const letterSpacing = tokensByPath.get(`${basePath}.letterSpacing`)

      if (
        !fontFamily ||
        !fontSize ||
        !fontWeight ||
        !lineHeight ||
        !letterSpacing
      ) {
        return undefined
      }

      return {
        name,
        fontFamily,
        fontSize,
        fontWeight,
        lineHeight,
        letterSpacing
      }
    })
    .filter(Boolean) as TypographyPresetItem[]
}

export function formatTokenValue(token: ResolvedTokenLeaf) {
  if (token.value === 'unresolved') {
    return token.value
  }

  if (token.type === 'STRING') {
    return token.value
  }

  if (token.type === 'FLOAT') {
    if (token.figmaName.startsWith('font-weight/')) {
      return token.value
    }

    return `${token.value}px`
  }

  return token.value
}

export const spacingDocData = {
  primitive: getResolvedTokens(
    (token) =>
      token.layer === 'primitive' && token.canonicalPath.startsWith('primitives.space.')
  ),
  desktop: getResolvedTokens(
    (token) =>
      token.layer === 'custom' &&
      token.canonicalPath.startsWith('custom.desktop.layout.')
  ),
  mobile: getResolvedTokens(
    (token) =>
      token.layer === 'custom' &&
      token.canonicalPath.startsWith('custom.mobile.layout.')
  )
}

export const radiusDocData = {
  primitive: getResolvedTokens(
    (token) =>
      token.layer === 'primitive' && token.canonicalPath.startsWith('primitives.radius.')
  ),
  semantic: getResolvedTokens(
    (token) =>
      token.layer === 'semantic' && token.canonicalPath.startsWith('semantic.radius.')
  )
}

export const typographyDocData = {
  families: getResolvedTokens(
    (token) =>
      token.layer === 'semantic' &&
      token.canonicalPath.startsWith('semantic.typography.font.family.')
  ),
  weights: getResolvedTokens(
    (token) =>
      token.layer === 'semantic' &&
      token.canonicalPath.startsWith('semantic.typography.font.weight.')
  ),
  scale: getSemanticScaleItems(),
  desktopHeadings: getTypographyPresetItems('desktop'),
  mobileHeadings: getTypographyPresetItems('mobile')
}
