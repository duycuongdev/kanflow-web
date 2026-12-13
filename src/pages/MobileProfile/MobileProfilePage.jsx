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
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded'
import KeyboardRoundedIcon from '@mui/icons-material/KeyboardRounded'
import { selectCurrentUser, logoutUserAPI } from '~/redux/user/userSlice'
import AppBar from '~/components/AppBar/AppBar'
import ImportBoardModal from '~/pages/Boards/ImportBoardModal'
import KeyboardShortcutsModal from '~/components/Modal/KeyboardShortcutsModal/KeyboardShortcutsModal'

function MobileProfilePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const confirmLogout = useConfirm()
  const currentUser = useSelector(selectCurrentUser)
  const { mode, setMode } = useColorScheme()
  const [openImportBoardModal, setOpenImportBoardModal] = useState(false)
  const [openShortcutsModal, setOpenShortcutsModal] = useState(false)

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

  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default', pb: 10 }}>
      <AppBar />

      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, pt: 2 }}>
        {/* Header với nút quay lại */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {t('profileMenu.profile')}
          </Typography>
          <ImportBoardModal
            open={openImportBoardModal}
            onClose={() => setOpenImportBoardModal(false)}
            onImportSuccess={() => navigate('/boards')}
          />
        </Box>

        {/* Thẻ thông tin người dùng */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Avatar
            src={currentUser?.avatar}
            alt={currentUser?.displayName}
            sx={{ width: 56, height: 56, bgcolor: '#0052cc', fontWeight: 700 }}
          >
            {currentUser?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }} noWrap>
              {currentUser?.displayName || currentUser?.username}
            </Typography>
            <Typography variant='body2' color='text.secondary' noWrap>
              {currentUser?.email}
            </Typography>
            <ImportBoardModal
              open={openImportBoardModal}
              onClose={() => setOpenImportBoardModal(false)}
              onImportSuccess={() => navigate('/boards')}
            />
          </Box>
        </Paper>

        {/* Nhóm Cài đặt tài khoản (chuyển sang trang riêng khi bấm) */}
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          <List disablePadding>
            <ListItemButton component={Link} to='/settings/account' sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                <PersonOutlineRoundedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('settings.account')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
            </ListItemButton>

            <Divider />

            <ListItemButton component={Link} to='/settings/security' sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                <LockOutlinedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('settings.security')}
                primaryTypographyProps={{ fontWeight: 600, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
            </ListItemButton>
          </List>
        </Paper>

        {/* Nhóm Giao diện & Ngôn ngữ */}
        <Paper
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          <List disablePadding>
            <ListItemButton onClick={handleToggleTheme} sx={{ py: 1.25 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <DarkModeOutlinedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('appBar.darkMode', 'Chế độ tối')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <Switch edge='end' checked={isDark} onChange={handleToggleTheme} />
            </ListItemButton>

            <Divider />

            <ListItemButton onClick={handleToggleLanguage} sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <TranslateRoundedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('appBar.language', 'Ngôn ngữ')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <Typography variant='body2' sx={{ fontWeight: 600, color: 'primary.main', mr: 0.5 }}>
                {currentLang === 'vi' ? 'Tiếng Việt' : 'English'}
              </Typography>
            </ListItemButton>
          </List>
        </Paper>

        {/* Nhóm Quản lý bảng */}
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          <List disablePadding>
            <ListItemButton component={Link} to='/boards?closed=true' sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <FolderOffOutlinedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('boards.sidebarClosedBoards')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
            </ListItemButton>

            <Divider />

            <ListItemButton onClick={() => setOpenImportBoardModal(true)} sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <FileUploadOutlinedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('boards.importBoardBtn')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
            </ListItemButton>

            <Divider />

            <ListItemButton
              onClick={() => navigate('/boards?tour=1')}
              sx={{ py: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <HelpOutlineRoundedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('profileMenu.guidedTour', 'Hướng dẫn sử dụng')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
            </ListItemButton>

            <Divider />

            <ListItemButton onClick={() => setOpenShortcutsModal(true)} sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <KeyboardRoundedIcon />
              </ListItemIcon>
              <ListItemText
                primary={t('profileMenu.shortcuts', 'Phím tắt')}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
              <ChevronRightRoundedIcon color='action' />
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
            py: 1.25,
            borderRadius: '5px',
            fontWeight: 600,
            textTransform: 'none'
          }}
        >
          {t('profileMenu.logout')}
        </Button>
        <ImportBoardModal
          open={openImportBoardModal}
          onClose={() => setOpenImportBoardModal(false)}
          onImportSuccess={() => navigate('/boards')}
        />
      </Box>
      <ImportBoardModal
        open={openImportBoardModal}
        onClose={() => setOpenImportBoardModal(false)}
        onImportSuccess={() => navigate('/boards')}
      />
      <KeyboardShortcutsModal
        open={openShortcutsModal}
        onClose={() => setOpenShortcutsModal(false)}
      />
    </Box>
  )
}

export default MobileProfilePage
