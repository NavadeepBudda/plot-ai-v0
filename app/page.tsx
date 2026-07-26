"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { PlotAILogo } from "@/components/plotai-logo"
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  CloudSun,
  Droplets,
  Map,
  Sprout,
} from "lucide-react"

const recognitionLogos = [
  {
    src: "/congressional-app-challenge-logo.png",
    alt: "Congressional App Challenge",
    width: 1000,
    height: 237,
    className: "plotai-marquee__logo--challenge",
  },
  {
    src: "/logo_119th_transition_0.png",
    alt: "Office of Congressman Rich McCormick",
    width: 600,
    height: 172,
    className: "plotai-marquee__logo--congress",
  },
  {
    src: "/Best-of-SNO_horizontal.png",
    alt: "Best of SNO",
    width: 2001,
    height: 526,
    className: "plotai-marquee__logo--sno",
  },
  {
    src: "/LambertPostImage-UPDATED.png",
    alt: "The Lambert Post",
    width: 956,
    height: 222,
    className: "plotai-marquee__logo--lambert",
  },
]

const stories = [
  {
    title: "Choose the space.",
    copy: "Enter a garden size or draw a field on the map. PlotAI works from a backyard bed to a multi-acre field.",
    image: "/media/workflow-area.webp",
    alt: "PlotAI location and area selection screen",
    icon: Map,
  },
  {
    title: "Tell us what is growing.",
    copy: "Choose the plant and growth stage. PlotAI adjusts the plan to match how that plant uses water.",
    image: "/media/workflow-plant.webp",
    alt: "PlotAI plant and growth-stage selection screen",
    icon: Sprout,
  },
  {
    title: "Add soil and weather.",
    copy: "A seven-day forecast and a simple soil estimate help PlotAI account for rain and water already held below the surface.",
    image: "/media/workflow-soil.webp",
    alt: "PlotAI soil and moisture selection screen",
    icon: CloudSun,
  },
  {
    title: "Get a seven-day plan.",
    copy: "See what to do today, then review the week ahead. Copy or print the plan when you need it.",
    image: "/media/workflow-plan.webp",
    alt: "Completed PlotAI seven-day watering plan",
    icon: Droplets,
  },
]

const statementPhrases = [
  "PlotAI brings your growing space,",
  "plants, soil, and local forecast together",
  "so you know when to water,",
  "when to wait, and how much to apply.",
]

const faqs = [
  {
    question: "What does PlotAI calculate?",
    answer:
      "PlotAI creates a seven-day watering estimate. It follows how much water the plant may use, how much rain may reach the roots, and how much water the soil can still hold.",
  },
  {
    question: "Do I need to draw a field?",
    answer:
      "No. You can enter an area or simple length and width. Drawing on the map is an equal option when the shape is easier to trace than measure.",
  },
  {
    question: "Where does the weather input come from?",
    answer:
      "PlotAI uses Open-Meteo for the seven-day forecast and reference evapotranspiration. If live weather is unavailable, PlotAI asks you to retry instead of filling the plan with invented weather.",
  },
  {
    question: "Which crops are supported?",
    answer:
      "PlotAI covers common vegetables, row crops, small grains, lawn, flowers, shrubs, and young trees. An “other” option gives unfamiliar plants a cautious general estimate.",
  },
  {
    question: "Does PlotAI save my data?",
    answer:
      "No. This version does not require an account and keeps your answers in the current browser session. You can copy the plan or print it as a PDF before you leave.",
  },
]

function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const desktop = window.matchMedia("(min-width: 861px)")
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let trackingFrame = 0

    const update = () => {
      frame = 0
      if (!desktop.matches || reduceMotion.matches) {
        setProgress(1)
        return
      }

      const scrollDistance = Math.max(section.offsetHeight - window.innerHeight, 1)
      const nextProgress = Math.min(
        1,
        Math.max(0, (window.scrollY - section.offsetTop) / scrollDistance),
      )
      setProgress(Math.round(nextProgress * 1000) / 1000)
    }

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    const trackWhileVisible = () => {
      update()
      trackingFrame = window.requestAnimationFrame(trackWhileVisible)
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !trackingFrame) {
        trackingFrame = window.requestAnimationFrame(trackWhileVisible)
      } else if (!entry.isIntersecting && trackingFrame) {
        window.cancelAnimationFrame(trackingFrame)
        trackingFrame = 0
      }
    })

    visibilityObserver.observe(section)
    update()
    window.addEventListener("scroll", requestUpdate, { passive: true })
    window.addEventListener("resize", requestUpdate)
    desktop.addEventListener("change", requestUpdate)
    reduceMotion.addEventListener("change", requestUpdate)

    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(trackingFrame)
      visibilityObserver.disconnect()
      window.removeEventListener("scroll", requestUpdate)
      window.removeEventListener("resize", requestUpdate)
      desktop.removeEventListener("change", requestUpdate)
      reduceMotion.removeEventListener("change", requestUpdate)
    }
  }, [])

  const activeThresholds = [0, 0.24, 0.48, 0.72]
  const currentPhrase = Math.min(3, Math.floor(progress * 4))
  const linkProgress = Math.min(1, Math.max(0, (progress - 0.86) / 0.14))

  return (
    <section
      className="plotai-statement"
      id="how-it-works"
      aria-labelledby="statement-title"
      ref={sectionRef}
    >
      <div className="plotai-statement__stage">
        <div className={`plotai-statement__composition ${entered ? "is-entered" : ""}`}>
          <div className="plotai-statement__meta" aria-hidden="true">
            <span>0{currentPhrase + 1}</span>
            <span>04</span>
          </div>
          <h2 id="statement-title">
            {statementPhrases.map((phrase, index) => (
              <span
                className={[
                  progress >= activeThresholds[index] ? "is-active" : "",
                  currentPhrase === index ? "is-current" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                key={phrase}
              >
                {phrase}
              </span>
            ))}
          </h2>
          <div className="plotai-statement__footer">
            <div className="plotai-statement__progress" aria-hidden="true">
              <span style={{ width: `${Math.max(2, progress * 100)}%` }} />
            </div>
            <a
              className="plotai-outline-link plotai-statement__link"
              href="#product-stories"
              style={{
                opacity: linkProgress,
                pointerEvents: linkProgress > 0.65 ? "auto" : "none",
              }}
            >
              See the workflow
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(false)

  useEffect(() => {
    const video = heroVideoRef.current
    if (!video) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reduceMotion.matches) {
      video.pause()
      return
    }

    video.muted = true
    video.defaultMuted = true
    video.setAttribute("muted", "")
    video.setAttribute("playsinline", "")
    video.setAttribute("webkit-playsinline", "")

    let active = true
    const startVideo = () => {
      void video
        .play()
        .then(() => {
          if (active && !video.paused) setHeroVideoPlaying(true)
        })
        .catch(() => {
          // iOS can defer autoplay in Low Power Mode. The poster remains visible
          // and the next page interaction gives playback another chance.
        })
    }
    const restartWhenVisible = () => {
      if (document.visibilityState === "visible") startVideo()
    }

    startVideo()
    video.addEventListener("canplay", startVideo)
    window.addEventListener("pageshow", startVideo)
    document.addEventListener("visibilitychange", restartWhenVisible)
    document.addEventListener("pointerdown", startVideo, { once: true, passive: true })

    return () => {
      active = false
      video.removeEventListener("canplay", startVideo)
      window.removeEventListener("pageshow", startVideo)
      document.removeEventListener("visibilitychange", restartWhenVisible)
      document.removeEventListener("pointerdown", startVideo)
    }
  }, [])

  useEffect(() => {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (!revealItems.length) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      revealItems.forEach((item) => item.classList.add("is-visible"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    )

    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <main className="plotai-home">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <section className="plotai-hero" id="top" aria-labelledby="hero-title">
        <video
          className="plotai-hero__video"
          ref={heroVideoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/plotai-irrigation-poster.webp"
          aria-hidden="true"
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          onPlaying={() => setHeroVideoPlaying(true)}
          onPause={() => setHeroVideoPlaying(false)}
        >
          <source src="/media/plotai-irrigation-hero.mp4" type="video/mp4" />
        </video>
        <div
          className={`plotai-hero__poster ${heroVideoPlaying ? "is-hidden" : ""}`}
          aria-hidden="true"
        />
        <div className="plotai-hero__scrim" aria-hidden="true" />

        <header className="plotai-header">
          <Link href="#top" className="plotai-header__brand" aria-label="PlotAI home">
            <PlotAILogo light />
          </Link>
          <Link className="plotai-button plotai-button--glass plotai-header__cta" href="/app">
            <span className="plotai-header__cta-desktop">Open PlotAI</span>
            <span className="plotai-header__cta-mobile">Open tool</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </header>

        <div className="plotai-hero__content" id="main-content">
          <h1 id="hero-title">
            Know when to water
            <span>and when to wait.</span>
          </h1>
          <div className="plotai-hero__bottom">
            <p>
              PlotAI turns your location, plants, soil, and local forecast into a clear seven-day watering plan you can
              use right away.
            </p>
            <div className="plotai-hero__actions">
              <Link className="plotai-button plotai-button--light" href="/app">
                Build my plan
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a className="plotai-text-link plotai-text-link--light" href="#how-it-works">
                See how it works
                <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="plotai-recognition" id="recognition" aria-label="Recognition">
        <div className="plotai-marquee">
          <div className="plotai-marquee__track">
            {[0, 1].map((groupIndex) => (
              <div
                className="plotai-marquee__group"
                aria-hidden={groupIndex === 1 ? "true" : undefined}
                key={groupIndex}
              >
                {[...recognitionLogos, ...recognitionLogos].map((logo, index) => (
                  <Image
                    className={`plotai-marquee__logo ${logo.className} ${index >= recognitionLogos.length ? "plotai-marquee__logo--repeat" : ""}`}
                    src={logo.src}
                    alt={groupIndex === 0 && index < recognitionLogos.length ? logo.alt : ""}
                    width={logo.width}
                    height={logo.height}
                    sizes="220px"
                    key={`${logo.src}-${index}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatementSection />

      <section className="plotai-stories" id="product-stories" aria-label="How PlotAI works">
        <div className="plotai-shell plotai-story-list">
          {stories.map((story, index) => {
            const Icon = story.icon
            return (
              <article className={`plotai-story ${index % 2 === 1 ? "plotai-story--reverse" : ""}`} key={story.title}>
                <div className="plotai-story__media" data-reveal>
                  <div className="plotai-story__frame">
                    <Image
                      src={story.image}
                      alt={story.alt}
                      fill
                      sizes="(max-width: 620px) calc(100vw - 64px), (max-width: 860px) 55vw, 608px"
                    />
                  </div>
                </div>
                <div className="plotai-story__copy" data-reveal>
                  <Icon className="plotai-story__icon" size={21} strokeWidth={1.45} aria-hidden="true" />
                  <h3>{story.title}</h3>
                  <p>{story.copy}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="plotai-faq" id="faq" aria-labelledby="faq-title">
        <div className="plotai-shell plotai-faq__layout">
          <div className="plotai-faq__title" data-reveal>
            <p className="plotai-kicker plotai-kicker--light">Questions, answered</p>
            <h2 id="faq-title">Frequently asked questions</h2>
          </div>
          <div className="plotai-faq__items">
            {faqs.map((faq, index) => (
              <details key={faq.question} data-reveal open={index === 0}>
                <summary>
                  <span>{faq.question}</span>
                  <ChevronDown size={22} aria-hidden="true" />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="plotai-footer">
        <div className="plotai-shell">
          <div className="plotai-footer__cta">
            <h2>Ready to water with a clearer plan?</h2>
            <Link className="plotai-button plotai-footer__button" href="/app">
              Open PlotAI
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="plotai-footer__top">
            <div className="plotai-footer__brand">
              <PlotAILogo />
              <p>Clear watering guidance for gardens, fields, and everything between.</p>
            </div>
            <nav className="plotai-footer__nav" aria-label="Footer navigation">
              <div>
                <p>Explore</p>
                <a href="#how-it-works">How it works</a>
                <a href="#product-stories">Workflow</a>
                <a href="#faq">FAQ</a>
              </div>
              <div>
                <p>PlotAI</p>
                <Link href="/app">Open the tool</Link>
                <Link href="/press">Press</Link>
                <Link href="/team">Team</Link>
                <Link href="/contact">Contact</Link>
              </div>
            </nav>
          </div>
          <div className="plotai-footer__bottom">
            <p>© {new Date().getFullYear()} PlotAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
