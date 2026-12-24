import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useServicePages } from '../servicePages'
import { useSiteContent } from '../context/SiteContentContext'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  canonicalUrl?: string
  ogImage?: string
  type?: string
  robots?: string
}

const DEFAULT_TITLE = 'Psychiatrist Brisbane | Youth Mental Health | The Black Lantern Clinic'
const DEFAULT_DESC = 'Private youth mental health clinic in Tarragindi, Brisbane, providing psychiatric assessment, treatment and therapeutic support for young people aged 12–25.'
const SITE_NAME = 'The Black Lantern Clinic'

export default function SEO({
  title,
  description,
  keywords = 'youth mental health brisbane, child psychiatrist brisbane, adolescent psychiatry queensland, youth therapy brisbane, EMDR therapy brisbane, private youth clinic',
  canonicalUrl,
  ogImage,
  type = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
}: SEOProps) {
  const { seo, general } = useSiteContent()
  const activeTitle = title || seo.home_title || DEFAULT_TITLE
  const activeDesc = description || seo.home_desc || DEFAULT_DESC
  const origin = 'https://theblacklanternclinic.com'
  const { pathname } = useLocation()
  const service = useServicePages().find(page => page.path.toLowerCase() === pathname.toLowerCase().replace(/\/?$/, '/'))
  const currentUrl = canonicalUrl || origin + pathname
  const activeOgImage = new URL(ogImage || seo.og_image || '/og-image.webp', origin).href

  const jsonLdData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': 'https://theblacklanternclinic.com/#clinic',
        'name': 'The Black Lantern Clinic',
        'url': 'https://theblacklanternclinic.com',
        'logo': 'https://theblacklanternclinic.com/black-lan.webp',
        'image': activeOgImage,
        'description': seo.home_desc || DEFAULT_DESC,
        'telephone': general.phone || '0418 542 638',
        'email': general.email || 'admin@theblacklanternclinic.com',
        'medicalSpecialty': 'https://schema.org/Psychiatric',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': general.address ? general.address.split(',')[0].trim() : '195 Fingal Street',
          'addressLocality': 'Tarragindi, Brisbane',
          'addressRegion': 'QLD',
          'postalCode': '4121',
          'addressCountry': 'AU',
        },
        'geo': {
          '@type': 'GeoCoordinates',
          'latitude': -27.5255,
          'longitude': 153.0425,
        },
        'openingHoursSpecification': [
          {
            '@type': 'OpeningHoursSpecification',
            'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            'opens': '09:00',
            'closes': '18:00',
          },
        ],
        'priceRange': '$$$',
        'knowsAbout': [
          'Child & Adolescent Psychiatry',
          'Psychotherapy',
          'EMDR Therapy',
          'Youth Mental Health (Ages 12-25)',
          'Neurodevelopmental Assessments',
        ],
      },
      {
        '@type': 'Person',
        '@id': 'https://theblacklanternclinic.com/#joel-adams-bedford',
        'name': 'Dr. Joel Adams-Bedford',
        'jobTitle': 'Child & Adolescent Psychiatrist',
        'worksFor': {
          '@id': 'https://theblacklanternclinic.com/#clinic',
        },
        'url': origin + '/team#dr-joel',
      },
      {
        '@type': 'WebPage',
        '@id': `${currentUrl}#webpage`,
        'url': currentUrl,
        'name': activeTitle,
        'description': activeDesc,
        'publisher': { '@id': origin + '/#clinic' },
        ...(service && {
          mainEntity: {
            '@type': 'Service',
            name: service.content.name,
            description: service.content.summary,
            url: currentUrl,
            provider: { '@id': origin + '/#clinic' },
          },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
              { '@type': 'ListItem', position: 2, name: 'Treatments & Services', item: origin + '/services' },
              { '@type': 'ListItem', position: 3, name: service.content.name, item: currentUrl },
            ],
          },
        }),
        'isPartOf': {
          '@type': 'WebSite',
          '@id': 'https://theblacklanternclinic.com/#website',
          'url': 'https://theblacklanternclinic.com',
          'name': 'The Black Lantern Clinic',
        },
      },
    ],
  }

  const meta = {
    description: activeDesc,
    keywords,
    robots,
    'og:site_name': SITE_NAME,
    'og:locale': 'en_AU',
    'og:type': type,
    'og:title': activeTitle,
    'og:description': activeDesc,
    'og:url': currentUrl,
    'og:image': activeOgImage,
    'og:image:alt': activeTitle,
    'twitter:card': 'summary_large_image',
    'twitter:title': activeTitle,
    'twitter:description': activeDesc,
    'twitter:image': activeOgImage,
    'twitter:image:alt': activeTitle,
  }

  // The document head lives outside the React root. Reuse the build's tags
  // even if a fresher WordPress revision arrives before hydration finishes.
  useLayoutEffect(() => {
    if (document.title !== activeTitle) document.title = activeTitle
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.append(link)
    }
    if (link.href !== currentUrl) link.href = currentUrl
    for (const [name, value] of Object.entries(meta)) {
      const attr = name.startsWith('og:') ? 'property' : 'name'
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attr, name)
        document.head.append(tag)
      }
      if (tag.content !== value) tag.content = value
    }
  })

  return (
    <>
      {(import.meta.env.SSR || import.meta.env.MODE === 'publisher') && (
        <>
          <title>{activeTitle}</title>
          <link rel="canonical" href={currentUrl} />
          {Object.entries(meta).map(([name, content]) => name.startsWith('og:')
            ? <meta key={name} property={name} content={content} />
            : <meta key={name} name={name} content={content} />
          )}
        </>
      )}
      <script type="application/ld+json" id="schema-json-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData).replace(/</g, '\\u003c') }} />
    </>
  )
}
