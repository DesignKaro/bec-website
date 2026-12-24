import { Link } from 'react-router-dom'
import { useSiteContent } from '../context/SiteContentContext'
import { useServicePages, type ServiceKey } from '../servicePages'
import PageHero from '../components/PageHero'
import ContactCtaBanner from '../components/ContactCtaBanner'
import SEO from '../components/SEO'
import './Treatment.css'

function Copy({ lines }: { lines: string[] }) {
  const blocks = lines.reduce<string[][]>((groups, line) => {
    if (line.startsWith('• ') && groups.at(-1)?.[0].startsWith('• ')) groups.at(-1)!.push(line)
    else groups.push([line])
    return groups
  }, [])
  return blocks.map(([first, ...rest], i) => {
    if (first.startsWith('• ')) return <ul key={i}>{[first, ...rest].map((item, n) => <li key={n}>{item.slice(2)}</li>)}</ul>
    if (first.startsWith('### ')) return <h3 key={i}>{first.slice(4)}</h3>
    if (first.startsWith('> ')) return <blockquote key={i}>{first.slice(2)}</blockquote>
    return <p key={i}>{first}</p>
  })
}

export default function Treatment({ service }: { service: ServiceKey }) {
  const { team_page, services_page } = useSiteContent()
  const pages = useServicePages()
  const { path, content } = pages.find(page => page.key === service)!
  const emdr = pages.find(page => page.key === 'emdr')!
  const sections = Object.keys(content).filter(key => key.startsWith('section_'))
  sections.splice(-1, 0, 'clinicians')
  const topics = sections.map(id => {
    const [title, ...lines] = content[id].split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    return { id, title, lines }
  })
  const clinicians = [
    { id: 'joel', anchor: 'dr-joel', member: team_page.member1 },
    { id: 'rebecca', anchor: 'rebecca', member: team_page.member2 },
  ].filter(({ id }) => content[id + '_button'])

  return (
    <main className="treatment">
      <SEO title={content.seo_title} description={content.summary} canonicalUrl={'https://theblacklanternclinic.com' + path} />
      <PageHero title={content.title} eyebrow="Our services" imageSrc={services_page.hero_bg} />
      <div className="treatment-layout">
        <nav aria-label="On this page" className="treatment-index">
          <p className="eyebrow">On this page</p>
          {topics.slice(1).map(({ id, title }) => <a key={id} href={'#' + id}>{title}</a>)}
          <Link to="/services" className="link-arrow">All services</Link>
        </nav>
        <article>
          {topics.map(({ id, title, lines }) => (
            <section id={id} key={id}>
              <h2>{title}</h2>
              <Copy lines={lines} />
              {service === 'psychotherapy' && id === 'section_4' && (
                <Link className="link-arrow" to={emdr.path}>{emdr.content.button}</Link>
              )}
              {id === 'clinicians' && (
                <div className="treatment-people">
                  {clinicians.map(({ id: person, member, anchor }) => (
                    <div key={person}>
                      <Link to={'/team#' + anchor}>
                        <img loading="lazy" src={member?.photo} alt={member?.name} />
                      </Link>
                      <h3>{member?.name}</h3>
                      <p className="treatment-role">{content[person + '_roles']}</p>
                      <Copy lines={content[person + '_bio']?.split(/\r?\n/) || []} />
                      <Link className="link-arrow" to={'/team#' + anchor}>{content[person + '_button']}</Link>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </article>
      </div>
      <ContactCtaBanner title={content.enquiry_title} body={content.enquiry_text} button={content.enquiry_button} />
    </main>
  )
}
