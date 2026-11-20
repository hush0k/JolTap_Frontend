export interface LogoProps {
  className?: string
}

// Brand mark + two-tone wordmark; decorative image, the text carries the accessible name
export function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 text-logo font-extrabold ${className}`}>
      <img src="/JolTapLogo.svg" alt="" aria-hidden className="size-8 shrink-0" />
      <span>
        <span className="text-primary">Jol</span>
        <span className="text-accent">Tap</span>
      </span>
    </span>
  )
}
