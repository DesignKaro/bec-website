import { Link } from 'react-router-dom'
import { useServicePages } from '../servicePages'
import PageHero from '../components/PageHero'
import ContactCtaBanner from '../components/ContactCtaBanner'
import RevealImg from '../components/RevealImg'
import SEO from '../components/SEO'
import { useSiteContent } from '../context/SiteContentContext'

export default function Services() {
  const { services_page } = useSiteContent()

  const pages = useServicePages()
  const serviceList = [services_page.service1, services_page.service2]

  return (
    <main>
      <SEO
        title={`${services_page.hero_title || 'Youth Mental Health Services Brisbane'} | The Black Lantern Clinic`}
        description="Specialist youth psychiatry and psychotherapy services in Tarragindi, Brisbane for young people aged 12–25. ADHD, depression, anxiety, trauma & EMDR."
        canonicalUrl="https://theblacklanternclinic.com/services"
      />
      <PageHero
        title={services_page.hero_title}
        imageSrc={services_page.hero_bg}
        showOverlay={true}
      />

      {/* ── Intro ── */}
      <div className="services-intro fade-up">
        {services_page.intro_eyebrow && (
          <p className="eyebrow" style={{ marginBottom: '0.8rem' }}>
            {services_page.intro_eyebrow}
          </p>
        )}
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 300, marginBottom: '1.2rem' }}>
          {services_page.intro_title}
        </h2>
        {services_page.intro_body && (
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text)', lineHeight: 1.9 }}>
            {services_page.intro_body}
          </p>
        )}
      </div>

      {/* ── Service Rows ── */}
      <section>
        {pages.map(({ key, path, content }, i) => {
          const details = serviceList[i]
          const photoSrc = details?.photo || '/about_approach_meeting.webp'
          return (
            <div
              key={key}
              className={`service-row${i % 2 !== 0 ? ' service-row--alt' : ''}`}
            >
              <div className="service-row__image">
                <div className="service-row__image-inner">
                  <RevealImg src={photoSrc} alt={content.name} />
                </div>
              </div>
              <div className="service-row__content fade-up">
                <p className="service-row__num">{details?.num || `0${i + 1}`} — Service</p>
                <h2 className="service-row__title">{content.name}</h2>
                <p className="service-row__body">{content.summary}</p>
                {details?.bullets && details.bullets.length > 0 && (
                  <ul className="service-row__list">
                    {details.bullets.map((b, idx) => (
                      <li key={idx} className="service-row__list-item">{b}</li>
                    ))}
                  </ul>
                )}
                <Link to={path} className="hero__pill-btn hero__pill-btn--dark">{content.button}</Link>
              </div>
            </div>
          )
        })}
      </section>

      <ContactCtaBanner
        title={services_page.cta_title}
        body={services_page.cta_body}
      />
    </main>
  )
}
