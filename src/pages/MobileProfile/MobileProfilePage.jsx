import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { useColorScheme } from '@mui/material/styles'
import { useConfirm } from 'material-ui-confirm'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import Chip from '@mui/material/Chip'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import FolderOffRoundedIcon from '@mui/icons-material/FolderOffRounded'
import FileUploadRoundedIcon from '@mui/icons-material/FileUploadRounded'
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded'
import KeyboardRoundedIcon from '@mui/icons-material/KeyboardRounded'
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded'
import { selectCurrentUser, logoutUserAPI } from '~/redux/user/userSlice'
import AppBar from '~/components/AppBar/AppBar'
import ImportBoardModal from '~/pages/Boards/ImportBoardModal'

/** Huy hiệu icon có màu dạng squircle hiện đại (giống iOS Settings) */
function ColoredIcon({ icon, color, bg }) {
  return (
    <Box sx={{
      width: 34,
      height: 34,
      borderRadius: '9px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: bg,
      color,
      flexShrink: 0,
      '& .MuiSvgIcon-root': { fontSize: 20 }
    }}>
      {icon}
    </Box>
  )
}

function SectionLabel({ children }) {
  return (
    <Typography
      variant='caption'
      sx={{
        display: 'block',
        px: 1.5,
        mb: 0.75,
        mt: 2.25,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'text.secondary',
        fontSize: '0.7rem'
      }}
    >
      {children}
    </Typography>
  )
}

function MobileProfilePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const confirmLogout = useConfirm()
  const currentUser = useSelector(selectCurrentUser)
  const { mode, setMode } = useColorScheme()
  const [openImportBoardModal, setOpenImportBoardModal] = useState(false)

  const isDark = mode === 'dark'
  const currentLang = i18n.language?.startsWith('vi') ? 'vi' : 'en'

  const handleToggleTheme = () => {
    setMode(isDark ? 'light' : 'dark')
  }

  const handleToggleLanguage = () => {
    i18n.changeLanguage(currentLang === 'vi' ? 'en' : 'vi')
  }

  const handleLogout = () => {
    confirmLogout({
      title: t('profileMenu.logoutConfirmTitle'),
      confirmationText: t('common.confirm'),
      cancellationText: t('common.cancel')
    }).then(() => {
      dispatch(logoutUserAPI())
    }).catch(() => {})
  }

  const groupPaperSx = {
    borderRadius: '14px',
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    overflow: 'hidden',
    boxShadow: (theme) => theme.palette.mode === 'dark'
      ? '0 2px 10px rgba(0, 0, 0, 0.25)'
      : '0 1px 4px rgba(15, 23, 42, 0.04)'
  }

  const rowSx = { py: 1.25, px: 1.75 }

  return (
    <Box sx={{
      minHeight: '100vh',
      '@supports (height: 100dvh)': { minHeight: '100dvh' },
      bgcolor: 'background.default',
      pb: 'calc(88px + env(safe-area-inset-bottom, 0px))'
    }}>
      <AppBar />

      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, pt: 2 }}>
        {/* Hero User Card */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: '16px',
            background: isDark
              ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
              : 'linear-gradient(135deg, #0052cc 0%, #2563eb 60%, #0ea5e9 100%)',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isDark
              ? '0 8px 24px rgba(0, 0, 0, 0.35)'
              : '0 10px 26px rgba(0, 82, 204, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          {/* Glow trang trí */}
          <Box sx={{
            position: 'absolute',
            top: -30,
            right: -20,
            width: 120,
            height: 120,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.12)',
            pointerEvents: 'none'
          }} />

          <Avatar
            src={currentUser?.avatar}
            alt={currentUser?.displayName}
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'rgba(255,255,255,0.2)',
              border: '2.5px solid rgba(255,255,255,0.85)',
              fontWeight: 800,
              fontSize: '1.5rem',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}
          >
            {currentUser?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1, zIndex: 1 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.25 }} noWrap>
              {currentUser?.displayName || currentUser?.username}
            </Typography>
            <Typography variant='body2' sx={{ opacity: 0.85, fontSize: '0.82rem', mt: 0.25 }} noWrap>
              {currentUser?.email}
            </Typography>
            <Chip
              size='small'
              label={`@${currentUser?.username || 'user'}`}
              sx={{
                mt: 0.9,
                height: 20,
                fontSize: '0.7rem',
                fontWeight: 600,
                bgcolor: 'rgba(255,255,255,0.18)',
                color: '#fff',
                backdropFilter: 'blur(6px)'
              }}
            />
          </Box>
        </Paper>

        {/* Tài khoản */}
        <SectionLabel>{t('settings.account', 'Account')}</SectionLabel>
        <Paper elevation={0} sx={groupPaperSx}>
          <List disablePadding>
            <ListItemButton component={Link} to='/settings/account' sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<PersonOutlineRoundedIcon />}
                  color='#2563eb'
                  bg={isDark ? 'rgba(37, 99, 235, 0.2)' : 'rgba(37, 99, 235, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('settings.account')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton component={Link} to='/settings/security' sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<LockOutlinedIcon />}
                  color='#7c3aed'
                  bg={isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('settings.security')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>
          </List>
        </Paper>

        {/* Giao diện & Ngôn ngữ */}
        <SectionLabel>{t('mode.label', 'Preferences')}</SectionLabel>
        <Paper elevation={0} sx={groupPaperSx}>
          <List disablePadding>
            <ListItemButton onClick={handleToggleTheme} sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={isDark ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
                  color='#f59e0b'
                  bg={isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.14)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('appBar.darkMode', 'Chế độ tối')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <Switch edge='end' checked={isDark} onChange={handleToggleTheme} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton onClick={handleToggleLanguage} sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<TranslateRoundedIcon />}
                  color='#10b981'
                  bg={isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('appBar.language', 'Ngôn ngữ')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <Chip
                size='small'
                label={currentLang === 'vi' ? 'Tiếng Việt' : 'English'}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  bgcolor: isDark ? 'rgba(16, 185, 129, 0.18)' : 'rgba(16, 185, 129, 0.12)',
                  color: '#059669'
                }}
              />
            </ListItemButton>
          </List>
        </Paper>

        {/* Không gian làm việc & Hỗ trợ */}
        <SectionLabel>{t('boards.sidebarMenu', 'Workspace')}</SectionLabel>
        <Paper elevation={0} sx={groupPaperSx}>
          <List disablePadding>
            <ListItemButton component={Link} to='/focus/leaderboard' sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<EmojiEventsRoundedIcon />}
                  color='#eab308'
                  bg={isDark ? 'rgba(234, 179, 8, 0.2)' : 'rgba(234, 179, 8, 0.14)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('focusTimer.leaderboard', 'Ranking')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton component={Link} to='/boards?closed=true' sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<FolderOffRoundedIcon />}
                  color='#f97316'
                  bg={isDark ? 'rgba(249, 115, 22, 0.2)' : 'rgba(249, 115, 22, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('boards.sidebarClosedBoards')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton onClick={() => setOpenImportBoardModal(true)} sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<FileUploadRoundedIcon />}
                  color='#0ea5e9'
                  bg={isDark ? 'rgba(14, 165, 233, 0.2)' : 'rgba(14, 165, 233, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('boards.importBoardBtn')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton onClick={() => navigate('/boards?tour=1')} sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<HelpOutlineRoundedIcon />}
                  color='#14b8a6'
                  bg={isDark ? 'rgba(20, 184, 166, 0.2)' : 'rgba(20, 184, 166, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('profileMenu.guidedTour', 'Hướng dẫn sử dụng')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>

            <Divider sx={{ ml: 7.5 }} />

            <ListItemButton onClick={() => navigate('/shortcuts')} sx={rowSx}>
              <ListItemIcon sx={{ minWidth: 46 }}>
                <ColoredIcon
                  icon={<KeyboardRoundedIcon />}
                  color='#6366f1'
                  bg={isDark ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.12)'}
                />
              </ListItemIcon>
              <ListItemText
                primary={t('profileMenu.shortcuts', 'Phím tắt')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.94rem' }}
              />
              <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
            </ListItemButton>
          </List>
        </Paper>

        {/* Nút Đăng xuất */}
        <Button
          fullWidth
          variant='outlined'
          color='error'
          startIcon={<LogoutRoundedIcon />}
          onClick={handleLogout}
          sx={{
            mt: 2.5,
            py: 1.35,
            borderRadius: '14px',
            fontWeight: 700,
            fontSize: '0.95rem',
            textTransform: 'none',
            borderWidth: '1.5px',
            bgcolor: isDark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.04)',
            '&:hover': {
              borderWidth: '1.5px',
              bgcolor: isDark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(239, 68, 68, 0.09)'
            }
          }}
        >
          {t('profileMenu.logout')}
        </Button>
      </Box>

      <ImportBoardModal
        open={openImportBoardModal}
        onClose={() => setOpenImportBoardModal(false)}
        onImportSuccess={() => navigate('/boards')}
      />
    </Box>
  )
}

export default MobileProfilePage
