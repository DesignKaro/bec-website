import { Brain, MessagesSquare, Waves } from 'lucide-react'
import { useServicePages } from '../servicePages'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ContactCtaBanner from '../components/ContactCtaBanner'
import RevealImg from '../components/RevealImg'
import SEO from '../components/SEO'
import { useSiteContent } from '../context/SiteContentContext'

export default function Home() {
  const pages = useServicePages()
  const { heroes, homepage, team, cta } = useSiteContent()
  const heroRef = useRef<HTMLElement>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <main>
      <SEO canonicalUrl="https://theblacklanternclinic.com/" />
      {/* ── Hero ── */}
      <section ref={heroRef} className={`hero${loaded ? ' loaded' : ''} hero--home`}>
        {/* Background Image */}
        <img
          src={homepage.hero_bg || heroes.home_bg || '/hero-bg.webp'}
          alt="Hero background"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="hero__bg-img"
        />

        {/* Ambient Overlay */}
        <div className="hero__video-overlay" />

        {/* Centered Hero Content */}
        <div className="hero__content hero__content--digitalwerk">
          <div className="hero__top-image-container">
            <img
              src={homepage.hero_emblem || '/hero-sec-bg.webp'}
              alt="The Black Lantern Clinic"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="hero__top-image"
            />
          </div>

          <h1 className="hero__title hero__title--digitalwerk">
            <span className="hero__title-line">{homepage.hero_title || heroes.home_title}</span>
          </h1>

          <p className="hero__subtitle--digitalwerk">
            {homepage.hero_subtitle || heroes.home_subtitle}
          </p>

          <Link to={homepage.hero_btn_url || '/contact'} className="hero__pill-btn">
            {homepage.hero_btn_text || 'Get in Touch'}
          </Link>
        </div>

        {/* Bottom Left: Live Brisbane Clock */}
        <div className="hero__bottom-left">
          Brisbane, <BrisbaneClock />
        </div>

        {/* Bottom Right: Animated Scroll Down Icon */}
        <button
          className="hero__bottom-right hero__scroll-down-btn"
          onClick={() => {
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
          }}
          aria-label="Scroll down"
          title="Scroll down"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="hero__emblem-icon hero__bars-icon">
            <rect className="bar bar-1" x="2" y="10" width="3.5" height="12" rx="1.75" fill="currentColor" />
            <rect className="bar bar-2" x="8" y="5" width="3.5" height="17" rx="1.75" fill="currentColor" />
            <rect className="bar bar-3" x="14" y="2" width="3.5" height="20" rx="1.75" fill="currentColor" />
            <rect className="bar bar-4" x="20" y="7" width="3.5" height="15" rx="1.75" fill="currentColor" />
          </svg>
        </button>
      </section>

      {/* ── About Snippet ── */}
      <section id="about-section" className="about-snippet">
        <div className="about-snippet__content fade-up">
          {homepage.about_eyebrow && (
            <p className="eyebrow" style={{ marginBottom: '1.2rem' }}>
              {homepage.about_eyebrow}
            </p>
          )}
          {homepage.about_title && (
            <h2 className="about-snippet__quote">
              {homepage.about_title}
            </h2>
          )}
          {homepage.about_body && (
            <p className="about-snippet__body">
              {homepage.about_body}
            </p>
          )}
          <Link to={homepage.about_link_url || '/about'} className="link-arrow" id="home-about-link">
            {homepage.about_link_text || 'Learn about us'}
          </Link>
        </div>
        <div className="about-snippet__image">
          <div className="about-snippet__image-inner">
            <RevealImg src={homepage.about_img || '/about.webp'} alt="The Black Lantern Clinic reception" />
          </div>
        </div>
      </section>

      {/* ── Services Preview ── */}
      <section className="services-preview section-padding">
        <div className="services-preview__inner">
          <div className="service-heading">
            <div>
              <p className="eyebrow">What we offer</p>
              <h2 className="services-preview__title">{homepage.services_title}</h2>
            </div>
            <Link to="/services" className="link-arrow" id="home-services-link">View all services</Link>
          </div>
          <div className="service-options">
            {pages.map(({ key, path, content }) => {
              const Icon = { psychiatry: Brain, psychotherapy: MessagesSquare, emdr: Waves }[key]
              return (
                <div className="service-card service-card--simple fade-up" key={key}>
                  <div className="service-card__icon-container">
                    <Icon aria-hidden size={38} strokeWidth={1.3} color="var(--color-accent-dark)" />
                  </div>
                  <h3 className="service-card__title">{content.name}</h3>
                  <p className="service-card__desc">{content.summary}</p>
                  <Link to={path} className="hero__pill-btn hero__pill-btn--dark hero__pill-btn--sm">
                    {content.button}
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Team Preview ── */}
      <section className="team-preview section-padding">
        <div className="team-preview__inner">
          <div className="team-preview__header fade-up">
            <div>
              <p className="eyebrow" style={{ marginBottom: '0.8rem' }}>The people behind the clinic</p>
              <h2 className="team-preview__title">{homepage.team_title}</h2>
            </div>
            <Link to="/team" className="link-arrow" id="home-team-link">View full team</Link>
          </div>

          <div className="team-grid">
            {team.map((m, idx) => (
              <Link to="/team" className={`team-card fade-up stagger-${idx + 1}`} key={m.name} aria-label={`Read bio and credentials for ${m.name}`}>
                <div className="team-card__photo">
                  <div className="team-card__photo-inner">
                    <RevealImg src={m.photo || (m.name?.includes('Rebecca') ? '/team_rebecca.webp' : '/team_joel.webp')} alt={m.name} />
                  </div>
                </div>
                <p className="team-card__name">{m.name}</p>
                <p className="team-card__role">{m.role}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <ContactCtaBanner
        title={cta.title}
        body={cta.body}
      />
    </main>
  )
}

const brisbaneTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Australia/Brisbane', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
})

function BrisbaneClock() {
  const [time, setTime] = useState('15:43:30')
  useEffect(() => {
    const tick = () => setTime(brisbaneTime.format(new Date()))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])
  return time
}
