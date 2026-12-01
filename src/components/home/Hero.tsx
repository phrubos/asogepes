'use client'

import { Fragment, useState, useRef, useEffect, type CSSProperties } from 'react'
import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import styles from './Hero.module.css'
import { RESEARCH_FIELDS, RESEARCH_SITES, RESEARCH_YEARS, szentkiralySeasons } from '@/lib/seasons'
import { PARTNERS } from '@/lib/partners'
import { useParallax } from '@/hooks/useParallax'
import { useLoopActive } from '@/hooks/useLoopActive'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import AnimatedNumber from '@/components/ui/AnimatedNumber'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual, formatNumber, pagePath } from '@/lib/i18n/config'

// Hero copy (ticket 025). `accent` is typed once in the title (see .typeChar in Hero.module.css).
// Figures are true for every season (same source as the research page).
const TEXT = bilingual(
  {
    lead: 'A talaj nem',
    accent: 'végtelen erőforrás',
    subtitle: `${RESEARCH_YEARS.length === 2 ? 'Két' : RESEARCH_YEARS.length} tenyészév szántóföldi vizsgálatai, az IMANTS ásógépek talajszerkezetre gyakorolt hatásáról, öntözött kertészeti kultúrákban`,
    stats: [
      { number: String(RESEARCH_SITES.length), label: 'Helyszín', sublabel: 'Szentkirály · Kecskemét · Lakitelek' },
      { number: String(RESEARCH_YEARS.length), label: 'Tenyészév', sublabel: RESEARCH_YEARS.join(' és ') },
      { number: String(RESEARCH_FIELDS), label: 'Kísérleti tábla', sublabel: 'Ásógépes és hagyományos művelés' },
    ],
    cta: 'Fedezd fel a kutatást',
    cardHead: 'Szentkirály · optimálisan laza réteg a tenyészév végén',
    control: 'kontroll',
    spade: 'ásógép',
    more: 'Részletek',
  },
  {
    lead: 'Soil is not an',
    accent: 'infinite resource',
    subtitle: `${RESEARCH_YEARS.length === 2 ? 'Two' : RESEARCH_YEARS.length} growing seasons of field trials on how IMANTS spading machines affect soil structure in irrigated horticultural crops`,
    stats: [
      { number: String(RESEARCH_SITES.length), label: 'Sites', sublabel: 'Szentkirály · Kecskemét · Lakitelek' },
      { number: String(RESEARCH_YEARS.length), label: 'Growing seasons', sublabel: RESEARCH_YEARS.join(' and ') },
      { number: String(RESEARCH_FIELDS), label: 'Trial fields', sublabel: 'Spading vs conventional tillage' },
    ],
    cta: 'Explore the research',
    cardHead: 'Szentkirály · optimally loose layer, end of season',
    control: 'control',
    spade: 'spading machine',
    more: 'Details',
  },
)

// The one result measured in every season: Szentkirály onion, loose layer at the end of the season
const seasonEnds = szentkiralySeasons.seasons.map((s) => ({ year: s.year, ...s.seasonEnd }))
const endMax = Math.max(...seasonEnds.map((s) => s.spade))

// Desktop and tablet: the landscape film. Phones (<768px): a portrait loop of the same real footage
// (Imants 38SX, the brand on the rotor hood kept in frame). Neither with reduced motion or Save-Data;
// on phones not on a 2g/3g connection either. The poster is shown until the video plays, and instead of it.
type HeroVideo = 'desktop' | 'mobile' | null

const HERO_VIDEO_SRC = {
  desktop: '/videos/hero_background_optimized.mp4',
  mobile: '/videos/hero_mobile.mp4',
} as const

type NetworkInfo = { saveData?: boolean; effectiveType?: string }

function useHeroVideo(): HeroVideo {
  const [kind, setKind] = useState<HeroVideo>(null)
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)')
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection
    const update = () => {
      if (!motionOk.matches || conn?.saveData === true) setKind(null)
      else if (wide.matches) setKind('desktop')
      else setKind(/2g|3g/.test(conn?.effectiveType ?? '') ? null : 'mobile')
    }
    update()
    wide.addEventListener('change', update)
    motionOk.addEventListener('change', update)
    return () => {
      wide.removeEventListener('change', update)
      motionOk.removeEventListener('change', update)
    }
  }, [])
  return kind
}

// Art direction: phones get the portrait poster (the first frame of the mobile loop), the rest the landscape one
const posterDesktop = getImageProps({
  src: '/images/hero-poster-frame.jpg',
  alt: '',
  fill: true,
  priority: true,
  sizes: '100vw',
}).props
const posterMobile = getImageProps({
  src: '/images/hero-poster-mobile.jpg',
  alt: '',
  width: 1080,
  height: 1920,
  priority: true,
  sizes: '100vw',
}).props

export default function Hero() {
  const locale = useLocale()
  const t = TEXT[locale]
  // loose-layer depth with the language's decimal mark (17,6 / 17.6); whole numbers stay whole
  const cm = (v: number) => formatNumber(v, locale, Number.isInteger(v) ? 0 : 1)
  // No parallax on phones: the portrait video stands at the top, and moving its layer made the
  // footer's top line flicker where the hero clips it (fractional offsets, own compositing layer)
  const wide = useMediaQuery('(min-width: 768px)')
  const { style: parallaxStyle } = useParallax({ speed: 0.3, maxOffset: 150, enabled: wide === true })

  const videoKind = useHeroVideo()
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [videoStarted, setVideoStarted] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const loopActive = useLoopActive(heroRef)

  // Load only after the page has loaded, so the video never competes with the poster and the text
  useEffect(() => {
    setIsVideoPlaying(false)
    setVideoStarted(false)
    const video = videoRef.current
    if (!videoKind || !video) return
    const start = () => {
      video.load()
      setVideoStarted(true)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [videoKind])

  // Play only while the hero is on screen
  useEffect(() => {
    const video = videoRef.current
    if (!videoStarted || !video) return
    if (loopActive) video.play().catch(() => {})
    else video.pause()
  }, [videoStarted, loopActive])

  return (
    <header ref={heroRef} className={styles.hero}>
      <div className={styles.heroBg} style={parallaxStyle}>
        <div className={styles.heroMedia}>
          <picture>
            <source media="(max-width: 767px)" srcSet={posterMobile.srcSet} sizes={posterMobile.sizes} />
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- getImageProps for art direction; alt="" (decorative) is in the props */}
            <img {...posterDesktop} className={styles.heroPoster} />
          </picture>
          {videoKind && (
            <video
              key={videoKind}
              ref={videoRef}
              loop
              muted
              playsInline
              preload="none"
              aria-hidden="true"
              className={`${styles.heroVideo} ${isVideoPlaying ? styles.heroVideoPlaying : ''}`}
              onPlaying={() => setIsVideoPlaying(true)}
            >
              <source src={HERO_VIDEO_SRC[videoKind]} type="video/mp4" />
            </video>
          )}
        </div>
        <div className={styles.heroOverlay}></div>
      </div>
      <div className={styles.heroContent}>
        {/* The partners by their own logos (light versions for the dark hero), in the badge's place */}
        <div className={`${styles.heroBadge} ${styles.rise}`}>
          {PARTNERS.map((p, i) => (
            <Fragment key={p.name}>
              {i > 0 && <span className={styles.badgeDivider} aria-hidden="true" />}
              <Image
                src={p.logo}
                alt={locale === 'en' ? p.nameEn : p.name}
                width={p.width}
                height={p.height}
                unoptimized
                priority
                className={styles.badgeLogo}
              />
            </Fragment>
          ))}
        </div>

        <h1 className={styles.heroTitle} aria-label={`${t.lead} ${t.accent}`}>
          <span className={`${styles.titleLine} ${styles.rise}`} style={{ animationDelay: '100ms' }}>
            {t.lead}{' '}
            {/* Typed once, by CSS only: every letter is in the server HTML (search, link previews) and
                appears in turn; the caret blinks a few times at the end, then goes. The heading is read
                from aria-label, so screen readers never get it letter by letter. */}
            <span className={styles.titleAccent} aria-hidden="true">
              {[...t.accent].map((ch, i) => (
                <span key={i} className={styles.typeChar} style={{ '--i': i } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          </span>
        </h1>

        <p className={`${styles.heroSubtitle} ${styles.rise}`} style={{ animationDelay: '400ms' }}>
          {t.subtitle}
        </p>

        <div className={`${styles.heroStats} ${styles.rise}`} style={{ animationDelay: '500ms' }}>
          {t.stats.map((stat, index) => (
            <div
              key={index}
              className={styles.stat}
            >
              <span className={styles.statNumber}>
                <AnimatedNumber
                  value={parseInt(stat.number.replace(/\D/g, '')) || 0}
                  suffix={stat.number.replace(/[0-9]/g, '')}
                  duration={2000}
                  delay={index * 150}
                />
              </span>
              <span className={styles.statLabel}>{stat.label}</span>
              {stat.sublabel && (
                <span className={styles.statSublabel}>{stat.sublabel}</span>
              )}
            </div>
          ))}
        </div>

        <div className={`${styles.heroCta} ${styles.rise}`} style={{ animationDelay: '600ms' }}>
          <MagneticButton
            href={pagePath('research', locale)}
            variant="primary"
            size="lg"
            magneticStrength={0.25}
          >
            {t.cta}
            <ArrowRight size={20} />
          </MagneticButton>
        </div>
      </div>

      {/* Every season in one glance: the loose layer at the end of the season, control vs spader */}
      <Link href={pagePath('research', locale, 'szentkiraly-timeline')} className={`${styles.seasonCard} ${styles.rise}`} style={{ animationDelay: '700ms' }}>
        <span className={styles.seasonCardHead}>{t.cardHead}</span>
        <span className={styles.seasonRows}>
          {seasonEnds.map((s) => (
            <span key={s.year} className={styles.seasonRow}>
              <span className={styles.seasonYear}>{s.year}</span>
              <span className={styles.seasonBars} aria-hidden="true">
                <span className={styles.barControl} style={{ width: `${(s.control / endMax) * 100}%` }} />
                <span className={styles.barSpade} style={{ width: `${(s.spade / endMax) * 100}%` }} />
              </span>
              <span className={styles.seasonValue}>
                <span className={styles.valControl}>{cm(s.control)}</span> / <span className={styles.valSpade}>{cm(s.spade)}</span> cm
              </span>
            </span>
          ))}
        </span>
        <span className={styles.seasonFoot}>
          <span><i className={styles.keyControl} />{t.control}</span>
          <span><i className={styles.keySpade} />{t.spade}</span>
          <span className={styles.seasonMore}>{t.more} <ArrowRight size={14} /></span>
        </span>
      </Link>

      {/* The soil's surface at the bottom edge (ticket 031): the footer's gold line, the ground under it */}
      <svg className={`${styles.edge} ${styles.edgeWide}`} viewBox="0 0 1440 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 21c17 2 26-4 48-3s20 6 36 5s33-7 60-6s20 2 36 3s23-4 42-3s40 3 72 4s36 2 66 1s20-5 36-4s26 1 48 2s33-2 60-1s33 3 60 2s20-1 36 0s33-2 60-3s40 2 72 1s26-1 48 0s36 3 66 4s33-3 60-4s36 0 66 1s20 0 36 1s40-1 72-2s30-1 54-2s26 6 48 5s33 0 60 1s40-5 72-6s36 4 66 5s33 1 60 0V32H0z" />
        <path className={styles.edgeLine} d="M0 21c17 2 26-4 48-3s20 6 36 5s33-7 60-6s20 2 36 3s23-4 42-3s40 3 72 4s36 2 66 1s20-5 36-4s26 1 48 2s33-2 60-1s33 3 60 2s20-1 36 0s33-2 60-3s40 2 72 1s26-1 48 0s36 3 66 4s33-3 60-4s36 0 66 1s20 0 36 1s40-1 72-2s30-1 54-2s26 6 48 5s33 0 60 1s40-5 72-6s36 4 66 5s33 1 60 0" />
      </svg>
      <svg className={`${styles.edge} ${styles.edgeNarrow}`} viewBox="0 0 390 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 21c18-2 34 1 52-1s30-4 48-2 36 4 54 2 28-5 46-4 34 4 52 3 30-3 46-3 34 3 50 2 26-2 42-1V32H0z" />
        <path className={styles.edgeLine} d="M0 21c18-2 34 1 52-1s30-4 48-2 36 4 54 2 28-5 46-4 34 4 52 3 30-3 46-3 34 3 50 2 26-2 42-1" />
      </svg>
    </header>
  )
}
