import { useId } from 'react'
import SvgIcon from '@mui/material/SvgIcon'

/**
 * Brand icon for Kanflow: a geometric "K" combining a 3-card Kanban column
 * with a sweeping forward flow arrow.
 * - variant="mark" (default): monochrome `currentColor` mark for AppBar, FAB, and colored badges.
 * - variant="color": full-color gradient K for light surfaces.
 * - variant="badge": midnight-indigo rounded-square badge with full-color K.
 */
export default function KanflowIcon({ variant = 'mark', ...props }) {
  const uid = useId().replace(/:/g, '')

  if (variant === 'badge' || variant === 'color') {
    const isBadge = variant === 'badge'
    return (
      <SvgIcon {...props} viewBox="0 0 64 64">
        <defs>
          {isBadge && (
            <>
              <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#091229" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>
              <radialGradient id={`${uid}-glow`} cx="52%" cy="48%" r="55%">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#091229" stopOpacity="0" />
              </radialGradient>
            </>
          )}
          <linearGradient id={`${uid}-col`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="52%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id={`${uid}-top`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
          <linearGradient id={`${uid}-bot`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4338ca" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id={`${uid}-mid`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <linearGradient id={`${uid}-cbot`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <linearGradient id={`${uid}-arr`} x1="15%" y1="88%" x2="96%" y2="28%">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="46%" stopColor="#ffffff" />
            <stop offset="78%" stopColor={isBadge ? '#e0f2fe' : '#38bdf8'} />
            <stop offset="100%" stopColor={isBadge ? '#38bdf8' : '#0284c7'} />
          </linearGradient>
        </defs>

        {isBadge && (
          <>
            <rect width="64" height="64" rx="16" fill={`url(#${uid}-bg)`} />
            <rect width="64" height="64" rx="16" fill={`url(#${uid}-glow)`} />
            <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="#7dd3fc" strokeOpacity="0.24" strokeWidth="1.5" />
          </>
        )}

        <path d="M 23.5 28 L 38.4 12.3 C 39.4 11.2 40.7 11 42.2 11 L 48.6 11 C 50.9 11 52.0 13.7 50.3 15.5 L 34.4 32.5 L 23.5 32.5 Z" fill={`url(#${uid}-top)`} />
        <path d="M 23.5 31.8 L 34.4 31.8 L 50.3 48.5 C 52.0 50.3 50.9 53 48.6 53 L 42.2 53 C 40.7 53 39.4 52.8 38.4 51.7 L 23.5 36 Z" fill={`url(#${uid}-bot)`} />
        <rect x="11.5" y="11" width="16" height="42" rx="5.2" fill={`url(#${uid}-col)`} />
        <rect x="14.1" y="17.5" width="10.8" height="7.6" rx="2.3" fill="#ffffff" />
        <circle cx="17.0" cy="21.3" r="1.25" fill="#0ea5e9" />
        <rect x="14.1" y="28.2" width="10.8" height="7.6" rx="2.3" fill={`url(#${uid}-mid)`} />
        <circle cx="17.0" cy="32.0" r="1.25" fill="#ffffff" fillOpacity="0.92" />
        <rect x="14.1" y="38.9" width="10.8" height="7.6" rx="2.3" fill={`url(#${uid}-cbot)`} />
        <circle cx="17.0" cy="42.7" r="1.25" fill="#ede9fe" fillOpacity="0.92" />
        <path d="M 18.0 51.2 C 20.4 39.4 28.8 30.2 42.8 28.7 L 41.7 24.4 C 41.5 23.5 42.4 22.8 43.2 23.3 L 52.6 29.6 C 53.4 30.1 53.4 31.1 52.6 31.6 L 43.4 37.9 C 42.6 38.4 41.7 37.7 41.9 36.8 L 43.0 32.8 C 31.4 33.4 23.0 41.2 19.3 51.4 C 19.0 52.1 17.9 51.9 18.0 51.2 Z" fill={`url(#${uid}-arr)`} />
      </SvgIcon>
    )
  }

  return (
    <SvgIcon {...props} viewBox="0 0 64 64">
      <defs>
        <mask id={`${uid}-mask`}>
          <rect x="0" y="0" width="64" height="64" fill="white" />
          <rect x="14.1" y="17.5" width="10.8" height="7.6" rx="2.3" fill="black" fillOpacity="0.45" />
          <rect x="14.1" y="28.2" width="10.8" height="7.6" rx="2.3" fill="black" fillOpacity="0.65" />
          <rect x="14.1" y="38.9" width="10.8" height="7.6" rx="2.3" fill="black" fillOpacity="0.85" />
          <path
            d="M 18.0 51.2 C 20.4 39.4 28.8 30.2 42.8 28.7 L 41.7 24.4 C 41.5 23.5 42.4 22.8 43.2 23.3 L 52.6 29.6 C 53.4 30.1 53.4 31.1 52.6 31.6 L 43.4 37.9 C 42.6 38.4 41.7 37.7 41.9 36.8 L 43.0 32.8 C 31.4 33.4 23.0 41.2 19.3 51.4 Z"
            stroke="black"
            strokeWidth="4.2"
            strokeLinejoin="round"
            fill="black"
          />
        </mask>
      </defs>
      <g mask={`url(#${uid}-mask)`}>
        <path d="M 23.5 28 L 38.4 12.3 C 39.4 11.2 40.7 11 42.2 11 L 48.6 11 C 50.9 11 52.0 13.7 50.3 15.5 L 34.4 32.5 L 23.5 32.5 Z" fill="currentColor" fillOpacity="0.72" />
        <path d="M 23.5 31.8 L 34.4 31.8 L 50.3 48.5 C 52.0 50.3 50.9 53 48.6 53 L 42.2 53 C 40.7 53 39.4 52.8 38.4 51.7 L 23.5 36 Z" fill="currentColor" fillOpacity="0.58" />
        <rect x="11.5" y="11" width="16" height="42" rx="5.2" fill="currentColor" />
      </g>
      <path d="M 18.0 51.2 C 20.4 39.4 28.8 30.2 42.8 28.7 L 41.7 24.4 C 41.5 23.5 42.4 22.8 43.2 23.3 L 52.6 29.6 C 53.4 30.1 53.4 31.1 52.6 31.6 L 43.4 37.9 C 42.6 38.4 41.7 37.7 41.9 36.8 L 43.0 32.8 C 31.4 33.4 23.0 41.2 19.3 51.4 C 19.0 52.1 17.9 51.9 18.0 51.2 Z" fill="currentColor" />
    </SvgIcon>
  )
}
