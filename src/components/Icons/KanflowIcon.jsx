import SvgIcon from '@mui/material/SvgIcon'

/**
 * Minimal geometric brand mark for Kanflow:
 * 3 crisp Kanban bars arranged to form a clean "K" silhouette — no gradients or AI glow.
 * - variant="mark" (default): monochrome `currentColor` mark for AppBar, FAB, and buttons.
 * - variant="color": Kanflow Blue mark for light/dark surfaces.
 * - variant="badge": solid `#0052CC` 5px-rounded square with crisp white mark.
 */
export default function KanflowIcon({ variant = 'mark', ...props }) {
  if (variant === 'badge') {
    return (
      <SvgIcon {...props} viewBox="0 0 32 32">
        <rect width="32" height="32" rx="5" fill="#0052CC" />
        <rect x="7" y="7" width="4.5" height="18" rx="1.5" fill="#FFFFFF" />
        <path d="M13.5 16L21.5 7H25.5L17.5 16L25.5 25H21.5L13.5 16Z" fill="#FFFFFF" />
      </SvgIcon>
    )
  }

  if (variant === 'color') {
    return (
      <SvgIcon {...props} viewBox="0 0 32 32">
        <rect x="6" y="6" width="5" height="20" rx="1.5" fill="#0052CC" />
        <path d="M13.5 16L22 6H26.5L18 16L26.5 26H22L13.5 16Z" fill="#0EA5E9" />
      </SvgIcon>
    )
  }

  return (
    <SvgIcon {...props} viewBox="0 0 32 32">
      <rect x="6" y="6" width="5" height="20" rx="1.5" fill="currentColor" />
      <path d="M13.5 16L22 6H26.5L18 16L26.5 26H22L13.5 16Z" fill="currentColor" />
    </SvgIcon>
  )
}
