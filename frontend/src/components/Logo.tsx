import logoUrl from '../assets/entropy-logo.jpg'

/** The Entropija badge (source: docs/images/entropy-logo.jpg, outer border cropped). */
export function Logo({ width = 64, alt = 'Entropija' }: { width?: number; alt?: string }) {
  return <img src={logoUrl} width={width} height={Math.round((width * 248) / 364)} alt={alt} className="logo" />
}
