/** Colour zones of the optimally loose layer, shared by the 3D chart and its results table (Lakitelek) */
export type Zone = 'red' | 'yellow' | 'green'
export const ZONE_HEX: Record<Zone, number> = { red: 0xd0563f, yellow: 0xe2b93b, green: 0x74ad5c }
export const ZONE_CSS: Record<Zone, string> = { red: '#d0563f', yellow: '#e2b93b', green: '#74ad5c' }
/** <= 10 cm red, 10–25 cm yellow, > 25 cm green */
export const zoneOf = (cm: number): Zone => (cm <= 10 ? 'red' : cm <= 25 ? 'yellow' : 'green')
