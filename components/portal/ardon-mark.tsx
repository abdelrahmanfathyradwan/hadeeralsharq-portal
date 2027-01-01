import { cn } from '@/lib/utils'

/**
 * Geometric Hadeer Alsharq monogram (H towers + golden road arc) for dark surfaces.
 */
export function ArdonMark({
  className,
  tone = 'light',
}: {
  className?: string
  tone?: 'light' | 'dark'
}) {
  const ink = tone === 'light' ? '#f4f4f5' : '#141619'
  const gold = '#d4a14d'

  return (
    <svg viewBox="0 0 96 96" fill="none" className={cn('shrink-0', className)} aria-hidden="true">
      <rect x="20" y="18" width="16" height="60" rx="3" fill={ink} />
      <rect x="60" y="18" width="16" height="60" rx="3" fill={ink} />
      <path d="M12 72C32 48 56 38 84 36" stroke={gold} strokeWidth="9" strokeLinecap="round" />
      <path d="M36 48H60" stroke={ink} strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}
