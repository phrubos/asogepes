import { MapPin } from 'lucide-react'

export type Crop = 'onion' | 'tomato' | 'rye'

/** Small line drawing of the block's crop in the badge's gold (mockup A, 2026-11-30; the coloured C was
 *  tried first: https://claude.ai/artifact/UcL9VhpuGP6HSyUSVyqguh). Decorative, the text beside it names the place and the year. */
export default function CropIcon({ crop, size = 18, className }: { crop: Crop; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" data-crop={crop}>
      {crop === 'onion' ? (
        <path d="M12 8C9.5 9.5 4.5 11 4.5 15.2 4.5 18.5 8 20 12 20s7.5-1.5 7.5-4.8C19.5 11 14.5 9.5 12 8zM12 8c-2 3-3 5-3 7.5S10.5 20 12 20M12 8c2 3 3 5 3 7.5S13.5 20 12 20M12 8c0-3-.5-4.5-2.5-6M12 8c.2-2.5 1-4 3-5M10 20l-.7 2M12 20v2.3M14 20l.7 2" />
      ) : crop === 'rye' ? (
        // ear: two pairs of open grains and long awns; more detail runs together at 18px
        <path d="M12 23v-5M12 12.5c-4.2-.4-6-2.6-6-6 3.8.3 6 2.4 6 6zM12 12.5c4.2-.4 6-2.6 6-6-3.8.3-6 2.4-6 6zM12 18.5c-4.2-.4-6-2.6-6-6 3.8.3 6 2.4 6 6zM12 18.5c4.2-.4 6-2.6 6-6-3.8.3-6 2.4-6 6zM12 8V1M6 6.5 4.8 2.5M18 6.5l1.2-4" />
      ) : (
        <path d="M12 7.5c-4.5-1.8-8.5 1-8.5 6C3.5 18 7.5 21 12 21s8.5-3 8.5-7.5c0-5-4-7.8-8.5-6zM12 7.5V3.5M12 7.5C10.5 6 8.5 5.5 6.5 6.3 8 8.5 9.5 9 12 7.5c2.5 1.5 4 1 5.5-1.2-2-.8-4-.3-5.5 1.2zM12 7.5v3.5" />
      )}
    </svg>
  )
}

/** Icon of a location badge: the crop, or the map pin where a block has none (several crops) */
export function BadgeIcon({ crop, pin = 12 }: { crop?: Crop; pin?: number }) {
  // the negative margin keeps the badge as tall as with the pin
  return crop ? <span style={{ display: 'flex', margin: '-2px 0' }}><CropIcon crop={crop} /></span> : <MapPin size={pin} />
}
