import './Logo.css'

interface LogoProps {
  size?: 'sm' | 'lg'
}

/** Logo testuale di Desco. */
export function Logo({ size = 'sm' }: LogoProps) {
  return (
    <span className={`logo logo--${size}`} aria-label="Desco">
      <span aria-hidden="true">
        Desco<span className="logo__dot">.</span>
      </span>
    </span>
  )
}
