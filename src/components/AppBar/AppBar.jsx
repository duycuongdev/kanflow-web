import { useState, useEffect } from 'react'
import ModeSelect from '~/components/ModeSelect/ModeSelect'
import LanguageSelect from '~/components/LanguageSelect/LanguageSelect'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import KanflowIcon from '~/components/Icons/KanflowIcon'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import { useTheme } from '@mui/material/styles'
import { selectCurrentNotifications } from '~/redux/notifications/notificationsSlice'
import Profile from './Menus/Profile'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Notifications from './Notifications/Notifications'
import MobileBottomNav from './MobileBottomNav'
import AutoCompleteSearchBoard from './SearchBoards/AutoCompleteSearchBoard'
import { useSelector } from 'react-redux'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import GuidedTour from '~/components/Modal/GuidedTour/GuidedTour'
import KeyboardShortcutsModal from '~/components/Modal/KeyboardShortcutsModal/KeyboardShortcutsModal'

function AppBar() {
  const { t } = useTranslation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const location = useLocation()
  const navigate = useNavigate()
  const activeBoard = useSelector(selectCurrentActiveBoard)
  const currentUser = useSelector(selectCurrentUser)
  const rawNotifications = useSelector(selectCurrentNotifications)
  const userId = currentUser?._id
  const [notiSyncVersion, setNotiSyncVersion] = useState(0)

  useEffect(() => {
    const handleNotisUpdated = () => setNotiSyncVersion((v) => v + 1)
    window.addEventListener('KANFLOW_NOTIS_UPDATED', handleNotisUpdated)
    return () => window.removeEventListener('KANFLOW_NOTIS_UPDATED', handleNotisUpdated)
  }, [])

  const unreadCount = (() => {
    if (!Array.isArray(rawNotifications)) return 0
    // notiSyncVersion kích hoạt tính lại khi user đọc/xóa thông báo ở bất kỳ đâu
    void notiSyncVersion
    let readIds = []
    let dismissedIds = []
    if (userId) {
      try { readIds = JSON.parse(localStorage.getItem(`trello_read_notis_${userId}`) || '[]') } catch { readIds = [] }
      try { dismissedIds = JSON.parse(localStorage.getItem(`trello_dismissed_notis_${userId}`) || '[]') } catch { dismissedIds = [] }
    }
    return rawNotifications.filter((n) => !dismissedIds.includes(n?._id) && !readIds.includes(n?._id)).length
  })()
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

  // Lắng nghe sự kiện tùy chỉnh hoặc ?tour=1 trên URL để mở Tour
  useEffect(() => {
    const handleOpenTourEvent = () => setOpenTour(true)
    window.addEventListener('OPEN_GUIDED_TOUR', handleOpenTourEvent)
    if (location.search.includes('tour=1')) {
      setOpenTour(true)
    }
    return () => window.removeEventListener('OPEN_GUIDED_TOUR', handleOpenTourEvent)
  }, [location.search])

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
          <Link to='/boards' style={{ textDecoration: 'none', outline: 'none', WebkitTapHighlightColor: 'transparent' }}>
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
          {/* search board: chỉ hiện trên desktop/tablet, trên mobile đặt trong trang Danh sách bảng */}
          <Box data-tour="appbar-search" sx={{ display: { xs: 'none', sm: 'block' } }}>
            <AutoCompleteSearchBoard />
          </Box>

          {/* dark mode + language: chỉ desktop/tablet - trên mobile truy cập qua menu Profile ở BottomNav */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
            <ModeSelect />
            <LanguageSelect />
          </Box>

          {/* notifications + account: desktop dùng popover/menu, mobile điều hướng sang trang riêng */}
          {!isMobile ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
              <Notifications />

              {/* Desktop: navbar đã có sẵn nút Chế độ + Ngôn ngữ phía trên nên ẩn 2 mục đó trong menu Profile */}
              <Profile
                onOpenTour={() => setOpenTour(true)}
                onOpenShortcuts={() => setOpenShortcuts(true)}
                showPreferences={false}
              />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <IconButton
                size='small'
                aria-label={t('appBar.notifications')}
                onClick={() => navigate('/notifications')}
                sx={{ color: '#ffffff' }}
              >
                <Badge badgeContent={unreadCount} color='error' max={99}>
                  <NotificationsNoneIcon />
                </Badge>
              </IconButton>

              <IconButton
                size='small'
                aria-label={t('profileMenu.profile')}
                onClick={() => navigate('/profile')}
                sx={{ p: 0.25 }}
              >
                <Avatar
                  src={currentUser?.avatar}
                  alt={currentUser?.displayName}
                  sx={{ width: 32, height: 32, bgcolor: 'rgba(255,255,255,0.22)', fontSize: '0.85rem', fontWeight: 700 }}
                >
                  {currentUser?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
              </IconButton>
            </Box>
          )}
        </Box>
      </Box>

      {/* Thanh điều hướng dưới cùng cho mobile: chỉ giữ 3 tab chính (Boards / Schedule / Focus). */}
      <MobileBottomNav />

      {/* Hướng dẫn tính năng theo phong cách Spotlight tương tác trực tiếp trên giao diện */}
      <GuidedTour open={openTour} onClose={handleCloseTour} />

      {/* Modal hướng dẫn phím tắt bàn phím */}
      <KeyboardShortcutsModal open={openShortcuts} onClose={() => setOpenShortcuts(false)} />
    </>
  )
}

export default AppBar
