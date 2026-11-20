export interface LogoProps {
  className?: string
}

// Text-only wordmark
export function Logo({ className = '' }: LogoProps) {
  return <span className={`inline-block text-logo font-extrabold text-ink ${className}`}>JolTap</span>
}
