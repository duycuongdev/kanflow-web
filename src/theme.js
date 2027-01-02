import { experimental_extendTheme as extendTheme } from '@mui/material/styles'

const APP_BAR_HEIGHT = '58px'
const BOARD_BAR_HEIGHT = '60px'
const MOBILE_BOTTOM_NAV_HEIGHT = '60px'
const COLUMN_HEADER_HEIGHT = '50px'
const COLUMN_FOOTER_HEIGHT = '56px'

// Chiều cao vùng board điều khiển bằng CSS variable để riêng mobile (xs) trừ thêm
// bottom nav 60px và dùng dvh (viewport động khi thanh địa chỉ trình duyệt mobile co giãn).
// xs: AppBar ẩn ở board detail nên chỉ trừ BoardBar + BottomNav + safe-area.
const BOARD_CONTENT_HEIGHT = 'var(--trello-board-content-height)'

// Create a theme instance.
const theme = extendTheme({
  shape: {
    borderRadius: 8
  },
  // kích thước giao diện
  trello: {
    appBarHeight: APP_BAR_HEIGHT,
    boardBarHeight: BOARD_BAR_HEIGHT,
    boardContentHeight: BOARD_CONTENT_HEIGHT,
    columnHeaderHeight: COLUMN_HEADER_HEIGHT,
    columnHeaderheight: COLUMN_HEADER_HEIGHT,
    columnFooterHeight: COLUMN_FOOTER_HEIGHT
  },
  // màu giao diện & hệ chữ cân đối (Plus Jakarta Sans)
  typography: {
    fontFamily: '\'Plus Jakarta Sans\', system-ui, -apple-system, BlinkMacSystemFont, \'Segoe UI\', sans-serif',
    fontSize: 14,
    h1: { fontSize: '2.5rem', lineHeight: 1.15, fontWeight: 800, letterSpacing: '-0.03em' },
    h2: { fontSize: '1.875rem', lineHeight: 1.2, fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.5rem', lineHeight: 1.25, fontWeight: 700, letterSpacing: '-0.015em' },
    h4: { fontSize: '1.25rem', lineHeight: 1.3, fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontSize: '1.125rem', lineHeight: 1.35, fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontSize: '1rem', lineHeight: 1.4, fontWeight: 600 },
    subtitle1: { fontSize: '0.9375rem', lineHeight: 1.5, fontWeight: 600 },
    subtitle2: { fontSize: '0.875rem', lineHeight: 1.45, fontWeight: 600 },
    body1: { fontSize: '0.875rem', lineHeight: 1.6, fontWeight: 400 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5, fontWeight: 400 },
    caption: { fontSize: '0.75rem', lineHeight: 1.45, fontWeight: 400 },
    overline: { fontSize: '0.75rem', lineHeight: 1.4, fontWeight: 700, letterSpacing: '0.06em' },
    button: { fontSize: '0.875rem', lineHeight: 1.43, fontWeight: 600 }
  },
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: '#0052CC',
          light: '#0EA5E9',
          dark: '#0747A6',
          contrastText: '#FFFFFF'
        },
        secondary: {
          main: '#4F46E5',
          light: '#818CF8',
          dark: '#3730A3',
          contrastText: '#FFFFFF'
        },
        background: {
          default: '#F8FAFC',
          paper: '#FFFFFF'
        },
        text: {
          primary: '#0F172A',
          secondary: '#475569'
        },
        divider: '#E2E8F0'
      }
    },
    dark: {
      palette: {
        primary: {
          main: '#3B82F6',
          light: '#38BDF8',
          dark: '#2563EB',
          contrastText: '#FFFFFF'
        },
        secondary: {
          main: '#818CF8',
          light: '#A5B4FC',
          dark: '#4F46E5',
          contrastText: '#0F172A'
        },
        background: {
          default: '#0B1120',
          paper: '#0F172A'
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8'
        },
        divider: 'rgba(255, 255, 255, 0.08)'
      }
    }
  },
  // other properties
  components: {
    // scrollbar đồng bộ palette: mảnh, bo tròn, đổi màu theo light/dark
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--trello-board-content-height': `calc(100vh - ${APP_BAR_HEIGHT} - ${BOARD_BAR_HEIGHT})`,
          '--trello-scrollbar-thumb': '#c3c9d4',
          '--trello-scrollbar-thumb-hover': '#a9b1bf',
          '--trello-scrollbar-track': 'transparent'
        },
        '@supports (height: 100dvh)': {
          ':root': {
            '--trello-board-content-height': `calc(100dvh - ${APP_BAR_HEIGHT} - ${BOARD_BAR_HEIGHT})`
          }
        },
        '@media (max-width: 599.95px)': {
          ':root': {
            '--trello-board-content-height': `calc(100vh - ${BOARD_BAR_HEIGHT} - ${MOBILE_BOTTOM_NAV_HEIGHT} - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))`
          },
          '@supports (height: 100dvh)': {
            ':root': {
              '--trello-board-content-height': `calc(100dvh - ${BOARD_BAR_HEIGHT} - ${MOBILE_BOTTOM_NAV_HEIGHT} - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))`
            }
          },
          // Chống iOS Safari tự zoom khi chạm vào ô input / textarea (< 16px)
          'input, textarea, select': {
            fontSize: '16px !important'
          },
          // Tối ưu cảm ứng mobile: loại bỏ độ trễ double-tap 300ms & highlight xanh mặc định
          'button, a, [role="button"]': {
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent'
          }
        },
        '[data-mui-color-scheme="dark"], [data-color-scheme="dark"]': {
          colorScheme: 'dark',
          '--trello-scrollbar-thumb': 'rgba(255, 255, 255, 0.22)',
          '--trello-scrollbar-thumb-hover': 'rgba(255, 255, 255, 0.4)'
        },
        'button:focus-visible, a:focus-visible, [role="button"]:focus-visible': {
          outline: '2px solid #0EA5E9',
          outlineOffset: '2px'
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important'
          }
        },
        '*': {
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--trello-scrollbar-thumb) var(--trello-scrollbar-track)'
        },
        '*::-webkit-scrollbar': {
          width: '8px',
          height: '8px'
        },
        '*::-webkit-scrollbar-track': {
          background: 'var(--trello-scrollbar-track)'
        },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: 'var(--trello-scrollbar-thumb)',
          borderRadius: '5px'
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: 'var(--trello-scrollbar-thumb-hover)'
        },
        '*::-webkit-scrollbar-corner': {
          background: 'transparent'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 8
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 12
        }
      }
    },
    MuiMenu: {
      styleOverrides: {
        root: {
          zIndex: 1500
        },
        list: {
          paddingTop: 0,
          paddingBottom: 0
        },
        paper: {
          borderRadius: 8,
          maxHeight: 'min(320px, 60dvh)',
          overflowX: 'hidden',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          '& .MuiDivider-root': {
            marginTop: '0 !important',
            marginBottom: '0 !important'
          }
        }
      }
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          margin: 0
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontSize: '0.75rem'
        }
      }
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontSize: '0.8125rem'
        }
      }
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: 8
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          borderRadius: 8,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.palette.mode === 'dark'
            ? '0 1px 2px rgba(0, 0, 0, 0.25)'
            : '0 1px 2px rgba(15, 23, 42, 0.04)'
        })
      }
    },
    // chuyển về chữ bình thường (viết hoa chữ cái đầu)
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 6,
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none'
          },
          transition: 'background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms ease, box-shadow 180ms ease, transform 120ms ease'
        }
      }
    },
    // fontSize input
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem'
        }
      }
    },
    // fontSize của Typography
    MuiTypography: {
      styleOverrides: {
        root: {
          '&.MuiTypography-body1': { fontSize: '0.875rem' }
        }
      }
    },
    // sửa trong input
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: 6,
          '& fieldset': { borderWidth: '1px' },
          '&:hover fieldset': { borderWidth: '1px' },
          '&.Mui-focused fieldset': { borderWidth: '1.5px' }
        }
      }
    }
  }
})

export default theme
