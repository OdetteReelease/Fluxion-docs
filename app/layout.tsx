import type { Metadata } from 'next'
import Link from 'next/link'
import { Layout, Navbar } from 'nextra-theme-docs'
import { Head, Search } from 'nextra/components'
import { getPageMap } from 'nextra/page-map'
import 'nextra-theme-docs/style.css'
import '../styles/global.css'

export const metadata: Metadata = {
  title: {
    default: 'Fluxion Docs',
    template: '%s | Fluxion Docs'
  },
  description: 'Fluxion documentation sourced from Figma tokens and MDX foundations.'
}

function SiteLogo() {
  return (
    <div className="site-logo-lockup">
      <span aria-hidden="true" className="site-logo-mark" />
      <span className="site-logo-copy">
        <strong>Fluxion</strong>
        <span>Design System Docs</span>
      </span>
    </div>
  )
}

function SiteNavLinks() {
  return (
    <div className="site-nav-shell">
      <nav aria-label="Primary">
        <ul className="site-nav-links">
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/foundations">Foundations</Link>
          </li>
          <li>
            <Link href="/components">Components</Link>
          </li>
        </ul>
      </nav>
      <span className="site-nav-pill">Figma source of truth</span>
    </div>
  )
}

function SiteFooter() {
  return (
    <div className="site-footer">
      <span>Fluxion Docs</span>
      <span>Built from Figma tokens, mapped for docs.</span>
    </div>
  )
}

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <Head />
      <body>
        <Layout
          navbar={
            <Navbar logo={<SiteLogo />}>
              <SiteNavLinks />
            </Navbar>
          }
          footer={<SiteFooter />}
          pageMap={await getPageMap()}
          docsRepositoryBase="https://github.com/OdetteReelease/Fluxion-docs"
          feedback={{ content: null }}
          editLink={null}
          copyPageButton={false}
          search={<Search placeholder="Search Fluxion docs..." />}
          darkMode={false}
          nextThemes={{
            defaultTheme: 'light',
            forcedTheme: 'light'
          }}
          navigation={{ prev: false, next: false }}
          sidebar={{
            defaultMenuCollapseLevel: 1,
            autoCollapse: true
          }}
          toc={{
            title: 'On this page',
            backToTop: 'Back to top'
          }}
        >
          {children}
        </Layout>
      </body>
    </html>
  )
}
