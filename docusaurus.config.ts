import type {Config} from '@docusaurus/types';
import { codeTheme } from './src/theme';

const config: Config = {
  title: 'Mantle by Alley',
  tagline: 'Mantle is a Laravel-inspired framework for building large, robust websites and applications with WordPress',
  url: 'https://mantle.alley.com',
  baseUrl: '/',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/favicon.png',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'alleyinteractive', // Usually your GitHub org/user name.
  projectName: 'mantle-docs', // Usually your repo name.

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  headTags: [
    // Define window.gtag before Google's async script loads so early route changes don't throw.
    {
      tagName: 'script',
      attributes: { type: 'text/javascript' },
      innerHTML:
        'window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};',
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'true',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400..600&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap',
      },
    },
  ],
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: ({ docPath, version }) => {
            if ('current' === version) {
              return `https://github.com/alleyinteractive/mantle-docs/edit/main/docs/${docPath}`;
            }

            return `https://github.com/alleyinteractive/mantle-docs/edit/main/versioned_docs/version-${version}/${docPath}`;
          },
          lastVersion: '1.x',
          versions: {
            current: {
              label: '2.x',
            },
          },
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: [
            '/tags/**',
            '/docs/0.12.x/**',
            '/docs/next/**',
            '/llms.txt',
            '/llms-full.txt',
            '**/*.md',
          ],
          filename: 'sitemap.xml',
        },
        gtag: {
          trackingID: 'G-G4HGJSHN3S',
          anonymizeIP: true,
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      },
    ],
  ],

  plugins: [
    [
      '@signalwire/docusaurus-plugin-llms-txt',
      {
        runOnPostBuild: true,
        onRouteError: 'warn',
        onSectionError: 'warn',
        markdown: {
          enableFiles: true,
          includeDocs: true,
          includeBlog: false,
          includePages: false,
          includeVersionedDocs: false,
          excludeRoutes: ['/docs/0.12.x/**', '/docs/next/**'],
        },
        llmsTxt: {
          enableLlmsFullTxt: true,
          enableDescriptions: true,
          siteTitle: 'Mantle by Alley',
          siteDescription:
            'Mantle is a Laravel-inspired framework for building large, robust websites and applications with WordPress. These docs cover installation, architecture, routing and HTTP, Eloquent-style models, queues, templating, and testing.',
          includeDocs: true,
          includeBlog: false,
          includePages: false,
          includeVersionedDocs: false,
          excludeRoutes: ['/docs/0.12.x/**', '/docs/next/**'],
          optionalLinks: [
            {
              title: 'Mantle Framework on GitHub',
              url: 'https://github.com/alleyinteractive/mantle-framework',
              description: 'Source code for the Mantle Framework.',
            },
          ],
        },
        ui: {
          copyPageContent: {
            buttonLabel: 'Copy as Markdown',
            contentStrategy: 'prefer-markdown',
            display: {
              docs: true,
            },
            actions: {
              viewMarkdown: true,
              ai: {
                chatGPT: true,
                claude: true,
              },
            },
          },
        },
      },
    ],
  ],
  themes: ['@signalwire/docusaurus-theme-llms-txt'],

  themeConfig: {
    image: 'img/og-image.png',
    algolia: {
      appId: 'Y3WWPYIIL4',
      apiKey: 'c92c3230a91695a1b01b2d74ed79d959',
      contextualSearch: false,
      indexName: 'mantle',
      searchPagePath: false,
    },
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: false,
    },
    metadata: [
      { name: 'google-site-verification', content: '9j6GWEdJJsL1zqzPRBMYahbaFg0NNj-NVglppOfGyJE' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black' },
    ],
    navbar: {
      title: 'Mantle',
      logo: {
        alt: 'Mantle by Alley',
        src: 'img/logo-no-text.svg',
      },
      items: [
        {
          type: 'doc',
          docId: 'getting-started/index',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'doc',
          docId: 'testing/index',
          position: 'left',
          label: 'Testing',
        },
        {
          type: 'doc',
          docId: 'testing/testkit',
          position: 'left',
          label: 'Testkit',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
        {
          href: 'https://github.com/alleyinteractive/mantle',
          label: 'GitHub',
          position: 'right',
        },
        {
          href: 'https://github.com/alleyinteractive/mantle-framework',
          label: 'Framework Monorepo',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          items: [
            {
              html: '<div class="footer-brand"><span class="footer-brand__name"><img src="/img/logo-no-text.svg" alt="" width="28" height="28" />Mantle <span>by Alley</span></span><p>A Laravel-inspired framework for WordPress. Open source, made by Alley.</p></div>',
            },
          ],
        },
        {
          title: 'Docs',
          items: [
            { label: 'Getting Started', to: '/docs/getting-started' },
            { label: 'Architecture', to: '/docs/architecture' },
            { label: 'Testing', to: '/docs/testing' },
          ],
        },
        {
          title: 'Community',
          items: [
            { label: 'GitHub', href: 'https://github.com/alleyinteractive/mantle' },
            { label: 'Framework Monorepo', href: 'https://github.com/alleyinteractive/mantle-framework' },
            { label: 'Alley', href: 'https://alley.com/' },
          ],
        },
        {
          title: 'For agents',
          items: [
            { label: '/llms.txt', href: 'pathname:///llms.txt' },
            { label: '/llms-full.txt', href: 'pathname:///llms-full.txt' },
          ],
        },
      ],
      copyright: `Copyright &copy; ${new Date().getFullYear()} <a href="https://alley.com/">Alley</a>. Built with Docusaurus.`,
    },
    prism: {
      additionalLanguages: ['bash', 'json', 'php', 'diff'],
      theme: codeTheme,
      darkTheme: codeTheme,
    },
  },
};

module.exports = config;
