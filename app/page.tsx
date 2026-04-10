import Link from 'next/link'

const workflowCards = [
  {
    kicker: 'For designers',
    title: 'Start in Figma, then use Fluxion Docs to validate what is stable and public.',
    summary:
      'Design work should begin from the source system in Figma. The docs help you understand which layer a token belongs to, how it is exposed publicly and what should be handed off as a stable system reference.',
    points: [
      'Use semantic and mode tokens for product decisions before reaching for raw primitives.',
      'Use documentation to confirm canonical naming without losing the original Figma variable reference.',
      'Use the public docs to align handoff language with development.'
    ]
  },
  {
    kicker: 'For developers',
    title: 'Build from canonical paths while keeping the original Figma token visible.',
    summary:
      'Engineering should consume the public documentation layer through canonicalPath while preserving figmaName as the trace back to source. This keeps implementation stable without disconnecting code from design.',
    points: [
      'Use canonicalPath as the code-facing reference in documentation and implementation notes.',
      'Keep figmaName visible so any token can be traced back to the Figma file without guesswork.',
      'Use semantic and mode-resolved layers for product work instead of hardcoding raw values.'
    ]
  },
  {
    kicker: 'For teams',
    title: 'Use Fluxion as the shared interpretation layer between design, code and content.',
    summary:
      'Fluxion Docs is not a second source of truth. It is the public interpretation layer that makes the system readable, scalable and easier to govern across functions.',
    points: [
      'Figma remains authoritative for variable names, collections, modes and values.',
      'The docs define the public model, grouping and editorial contract for the system.',
      'Components can be added later without changing the navigation or naming model.'
    ]
  }
]

const namingCards = [
  {
    label: 'Figma',
    title: 'Source of truth',
    copy:
      'Figma defines the original variable names, collections, modes and values. Fluxion Docs should document that system, not fork it.'
  },
  {
    label: 'canonicalPath',
    title: 'Public system path',
    copy:
      'canonicalPath is the stable public path used in documentation and code-facing references. It gives the system a predictable language outside the Figma file.'
  },
  {
    label: 'figmaName',
    title: 'Original variable name',
    copy:
      'figmaName preserves the original variable reference from Figma so every documented token can be traced back to its source.'
  }
]

const architectureCards = [
  {
    step: '01',
    title: 'Primitives',
    copy:
      'Raw values and foundational scales promoted from TailwindCSS V2 into the public Fluxion model.'
  },
  {
    step: '02',
    title: 'Semantic',
    copy:
      'Theme V2 tokens that describe intent: surfaces, foreground, radius, typography and other system roles.'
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
      'Stable product-facing decisions from Custom V2, documented only when they are durable enough to be public system tokens.'
  }
]

export default function HomePage() {
  return (
    <main className="home-shell">
      <section className="home-hero">
        <div className="home-intro">
          <p className="eyebrow">Fluxion Design System</p>
          <h1>Fluxion is the public documentation layer for the system defined in Figma.</h1>
          <p className="lead">
            Fluxion turns the current design system into a readable, scalable
            contract for design and development. Figma remains the source of
            truth. The docs exist to explain the system, expose stable public
            naming and make token usage easier to understand across teams.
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
              Fluxion documents the token system as a layered model so teams can
              separate raw values, intent, theme resolution and stable
              product-facing decisions.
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

      <section className="home-grid" aria-label="How to use Fluxion">
        {workflowCards.map((card) => (
          <article className="home-card home-card-expanded" key={card.title}>
            <p className="home-card-kicker">{card.kicker}</p>
            <h2>{card.title}</h2>
            <p>{card.summary}</p>
            <ul className="home-card-list">
              {card.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="home-info-grid" aria-label="Naming model and architecture">
        <article className="home-card home-card-expanded">
          <p className="home-card-kicker">Naming contract</p>
          <h2>Three references, one shared system language.</h2>
          <p>
            Fluxion makes the naming model explicit so teams can understand what
            stays in Figma, what becomes public naming and how both references are
            shown together throughout the documentation.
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
            Fluxion currently documents colors, spacing, radius and typography as
            the public foundations of the system. The `Components` section is
            already scaffolded so the site can grow without changing navigation,
            editorial structure or naming rules.
          </p>
          <div className="docs-overview-grid docs-overview-grid-compact">
            <Link className="docs-overview-card" href="/foundations/colors">
              <span>Foundations</span>
              <strong>Colors</strong>
              <p>Primitive palette, semantic roles and mode-resolved outputs.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/spacing">
              <span>Foundations</span>
              <strong>Spacing</strong>
              <p>Primitive intervals plus stable desktop and mobile layout spacing.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/radius">
              <span>Foundations</span>
              <strong>Radius</strong>
              <p>Primitive radius scale and semantic rounding roles.</p>
            </Link>
            <Link className="docs-overview-card" href="/foundations/typography">
              <span>Foundations</span>
              <strong>Typography</strong>
              <p>Families, weights, scale and heading presets.</p>
            </Link>
            <Link className="docs-overview-card docs-overview-card-muted" href="/components">
              <span>Prepared next</span>
              <strong>Components</strong>
              <p>Scaffolded for future component documentation and guidance.</p>
            </Link>
          </div>
        </article>
      </section>
    </main>
  )
}
