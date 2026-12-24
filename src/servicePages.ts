import defaults from '../wordpress-plugin/service-pages.json'
import { useSiteContent } from './context/SiteContentContext'

export const servicePaths = {
  psychiatry: '/psychiatry-brisbane/',
  psychotherapy: '/psychotherapy-Brisbane/',
  emdr: '/emdr-therapy-brisbane/',
}
export type ServiceKey = keyof typeof servicePaths
export const serviceKeys = Object.keys(servicePaths) as ServiceKey[]

export function useServicePages() {
  const { service_pages } = useSiteContent()
  return serviceKeys.map(key => ({
    key,
    path: servicePaths[key],
    content: { ...defaults[key], ...service_pages?.[key] } as Record<string, string>,
  }))
}
