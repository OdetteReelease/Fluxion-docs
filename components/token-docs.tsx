import type { CSSProperties } from 'react'
import {
  colorDocSections,
  colorDocStats,
  formatTokenValue,
  radiusDocSections,
  radiusDocStats,
  spacingDocSections,
  spacingDocStats,
  typographyDocData,
  typographyDocStats,
  type DocStat,
  type ColorSectionId,
  type ResolvedToken,
  type TokenLayer,
  type TokenSection,
  type TypographyPresetItem,
  type TypographyScaleItem
} from '../lib/docs-token-data'

function getLayerLabel(layer: TokenLayer) {
  const labels: Record<TokenLayer, string> = {
    primitive: 'Primitive',
    semantic: 'Semantic',
    mode: 'Mode',
    custom: 'Custom'
  }

  return labels[layer]
}

function LayerBadge({ layer }: { layer: TokenLayer }) {
  return <span className={`token-layer-badge token-layer-${layer}`}>{getLayerLabel(layer)}</span>
}

function TokenIdentity({ token }: { token: ResolvedToken }) {
  return (
    <div className="token-identity">
      <div className="token-identity-topline">
        <code className="token-canonical-path">{token.canonicalPath}</code>
        <LayerBadge layer={token.layer} />
      </div>
      <span className="token-figma-name">{token.figmaName}</span>
    </div>
  )
}

function TokenValuePill({ value }: { value: string }) {
  return <code className="token-value-pill">{value}</code>
}

export function DocStatGrid({ stats }: { stats: DocStat[] }) {
  return (
    <div className="docs-stat-grid" role="list">
      {stats.map((stat) => (
        <article className="docs-stat-card" key={stat.label} role="listitem">
          <span className="docs-stat-label">{stat.label}</span>
          <strong className="docs-stat-value">{stat.value}</strong>
          <p className="docs-stat-note">{stat.note}</p>
        </article>
      ))}
    </div>
  )
}

export function GuidanceGrid({
  items
}: {
  items: Array<{ title: string; body: string }>
}) {
  return (
    <div className="docs-guidance-grid">
      {items.map((item) => (
        <article className="docs-guidance-card" key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  )
}

function getColorSwatchStyle(value: string): CSSProperties {
  return {
    '--token-color': value === 'unresolved' ? 'transparent' : value
  } as CSSProperties
}

function getSpacingPreviewStyle(value?: number): CSSProperties {
  const width = Math.min(Math.max(value ?? 0, 2), 180)

  return {
    width: `${width}px`
  }
}

function getRadiusPreviewStyle(value?: number): CSSProperties {
  if (value === undefined) {
    return {}
  }

  return {
    borderRadius: value >= 9999 ? '9999px' : `${value}px`
  }
}

function getTypographyPreviewStyle(options: {
  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  lineHeight?: number
  letterSpacing?: number
}): CSSProperties {
  return {
    fontFamily: options.fontFamily
      ? `${options.fontFamily}, ui-sans-serif, system-ui, sans-serif`
      : undefined,
    fontSize: options.fontSize ? `${options.fontSize}px` : undefined,
    fontWeight: options.fontWeight,
    lineHeight: options.lineHeight ? `${options.lineHeight}px` : undefined,
    letterSpacing:
      options.letterSpacing !== undefined ? `${options.letterSpacing}px` : undefined
  }
}

export function SourceOfTruthNotice() {
  return (
    <aside className="docs-notice" aria-label="Source of truth note">
      <p className="docs-notice-title">Source of truth</p>
      <ul className="docs-notice-list">
        <li>Figma remains the authoritative source for names, structure and values.</li>
        <li>`canonicalPath` is the public path used in documentation and code-facing references.</li>
        <li>`figmaName` is the original variable name used in the Figma file.</li>
      </ul>
    </aside>
  )
}

function TokenGroupHeader({
  id,
  title,
  description
}: {
  id: string
  title: string
  description: string
}) {
  return (
    <header className="token-group-header">
      <h4 id={id}>{title}</h4>
      <p>{description}</p>
    </header>
  )
}

function MeasurementTokenGroup({
  sectionId,
  group,
  preview
}: {
  sectionId: string
  group: TokenSection<ResolvedToken>['groups'][number]
  preview: 'spacing' | 'radius'
}) {
  const headerId = `${sectionId}-${group.id}`

  return (
    <section className="docs-token-group" aria-labelledby={headerId}>
      <TokenGroupHeader
        id={headerId}
        title={group.title}
        description={group.description}
      />
      <div className="docs-token-list" role="list">
        {group.items.map((token) => (
          <article
            className="docs-token-row"
            key={token.canonicalPath}
            role="listitem"
          >
            <div className={`docs-token-preview docs-token-preview-${preview}`} aria-hidden="true">
              {preview === 'spacing' ? (
                <span
                  className="spacing-token-preview-bar"
                  style={getSpacingPreviewStyle(token.numericValue)}
                />
              ) : (
                <span
                  className="radius-token-preview-card"
                  style={getRadiusPreviewStyle(token.numericValue)}
                />
              )}
            </div>

            <TokenIdentity token={token} />
            <TokenValuePill value={formatTokenValue(token)} />
          </article>
        ))}
      </div>
    </section>
  )
}

function TypographyTokenFact({
  label,
  token
}: {
  label: string
  token: ResolvedToken
}) {
  return (
    <article className="typography-token-fact">
      <div className="typography-token-fact-copy">
        <span className="typography-token-fact-label">{label}</span>
        <TokenIdentity token={token} />
      </div>
      <TokenValuePill value={formatTokenValue(token)} />
    </article>
  )
}

export function ColorDocSection({ sectionId }: { sectionId: ColorSectionId }) {
  const section = colorDocSections[sectionId]

  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">{section.description}</p>

      {section.groups.map((group) => (
        <section
          className="docs-token-group"
          key={group.id}
          aria-labelledby={`${section.id}-${group.id}`}
        >
          <TokenGroupHeader
            id={`${section.id}-${group.id}`}
            title={group.title}
            description={group.description}
          />
          <div className="docs-token-list" role="list">
            {group.items.map((token) => (
              <article
                className="docs-token-row docs-token-row-color"
                key={token.canonicalPath}
                role="listitem"
              >
                <div className="docs-token-preview docs-token-preview-color" aria-hidden="true">
                  <span
                    className="color-token-swatch"
                    style={getColorSwatchStyle(token.value)}
                  />
                </div>

                <TokenIdentity token={token} />
                <TokenValuePill value={token.value} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ColorDocStatGrid() {
  return <DocStatGrid stats={colorDocStats} />
}

export function MeasurementDocSection({
  sectionId
}: {
  sectionId: 'primitive-spacing' | 'desktop-layout-spacing' | 'mobile-layout-spacing'
}) {
  const section = spacingDocSections.find((item) => item.id === sectionId)

  if (!section) {
    return null
  }

  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">{section.description}</p>
      {section.groups.map((group) => (
        <MeasurementTokenGroup
          group={group}
          key={group.id}
          preview="spacing"
          sectionId={section.id}
        />
      ))}
    </div>
  )
}

export function SpacingDocStatGrid() {
  return <DocStatGrid stats={spacingDocStats} />
}

export function RadiusDocSection({
  sectionId
}: {
  sectionId: 'primitive-radius' | 'semantic-radius'
}) {
  const section = radiusDocSections.find((item) => item.id === sectionId)

  if (!section) {
    return null
  }

  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">{section.description}</p>
      {section.groups.map((group) => (
        <MeasurementTokenGroup
          group={group}
          key={group.id}
          preview="radius"
          sectionId={section.id}
        />
      ))}
    </div>
  )
}

export function RadiusDocStatGrid() {
  return <DocStatGrid stats={radiusDocStats} />
}

export function TypographyFamiliesSection() {
  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">
        Semantic font families define the approved type families that product work
        should reference instead of hardcoding fonts.
      </p>
      <div className="typography-family-grid">
        {typographyDocData.families.map((token) => (
          <article className="typography-display-card" key={token.canonicalPath}>
            <p
              className="typography-display-preview"
              style={getTypographyPreviewStyle({ fontFamily: token.value, fontSize: 36 })}
            >
              Fluxion Aa
            </p>
            <TokenIdentity token={token} />
            <TokenValuePill value={formatTokenValue(token)} />
          </article>
        ))}
      </div>
    </div>
  )
}

export function TypographyDocStatGrid() {
  return <DocStatGrid stats={typographyDocStats} />
}

export function TypographyWeightsSection() {
  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">
        Semantic font weights define the approved weight scale that components and
        content styles should consume.
      </p>
      <div className="docs-token-list" role="list">
        {typographyDocData.weights.map((token) => (
          <article className="docs-token-row" key={token.canonicalPath} role="listitem">
            <div className="docs-token-preview docs-token-preview-type" aria-hidden="true">
              <span
                className="typography-weight-preview"
                style={getTypographyPreviewStyle({ fontWeight: token.numericValue })}
              >
                Fluxion typography
              </span>
            </div>

            <TokenIdentity token={token} />
            <TokenValuePill value={formatTokenValue(token)} />
          </article>
        ))}
      </div>
    </div>
  )
}

function TypographyScaleCard({ item }: { item: TypographyScaleItem }) {
  return (
    <article className="typography-composition-card">
      <header className="typography-composition-header">
        <div>
          <p className="typography-composition-kicker">Scale</p>
          <h4>{item.name}</h4>
        </div>
        <LayerBadge layer={item.fontSize.layer} />
      </header>

      <p
        className="typography-composition-preview"
        style={getTypographyPreviewStyle({
          fontSize: item.fontSize.numericValue,
          lineHeight: item.lineHeight.numericValue
        })}
      >
        Fluxion type scale
      </p>

      <div className="typography-token-facts">
        <TypographyTokenFact label="Font size" token={item.fontSize} />
        <TypographyTokenFact label="Line height" token={item.lineHeight} />
      </div>
    </article>
  )
}

export function TypographyScaleSection() {
  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">
        The semantic type scale defines the default relationship between font size
        and line height across the system.
      </p>
      <div className="typography-composition-grid">
        {typographyDocData.scale.map((item) => (
          <TypographyScaleCard item={item} key={item.name} />
        ))}
      </div>
    </div>
  )
}

function TypographyPresetCard({ item }: { item: TypographyPresetItem }) {
  return (
    <article className="typography-composition-card">
      <header className="typography-composition-header">
        <div>
          <p className="typography-composition-kicker">
            {item.viewport === 'desktop' ? 'Desktop' : 'Mobile'} preset
          </p>
          <h4>{item.name.toUpperCase()}</h4>
        </div>
        <LayerBadge layer={item.fontSize.layer} />
      </header>

      <p
        className="typography-composition-preview"
        style={getTypographyPreviewStyle({
          fontFamily: item.fontFamily.value,
          fontSize: item.fontSize.numericValue,
          fontWeight: item.fontWeight.numericValue,
          lineHeight: item.lineHeight.numericValue,
          letterSpacing: item.letterSpacing.numericValue
        })}
      >
        Fluxion heading
      </p>

      <div className="typography-token-facts">
        <TypographyTokenFact label="Font family" token={item.fontFamily} />
        <TypographyTokenFact label="Font size" token={item.fontSize} />
        <TypographyTokenFact label="Font weight" token={item.fontWeight} />
        <TypographyTokenFact label="Line height" token={item.lineHeight} />
        <TypographyTokenFact label="Letter spacing" token={item.letterSpacing} />
      </div>
    </article>
  )
}

export function TypographyPresetSection({
  viewport
}: {
  viewport: 'desktop' | 'mobile'
}) {
  const items =
    viewport === 'desktop'
      ? typographyDocData.desktopPresets
      : typographyDocData.mobilePresets

  return (
    <div className="docs-token-section">
      <p className="docs-section-copy">
        {viewport === 'desktop'
          ? 'Desktop presets capture the intended heading combinations for larger layouts.'
          : 'Mobile presets adapt the same semantic type system to smaller viewports.'}
      </p>
      <div className="typography-composition-grid">
        {items.map((item) => (
          <TypographyPresetCard item={item} key={`${item.viewport}-${item.name}`} />
        ))}
      </div>
    </div>
  )
}
