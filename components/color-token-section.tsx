import type { CSSProperties } from 'react'
import {
  getColorSection,
  type ColorSectionKey
} from '../lib/color-token-data'

type ColorTokenSectionProps = {
  section: ColorSectionKey
}

function getSwatchStyle(value: string): CSSProperties {
  return {
    '--token-color': value === 'unresolved' ? 'transparent' : value
  } as CSSProperties
}

export function ColorTokenSection({ section }: ColorTokenSectionProps) {
  const sectionData = getColorSection(section)

  if (!sectionData || sectionData.items.length === 0) {
    return null
  }

  return (
    <div className="color-token-list" role="list">
        {sectionData.items.map((token) => (
          <article
            className="color-token-row"
            key={`${token.layer}-${token.canonicalPath}`}
            role="listitem"
          >
            <div aria-hidden="true" className="color-token-swatch-shell">
              <span className="color-token-swatch" style={getSwatchStyle(token.value)} />
            </div>

            <div className="color-token-meta">
              <code className="color-token-name">{token.canonicalPath}</code>
              <span className="color-token-figma">{token.figmaName}</span>
            </div>

            <code className="color-token-value">{token.value}</code>
          </article>
        ))}
    </div>
  )
}
