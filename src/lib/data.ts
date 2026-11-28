import type { PhotoItem } from '@/components/shared/PhotoViewer/PhotoViewer'

// Location data for the experiment section
/** Lakitelek plot key for the drone photos: gold = the tillage includes spading, muted = conventional */
const LAKITELEK_PLOT_LEGEND = {
  items: [
    { mark: 'I.', text: 'Mélyásógép', tone: 'gold' as const },
    { mark: 'II.', text: 'Lazítás + ásógép', tone: 'gold' as const },
    { mark: 'III.', text: 'Ásógép', tone: 'gold' as const },
    { mark: 'IV.', text: 'Lazítás + szántás + kombinátor', tone: 'muted' as const },
    { mark: 'V.', text: 'Szántás + kombinátor', tone: 'muted' as const },
    { mark: 'VI.', text: 'Lazítás + szántás + ásógép', tone: 'gold' as const },
    { mark: 'VII.', text: 'Szántás + ásógép', tone: 'gold' as const },
  ],
}

export const locations = {
  szentkiraly: {
    name: 'Szentkirály',
    crop: 'Vöröshagyma (tavaszi)',
    soil: 'Réti csernozjom',
    ka: '28',
    irrigation: '350 mm (150 nap), dobbal',
    period: 'Március – Június',
    measurements: '4 alkalom',
    measurementLabel: 'Penetrométeres mérések száma',
    spade: {
      treatments: [
        'Őszi nehézkultivátor',
        'Tavaszi nehézkultivátor',
        'Mélylazítás 38WX-szel (55 cm)',
        'Ásógép: 38SX (30 cm)',
      ],
    },
    control: {
      treatments: [
        'Őszi nehézkultivátor',
        'Tavaszi nehézkultivátor',
        'Kombinátor',
      ],
    },
    chartData: [
      { month: 'Március', spade: 37, control: 20 },
      { month: 'Április', spade: 33, control: 34 },
      { month: 'Május', spade: 34, control: 33 },
      { month: 'Június', spade: 11, control: 6 },
    ],
    temperatureData: {
      depth1cm: { spade: 17.3, control: 14.3 },
      depth5cm: { spade: 12.1, control: 9.8 },
    },
    evaluations: {
      control: 'A szerkezet egyenletlen, a kultivátorkapák között sekély az optimálisan laza réteg, a 4. hónapra már 6 cm-től tömörödött a talaj.',
      spade: 'Az optimálisan laza talajszerkezet 3 hónapig stabil maradt, a 4. hónapra 11 cm mélységig még mindig optimális szerkezetű a talaj.',
      summary: 'A tenyészév során az öntözés hatására erőteljesen tömörödik a talaj.',
    },
    highlight: {
      title: 'Látható különbség',
      text: 'A júniusi helyszíni bejáráson szemmel látható volt: az ásógépezett parcellán jelentősen kevesebb gyom fejlődött, mint a hagyományos művelésű területen.',
    },
    photos: [
      {
        src: '/images/kutatás_pics/Szentkirály/ernő_termal_0307_cut_mod.jpeg',
        alt: 'Szentkirály Hőkamera - Március 7.',
        title: 'A kísérleti parcella drónos hőtérképe',
        credit: 'Szentkirály, 2025. március 7.',
        objectFit: 'contain',
        aspectRatio: '16/9',
        rightLabel: 'Hőtérkép',
        description: 'A kezelt tábláról az ásógépezés napján készítettünk drónos hőtérképet. A kép baloldalán [[T]] betűvel az ásógépezést végző traktort jelöltük. A nyíl a gép haladási irányát mutatja.\n\nA kép [[március 7]]-én készült, a déli órákban, napsütéses időben, [[18 °C]]-os levegőhőmérséklet mellett.\n\nJellemző hőreferencia pontok (kb. [[100 m²]]-es körfelület átlagos hőmérséklete, °C):\n\nA – Kontroll felület, kombinátorozott, hetek óta bolygatatlan.\nB – Frissen ásógépezett, nyers felület. A hőmérséklete alacsony, felülete nedves.\nC – D – Kb. 30 és 60 perccel korábban ásógépezett felületek. Jól látható, hogy a laza szerkezetű talaj felülete igen gyorsan eléri a kontrolléhoz közelítő hőmérséklet értéket.\nE – a kép jobb oldalán látható sáv hagyma vetőmaggal már frissen bevetett terület. A vetőgép által bolygatott talajfelszín újra hűvösebb.',
        overlays: {
          scale: {
            min: 5.0,
            max: 20.0,
            unit: '°C',
            position: 'left',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 18, y: 35, label: 'A', value: '18.5°C', alwaysVisible: true },
            { x: 22, y: 55, label: 'B', value: '6.5°C', alwaysVisible: true },
            { x: 65, y: 56, label: 'C', value: '15.8°C', alwaysVisible: true },
            { x: 88, y: 57, label: 'D', value: '17.8°C', alwaysVisible: true },
            { x: 96, y: 65, label: 'E', value: '10.1°C', alwaysVisible: true }
          ],
          rects: [
            { x: 21.6, y: 66, width: 6, height: 10, borderColor: 'white' }
          ],
          textLabels: [
            { x: 16.5, y: 66, text: 'T', fontSize: '32px', fontWeight: 'bold' }
          ],
          arrows: [
            { x: 21.6, y: 74, direction: 'down', label: '', alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D', 'fotó: DJI MAVIC 3 Thermal']
        }
      },
      {
        src: '/images/kutatás_pics/Szentkirály/erno_hagyma.jpg',
        alt: 'Szentkirály Hagyma',
        title: 'A hagymaállomány júniusban',
        credit: 'Szentkirály, 2025. június',
        description: 'Az ábrán a jól fejlett hagyma állományt látjuk. A gépnyomtól balra az ásógépezett, jobbra a kontroll, kultivátorozott és kombinátorozott felület. Jól látszik, hogy az ásógépezés gyomszabályozó hatása sokkal erőteljesebb, a preemergens gyomírtószer hatóanyagának aktiválódásakor a magról kelő gyomok éppen optimális fejlettségi állapotban voltak.',
        type: 'image' as const
      }
    ] as PhotoItem[],
    /**
     * 2026 drone photos (ticket 035). Pix4Dfields project "260301_Ásó-MK_HE_1", 100 × 83 m cut, rotated so the rows lie
     * horizontal (scripts/drone). The 2026 thermal export is a coloured image without temperature values, so the
     * scale says colder / warmer instead of °C. Overlay % are of the cut image (2560 × 2125).
     */
    photos2026: [
      {
        src: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-03-01_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép vetés előtt, 2026. március 1.',
        title: 'Ortofotó és hőtérkép vetés előtt',
        credit: 'Szentkirály, 2026. március 1.',
        description: 'A felvétel vetés előtt készült. Bekeretezve a kontroll sáv, körülötte az ásógépezett felület. Átlósan a mélyásógép nyoma fut végig a táblán.\n\nA pontok a talajmintavétel helyei ([[K]] – kontroll, [[Á]] – ásógépezett); a mérési eredmények ezeknek a pontoknak az átlagai.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-03-01_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-03-01_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'A felvétel vetés előtt készült.\n\nAhol az ásógép dolgozott, a felszín egyenletes, szabályosan csipkézett. A bekeretezett kontroll sáv felülete rögös, egyenetlen.\n\nÁtlósan jól látszik a [[mélyásógép]] nyoma: a nyomvonalán sötétebb, nedvesebb a talaj.\n\nA pontok a talajmintavétel helyei ([[K]] – kontroll, [[Á]] – ásógépezett); a mérési eredmények ezeknek a pontoknak az átlagai.',
        rightDescription: 'A felvétel vetés előtt készült.\n\nA hőtérképen a [[kontroll sáv]] egyenetlen felszíne élesen elválik az ásógépezett felülettől, amelynek hőképe egyenletes.\n\nKevésbé, de a [[mélyásógép]] átlós nyoma is kivehető.\n\nA pontok a talajmintavétel helyei ([[K]] – kontroll, [[Á]] – ásógépezett).',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 7.9, y: 76.6, label: 'K', value: '', alwaysVisible: true },
            { x: 55.1, y: 79.4, label: 'K', value: '', alwaysVisible: true },
            { x: 62.4, y: 26.7, label: 'Á', value: '', alwaysVisible: true }
          ],
          rects: [
            { x: 0.4, y: 69.8, width: 94.2, height: 15.7, label: 'Kontroll', dashed: true }
          ],
          textLabels: [
            { x: 43.1, y: 31.4, text: 'Mélyásógép nyoma', rotation: -39 },
            { x: 20, y: 61, text: 'Ásógépezett' },
            { x: 20, y: 93, text: 'Ásógépezett' }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        // field end, 43 × 36 m; control strip borders carried over from the 03-01 image; thermal re-aligned locally (scripts/drone/cut.py)
        src: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-05-15_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép a tábla végén, 2026. május 15.',
        title: 'A két hónapos hagyma a tábla végén',
        credit: 'Szentkirály, 2026. május 15.',
        description: 'A hagyma két hónapos. Bekeretezve a kontroll sáv, fölötte és alatta ásógépezett felület; a határvonalakat a márciusi felvételről vettük át. A kép jobb szélén a tábla vége látszik.\n\nA [[kontroll]] sávban a sorok között kicsit több a kelő gyom.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-05-15_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-05-15_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'A hagyma két hónapos. Bekeretezve a kontroll sáv, fölötte és alatta ásógépezett felület; a határvonalakat a márciusi felvételről vettük át. A kép jobb szélén a tábla vége látszik.\n\nA [[kontroll]] sávban a sorok között kicsit több a kelő gyom, mint az ásógépezett felületen.',
        rightDescription: 'A hőtérkép ugyanerről a részletről készült; a csúszkával soronként összevethető a légifotóval.',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          rects: [
            { x: 0.4, y: 33.5, width: 84, height: 32.4, label: 'Kontroll', dashed: true }
          ],
          textLabels: [
            { x: 42, y: 16, text: 'Ásógépezett' },
            { x: 42, y: 83, text: 'Ásógépezett' }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        // 40 × 33 m at ~200 m along the strip; thermal re-aligned on the weed patches seen in both images
        src: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-06-24_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép, gyomosság, 2026. június 24.',
        title: 'Gyomosság júniusban',
        credit: 'Szentkirály, 2026. június 24.',
        description: 'A bekeretezett [[kontroll]] sávban a sorok között nagy, terebélyes gyomcsomók nőttek, a szomszédos [[ásógépezett]] sávok szinte gyommentesek. A határvonalakat a márciusi felvételről vettük át.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-06-24_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/hagyma_2026-06-24_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'A bekeretezett [[kontroll]] sávban a sorok között nagy, terebélyes gyomcsomók nőttek, a szomszédos [[ásógépezett]] sávok szinte gyommentesek.\n\nA határvonalakat a márciusi felvételről vettük át.',
        rightDescription: 'A hőtérképen a kontroll sáv gyomcsomói sötét, hűvösebb foltként rajzolódnak ki; az ásógépezett sávokban ilyen foltok alig vannak.',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 84, y: 34.7, label: 'K', value: '', alwaysVisible: true }
          ],
          rects: [
            { x: 0.4, y: 18.8, width: 99.2, height: 35.1, label: 'Kontroll', dashed: true }
          ],
          textLabels: [
            { x: 30, y: 9, text: 'Ásógépezett' },
            { x: 30, y: 77, text: 'Ásógépezett' }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      }
    ] as PhotoItem[],
    /** Tomato field, 2026 drone pairs (ticket 035): a 102 × 78 m window east of the geodetic tower, turned 90° (ROTATE=ccw)
     * so the strips run vertically: the north strip (spaded) on the left, the south one (combinator) on the right, split at x 44 %. The May thermal is stretched across the field
     * (+3.2 m at the top, -3.3 m at the bottom), cut.py takes both shifts. */
    tomatoPhotos2026: [
      {
        src: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-04-10_r_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép a paradicsomtábláról, 2026. április 10.',
        title: 'Talajfelszín ültetés előtt',
        credit: 'Szentkirály, 2026. április 10.',
        description: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella. Az ásógépezett felszín egyenletesebben elmunkált, a hőtérképen a talaj nedvessége is egyenletesebb.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-04-10_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-04-10_r_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella.\n\nA légifotón jól látszik a felszín különbsége: az [[ásógépezett]] parcella egyenletesen elmunkált, a kombinátorozott felszín foltosabb, barázdáltabb.',
        rightDescription: 'A hőtérkép a felszín nedvességét is jelzi: a nedvesebb talaj hidegebb. Az [[ásógépezett]] parcellán a szín egyenletesebb, a kombinátorozotton foltosabb.',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 24.3, y: 41.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 69.7, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 38, xStart: 4.6, xEnd: 44, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44, xEnd: 95.4, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 44, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        src: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-05-22_r_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép a paradicsomtábláról, 2026. május 22.',
        title: 'Felmelegedés májusban',
        credit: 'Szentkirály, 2026. május 22.',
        description: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella. A hőtérképen az ásógépezett talaj melegebb: jobban felmelegszik.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-05-22_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-05-22_r_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella.\n\nA csúszkát balra húzva a hőtérképen látszik, hogy az [[ásógépezett]] talaj jobban felmelegszik.',
        rightDescription: 'Az [[ásógépezett]] parcella melegebb (sárgásabb), a kombinátorozott hűvösebb (zöldesebb, sötétebb).',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 24.3, y: 41.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 69.7, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 38, xStart: 4.6, xEnd: 44, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44, xEnd: 95.4, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 44, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        src: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_orto.jpg',
        alt: 'Szentkirály, ortofotó és GNDVI indextérkép a paradicsomról, 2026. július 25.',
        title: 'A paradicsom júliusban',
        credit: 'Szentkirály, 2026. július 25.',
        description: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella. A GNDVI index az ásógépezett parcellán valamivel magasabb és egyenletesebb.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_gndvi.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'GNDVI index',
        leftDescription: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella.\n\nA függőleges csíkok a művelőutak nyomai.',
        rightDescription: 'A GNDVI index a lomb klorofilltartalmát jelzi: a magasabb érték (zöldebb) vitálisabb növényt mutat. Az [[ásógépezett]] parcellán valamivel magasabb és egyenletesebb, mint a kombinátorozotton.',
        overlays: {
          scale: {
            minLabel: 'alacsonyabb',
            maxLabel: 'magasabb',
            gradient: 'linear-gradient(to top, #c8281e, #f59628, #fae63c, #78c83c)'
          },
          points: [
            { x: 24.3, y: 41.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 69.7, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 38, xStart: 4.6, xEnd: 44, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44, xEnd: 95.4, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 44, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        src: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_orto.jpg',
        alt: 'Szentkirály, ortofotó és hőtérkép a paradicsomról, 2026. július 25.',
        title: 'A lomb hőmérséklete júliusban',
        credit: 'Szentkirály, 2026. július 25.',
        description: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella. A hőtérképen az ásógépezett parcella lombja hűvösebb: a jobban párologtató, vízzel jobban ellátott növény hűvösebb.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Szentkirály/2026/paradicsom_2026-07-25_r_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'Bal oldalon az [[ásógépezett]], jobb oldalon a [[kombinátorozott]] parcella.\n\nA csúszkát balra húzva a hőtérképen látszik, hogy az [[ásógépezett]] parcella lombja hűvösebb.',
        rightDescription: 'A növény a párologtatással hűti a levelét: a jobban párologtató, vízzel jobban ellátott lomb hűvösebb. Az [[ásógépezett]] parcella lombja hűvösebb (sötétebb), a kombinátorozotté melegebb, több rajta a sárgás folt.',
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 24.3, y: 41.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 69.7, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 38, xStart: 4.6, xEnd: 44, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44, xEnd: 95.4, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 44, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      }
    ] as PhotoItem[]
  },
  kecskemet: {
    name: 'Kecskemét-Borbás',
    crop: 'Ipari paradicsom',
    soil: 'Réti csernozjom',
    ka: '28',
    irrigation: '400 mm (120 nap), lineárral',
    period: 'Május – Június',
    measurements: '2 alkalom',
    measurementLabel: 'Penetrométeres mérések száma',
    spade: {
      treatments: [
        'Őszi szántás (28 cm)',
        'Simítózás',
        'Ásóborona',
        '40SX mélyásógép (45 cm)',
      ],
    },
    control: {
      treatments: [
        'Őszi szántás (28 cm)',
        'Simítózás',
        'Ásóborona',
      ],
    },
    chartData: [
      { month: 'Május', spade: 40, control: 33 },
      { month: 'Június', spade: 35, control: 29 },
    ],
    evaluations: {
      control: 'Az ásóborona hatása kedvező, de az optimálisan laza talajszerkezet mélysége mindkét hónapban elmaradt az ásógéppel elért eredménytől.',
      spade: 'Az optimálisan laza talajszerkezet 2 hónap után is 30 cm-t meghaladó mélységig maradt fent.',
      summary: 'A tenyészév során az öntözés hatására erőteljesen tömörödik a talaj.',
    },
    highlight: {
      title: 'Szembetűnő növekedési különbség',
      text: 'A júniusi fotón jól látható: a kép bal oldalára eső sorok a kontroll, a középső és a tőle jobbra eső sorok az ásógépezett parcellán fejlődtek. A lombtömeg és a hajtáshossz átlagosan 20%-kal nagyobb az ásógépezett területen.',
    },
    photos: [
      {
        src: '/images/kutatás_pics/kecskemet_borbas/01_ortho_cut.jpeg',
        alt: 'Kecskemét Összehasonlítás',
        title: 'Ortofotó és hőtérkép, az ültetés után',
        credit: 'Kecskemét-Borbás, 2025. május 16.',
        description: 'A képen látható felső, 11 méter széles sáv ásógépezve volt, az alatta lévő kontroll csak ásóboronázva. A drónos légifelvételen jól látszik, hogy a lazább szerkezetű, ásógépezett felület már felszáradt, mert gyorsabban felmelegedett, az alsó, kontroll sáv ugyanakkor még nedves, hőmérséklete alacsonyabb.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/kecskemet_borbas/01_ortho_cut.jpeg',
        rightSrc: '/images/kutatás_pics/kecskemet_borbas/02_termal_cut.jpeg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        overlays: {
          scale: {
            min: 11.7,
            max: 24.2,
            unit: '°C',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 52, y: 75, label: 'Kontroll (ásóborona)', value: '13.2°C', alwaysVisible: true },
            { x: 52, y: 20, label: 'Ásógépezett (Imants - 40SX)', value: '20.1°C', alwaysVisible: true }
          ],
          lines: [{ y: 50, alwaysVisible: true }]
        },
        leftOverlays: {},
        watermark: {
          lines: ['szoftver: Pix4D', 'fotó: DJI MAVIC 3 Thermal']
        }
      },
      {
        src: '/images/kutatás_pics/kecskemet_borbas/ásógépezett_0619_cut_orto.jpeg',
        alt: 'Kecskemét Összehasonlítás 2',
        title: 'Ortofotó és TGI (lombfelület) index',
        credit: 'Kecskemét-Borbás, 2025. június 19.',
        description: 'A képen látható felső, 11 méter széles sáv ásógépezve volt, az alatta lévő kontroll csak ásóboronázva. Mindkét parcellára 9 sor ipari paradicsom került. Szemmel is jó látható, hogy a felső mezőn nagyobb a lombfelület borítás, mint az alsón. Az alkalmazott térinformatikai szoftver szerint a kontroll mezőben 35,9%-os, az ásógépezett mezőben 41,5%-os a lombfelület borítás. Az ásógépezett felületen tehát gyorsabb ütemben fejlődtek a növények.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/kecskemet_borbas/ásógépezett_0619_cut_orto.jpeg',
        rightSrc: '/images/kutatás_pics/kecskemet_borbas/ásógépezett_0619_tgi_cut.jpeg',
        leftLabel: 'Ortofotó',
        rightLabel: 'TGI Index',
        overlays: {
          points: [
            { x: 50, y: 25, label: 'Ásógépezett (9 sor)', value: 'levélfelület borítás: 41,5%', hideRing: true, alwaysVisible: true },
            { x: 50, y: 75, label: 'Kontroll (9 sor)', value: 'levélfelület borítás: 35,9%', hideRing: true, alwaysVisible: true }
          ],
          lines: [{ y: 50, alwaysVisible: true }]
        },
        leftOverlays: {},
        watermark: {
          lines: ['szoftver: Pix4D', 'fotó: DJI MAVIC 3 Thermal']
        }
      },
      {
        src: '/images/kutatás_pics/kecskemet_borbas/paradicsom_sáringer.webp',
        alt: 'Kecskemét Paradicsom Állapot',
        title: 'A lombtömeg alakulása',
        credit: 'Kecskemét-Borbás, 2025. június 19.',
        description: 'A kép bal oldalára eső sorok a kontroll, a középső és a tőle jobbra eső sorok az ásógépezett parcellán fejlődtek. A lombtömeg és a hajtáshossz átlagosan 15%-kal nagyobb az ásógépezett területen.',
        type: 'image' as const,
        overlays: {
          verticalLines: [
            { x: 50, style: 'dashed' as const }
          ],
          arrows: [
            {
              x: 25,
              y: 20,
              direction: 'none' as const,
              label: 'Kontroll'
            },
            {
              x: 75,
              y: 20,
              direction: 'none' as const,
              label: 'Ásógépezett',
              subLabel: '+15%\nlombtömeg'
            }
          ]
        },
      },
    ] as PhotoItem[]
  },
  lakitelek: {
    name: 'Lakitelek',
    crop: 'Ipari paradicsom',
    soil: 'Humuszos homok',
    ka: '27',
    irrigation: '450 mm (120 nap), lineárral',
    period: 'Május – Augusztus',
    measurements: '3 alkalom',
    measurementLabel: 'Penetrométeres mérések száma',
    treatmentCount: '7 különböző kombináció',
    parcels: [
      {
        num: 'I.',
        treatment: 'Mélyásógép',
        shortName: 'mély.ág',
        may: 31,
        jun: 35,
        aug: 32,
        rating: 95,
        description: 'A legmélyebben lazító és az egyik legtartósabb technológia.',
        good: true
      },
      {
        num: 'II.',
        treatment: 'Lazítás + Ásógép',
        shortName: 'laz+ág',
        may: 35,
        jun: 36,
        aug: 19,
        rating: 80,
        description: 'Kevésbé egyenletes és kevésbé tartós.',
        good: false
      },
      {
        num: 'III.',
        treatment: 'Ásógép',
        shortName: 'ág',
        may: 23,
        jun: 20,
        aug: 19,
        rating: 80,
        description: 'Egyenletes és tartós, de itt nem elég mély a lazított réteg.',
        good: true
      },
      {
        num: 'IV.',
        treatment: 'Lazítás + Szántás + Kombinátor',
        shortName: 'laz+sz+komb',
        may: 31,
        jun: 29,
        aug: 28,
        rating: 90,
        description: 'Egyenletes és tartós, a tömörödés üteme folyamatos.',
        good: true
      },
      {
        num: 'V.',
        treatment: 'Szántás + Kombinátor',
        shortName: 'sz+komb',
        may: 32,
        jun: 32,
        aug: 19,
        rating: 80,
        description: 'Egyenletes és megfelelően mély, de nem tartós.',
        good: false
      },
      {
        num: 'VI.',
        treatment: 'Lazítás + Szántás + Ásógép',
        shortName: 'laz+sz+ág',
        may: 36,
        jun: 30,
        aug: 30,
        rating: 95,
        description: 'Egyenletes, megfelelően mély és tartós.',
        good: true
      },
      {
        num: 'VII.',
        treatment: 'Szántás + Ásógép',
        shortName: 'sz+ág',
        may: 31,
        jun: 31,
        aug: 31,
        rating: 95,
        description: 'Egyenletes, megfelelően mély és tartós.',
        good: true
      },
    ],
    conclusions: {
      summary: 'Ezen a talajon önmagában csak a mélyásógép javasolható. A kombinációk közül a szántott és normál mélységben ásógépezett variációk bizonyultak a legtartósabbnak.',
      bestResults: ['I.', 'VI.', 'VII.'],
    },
    photos: [
      {
        src: '/images/kutatás_pics/Lakitelek/Lakitelek_0502_orto_1.jpeg',
        alt: 'Lakitelek Összehasonlítás',
        title: 'Ortofotó és hőtérkép a talajelőkészítés után',
        credit: 'Lakitelek, 2025. május 2.',
        description: 'A fotó közvetlenül a talajművelési kombinációk befejezése után készült.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Lakitelek/Lakitelek_0502_orto_1.jpeg',
        rightSrc: '/images/kutatás_pics/Lakitelek/Lakitelek_0502_otermal_1.jpeg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'A fotó közvetlenül a talajművelési lépések befejezése után készült.\n\nAz ábrán jól látszik, hogy az ásógépezett felületek homogének, felszínük rögös, szabályosan csipkézett, a légifotón kifejezetten szerkezetesnek tűnik. A nem ásógépezett felület heterogén, szerkezet nélküli, a homoktalaj felülete szél által befújt, sima, a homokszemek a talaj felületén a szél hatására elmozdultak.',
        rightDescription: 'A fotó közvetlenül a talajművelési lépések befejezése után készült.\n\nA hőtérképén jól látszik, hogy az ásógépezett talajfelszín hőmérséklete homogén, egyenletes, hőmérséklete a nem ásógépezet felülethez képest alacsonyabb, mivel ez a felület nedvesebb. A nem ásógépezett felület hőmérséklete heterogén, a felület több helyen száraz, ezeken a foltokon gyorsabban melegszik fel.',
        overlays: {
          scale: {
            min: 11.0,
            max: 24.0,
            unit: '°C',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)',
            right: 8
          },
          points: [
            { x: 8, y: 29, label: 'I.', value: '', hideRing: true, alwaysVisible: true },
            { x: 30, y: 42, label: 'II. - III.', value: '', hideRing: true, alwaysVisible: true },
            { x: 58, y: 58, label: 'IV. - V.', value: '', hideRing: true, alwaysVisible: true },
            { x: 83, y: 70, label: 'VI. - VII.', value: '', hideRing: true, alwaysVisible: true },


            { x: 8.5, y: 35, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 30, y: 48, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 84, y: 76, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },

            { x: 57, y: 64, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true },

            { x: 30, y: 70, label: '', value: '12.8°C' },
            { x: 47, y: 39, label: '', value: '13.8°C' },
            { x: 63, y: 80, label: '', value: '17.8°C' },
            { x: 59, y: 25, label: '', value: '20.5°C' },
            { x: 9, y: 65, label: '', value: '15.2°C' },
            { x: 81, y: 26, label: '', value: '12.2°C' },
          ],
          lines: [
            { y: 32, xStart: 0, xEnd: 18, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 45, xStart: 18, xEnd: 43, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 61, xStart: 43, xEnd: 73, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 73, xStart: 73, xEnd: 100, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
          ]
        },
        leftOverlays: {},
        watermark: {
          lines: ['szoftver: Pix4D', 'fotó: DJI MAVIC 3 Thermal']
        }
      }
    ] as PhotoItem[],
    /** 2026 drone pairs (ticket 035): turned 90° (ROTATE=ccw in scripts/drone/cut.py) so the plots run vertically with I. on
     * the left, marked like the 2025 photo (gold arrows per plot group, faint plot borders, LAKITELEK_PLOT_LEGEND).
     * April ortho vs SIPI2 and July near the east end, June mid-field; thermal re-aligned per flight. */
    photos2026: [
      {
        src: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-04-10_r_orto.jpg',
        alt: 'Lakitelek, ortofotó és SIPI2 indextérkép a rozsról, 2026. április 10.',
        title: 'A rozs áprilisban',
        credit: 'Lakitelek, 2026. április 10.',
        description: 'Az [[I–III.]] parcellán mélyebb, a [[IV–VII.]] parcellán sekélyebb volt a vetés. A sekélyebben vetett parcellákon a rozs zöldebb, fejlettebb.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-04-10_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-04-10_r_sipi2.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'SIPI2 index',
        leftDescription: 'Az [[I–III.]] parcellán mélyebb, a [[IV–VII.]] parcellán sekélyebb volt a vetés. A sekélyebben vetett parcellákon a rozs zöldebb, fejlettebb.',
        rightDescription: 'A SIPI2 index a levél pigmentjeinek arányát mutatja: a magasabb érték a klorofillhoz képest több karotinoidot jelez. A mélyebben vetett [[I–III.]] parcellán magasabb és foltosabb, a sekélyebben vetett [[IV–VII.]] parcellán alacsonyabb és egyenletesebb.',
        legend: LAKITELEK_PLOT_LEGEND,
        overlays: {
          scale: {
            minLabel: 'alacsonyabb',
            maxLabel: 'magasabb',
            gradient: 'linear-gradient(to top, #c8281e, #f59628, #fae63c, #78c83c)'
          },
          points: [
            { x: 12.4, y: 26.5, label: 'I.', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 40.5, label: 'II. - III.', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 58.5, label: 'IV. - V.', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 72.5, label: 'VI. - VII.', value: '', hideRing: true, alwaysVisible: true },
            { x: 12.4, y: 33.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 47.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 79.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 30, xStart: 5.0, xEnd: 19.9, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 44, xStart: 19.9, xEnd: 44.8, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44.8, xEnd: 69.5, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 76, xStart: 69.5, xEnd: 94.6, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 5.0, subtle: true, alwaysVisible: true },
            { x: 19.9, subtle: true, alwaysVisible: true },
            { x: 32.0, subtle: true, alwaysVisible: true },
            { x: 44.8, subtle: true, alwaysVisible: true },
            { x: 57.0, subtle: true, alwaysVisible: true },
            { x: 69.5, subtle: true, alwaysVisible: true },
            { x: 81.2, subtle: true, alwaysVisible: true },
            { x: 94.6, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        src: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-06-05_r_orto.jpg',
        alt: 'Lakitelek, ortofotó és hőtérkép a rozsról, 2026. június 5.',
        title: 'A rozs júniusban',
        credit: 'Lakitelek, 2026. június 5.',
        description: 'A hőtérképen a [[mélyásógépes]] I. és a mellette lévő II. parcella hűvösebb a többinél.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-06-05_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-06-05_r_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'A csúszkát balra húzva a hőtérképen látszik: a [[mélyásógépes]] I. és a mellette lévő II. parcella hűvösebb a többinél.',
        rightDescription: 'A [[mélyásógépes]] I. és a mellette lévő II. parcella hűvösebb a többinél (sötétebb szín).',
        legend: LAKITELEK_PLOT_LEGEND,
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 12.4, y: 26.5, label: 'I.', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 40.5, label: 'II. - III.', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 58.5, label: 'IV. - V.', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 72.5, label: 'VI. - VII.', value: '', hideRing: true, alwaysVisible: true },
            { x: 12.4, y: 33.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 47.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 79.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 30, xStart: 5.0, xEnd: 19.9, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 44, xStart: 19.9, xEnd: 44.8, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44.8, xEnd: 69.5, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 76, xStart: 69.5, xEnd: 94.6, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 5.0, subtle: true, alwaysVisible: true },
            { x: 19.9, subtle: true, alwaysVisible: true },
            { x: 32.0, subtle: true, alwaysVisible: true },
            { x: 44.8, subtle: true, alwaysVisible: true },
            { x: 57.0, subtle: true, alwaysVisible: true },
            { x: 69.5, subtle: true, alwaysVisible: true },
            { x: 81.2, subtle: true, alwaysVisible: true },
            { x: 94.6, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      },
      {
        src: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-07-25_r_orto.jpg',
        alt: 'Lakitelek, ortofotó és hőtérkép a tarlóról, 2026. július 25.',
        title: 'Tarló bálákkal júliusban',
        credit: 'Lakitelek, 2026. július 25.',
        description: 'Aratás után: a tarlón a bálák. A hőtérképen a IV., V. és VI. parcella sokkal hidegebb a többinél.',
        type: 'comparison' as const,
        leftSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-07-25_r_orto.jpg',
        rightSrc: '/images/kutatás_pics/Lakitelek/2026/rozs_2026-07-25_r_termal.jpg',
        leftLabel: 'Ortofotó',
        rightLabel: 'Hőtérkép',
        leftDescription: 'Aratás után, a tarlón a bálák. A teljes táblán parcellánként 4–8 bála van; ez a parcellák termését nem tükrözi.',
        rightDescription: 'A [[IV., V. és VI.]] parcella sokkal hidegebb a többinél, a teljes parcellahosszon.',
        legend: LAKITELEK_PLOT_LEGEND,
        overlays: {
          scale: {
            minLabel: 'hidegebb',
            maxLabel: 'melegebb',
            gradient: 'linear-gradient(to top, #000000, #008080, #ffff00, #ff0000)'
          },
          points: [
            { x: 12.4, y: 26.5, label: 'I.', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 40.5, label: 'II. - III.', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 58.5, label: 'IV. - V.', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 72.5, label: 'VI. - VII.', value: '', hideRing: true, alwaysVisible: true },
            { x: 12.4, y: 33.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 32.3, y: 47.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 57.1, y: 65.5, label: 'Kombinátorozott felület', value: '', hideRing: true, alwaysVisible: true },
            { x: 82.0, y: 79.5, label: 'Ásógépezett felület', value: '', hideRing: true, alwaysVisible: true }
          ],
          lines: [
            { y: 30, xStart: 5.0, xEnd: 19.9, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 44, xStart: 19.9, xEnd: 44.8, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 62, xStart: 44.8, xEnd: 69.5, color: '#d4a84b', alwaysVisible: true, hasArrows: true },
            { y: 76, xStart: 69.5, xEnd: 94.6, color: '#d4a84b', alwaysVisible: true, hasArrows: true }
          ],
          verticalLines: [
            { x: 5.0, subtle: true, alwaysVisible: true },
            { x: 19.9, subtle: true, alwaysVisible: true },
            { x: 32.0, subtle: true, alwaysVisible: true },
            { x: 44.8, subtle: true, alwaysVisible: true },
            { x: 57.0, subtle: true, alwaysVisible: true },
            { x: 69.5, subtle: true, alwaysVisible: true },
            { x: 81.2, subtle: true, alwaysVisible: true },
            { x: 94.6, subtle: true, alwaysVisible: true }
          ]
        },
        watermark: {
          lines: ['szoftver: Pix4D']
        }
      }
    ] as PhotoItem[]
  },
}

// Hero statistics
// Tab 2: Miért nem elég a szántás?
export const ploughingProblems = [
  {
    title: 'Eketalp képződés',
    description: 'A szántás 25-30 cm mélységben tömör réteget (eketalpat) gyúr, ami akadályozza a gyökerek és a víz mélyebb behatolását.',
    icon: 'arrow-down-to-line',
    dataBadge: '20+ bar nyomás',
    source: 'Szakdolgozat 7. oldal',
    en: {
      title: 'Plough pan formation',
      description: 'Ploughing kneads a compacted layer (plough pan) at a depth of 25–30 cm, which stops roots and water from penetrating deeper.',
      dataBadge: '20+ bar pressure',
    },
  },
  {
    title: 'Rétegek felcserélése',
    description: 'A forgatás során az aerob (oxigéndús) és anaerob (oxigénszegény) rétegek felcserélődnek, ami károsítja a talajéletet.',
    icon: 'shuffle',
    dataBadge: 'Talajélet károsodás',
    source: 'Szakdolgozat 7. oldal',
    en: {
      title: 'Inversion of soil layers',
      description: 'Inversion swaps the aerobic (oxygen-rich) and anaerobic (oxygen-poor) layers, which harms soil life.',
      dataBadge: 'Harm to soil life',
    },
  },
  {
    title: 'Széntartalom oxidálódása',
    description: 'A forgatás hatására a mélyebb rétegek a felszínre kerülnek, a szervesanyag gyorsabban oxidálódik, csökkentve a humusztartalmat.',
    icon: 'trending-up',
    dataBadge: 'Humusz veszteség',
    source: 'Szakdolgozat 7. oldal',
    en: {
      title: 'Oxidation of soil carbon',
      description: 'Inversion brings deeper layers to the surface; organic matter oxidises faster and the humus content falls.',
      dataBadge: 'Humus loss',
    },
  },
  {
    title: 'Rögösebb talajfelszín és lassabb felmelegedés',
    description: 'A rögösebb és nehezebben elmunkálható talajfelszín megnehezíti a precíz magvetést és palántaültetést, ezen felül tavasszal lassabban és egyenetlenül melegszik fel az ilyen talajfelszín, lassítva a vetett vagy ültetett kultúrnövények csírázását, kezdeti vegetatív fejlődését.',
    icon: 'thermometer',
    dataBadge: '2-4°C különbség',
    source: '14., 16. ábra',
    en: {
      title: 'Cloddier surface, slower warming',
      description: 'A cloddier surface that is harder to work makes precise sowing and transplanting difficult. In spring such a surface also warms up more slowly and unevenly, which slows the germination and early vegetative growth of the sown or planted crop.',
      dataBadge: '2–4 °C difference',
    },
  },
]

// Problem statistics
export const problemStatistics = {
  irrigation: {
    min: 350,
    max: 450,
    unit: 'mm',
    label: 'Öntözővíz / szezon',
  },
  frequency: {
    min: 4,
    max: 7,
    unit: 'nap',
    label: 'Öntözési gyakoriság',
  },
}

// Alkalmazási módok - ásógép önmagában vs. kombinációban
export const applicationModes = [
  {
    id: 'solo',
    title: 'Önálló ásógép',
    description: 'Csak ásógéppel végzett művelés, más eszköz nélkül',
    when: 'Jó szerkezetű, nem túl tömör talajokon',
    depth: '30-45 cm',
    result: 'Stabil lazaság (-2 cm változás)',
    examples: ['Lakitelek I. parcella (Mélyásógép)', 'Lakitelek III. parcella (Ásógép 30cm)'],
    rating: 4,
    icon: 'spade',
  },
  {
    id: 'with-loosening',
    title: 'Lazítás + Ásógép',
    description: 'Előzetes mélylazítás után ásógépes művelés',
    when: 'Nagyon tömör, mély eketalpas talajokon',
    depth: '55 cm lazítás + 30 cm ásógép',
    result: 'Nagyobb kezdeti lazaság, de gyorsabb tömörödés (-7 cm)',
    examples: ['Lakitelek II. parcella', 'Szentkirály 2025, ásógépes kezelés (38WX lazítás + 38SX)'],
    rating: 3,
    icon: 'layers',
  },
  {
    id: 'with-ploughing',
    title: 'Szántás + Ásógép',
    description: 'Őszi szántás után tavaszi ásógépes művelés',
    when: 'Hagyományos gazdálkodásba illeszkedve',
    depth: '28 cm szántás + 25 cm ásógép',
    result: 'Legjobb stabilitás (-1 cm változás)',
    examples: ['Lakitelek VII. parcella', 'Kecskemét-Borbás kezelés'],
    rating: 5,
    icon: 'combine',
  },
]

// Összehasonlító táblázat a kísérletekből
export const treatmentComparison = [
  { treatment: 'Mélyásógép (45 cm)', initial: 33, final: 31, change: -2, stable: true },
  { treatment: 'Ásógép (30 cm)', initial: 22, final: 20, change: -2, stable: true },
  { treatment: 'Szántás + Ásógép', initial: 32, final: 31, change: -1, stable: true },
  { treatment: 'Lazítás + Ásógép', initial: 35, final: 28, change: -7, stable: false },
  { treatment: 'Lazítás + Szántás + Kombinátor', initial: 35, final: 28, change: -7, stable: false },
  { treatment: 'Csak szántás + Kombinátor', initial: 28, final: 32, change: 4, stable: true },
]

// Model details for the Solution page - organized by machine model
/**
 * The three Imants spading machines on the Technology page. Specs: the manufacturer's series pages
 * (imants.com/nl|en/machines/item/4/38-serie and item/37/40-serie, read 2026-11-23); each series comes
 * in several widths, so ranges are given until the exact trial variant is known (ticket 032).
 * In the trials (user, 2026-11-23): every plain spading treatment in 2025 and 2026 was the 38SX, the
 * 45 cm deep spading (Kecskemét-Borbás, Lakitelek I.) the 40SX; wherever subsoiling goes with spading
 * the 38WX did the work: Lakitelek II. and VI. (50 cm), and at Szentkirály in 2025 the 55 cm subsoiling
 * before the 38SX spaded.
 */
export const modelDetails = {
  '38sx': {
    id: '38sx',
    name: '38SX',
    type: 'Nagy szériás',
    typeEn: 'Standard spading machine',
    image: '/images/38SX_new.jpeg',
    specs: {
      rows: [
        { key: 'width', value: '250–300 cm' },
        { key: 'depth', value: '15–35 cm' },
        { key: 'power', value: '95 LE (legfeljebb 160 LE)' },
        { key: 'spades', value: '24–28 ásó' },
        { key: 'weight', value: '1600–2070 kg' },
        { key: 'speed', value: '5 km/h' },
      ],
      features: [
        'Önállóan vagy szántás után',
        'Gyorsan cserélhető ásólapok',
        'Walterscheid kardán, túlterhelés-védelemmel',
        'Henger: boronahenger, gyűrűs vagy prizmás',
      ],
    },
    specsEn: {
      rows: [
        { key: 'width', value: '250–300 cm' },
        { key: 'depth', value: '15–35 cm' },
        { key: 'power', value: '95 hp (up to 160 hp)' },
        { key: 'spades', value: '24–28 spades' },
        { key: 'weight', value: '1,600–2,070 kg' },
        { key: 'speed', value: '5 km/h' },
      ],
      features: [
        'On its own or after ploughing',
        'Quick-change spade blades',
        'Walterscheid PTO with overload clutch',
        'Roller: power harrow, ring or prism',
      ],
    },
    fieldApplication: {
      location: 'Lakitelek',
      parcels: 'III., VII. parcella',
      crop: 'Ipari paradicsom',
      soil: 'Humuszos homok',
      ka: '27',
      irrigation: '450 mm',
      period: 'Május – Augusztus',
      treatments: [
        {
          parcel: 'III.',
          description: 'Ásógép (30 cm) önállóan',
          descriptionEn: 'Spading machine (30 cm) alone',
          initial: 22,
          final: 20,
          change: -2,
          stable: true,
          best: false
        },
        {
          parcel: 'VII.',
          description: 'Szántás + Ásógép (25 cm)',
          descriptionEn: 'Ploughing + spading machine (25 cm)',
          initial: 32,
          final: 31,
          change: -1,
          stable: true,
          best: true
        }
      ],
      highlight: {
        title: 'Legjobb stabilitás',
        text: 'A szántás + ásógép kombináció (VII. parcella) adta a legjobb stabilitást (-1 cm változás), míg az önálló ásógép is kiváló eredményt hozott.'
      }
    }
  },
  '38wx': {
    id: '38wx',
    name: '38WX',
    type: 'Lazítókéses',
    typeEn: 'Spading machine with subsoiler tines',
    image: '/images/38WX_new.jpeg',
    specs: {
      rows: [
        { key: 'width', value: '300 cm' },
        { key: 'depth', value: '15–35 cm (ásás)' },
        { key: 'power', value: '110 LE (legfeljebb 190 LE)' },
        { key: 'spades', value: '22 ásó' },
        { key: 'tines', value: '5 db, állítható' },
        { key: 'weight', value: '1975–2350 kg' },
      ],
      features: [
        'Altalajlazítás és ásás egy menetben',
        'Állítható lazítókések az ásógyűrűk között',
        'Választható: hajtott boronahenger',
        'A kísérletben 50–55 cm-es lazítás',
      ],
    },
    specsEn: {
      rows: [
        { key: 'width', value: '300 cm' },
        { key: 'depth', value: '15–35 cm (spading)' },
        { key: 'power', value: '110 hp (up to 190 hp)' },
        { key: 'spades', value: '22 spades' },
        { key: 'tines', value: '5, adjustable' },
        { key: 'weight', value: '1,975–2,350 kg' },
      ],
      features: [
        'Subsoiling and spading in one pass',
        'Adjustable subsoiler tines between the spade rings',
        'Option: driven power harrow',
        'In the trials: 50–55 cm subsoiling',
      ],
    },
    fieldApplication: {
      location: 'Szentkirály',
      crop: 'Vöröshagyma',
      soil: 'Réti csernozjom',
      ka: '28',
      irrigation: '350 mm (150 nap)',
      period: 'Március – Június',
      measurements: '4 alkalom',
      spadeTreatments: [
        'Őszi nehézkultivátor',
        'Tavaszi nehézkultivátor',
        'Mélylazítás 38WX-szel (55 cm)',
        'Ásógép: 38SX (30 cm)'
      ],
      controlTreatments: [
        'Őszi nehézkultivátor',
        'Tavaszi nehézkultivátor',
        'Kombinátor'
      ],
      chartData: [
        { month: 'Március', spade: 37, control: 20 },
        { month: 'Április', spade: 33, control: 34 },
        { month: 'Május', spade: 34, control: 33 },
        { month: 'Június', spade: 11, control: 6 }
      ],
      highlight: {
        title: 'Látható különbség',
        text: 'A júniusi helyszíni bejáráson szemmel látható volt: az ásógépezett parcellán jelentősen kevesebb gyom fejlődött, mint a hagyományos művelésű területen.'
      }
    }
  },
  '40sx': {
    id: '40sx',
    name: '40SX',
    type: 'Mélyásógép',
    typeEn: 'Deep spading machine',
    image: '/images/40SX_new.jpeg',
    specs: {
      rows: [
        { key: 'width', value: '150–300 cm' },
        { key: 'depth', value: '15–45 cm (max. 55 cm)' },
        { key: 'power', value: '50–110 LE (legfeljebb 160 LE)' },
        { key: 'spades', value: '12–24 ásó' },
        { key: 'weight', value: '950–2080 kg' },
        { key: 'hitch', value: '2. kategória' },
      ],
      features: [
        'Kertészeti kultúrákhoz, mély magágyhoz',
        'Beépíthető lazítókések, 65 cm-ig',
        'Henger: boronahenger, gyűrűs vagy prizmás',
      ],
    },
    specsEn: {
      rows: [
        { key: 'width', value: '150–300 cm' },
        { key: 'depth', value: '15–45 cm (max. 55 cm)' },
        { key: 'power', value: '50–110 hp (up to 160 hp)' },
        { key: 'spades', value: '12–24 spades' },
        { key: 'weight', value: '950–2,080 kg' },
        { key: 'hitch', value: 'Category 2' },
      ],
      features: [
        'For horticultural crops and a deep seedbed',
        'Optional subsoiler tines, down to 65 cm',
        'Roller: power harrow, ring or prism',
      ],
    },
    fieldApplication: {
      locations: [
        {
          name: 'Kecskemét-Borbás',
          crop: 'Ipari paradicsom',
          soil: 'Réti csernozjom',
          ka: '28',
          irrigation: '400 mm (120 nap)',
          period: 'Május – Június',
          spadeTreatments: [
            'Őszi szántás (28 cm)',
            'Simítózás',
            'Ásóborona',
            '40SX mélyásógép (45 cm)'
          ],
          chartData: [
            { month: 'Május', spade: 40, control: 33 },
            { month: 'Június', spade: 35, control: 29 }
          ],
          callout: {
            number: '6 cm',
            text: 'különbség júniusban az ásógépezett parcella javára'
          }
        },
        {
          name: 'Lakitelek I. parcella',
          nameEn: 'Lakitelek, plot I',
          crop: 'Ipari paradicsom',
          soil: 'Humuszos homok',
          ka: '27',
          irrigation: '450 mm',
          period: 'Május – Augusztus',
          treatment: 'Mélyásógép (45 cm) önállóan',
          treatmentEn: 'Deep spading machine (45 cm) alone',
          initial: 33,
          final: 31,
          change: -2,
          stable: true
        }
      ],
      highlight: {
        title: 'Szembetűnő növekedési különbség',
        text: 'A júniusi fotón jól látható: az ásógépezett sorok paradicsomjai nagyobbak és fejlettebbek, mint a hagyományos művelésű terület növényei.'
      }
    }
  }
}
