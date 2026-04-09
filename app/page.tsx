import Link from 'next/link'

const audienceCards = [
  {
    kicker: 'For designers',
    title: 'Work from Figma first, then use docs to validate intent and usage.',
    copy:
      'Use Fluxion Docs to understand which token layer should be used, how naming is exposed publicly, and which foundations are already stable enough to hand off.'
  },
  {
    kicker: 'For developers',
    title: 'Build against canonical paths while keeping the original Figma name visible.',
    copy:
      'Use canonicalPath as the public reference for implementation and documentation. Always keep figmaName visible so design and code stay aligned to the same source.'
  },
  {
    kicker: 'For teams',
    title: 'Use one shared contract for tokens, naming and future component documentation.',
    copy:
      'Fluxion Docs is the public interpretation layer for the system. It turns Figma token structure into a predictable surface that can scale across design, engineering and content.'
  }
]

const namingCards = [
  {
    label: 'Figma',
    title: 'Source of truth',
    copy:
      'Figma defines the original variable names, collections, modes and values. The docs should never replace that authority.'
  },
  {
    label: 'canonicalPath',
    title: 'Public system path',
    copy:
      'canonicalPath is the stable documentation and developer-facing path used to talk about tokens in Fluxion.'
  },
  {
    label: 'figmaName',
    title: 'Original variable name',
    copy:
      'figmaName preserves the original Figma variable reference so designers and developers can map the public docs back to the file without guesswork.'
  }
]

const architectureCards = [
  {
    step: '01',
    title: 'Primitives',
    copy:
      'Raw values and foundational scales promoted from TailwindCSS V2 into the Fluxion public model.'
  },
  {
    step: '02',
    title: 'Semantic',
    copy:
      'Theme V2 tokens that describe intent: surfaces, foreground, radius, typography and other system-facing roles.'
  },
  {
    step: '03',
    title: 'Modes',
    copy:
      'Mode V2 tokens that resolve semantic roles into explicit light and dark outputs for implementation.'
  },
  {
    step: '04',
    title: 'Custom',
    copy:
      'Stable product-facing tokens from Custom V2, used only when they represent durable, documentable decisions.'
  }
]

export default function HomePage() {
  return (
    <main className="home-shell">
      <section className="home-hero">
        <div className="home-intro">
          <p className="eyebrow">Fluxion Design System</p>
          <h1>Fluxion documents the system that already lives in Figma.</h1>
          <p className="lead">
            Fluxion is the public documentation layer for the design system. It is
            built to help design and development teams work from a shared token
            model without creating a second source of truth.
          </p>

          <div className="home-actions">
            <Link className="home-action-primary" href="/foundations">
              Browse foundations
            </Link>
            <Link className="home-action-secondary" href="/components">
              Open components
            </Link>
          </div>

          <ul className="home-tags" aria-label="Fluxion system contract">
            <li>Figma = source of truth</li>
            <li>canonicalPath = public path</li>
            <li>figmaName = original variable</li>
          </ul>
        </div>

        <aside className="home-panel" aria-label="Fluxion model">
          <div className="home-panel-section">
            <span className="home-panel-label">System model</span>
            <h2>primitives → semantic → modes → custom</h2>
            <p>
              Fluxion is documented as a layered system so teams can distinguish
              raw values, meaning, theme resolution and stable product-specific
              decisions.
            </p>
          </div>

          <ol className="home-model-list">
            {architectureCards.map((card) => (
              <li className="home-model-item" key={card.step}>
                <span>{card.step}</span>
                <div>
                  <strong>{card.title}</strong>
                  <p>{card.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      <section className="home-grid" aria-label="Who Fluxion is for">
        {audienceCards.map((card) => (
          <article className="home-card" key={card.title}>
            <p className="home-card-kicker">{card.kicker}</p>
            <h2>{card.title}</h2>
            <p>{card.copy}</p>
          </article>
        ))}
      </section>

      <section className="home-info-grid" aria-label="Naming model and architecture">
        <article className="home-card home-card-expanded">
          <p className="home-card-kicker">Naming contract</p>
          <h2>Three references, one shared system language.</h2>
          <p>
            Fluxion keeps the documentation layer explicit: what stays in Figma,
            what becomes public naming, and how both references are shown together
            on every token page.
          </p>
          <div className="home-mini-grid home-mini-grid-3">
            {namingCards.map((card) => (
              <div className="home-mini-card" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.title}</strong>
                <p>{card.copy}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="home-card home-card-expanded">
          <p className="home-card-kicker">Documentation architecture</p>
          <h2>Foundations are live. Components are prepared as the next layer.</h2>
          <p>
            The current site documents colors, spacing, radius and typography as
            the core token foundations. The `Components` section is already
            prepared so the documentation can grow without changing the system
            structure.
          </p>
          <div className="docs-overview-grid docs-overview-grid-compact">
            <Link className="docs-overview-card" href="/foundations/colors">
              <span>Foundations</span>
              <strong>Colors</strong>
              <p>Primitive, semantic and mode-resolved color tokens.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/spacing">
              <span>Foundations</span>
              <strong>Spacing</strong>
              <p>Primitive scale plus product-facing layout spacing.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/radius">
              <span>Foundations</span>
              <strong>Radius</strong>
              <p>Primitive and semantic rounding tokens.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/typography">
              <span>Foundations</span>
              <strong>Typography</strong>
              <p>Families, weights, type scale and heading presets.</p>
            </Link>
            <Link className="docs-overview-card docs-overview-card-muted" href="/components">
              <span>Prepared next</span>
              <strong>Components</strong>
              <p>Section scaffolded for future component documentation.</p>
            </Link>
          </div>
        </article>
      </section>
    </main>
  )
}
