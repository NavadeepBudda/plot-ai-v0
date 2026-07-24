import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { PlotAILogo } from "@/components/plotai-logo"

export const metadata: Metadata = {
  title: "Press & Recognition | PlotAI",
  description:
    "Official recognition and published coverage of PlotAI, winner of the 2024 Congressional App Challenge in Georgia’s Sixth District.",
  alternates: {
    canonical: "/press",
  },
  openGraph: {
    title: "Press & Recognition | PlotAI",
    description:
      "Official recognition and published coverage of PlotAI and its student creators.",
    url: "/press",
    type: "website",
    images: [
      {
        url: "/plotai-social-preview.png",
        width: 1200,
        height: 630,
        alt: "An irrigated field at sunrise",
      },
    ],
  },
}

const coverage = [
  {
    number: "01",
    type: "Official award announcement",
    publisher: "Congressional App Challenge",
    date: "January 21, 2025",
    title:
      "PlotAI wins Rep. Rich McCormick’s 2024 Congressional App Challenge in Georgia’s Sixth District",
    description:
      "The official announcement names Daniel Li, Samvid Konchada, Navadeep Budda, and Amrit Nallur of Lambert High School as the district’s winning team.",
    logo: {
      src: "/congressional-app-challenge-logo.png",
      alt: "Congressional App Challenge",
      width: 1000,
      height: 237,
      className: "plotai-press-item__logo--challenge",
    },
    links: [
      {
        label: "Read the announcement",
        href: "https://www.congressionalappchallenge.us/24-ga06/",
      },
    ],
  },
  {
    number: "02",
    type: "Feature coverage",
    publisher: "The Lambert Post",
    date: "April 10, 2025",
    title: "Coding for the Common Good: Plot AI Wins Congressional App Challenge",
    description:
      "Naina Agrawal’s feature looks at the team’s motivation, the agricultural problems behind PlotAI, and the project’s recognition by Congressman Rich McCormick.",
    logo: {
      src: "/LambertPostImage-UPDATED.png",
      alt: "The Lambert Post",
      width: 956,
      height: 222,
      className: "plotai-press-item__logo--lambert",
    },
    links: [
      {
        label: "Read the original",
        href: "https://thelambertpost.com/news/coding-for-the-common-good-plot-ai-wins-congressional-app-challenge/",
      },
      {
        label: "Read on Best of SNO",
        href: "https://bestofsno.com/79480/news/coding-for-the-common-good-plot-ai-wins-congressional-app-challenge/",
      },
    ],
  },
  {
    number: "03",
    type: "Congressional recognition",
    publisher: "Office of Rep. Rich McCormick",
    date: "April 2025",
    title: "Rep. McCormick recognizes PlotAI’s student creators",
    description:
      "Congressman Rich McCormick highlighted the students behind PlotAI and their use of technology to address practical challenges in agriculture.",
    logo: {
      src: "/logo_119th_transition_0.png",
      alt: "Office of Congressman Rich McCormick",
      width: 600,
      height: 172,
      className: "plotai-press-item__logo--congress",
    },
    links: [
      {
        label: "View on Instagram",
        href: "https://www.instagram.com/p/DIUZjdAR3cQ/",
      },
      {
        label: "View on X",
        href: "https://x.com/RepMcCormick/status/1910783520655442158",
      },
    ],
  },
]

export default function PressPage() {
  return (
    <main className="plotai-press">
      <a className="skip-link" href="#press-content">
        Skip to main content
      </a>

      <header className="plotai-press-header">
        <div className="plotai-press-shell plotai-press-header__inner">
          <Link href="/" aria-label="PlotAI home">
            <PlotAILogo />
          </Link>
          <nav className="plotai-press-header__nav" aria-label="Press page navigation">
            <Link href="/">Home</Link>
            <Link className="plotai-press-header__tool" href="/app">
              Open PlotAI
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <div id="press-content">
        <section className="plotai-press-hero" aria-labelledby="press-title">
          <div className="plotai-press-shell">
            <p className="plotai-press-kicker">Press &amp; recognition</p>
            <h1 id="press-title">A student-built idea, recognized on a national stage.</h1>
            <p className="plotai-press-hero__intro">
              PlotAI was named the 2024 Congressional App Challenge winner for Georgia’s Sixth
              District and later featured by The Lambert Post and Best of SNO.
            </p>

            <dl className="plotai-press-facts" aria-label="PlotAI recognition summary">
              <div>
                <dt>Recognition</dt>
                <dd>2024 district winner</dd>
              </div>
              <div>
                <dt>Competition</dt>
                <dd>Congressional App Challenge</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>Four student creators</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="plotai-press-coverage" aria-labelledby="coverage-title">
          <div className="plotai-press-shell">
            <div className="plotai-press-section-heading">
              <p className="plotai-press-kicker">Selected coverage</p>
              <h2 id="coverage-title">Coverage and recognition</h2>
            </div>

            <div className="plotai-press-list">
              {coverage.map((item) => (
                <article className="plotai-press-item" key={item.number}>
                  <div className="plotai-press-item__number" aria-hidden="true">
                    {item.number}
                  </div>
                  <div className="plotai-press-item__body">
                    <div className="plotai-press-item__meta">
                      <span>{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.publisher}</span>
                      <span aria-hidden="true">·</span>
                      <time>{item.date}</time>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="plotai-press-item__links">
                      {item.links.map((link) => (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          key={link.href}
                        >
                          {link.label}
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                  <div className="plotai-press-item__mark">
                    <Image
                      className={item.logo.className}
                      src={item.logo.src}
                      alt={item.logo.alt}
                      width={item.logo.width}
                      height={item.logo.height}
                      sizes="(max-width: 720px) 180px, 220px"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="plotai-press-about" aria-labelledby="about-plotai-title">
          <div className="plotai-press-shell plotai-press-about__layout">
            <div>
              <p className="plotai-press-kicker">About PlotAI</p>
              <h2 id="about-plotai-title">Clear watering guidance for real growing spaces.</h2>
            </div>
            <div className="plotai-press-about__copy">
              <p>
                PlotAI turns a grower’s location, plants, soil, and local forecast into a
                practical seven-day watering plan.
              </p>
              <p className="plotai-press-about__note">
                Earlier coverage reflects the broader version of PlotAI available when those
                stories were published. The current public product focuses on watering guidance.
              </p>
              <Link className="plotai-press-about__link" href="/app">
                Try PlotAI
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <footer className="plotai-press-footer">
        <div className="plotai-press-shell plotai-press-footer__inner">
          <PlotAILogo />
          <p>© {new Date().getFullYear()} PlotAI</p>
          <nav aria-label="Press footer navigation">
            <Link href="/">Home</Link>
            <Link href="/team">Team</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </footer>
    </main>
  )
}
