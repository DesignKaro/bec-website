import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App'

export async function render(path: string) {
  const { prelude } = await prerender(<StaticRouter location={path}><App /></StaticRouter>)
  return new Response(prelude).text()
}
