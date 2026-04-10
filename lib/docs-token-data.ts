import tokens from '../tokens.json'
import {
  findFigmaVariableEntry,
  getFigmaScopedEntry,
  resolveFigmaVariableValue
} from './figma-token-source'

export type TokenLayer = 'primitive' | 'semantic' | 'mode' | 'custom'

export type TokenLeaf = {
  canonicalPath: string
  figmaName: string
  layer: TokenLayer
}

export type ResolvedToken = TokenLeaf & {
  type: string
  value: string
  numericValue?: number
}

export type TokenGroup<T> = {
  id: string
  title: string
  description: string
  items: T[]
}

export type ColorSectionId =
  | 'primitive-colors'
  | 'semantic-light'
  | 'semantic-dark'
  | 'mode-light'
  | 'mode-dark'

export type TokenSection<T> = {
  id: string
  title: string
  description: string
  groups: TokenGroup<T>[]
}

export type DocStat = {
  label: string
  value: string
  note: string
}

export type TypographyScaleItem = {
  name: string
  fontSize: ResolvedToken
  lineHeight: ResolvedToken
}

export type TypographyPresetItem = {
  name: string
  viewport: 'desktop' | 'mobile'
  fontFamily: ResolvedToken
  fontSize: ResolvedToken
  fontWeight: ResolvedToken
  lineHeight: ResolvedToken
  letterSpacing: ResolvedToken
}

const COLLECTIONS = {
  primitive: '1. TailwindCSS V2',
  semantic: '2. Theme V2',
  mode: '3. Mode V2',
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
    if (token.canonicalPath.startsWith('semantic.color.')) {
      return {
        collection: COLLECTIONS.semantic,
        mode: token.canonicalPath.endsWith('.dark') ? 'Dark' : 'Light'
      }
    }

    return {
      collection: COLLECTIONS.semantic,
      mode: 'Default'
    }
  }

  if (token.layer === 'mode') {
    return {
      collection: COLLECTIONS.mode,
      mode: token.canonicalPath.startsWith('modes.dark.') ? 'Dark' : 'Light'
    }
  }

  return {
    collection: COLLECTIONS.custom,
    mode: token.canonicalPath.startsWith('custom.desktop.') ? 'Desktop' : 'Mobile'
  }
}

function parseNumericValue(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function resolveTokenLeaf(token: TokenLeaf): ResolvedToken {
  const source = getTokenSource(token)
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

function sortByCanonicalPath<T extends { canonicalPath: string }>(left: T, right: T) {
  return left.canonicalPath.localeCompare(right.canonicalPath)
}

function getResolvedTokens(filter: (token: TokenLeaf) => boolean) {
  return collectTokenLeaves(tokens)
    .filter(filter)
    .map(resolveTokenLeaf)
    .sort(sortByCanonicalPath)
}

function createGroups<T extends { canonicalPath: string }>(
  items: T[],
  definitions: Array<{
    id: string
    title: string
    description: string
    predicate: (item: T) => boolean
  }>
) {
  return definitions
    .map((definition) => ({
      id: definition.id,
      title: definition.title,
      description: definition.description,
      items: items.filter(definition.predicate)
    }))
    .filter((group) => group.items.length > 0)
}

function stripColorPrefix(path: string) {
  return path
    .replace(/^semantic\.color\./, '')
    .replace(/^modes\.(light|dark)\.base\./, '')
}

function getColorIntent(path: string) {
  const normalizedPath = stripColorPrefix(path)

  if (normalizedPath.startsWith('alpha.')) {
    return 'alpha'
  }

  if (normalizedPath.startsWith('chart.')) {
    return 'charts'
  }

  if (normalizedPath.startsWith('chip.')) {
    return 'chips'
  }

  if (
    /(^|\.)(destructive|warning|success|info)\./.test(normalizedPath)
  ) {
    return 'status'
  }

  if (
    normalizedPath.startsWith('brand.') ||
    normalizedPath.startsWith('accent.') ||
    normalizedPath.startsWith('primary.') ||
    normalizedPath.startsWith('secondary.') ||
    normalizedPath.startsWith('sidebar.primary.') ||
    normalizedPath.startsWith('sidebar.accent.')
  ) {
    return 'brand'
  }

  if (
    normalizedPath.startsWith('border.') ||
    normalizedPath.startsWith('ring.') ||
    normalizedPath.startsWith('input.') ||
    normalizedPath.includes('.border.') ||
    normalizedPath.endsWith('.border') ||
    normalizedPath.startsWith('sidebar.border') ||
    normalizedPath.startsWith('sidebar.ring')
  ) {
    return 'borders'
  }

  if (
    normalizedPath.startsWith('foreground.') ||
    normalizedPath.includes('.foreground.') ||
    normalizedPath.endsWith('.foreground') ||
    normalizedPath === 'foreground.default' ||
    normalizedPath === 'foreground.inverted' ||
    normalizedPath === 'foreground.white' ||
    normalizedPath === 'card.foreground' ||
    normalizedPath === 'card.muted.foreground' ||
    normalizedPath === 'popover.foreground' ||
    normalizedPath === 'sidebar.foreground'
  ) {
    return 'text-foreground'
  }

  return 'surfaces'
}

function getPrimitiveColorGroups(items: ResolvedToken[]) {
  return createGroups(items, [
    {
      id: 'base-neutrals',
      title: 'Base neutrals',
      description:
        'Raw black, white and transparent values used as the lowest-level neutral references.',
      predicate: (item) => item.canonicalPath.includes('.base.')
    },
    {
      id: 'palette',
      title: 'Palette',
      description:
        'Tailwind color families promoted as Fluxion primitives for palette construction and token aliasing.',
      predicate: (item) => !item.canonicalPath.includes('.base.')
    }
  ])
}

function getIntentColorGroups(items: ResolvedToken[]) {
  return createGroups(items, [
    {
      id: 'surfaces',
      title: 'Surfaces',
      description:
        'Background, card, popover and muted fills that define planes, containers and resting surfaces.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'surfaces'
    },
    {
      id: 'text-foreground',
      title: 'Text and foreground',
      description:
        'Foreground roles for readable text, inverted text and content placed on colored surfaces.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'text-foreground'
    },
    {
      id: 'borders',
      title: 'Borders and rings',
      description:
        'Stroke, input and focus colors that define separation, outlines and emphasis.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'borders'
    },
    {
      id: 'brand',
      title: 'Brand and actions',
      description:
        'Brand roles, accent roles and action colors that carry Fluxion identity and interactive emphasis.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'brand'
    },
    {
      id: 'status',
      title: 'Status',
      description:
        'Feedback tokens for destructive, warning, success and info states.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'status'
    },
    {
      id: 'charts',
      title: 'Charts',
      description:
        'Sequential chart colors intended for data visualization and series differentiation.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'charts'
    },
    {
      id: 'chips',
      title: 'Chips',
      description:
        'Foreground and background pairs used for chip and label styling across themes.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'chips'
    },
    {
      id: 'alpha',
      title: 'Alpha overlays',
      description:
        'Opacity tokens used to build overlays, scrims and translucent variants in resolved modes.',
      predicate: (item) => getColorIntent(item.canonicalPath) === 'alpha'
    }
  ])
}

function getOrderedScaleName(name: string) {
  const order = [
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

  return order.indexOf(name)
}

function buildTypographyScaleItems() {
  const tokenMap = new Map(
    getResolvedTokens(
      (token) =>
        token.layer === 'semantic' &&
        token.canonicalPath.startsWith('semantic.typography.scale.')
    ).map((token) => [token.canonicalPath, token] as const)
  )

  return [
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
    .map((name) => {
      const fontSize = tokenMap.get(`semantic.typography.scale.${name}.fontSize`)
      const lineHeight = tokenMap.get(
        `semantic.typography.scale.${name}.lineHeight`
      )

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

function buildTypographyPresetItems(viewport: 'desktop' | 'mobile') {
  const tokenMap = new Map(
    getResolvedTokens(
      (token) =>
        token.layer === 'custom' &&
        token.canonicalPath.startsWith(`custom.${viewport}.typography.heading.`)
    ).map((token) => [token.canonicalPath, token] as const)
  )

  return ['sm', 'md', 'lg', 'xl']
    .map((name) => {
      const basePath = `custom.${viewport}.typography.heading.${name}`
      const fontFamily = tokenMap.get(`${basePath}.fontFamily`)
      const fontSize = tokenMap.get(`${basePath}.fontSize`)
      const fontWeight = tokenMap.get(`${basePath}.fontWeight`)
      const lineHeight = tokenMap.get(`${basePath}.lineHeight`)
      const letterSpacing = tokenMap.get(`${basePath}.letterSpacing`)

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
        viewport,
        fontFamily,
        fontSize,
        fontWeight,
        lineHeight,
        letterSpacing
      }
    })
    .filter(Boolean) as TypographyPresetItem[]
}

export function formatTokenValue(token: ResolvedToken) {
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

    if (token.figmaName.startsWith('opacity/')) {
      return token.value
    }

    return `${token.value}px`
  }

  return token.value
}

const primitiveColorTokens = getResolvedTokens(
  (token) => token.layer === 'primitive' && token.canonicalPath.startsWith('primitives.color.')
)

const semanticColorTokens = getResolvedTokens(
  (token) => token.layer === 'semantic' && token.canonicalPath.startsWith('semantic.color.')
)

const modeColorTokens = getResolvedTokens(
  (token) => token.layer === 'mode' && token.canonicalPath.startsWith('modes.')
)

export const colorDocSections: Record<ColorSectionId, TokenSection<ResolvedToken>> = {
  'primitive-colors': {
    id: 'primitive-colors',
    title: 'Primitive colors',
    description:
      'TailwindCSS V2 primitives define the raw palette that higher Fluxion layers alias and compose.',
    groups: getPrimitiveColorGroups(primitiveColorTokens)
  },
  'semantic-light': {
    id: 'semantic-light',
    title: 'Semantic colors, light',
    description:
      'Theme V2 semantic roles for the light theme. These tokens describe intent rather than raw pigment.',
    groups: getIntentColorGroups(
      semanticColorTokens.filter((token) => token.canonicalPath.endsWith('.light'))
    )
  },
  'semantic-dark': {
    id: 'semantic-dark',
    title: 'Semantic colors, dark',
    description:
      'Theme V2 semantic roles for the dark theme. These keep the same meaning while resolving to dark-safe values.',
    groups: getIntentColorGroups(
      semanticColorTokens.filter((token) => token.canonicalPath.endsWith('.dark'))
    )
  },
  'mode-light': {
    id: 'mode-light',
    title: 'Mode-resolved colors, light',
    description:
      'Mode V2 light outputs expose explicit light-mode values for implementation and runtime consumption.',
    groups: getIntentColorGroups(
      modeColorTokens.filter((token) => token.canonicalPath.startsWith('modes.light.'))
    )
  },
  'mode-dark': {
    id: 'mode-dark',
    title: 'Mode-resolved colors, dark',
    description:
      'Mode V2 dark outputs expose explicit dark-mode values for implementation and runtime consumption.',
    groups: getIntentColorGroups(
      modeColorTokens.filter((token) => token.canonicalPath.startsWith('modes.dark.'))
    )
  }
}

export const colorDocStats: DocStat[] = [
  {
    label: 'Primitive',
    value: String(primitiveColorTokens.length),
    note: 'Raw palette tokens promoted from TailwindCSS V2.'
  },
  {
    label: 'Semantic',
    value: String(semanticColorTokens.length),
    note: 'Theme V2 role-based colors across light and dark.'
  },
  {
    label: 'Modes',
    value: String(modeColorTokens.length),
    note: 'Resolved Mode V2 outputs for explicit theme consumption.'
  }
]

export const spacingDocSections: Array<TokenSection<ResolvedToken>> = [
  {
    id: 'primitive-spacing',
    title: 'Primitive spacing',
    description:
      'TailwindCSS V2 spacing primitives define the base interval scale used throughout Fluxion.',
    groups: [
      {
        id: 'spacing-scale',
        title: 'Spacing scale',
        description:
          'Raw spacing steps for layout rhythm, padding, gaps and offsets.',
        items: getResolvedTokens(
          (token) =>
            token.layer === 'primitive' &&
            token.canonicalPath.startsWith('primitives.space.')
        )
      }
    ]
  },
  {
    id: 'desktop-layout-spacing',
    title: 'Desktop layout spacing',
    description:
      'Custom V2 desktop tokens translate the primitive scale into product-facing layout decisions.',
    groups: createGroups(
      getResolvedTokens(
        (token) =>
          token.layer === 'custom' &&
          token.canonicalPath.startsWith('custom.desktop.layout.')
      ),
      [
        {
          id: 'desktop-containers',
          title: 'Containers',
          description:
            'Horizontal padding tokens that control desktop container inset.',
          predicate: (token) => token.canonicalPath.includes('.container.')
        },
        {
          id: 'desktop-sections',
          title: 'Sections',
          description:
            'Vertical spacing tokens for major page sections on desktop.',
          predicate: (token) =>
            token.canonicalPath.includes('.section.') &&
            !token.canonicalPath.includes('.sectionTitle.')
        },
        {
          id: 'desktop-section-titles',
          title: 'Section titles',
          description:
            'Gap tokens between section titles and adjacent content blocks.',
          predicate: (token) => token.canonicalPath.includes('.sectionTitle.')
        }
      ]
    )
  },
  {
    id: 'mobile-layout-spacing',
    title: 'Mobile layout spacing',
    description:
      'Custom V2 mobile tokens adapt layout rhythm and container inset for compact viewports.',
    groups: createGroups(
      getResolvedTokens(
        (token) =>
          token.layer === 'custom' &&
          token.canonicalPath.startsWith('custom.mobile.layout.')
      ),
      [
        {
          id: 'mobile-containers',
          title: 'Containers',
          description:
            'Horizontal padding tokens that control mobile container inset.',
          predicate: (token) => token.canonicalPath.includes('.container.')
        },
        {
          id: 'mobile-sections',
          title: 'Sections',
          description:
            'Vertical spacing tokens for major page sections on mobile.',
          predicate: (token) =>
            token.canonicalPath.includes('.section.') &&
            !token.canonicalPath.includes('.sectionTitle.')
        },
        {
          id: 'mobile-section-titles',
          title: 'Section titles',
          description:
            'Gap tokens between section titles and adjacent content blocks on mobile.',
          predicate: (token) => token.canonicalPath.includes('.sectionTitle.')
        }
      ]
    )
  }
]

export const spacingDocStats: DocStat[] = [
  {
    label: 'Primitive',
    value: String(
      spacingDocSections
        .find((section) => section.id === 'primitive-spacing')
        ?.groups.reduce((total, group) => total + group.items.length, 0) ?? 0
    ),
    note: 'Base spacing intervals from TailwindCSS V2.'
  },
  {
    label: 'Desktop',
    value: String(
      spacingDocSections
        .find((section) => section.id === 'desktop-layout-spacing')
        ?.groups.reduce((total, group) => total + group.items.length, 0) ?? 0
    ),
    note: 'Stable desktop layout spacing decisions from Custom V2.'
  },
  {
    label: 'Mobile',
    value: String(
      spacingDocSections
        .find((section) => section.id === 'mobile-layout-spacing')
        ?.groups.reduce((total, group) => total + group.items.length, 0) ?? 0
    ),
    note: 'Compact-layout spacing decisions for mobile.'
  }
]

export const radiusDocSections: Array<TokenSection<ResolvedToken>> = [
  {
    id: 'primitive-radius',
    title: 'Primitive radius',
    description:
      'TailwindCSS V2 primitives define the raw rounding scale available to the system.',
    groups: [
      {
        id: 'radius-primitive-scale',
        title: 'Radius scale',
        description:
          'Low-level corner radius values from none through fully rounded.',
        items: getResolvedTokens(
          (token) =>
            token.layer === 'primitive' &&
            token.canonicalPath.startsWith('primitives.radius.')
        )
      }
    ]
  },
  {
    id: 'semantic-radius',
    title: 'Semantic radius',
    description:
      'Theme V2 semantic radius tokens define the public rounding contract used by Fluxion surfaces and components.',
    groups: [
      {
        id: 'radius-semantic-scale',
        title: 'Semantic radius scale',
        description:
          'Named radius roles that should be preferred over raw primitive values in product work.',
        items: getResolvedTokens(
          (token) =>
            token.layer === 'semantic' &&
            token.canonicalPath.startsWith('semantic.radius.')
        )
      }
    ]
  }
]

export const radiusDocStats: DocStat[] = [
  {
    label: 'Primitive',
    value: String(
      radiusDocSections
        .find((section) => section.id === 'primitive-radius')
        ?.groups.reduce((total, group) => total + group.items.length, 0) ?? 0
    ),
    note: 'Raw radius values from none to fully rounded.'
  },
  {
    label: 'Semantic',
    value: String(
      radiusDocSections
        .find((section) => section.id === 'semantic-radius')
        ?.groups.reduce((total, group) => total + group.items.length, 0) ?? 0
    ),
    note: 'Public rounding contract intended for system usage.'
  }
]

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
  scale: buildTypographyScaleItems().sort(
    (left, right) => getOrderedScaleName(left.name) - getOrderedScaleName(right.name)
  ),
  desktopPresets: buildTypographyPresetItems('desktop'),
  mobilePresets: buildTypographyPresetItems('mobile')
}

export const typographyDocStats: DocStat[] = [
  {
    label: 'Families',
    value: String(typographyDocData.families.length),
    note: 'Approved semantic font families.'
  },
  {
    label: 'Weights',
    value: String(typographyDocData.weights.length),
    note: 'Semantic weight scale for implementation.'
  },
  {
    label: 'Scale',
    value: String(typographyDocData.scale.length),
    note: 'Font size and line-height pairings.'
  },
  {
    label: 'Presets',
    value: String(
      typographyDocData.desktopPresets.length + typographyDocData.mobilePresets.length
    ),
    note: 'Viewport-specific heading compositions from Custom V2.'
  }
]
