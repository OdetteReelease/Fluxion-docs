import { useMDXComponents as getThemeComponents } from 'nextra-theme-docs'
import { PageActions } from './components/page-actions'

const themeComponents = getThemeComponents()
const DefaultWrapper = themeComponents.wrapper

export function useMDXComponents(components?: Record<string, unknown>) {
  return {
    ...themeComponents,
    wrapper(props: any) {
      const { children, sourceCode, ...rest } = props

      return (
        <DefaultWrapper {...rest} sourceCode={sourceCode}>
          <>
            {sourceCode ? <PageActions sourceCode={sourceCode} /> : null}
            {children}
          </>
        </DefaultWrapper>
      )
    },
    ...components
  }
}
