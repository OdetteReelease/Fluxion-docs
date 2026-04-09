import type { CSSProperties } from 'react'
import {
  formatTokenValue,
  radiusDocData,
  spacingDocData,
  typographyDocData
} from '../lib/foundation-token-data'

type SpacingSectionKey = keyof typeof spacingDocData
type RadiusSectionKey = keyof typeof radiusDocData
type TypographyPresetKey = 'desktopHeadings' | 'mobileHeadings'

function getSpacingPreviewStyle(value?: number): CSSProperties {
  const width = Math.min(Math.max(value ?? 0, 2), 160)

  return {
    width: `${width}px`
  }
}

function getRadiusPreviewStyle(value?: number): CSSProperties {
  const radius = value === 9999 ? '9999px' : `${value ?? 0}px`

  return {
    borderRadius: radius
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
    fontFamily: options.fontFamily,
    fontSize: options.fontSize ? `${options.fontSize}px` : undefined,
    fontWeight: options.fontWeight,
    lineHeight: options.lineHeight ? `${options.lineHeight}px` : undefined,
    letterSpacing:
      options.letterSpacing !== undefined ? `${options.letterSpacing}px` : undefined
  }
}

export function SpacingTokenSection({ section }: { section: SpacingSectionKey }) {
  const items = spacingDocData[section]

  return (
    <div className="foundation-token-list" role="list">
      {items.map((token) => (
        <article
          className="foundation-token-row foundation-token-row-spacing"
          key={token.canonicalPath}
          role="listitem"
        >
          <div aria-hidden="true" className="spacing-token-preview-shell">
            <span
              className="spacing-token-preview-bar"
              style={getSpacingPreviewStyle(token.numericValue)}
            />
          </div>

          <div className="foundation-token-meta">
            <code className="foundation-token-name">{token.canonicalPath}</code>
            <span className="foundation-token-figma">{token.figmaName}</span>
          </div>

          <code className="foundation-token-value">{formatTokenValue(token)}</code>
        </article>
      ))}
    </div>
  )
}

export function RadiusTokenSection({ section }: { section: RadiusSectionKey }) {
  const items = radiusDocData[section]

  return (
    <div className="foundation-token-list" role="list">
      {items.map((token) => (
        <article
          className="foundation-token-row foundation-token-row-radius"
          key={token.canonicalPath}
          role="listitem"
        >
          <div aria-hidden="true" className="radius-token-preview-shell">
            <span
              className="radius-token-preview-card"
              style={getRadiusPreviewStyle(token.numericValue)}
            />
          </div>

          <div className="foundation-token-meta">
            <code className="foundation-token-name">{token.canonicalPath}</code>
            <span className="foundation-token-figma">{token.figmaName}</span>
          </div>

          <code className="foundation-token-value">{formatTokenValue(token)}</code>
        </article>
      ))}
    </div>
  )
}

export function TypographyFamilySection() {
  return (
    <div className="typography-family-grid">
      {typographyDocData.families.map((token) => (
        <article className="typography-family-card" key={token.canonicalPath}>
          <span
            className="typography-family-preview"
            style={getTypographyPreviewStyle({ fontFamily: token.value })}
          >
            Fluxion Aa
          </span>
          <div className="foundation-token-meta">
            <code className="foundation-token-name">{token.canonicalPath}</code>
            <span className="foundation-token-figma">{token.figmaName}</span>
          </div>
          <code className="foundation-token-value">{formatTokenValue(token)}</code>
        </article>
      ))}
    </div>
  )
}

export function TypographyWeightSection() {
  return (
    <div className="foundation-token-list" role="list">
      {typographyDocData.weights.map((token) => (
        <article className="foundation-token-row" key={token.canonicalPath} role="listitem">
          <div
            aria-hidden="true"
            className="typography-weight-preview"
            style={getTypographyPreviewStyle({ fontWeight: token.numericValue })}
          >
            Fluxion typography
          </div>

          <div className="foundation-token-meta">
            <code className="foundation-token-name">{token.canonicalPath}</code>
            <span className="foundation-token-figma">{token.figmaName}</span>
          </div>

          <code className="foundation-token-value">{formatTokenValue(token)}</code>
        </article>
      ))}
    </div>
  )
}

export function TypographyScaleSection() {
  return (
    <div className="typography-scale-grid">
      {typographyDocData.scale.map((item) => (
        <article className="typography-scale-card" key={item.name}>
          <p
            className="typography-scale-preview"
            style={getTypographyPreviewStyle({
              fontSize: item.fontSize.numericValue,
              lineHeight: item.lineHeight.numericValue
            })}
          >
            Scale {item.name}
          </p>

          <div className="foundation-token-meta">
            <code className="foundation-token-name">{item.fontSize.canonicalPath}</code>
            <span className="foundation-token-figma">{item.fontSize.figmaName}</span>
          </div>

          <div className="typography-scale-values">
            <code className="foundation-token-value">
              Font size: {formatTokenValue(item.fontSize)}
            </code>
            <code className="foundation-token-value">
              Line height: {formatTokenValue(item.lineHeight)}
            </code>
          </div>
        </article>
      ))}
    </div>
  )
}

export function TypographyPresetSection({
  section
}: {
  section: TypographyPresetKey
}) {
  const items = typographyDocData[section]

  return (
    <div className="typography-preset-grid">
      {items.map((item) => (
        <article className="typography-preset-card" key={item.name}>
          <p
            className="typography-preset-preview"
            style={getTypographyPreviewStyle({
              fontFamily: item.fontFamily.value,
              fontSize: item.fontSize.numericValue,
              fontWeight: item.fontWeight.numericValue,
              lineHeight: item.lineHeight.numericValue,
              letterSpacing: item.letterSpacing.numericValue
            })}
          >
            Fluxion heading {item.name.toUpperCase()}
          </p>

          <div className="foundation-token-meta">
            <code className="foundation-token-name">{item.fontSize.canonicalPath}</code>
            <span className="foundation-token-figma">{item.fontSize.figmaName}</span>
          </div>

          <div className="typography-preset-values">
            <code className="foundation-token-value">
              Family: {formatTokenValue(item.fontFamily)}
            </code>
            <code className="foundation-token-value">
              Size: {formatTokenValue(item.fontSize)}
            </code>
            <code className="foundation-token-value">
              Weight: {formatTokenValue(item.fontWeight)}
            </code>
            <code className="foundation-token-value">
              Line height: {formatTokenValue(item.lineHeight)}
            </code>
            <code className="foundation-token-value">
              Letter spacing: {formatTokenValue(item.letterSpacing)}
            </code>
          </div>
        </article>
      ))}
    </div>
  )
}
