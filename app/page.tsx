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
            <h2>Foundations start with Colors</h2>
            <p>
              Primitive, semantic and mode-resolved colors are already wired as
              the first real documentation page.
            </p>
          </div>

          <div className="home-mini-grid">
            <div className="home-mini-card">
              <span>Current</span>
              <strong>Colors</strong>
            </div>
            <div className="home-mini-card">
              <span>Next</span>
              <strong>Spacing</strong>
            </div>
            <div className="home-mini-card">
              <span>Next</span>
              <strong>Typography</strong>
            </div>
            <div className="home-mini-card">
              <span>Later</span>
              <strong>Components</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="home-grid" aria-label="Documentation sections">
        <article className="home-card">
          <p className="home-card-kicker">Foundations</p>
          <h2>Document the token system first</h2>
          <p>
            Foundations pages are the base layer for colors, spacing,
            typography, radius and the component API that comes after.
          </p>
          <Link href="/foundations">Open foundations</Link>
        </article>

        <article className="home-card">
          <p className="home-card-kicker">Colors</p>
          <h2>Mapped from Fluxion token layers</h2>
          <p>
            Colors already separate primitive palette, semantic roles and
            mode-resolved outputs using the current token mapping.
          </p>
          <Link href="/foundations/colors">Open colors</Link>
        </article>

        <article className="home-card">
          <p className="home-card-kicker">Workflow</p>
          <h2>Figma first, docs second</h2>
          <p>
            Fluxion documentation should always reflect Figma naming and token
            structure instead of becoming a parallel source of truth.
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
