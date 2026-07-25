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
    publisher: "Office of Rep. Rich McCormick",
    date: "April 2025",
    title: "Rep. McCormick recognizes PlotAI’s student creators",
    logos: [
      {
        src: "/logo_119th_transition_0.png",
        alt: "Office of Congressman Rich McCormick",
        width: 600,
        height: 172,
        className: "plotai-press-item__logo--congress",
      },
    ],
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
  {
    publisher: "The Lambert Post",
    date: "April 10, 2025",
    title: "Coding for the Common Good: Plot AI Wins Congressional App Challenge",
    logos: [
      {
        src: "/LambertPostImage-UPDATED.png",
        alt: "The Lambert Post",
        width: 956,
        height: 222,
        className: "plotai-press-item__logo--lambert",
      },
      {
        src: "/Best-of-SNO_horizontal.png",
        alt: "Best of SNO",
        width: 2001,
        height: 526,
        className: "plotai-press-item__logo--sno",
      },
    ],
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
    publisher: "Congressional App Challenge",
    date: "January 21, 2025",
    title:
      "PlotAI wins Rep. Rich McCormick’s 2024 Congressional App Challenge in Georgia’s Sixth District",
    logos: [
      {
        src: "/congressional-app-challenge-logo.png",
        alt: "Congressional App Challenge",
        width: 1000,
        height: 237,
        className: "plotai-press-item__logo--challenge",
      },
    ],
    links: [
      {
        label: "Read the announcement",
        href: "https://www.congressionalappchallenge.us/24-ga06/",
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
        <section className="plotai-press-coverage" aria-labelledby="coverage-title">
          <div className="plotai-press-shell">
            <div className="plotai-press-section-heading">
              <h1 id="coverage-title">Press</h1>
            </div>

            <div className="plotai-press-list">
              {coverage.map((item) => (
                <article className="plotai-press-item" key={item.title}>
                  <div className="plotai-press-item__body">
                    <div className="plotai-press-item__header">
                      <div className="plotai-press-item__mark">
                        {item.logos.map((logo) => (
                          <Image
                            className={logo.className}
                            src={logo.src}
                            alt={logo.alt}
                            width={logo.width}
                            height={logo.height}
                            sizes="(max-width: 620px) 150px, 190px"
                            key={logo.src}
                          />
                        ))}
                      </div>
                      <div className="plotai-press-item__meta">
                        <span>{item.publisher}</span>
                        <time>{item.date}</time>
                      </div>
                    </div>
                    <h2>{item.title}</h2>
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
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <footer className="plotai-press-footer">
        <div className="plotai-press-shell plotai-press-footer__inner">
          <PlotAILogo />
          <p>© {new Date().getFullYear()} PlotAI</p>
        </div>
      </footer>
    </main>
  )
}
