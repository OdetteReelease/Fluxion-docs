import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="home-shell">
      <section className="home-hero">
        <div className="home-intro">
          <p className="eyebrow">Fluxion Documentation</p>
          <h1>Fluxion uses Figma as the source of truth.</h1>
          <p className="lead">
            This documentation site turns the current Fluxion design system into
            a clean, navigable docs surface. Figma stays authoritative. The web
            layer exists to document, align, and scale the system.
          </p>

          <div className="home-actions">
            <Link className="home-action-primary" href="/foundations/colors">
              Open colors
            </Link>
            <Link className="home-action-secondary" href="/foundations">
              Browse foundations
            </Link>
          </div>

          <ul className="home-tags" aria-label="Documentation status">
            <li>Figma-led</li>
            <li>MDX-ready</li>
            <li>Nextra docs base</li>
          </ul>
        </div>

        <aside className="home-panel" aria-label="Current docs status">
          <div className="home-panel-section">
            <span className="home-panel-label">Live now</span>
            <h2>Foundations are now documented as a real system.</h2>
            <p>
              Colors, spacing, typography and radius are now documented from
              Figma and exposed as live foundations pages.
            </p>
          </div>

          <div className="home-mini-grid">
            <div className="home-mini-card">
              <span>Current</span>
              <strong>Colors</strong>
            </div>
            <div className="home-mini-card">
              <span>Current</span>
              <strong>Spacing</strong>
            </div>
            <div className="home-mini-card">
              <span>Current</span>
              <strong>Typography</strong>
            </div>
            <div className="home-mini-card">
              <span>Current</span>
              <strong>Radius</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="home-grid" aria-label="Documentation sections">
        <article className="home-card">
          <p className="home-card-kicker">Foundations</p>
          <h2>Foundation pages now cover the core token layers</h2>
          <p>
            Foundations now include colors, spacing, typography and radius as
            the base layer for the component API that comes after.
          </p>
          <Link href="/foundations">Open foundations</Link>
        </article>

        <article className="home-card">
          <p className="home-card-kicker">Typography</p>
          <h2>Semantic scale plus product-facing heading presets</h2>
          <p>
            Typography now documents families, weights, type scale and custom
            desktop/mobile heading presets resolved from Figma.
          </p>
          <Link href="/foundations/typography">Open typography</Link>
        </article>

        <article className="home-card">
          <p className="home-card-kicker">Workflow</p>
          <h2>Figma first, docs second</h2>
          <p>
            Fluxion documentation should always reflect Figma naming and token
            structure instead of becoming a parallel source of truth. Components
            are the next logical layer to document.
          </p>
        </article>
      </section>

      <section className="home-flow" aria-label="Documentation model">
        <div className="home-flow-copy">
          <p className="eyebrow">Documentation model</p>
          <h2>A simple pipeline for growing the system.</h2>
        </div>

        <div className="home-flow-steps">
          <article className="home-step">
            <span>01</span>
            <h3>Figma tokens</h3>
            <p>Figma defines naming, collections, modes and token values.</p>
          </article>

          <article className="home-step">
            <span>02</span>
            <h3>Canonical map</h3>
            <p>The mapping layer translates Figma names into stable doc paths.</p>
          </article>

          <article className="home-step">
            <span>03</span>
            <h3>MDX pages</h3>
            <p>Each foundation becomes a clean page in the docs site.</p>
          </article>
        </div>
      </section>
    </main>
  )
}
