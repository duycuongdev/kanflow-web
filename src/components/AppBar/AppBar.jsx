import { useState, useEffect } from 'react'
import ModeSelect from '~/components/ModeSelect/ModeSelect'
import LanguageSelect from '~/components/LanguageSelect/LanguageSelect'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import KanflowIcon from '~/components/Icons/KanflowIcon'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import Profile from './Menus/Profile'
import { Link, useLocation } from 'react-router-dom'
import Notifications from './Notifications/Notifications'
import MobileBottomNav from './MobileBottomNav'
import AutoCompleteSearchBoard from './SearchBoards/AutoCompleteSearchBoard'
import { useSelector, useDispatch } from 'react-redux'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { selectIsPro, openUpgradeModal } from '~/redux/billing/billingSlice'
import { BILLING_ENABLED } from '~/utils/constants'
import GuidedTour from '~/components/Modal/GuidedTour/GuidedTour'
import KeyboardShortcutsModal from '~/components/Modal/KeyboardShortcutsModal/KeyboardShortcutsModal'

function AppBar() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const location = useLocation()
  const activeBoard = useSelector(selectCurrentActiveBoard)
  const currentUser = useSelector(selectCurrentUser)
  const isPro = useSelector(selectIsPro)
  const [openTour, setOpenTour] = useState(false)
  const [openShortcuts, setOpenShortcuts] = useState(false)

  // Mobile: khi đang ở trong chi tiết board thì ẩn AppBar (BoardBar đã có nút quay lại)
  // để chỉ còn 1 tầng header như app Trello thật. Desktop giữ nguyên.
  const isBoardDetail = /^\/boards\/[^/]+/.test(location.pathname)
  // Kính mờ chỉ áp dụng KHI ĐANG ở board chi tiết có ảnh nền - ngoài ra dùng màu mặc định
  // (tránh kéo style của board cũ sang trang danh sách bảng)
  const hasImageBg = isBoardDetail && Boolean(activeBoard?.background)

  // Tự động bật Tour gợi ý / hướng dẫn tính năng (Spotlight Tour)
  useEffect(() => {
    if (currentUser?._id) {
      const tourCompleted = localStorage.getItem(`trello_spotlight_tour_${currentUser._id}`)
      if (!tourCompleted) {
        setOpenTour(true)
      }
    }
  }, [currentUser?._id])

  // Lắng nghe sự kiện tùy chỉnh để mở Tour từ bất kỳ đâu (như nút Hướng dẫn ở BoardBar)
  useEffect(() => {
    const handleOpenTourEvent = () => setOpenTour(true)
    window.addEventListener('OPEN_GUIDED_TOUR', handleOpenTourEvent)
    return () => window.removeEventListener('OPEN_GUIDED_TOUR', handleOpenTourEvent)
  }, [])

  // Lắng nghe phím tắt '?' (Shift + /) để mở hướng dẫn phím tắt
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.key === '?' &&
        !['INPUT', 'TEXTAREA'].includes(event.target?.tagName) &&
        !event.target?.isContentEditable
      ) {
        event.preventDefault()
        setOpenShortcuts(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleCloseTour = () => {
    setOpenTour(false)
    if (currentUser?._id) {
      localStorage.setItem(`trello_spotlight_tour_${currentUser._id}`, 'true')
    }
  }

  return (
    <>
      <Box sx={{
        width: '100%',
        // PWA standalone (iPhone): chừa chỗ cho thanh trạng thái/notch
        height: (theme) => `calc(${theme.trello.appBarHeight} + env(safe-area-inset-top, 0px))`,
        paddingTop: 'env(safe-area-inset-top, 0px)',
        display: { xs: isBoardDetail ? 'none' : 'flex', sm: 'flex' },
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 1, sm: 2 },
        overflowX: 'auto',
        paddingX: 2,
        bgcolor: hasImageBg
          ? 'rgba(0, 0, 0, 0.6)'
          : (theme) => (theme.palette.mode === 'dark' ? '#0f172a' : '#0052cc'),
        // Kính mờ đậm đủ để chữ trắng luôn đọc được kể cả khi ảnh nền có vùng gần trắng (bầu trời)
        backdropFilter: hasImageBg ? 'blur(16px)' : 'none',
        borderBottom: hasImageBg
          ? '1px solid rgba(255, 255, 255, 0.15)'
          : (theme) => (theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)'),
        transition: 'background 0.3s ease, border-color 0.3s ease',
        // thanh scroll thẳng với list card
        '&::-webkit-scrollbar-track': { m: 2 }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          {/* Logo Kanflow đứng đầu - bấm về danh sách bảng */}
          <Link to='/boards' style={{ textDecoration: 'none' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <KanflowIcon fontSize='small' sx={{ color: 'white' }} />
              <Typography variant='span' sx={{ fontSize: '1.2rem', fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>Kanflow</Typography>
            </Box>
          </Link>
          {/* Icon bảng lịch (Schedule): ẩn trên mobile (bottom nav đã có tab Lịch) */}
          <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            <Link to='/schedule'>
              <Tooltip title={t('appBar.schedule')}>
                <IconButton
                  sx={{ color: 'white' }}
                  aria-label={t('appBar.schedule')}
                >
                  <CalendarMonthRoundedIcon />
                </IconButton>
              </Tooltip>
            </Link>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          {/* Nút nâng cấp Pro hoặc huy hiệu PRO */}
          {BILLING_ENABLED && (
            <Box sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
              {isPro ? (
                <Chip
                  component={Link}
                  to="/settings/billing"
                  clickable
                  size="small"
                  icon={<WorkspacePremiumRoundedIcon sx={{ color: '#fbbf24 !important', fontSize: 16 }} />}
                  label="PRO"
                  sx={{
                    fontWeight: 800,
                    color: '#fef3c7',
                    bgcolor: 'rgba(245, 158, 11, 0.2)',
                    border: '1px solid rgba(251, 191, 36, 0.45)',
                    letterSpacing: '0.5px'
                  }}
                />
              ) : (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<WorkspacePremiumRoundedIcon sx={{ fontSize: 16 }} />}
                  onClick={() => dispatch(openUpgradeModal())}
                  sx={{
                    borderRadius: 99,
                    px: 1.6,
                    py: 0.5,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    whiteSpace: 'nowrap',
                    bgcolor: '#f59e0b',
                    color: '#0f172a',
                    boxShadow: '0 2px 10px rgba(245, 158, 11, 0.35)',
                    '&:hover': { bgcolor: '#fbbf24' }
                  }}
                >
                  {t('billing.upgradeShort')}
                </Button>
              )}
            </Box>
          )}

          {/* search board */}
          <Box data-tour="appbar-search">
            <AutoCompleteSearchBoard />
          </Box>

          {/* dark mode + language: chỉ desktop/tablet - trên mobile truy cập qua menu Profile ở BottomNav */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
            <ModeSelect />
            <LanguageSelect />
          </Box>

          {/* notifications + account: chỉ trên desktop/tablet - trên mobile chúng nằm ở BottomNav */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
              <Notifications />

              {/* Desktop: navbar đã có sẵn nút Chế độ + Ngôn ngữ phía trên nên ẩn 2 mục đó trong menu Profile */}
              <Profile
                onOpenTour={() => setOpenTour(true)}
                onOpenShortcuts={() => setOpenShortcuts(true)}
                showPreferences={false}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Thanh điều hướng dưới cùng cho mobile (Boards / Notifications / Account).
          PHẢI nằm NGOÀI Box header ở trên: backdrop-filter của header tạo containing block
          cho position:fixed và khiến bottom nav bị neo nhầm lên đỉnh AppBar. */}
      <MobileBottomNav
        onOpenTour={() => setOpenTour(true)}
        onOpenShortcuts={() => setOpenShortcuts(true)}
      />

      {/* Hướng dẫn tính năng theo phong cách Spotlight tương tác trực tiếp trên giao diện */}
      <GuidedTour open={openTour} onClose={handleCloseTour} />

      {/* Modal hướng dẫn phím tắt bàn phím */}
      <KeyboardShortcutsModal open={openShortcuts} onClose={() => setOpenShortcuts(false)} />
    </>
  )
}

export default AppBar
