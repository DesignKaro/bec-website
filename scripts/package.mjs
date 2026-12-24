import { build } from 'vite'
import { execFileSync } from 'node:child_process'
import { generateKeyPairSync } from 'node:crypto'
import { readFile, writeFile, mkdir, cp, rename, rm, chmod } from 'node:fs/promises'
import { resolve } from 'node:path'

// The admin renderer uses the same route components as the production build.
const output = 'dist-ssr/release'
const plugin = output + '/bec-site-manager'
await build({
  configFile: false,
  mode: 'publisher',
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: plugin, emptyOutDir: true, copyPublicDir: false,
    lib: { entry: 'src/publisher.ts', name: 'BecPublisher', formats: ['iife'], fileName: () => 'publish.js' },
  },
})
await rm(plugin + '/bec-website.css', { force: true })
await cp('wordpress-plugin', plugin, { recursive: true })
const shells = JSON.parse(await readFile('dist-ssr/shells.json', 'utf8'))
const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
})
const settings = { routes: Object.keys(shells), key: privateKey }
const encoded = data => Buffer.from(JSON.stringify(data)).toString('base64')
await writeFile(plugin + '/publish-config.php',
  "<?php defined('ABSPATH') || exit; return json_decode(base64_decode('" + encoded(settings) + "'), true);\n",
  { mode: 0o600 })
const receiver = await readFile('publisher/receive.php', 'utf8')
await writeFile('dist/bec-publish.php', receiver.replace('BUNDLED_CONFIGURATION', encoded({ shells, key: publicKey })))
await mkdir('downloads', { recursive: true })
for (const [folder, target, source] of [['dist', 'website', '.'], [output, 'bec-site-manager', 'bec-site-manager']]) {
  const zip = resolve('downloads/' + target + '.next.zip')
  await rm(zip, { force: true })
  execFileSync('zip', ['-qr', zip, source, '-x', '.vite/*', '*.DS_Store'], { cwd: folder })
  if (target === 'bec-site-manager') await chmod(zip, 0o600)
  await rename(zip, resolve('downloads/' + target + '.zip'))
}
await rm(plugin + '/publish-config.php')
console.log('Install both matching archives from downloads together. Keep the plugin archive private.')
