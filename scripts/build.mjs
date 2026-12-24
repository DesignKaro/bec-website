import { build, loadEnv } from 'vite'
import { readFile, writeFile, mkdir, readdir, copyFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

// Give both bundles the same public snapshot. Keep the checked-in fallback intact.
const env = loadEnv('production', process.cwd())
const base = (env.VITE_WP_API_URL || 'https://api.theblacklanternclinic.com').replace(/\/$/, '')
let snapshot
try {
  const res = await fetch(base + '/wp-json/bec/v1/site-data?_t=' + Date.now(), { signal: AbortSignal.timeout(6000) })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  const data = await res.json()
  if (!data.homepage?.hero_title || !data.general?.phone || !Number.isSafeInteger(data._version)) throw new Error('Invalid response')
  snapshot = JSON.stringify(data)
  console.log('Rendering WordPress revision', data._version)
} catch (error) {
  console.warn('Using bundled WordPress fallback:', error.message)
}

const plugins = [{
  name: 'site-snapshot',
  enforce: 'pre',
  load(id) {
    if (snapshot && id === resolve('src/data/siteContent.json')) return snapshot
  },
}]
await build({ plugins, build: { manifest: true } })
await build({ plugins, build: { ssr: 'src/prerender.tsx', outDir: 'dist-ssr', copyPublicDir: false } })
const { render } = await import('../dist-ssr/prerender.js')
const template = await readFile('dist/index.html', 'utf8')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const assets = await readdir('dist/assets')
const fonts = assets.filter(file => /^(poppins|spectral)-latin-300-normal-.*\.woff2$/.test(file))
  .map(file => '<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' + file + '">').join('')
for (const family of ['poppins', 'spectral']) {
  await copyFile('node_modules/@fontsource/' + family + '/LICENSE', 'dist/assets/' + family + '-LICENSE.txt')
}

const shells = {}
for (const route of [...routes, '/404']) {
  const markup = await render(route)
  const start = markup.indexOf('<a href="#main-content"')
  if (start < 0 || !markup.includes('<main') || !markup.includes('<title>')) throw new Error('Incomplete HTML: ' + route)
  const head = markup.slice(0, start)
  const page = route.endsWith('/') ? 'Treatment' : route === '/404' ? 'NotFound'
    : route.slice(1).split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')
  const chunk = route !== '/' && manifest['src/pages/' + page + '.tsx']
  const hints = chunk ? '<link rel="modulepreload" href="/' + chunk.file + '">' +
    (chunk.css || []).map(file => '<link rel="stylesheet" href="/' + file + '">').join('') : ''
  const html = template.replace('</head>', () => fonts + head + hints + '</head>')
    .replace('<div id="root"></div>', () => '<div id="root" data-route="' + route + '">' + markup.slice(start) + '</div>')
  const file = 'dist' + route + (route.endsWith('/') ? 'index.html' : '.html')
  if (route !== '/404') {
    const [beforeHead, afterHead] = template.split('</head>')
    const [beforeRoot, afterRoot] = afterHead.split('<div id="root"></div>')
    shells[route] = {
      file: file.slice('dist/'.length),
      prefix: beforeHead + fonts,
      middle: hints + '</head>' + beforeRoot,
      suffix: afterRoot,
    }
  }
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
console.log('Rendered', routes.length, 'public pages and a noindex 404.')

await writeFile('dist-ssr/shells.json', JSON.stringify(shells))
