// Loaded only in WordPress admin while a revision is awaiting publication.
import { render } from './prerender'

async function publish() {
  const config = JSON.parse(document.getElementById('bec-publish-config')!.textContent!)
  const snapshot = JSON.parse(document.getElementById('bec-snapshot')!.textContent!)
  const pages: Record<string, string> = {}
  for (const route of config.routes) pages[route] = await render(route)

  const body = JSON.stringify({ version: snapshot._version, pages, snapshot })
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(config.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-BEC-Nonce': config.nonce },
        body,
      })
      if (res.status === 409) return 'A newer save superseded this revision.'
      if (res.ok && (await res.json()).success) return 'The website HTML is up to date.'
    } catch { /* Retry a temporary connection failure. */ }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1)))
  }
  throw new Error('Publication failed')
}

const status = document.getElementById('bec-publish-status')
publish().then(message => {
  if (status) status.textContent = message
}).catch(() => {
  if (status) status.textContent = 'HTML update pending. Reload to retry. If this continues, check the paired website package and folder permissions.'
})
