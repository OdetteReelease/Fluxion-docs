import nextra from 'nextra'

const withNextra = nextra({})
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? ''
const isGitHubPagesBuild = process.env.GITHUB_ACTIONS === 'true'
const isProjectPages = repoName.length > 0 && !repoName.endsWith('.github.io')

export default withNextra({
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  basePath: isGitHubPagesBuild && isProjectPages ? `/${repoName}` : undefined,
  assetPrefix: isGitHubPagesBuild && isProjectPages ? `/${repoName}/` : undefined
})
