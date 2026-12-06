import { useId } from 'react'
import SvgIcon from '@mui/material/SvgIcon'

const WAVE_RIBBON_PATH =
  'M 4.2 16.2 C 9.2 11.4, 13.0 12.0, 16.5 14.4 C 20.0 16.8, 23.8 16.8, 27.8 11.4 L 27.8 15.0 C 23.8 20.4, 20.0 20.4, 16.5 18.0 C 13.0 15.6, 9.2 15.0, 4.2 19.8 Z'

const WAVE_MASK_PATH =
  'M 3.6 14.9 C 9.0 10.0, 13.2 10.6, 16.5 13.0 C 19.8 15.4, 23.8 15.4, 28.4 10.0 L 28.4 16.3 C 23.8 21.7, 19.8 21.7, 16.5 19.3 C 13.2 16.9, 9.0 16.3, 3.6 21.1 Z'

/**
 * Geometric brand mark for Kanflow:
 * 3 staggered Kanban columns crossed by a flowing S-curve wave.
 * - variant="mark" (default): monochrome `currentColor` mark for AppBar, FAB, and buttons.
 * - variant="color": Kanflow Blue columns (#0052CC) with azure wave (#147EFF).
 * - variant="badge": white 5px-rounded square badge with full-color mark.
 */
export default function KanflowIcon({ variant = 'mark', ...props }) {
  const rawId = useId()
  const maskId = `kanflow-wave-cut-${rawId.replace(/:/g, '')}`

  const columnsColor = variant === 'mark' ? 'currentColor' : '#0052CC'
  const waveColor = variant === 'mark' ? 'currentColor' : '#147EFF'

  if (variant === 'badge') {
    return (
      <SvgIcon {...props} viewBox="0 0 32 32">
        <defs>
          <mask id={maskId}>
            <rect width="32" height="32" fill="#FFFFFF" />
            <path d={WAVE_MASK_PATH} fill="#000000" />
          </mask>
        </defs>
        <rect width="32" height="32" rx="5" fill="#FFFFFF" />
        <g mask={`url(#${maskId})`} fill="#0052CC">
          <rect x="6.25" y="9.5" width="5.5" height="17" />
          <rect x="13.25" y="5.5" width="5.5" height="21" />
          <rect x="20.25" y="8.5" width="5.5" height="18" />
        </g>
        <path d={WAVE_RIBBON_PATH} fill="#147EFF" />
      </SvgIcon>
    )
  }

  return (
    <SvgIcon {...props} viewBox="0 0 32 32">
      <defs>
        <mask id={maskId}>
          <rect width="32" height="32" fill="#FFFFFF" />
          <path d={WAVE_MASK_PATH} fill="#000000" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} fill={columnsColor}>
        <rect x="6.25" y="9.5" width="5.5" height="17" />
        <rect x="13.25" y="5.5" width="5.5" height="21" />
        <rect x="20.25" y="8.5" width="5.5" height="18" />
      </g>
      <path d={WAVE_RIBBON_PATH} fill={waveColor} />
    </SvgIcon>
  )
}
