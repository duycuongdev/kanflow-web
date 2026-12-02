import { useState, useEffect } from 'react'
import AppBar from '~/components/AppBar/AppBar'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined'
import TimerRoundedIcon from '@mui/icons-material/TimerRounded'
import UndoIcon from '@mui/icons-material/Undo'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AddIcon from '@mui/icons-material/Add'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Pagination from '@mui/material/Pagination'
import PaginationItem from '@mui/material/PaginationItem'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import randomColor from 'randomcolor'
import { CreateBoardModal } from './create'
import ImportBoardModal from './ImportBoardModal'
import AiGenerateBoardModal from './AiGenerateBoardModal'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import Chip from '@mui/material/Chip'
import { useSelector, useDispatch } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { selectIsPro, selectMyBilling, selectPlanLimits, openUpgradeModal } from '~/redux/billing/billingSlice'
import { styled } from '@mui/material/styles'
import { fetchBoardsAPI, reopenBoardAPI, deleteBoardDetailsAPI } from '~/apis/index.js'
import { DEFAULT_PAGE, DEFAULT_ITEMS_PER_PAGE } from '~/utils/constants.js'
import { useConfirm } from 'material-ui-confirm'
import { toast } from 'react-toastify'
import { slugify } from '~/utils/formatter'
import { useTranslation } from 'react-i18next'
import FocusTimerSidebarCard from '~/components/FocusTimer/FocusTimerSidebarCard'

// Styles của các Sidebar item menu - thiết kế dạng pill phẳng hiện đại, chuyển động êm
const SidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  cursor: 'pointer',
  color: theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
  padding: '10px 14px',
  borderRadius: '10px',
  fontWeight: 500,
  fontSize: '0.885rem',
  transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
  textDecoration: 'none',
  userSelect: 'none',
  '& .MuiSvgIcon-root': {
    fontSize: '1.25rem',
    transition: 'color 0.18s ease'
  },
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0, 82, 204, 0.05)',
    color: theme.palette.mode === 'dark' ? '#f1f5f9' : '#0f172a',
    '& .MuiSvgIcon-root': {
      color: '#0052cc'
    }
  },
  '&.active': {
    color: '#0052cc',
    fontWeight: 700,
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(0, 82, 204, 0.18)' : 'rgba(0, 82, 204, 0.08)',
    boxShadow: theme.palette.mode === 'dark' ? 'inset 0 0 0 1px rgba(0, 82, 204, 0.3)' : 'inset 0 0 0 1px rgba(0, 82, 204, 0.14)',
    '& .MuiSvgIcon-root': {
      color: '#0052cc'
    }
  }
}))

/**
 * Ô "+ Create new board" đặt ngay trong lưới board (chuẩn Trello thật).
 */
function CreateBoardTile({ onClick }) {
  const { t } = useTranslation()
  return (
    <Card
      data-tour="create-board-tile"
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        width: '100%',
        height: '140px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        borderRadius: '10px',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0, 82, 204, 0.04)',
        border: '2px dashed',
        borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0, 82, 204, 0.35)',
        boxShadow: 'none',
        transition: 'all 0.2s ease',
        '&:hover': {
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0, 82, 204, 0.08)',
          borderColor: '#0052cc',
          transform: 'translateY(-3px)'
        }
      }}
    >
      <AddIcon sx={{ fontSize: 34, color: '#0052cc' }} />
      <Typography sx={{ fontWeight: 600, color: '#0052cc', fontSize: '0.95rem' }}>
        {t('boards.createBoard')}
      </Typography>
    </Card>
  )
}

function ImportBoardTile({ onClick }) {
  const { t } = useTranslation()
  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        width: '100%',
        height: '140px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        borderRadius: '10px',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(14, 165, 233, 0.04)',
        border: '2px dashed',
        borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(14, 165, 233, 0.4)',
        boxShadow: 'none',
        transition: 'all 0.2s ease',
        '&:hover': {
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(14, 165, 233, 0.08)',
          borderColor: '#0ea5e9',
          transform: 'translateY(-3px)'
        }
      }}
    >
      <FileUploadOutlinedIcon sx={{ fontSize: 34, color: '#0ea5e9' }} />
      <Typography sx={{ fontWeight: 600, color: '#0ea5e9', fontSize: '0.95rem' }}>
        {t('boards.importBoardTile')}
      </Typography>
    </Card>
  )
}

function Boards() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const currentUser = useSelector(selectCurrentUser)
  const isPro = useSelector(selectIsPro)
  const myBilling = useSelector(selectMyBilling)
  const limits = useSelector(selectPlanLimits)
  // Số lượng bản ghi boards hiển thị tối đa trên 1 page tùy dự án (thường sẽ là 12 cái)
  const [boards, setBoards] = useState(null)
  // Tổng toàn bộ số lượng bản ghi boards có trong Database mà phía BE trả về để FE dùng tính toán phân trang
  const [totalBoards, setTotalBoards] = useState(null)
  const [loadError, setLoadError] = useState('')
  // Ô "+ Create new board" trong lưới board mở modal tạo board
  const [openCreateBoardModal, setOpenCreateBoardModal] = useState(false)
  const [openImportBoardModal, setOpenImportBoardModal] = useState(false)
  const [openAiGenerateModal, setOpenAiGenerateModal] = useState(false)

  const handleRequestCreateBoard = () => {
    const usedBoards = myBilling?.usage?.activeOwnedBoards ?? 0
    const isGuestDemo = currentUser?.email === 'guest@duycuong.dev'
    if (!isPro && !isGuestDemo && limits?.maxActiveBoards && usedBoards >= limits.maxActiveBoards) {
      dispatch(openUpgradeModal('UNLIMITED_BOARDS'))
      return
    }
    setOpenCreateBoardModal(true)
  }

  // Xử lý phân trang từ url với MUI: https://mui.com/material-ui/react-pagination/#router-integration
  const location = useLocation()
  const query = new URLSearchParams(location.search)
  const page = parseInt(query.get('page') || '1', 10)
  const isClosedView = query.get('closed') === 'true'

  const updateStateData = (res) => {
    setBoards(res.boards || [])
    setTotalBoards(res.totalBoards || 0)
  }

  useEffect(() => {
    setBoards(null)
    setLoadError('')
    fetchBoardsAPI(location.search)
      .then(updateStateData)
      .catch(() => setLoadError(t('boards.loadError')))
  }, [location.search, t])

  const afterCreateNewBoard = () => {
    setLoadError('')
    setBoards(null)
    fetchBoardsAPI(location.search)
      .then(updateStateData)
      .catch(() => setLoadError(t('boards.refreshError')))
  }

  const handleReopenBoard = async (boardId) => {
    try {
      await reopenBoardAPI(boardId)
      toast.success(t('boards.reopened'))
      fetchBoardsAPI(location.search).then(updateStateData).catch(() => {})
    } catch (error) {
      toast.error(error?.response?.data?.message || t('boards.reopenFailed'))
    }
  }

  const handleDeleteBoard = (b) => {
    confirm({
      title: t('boards.deleteConfirmTitle'),
      description: t('boards.deleteConfirmDescription', { title: b.title }),
      confirmationText: t('boards.deletePermanently'),
      cancellationText: t('common.cancel')
    }).then(async () => {
      try {
        await deleteBoardDetailsAPI(b._id)
        toast.success(t('boards.permanentlyDeleted'))
        fetchBoardsAPI(location.search).then(updateStateData).catch(() => {})
      } catch (error) {
        toast.error(error?.response?.data?.message || t('boards.deleteFailed'))
      }
    }).catch(() => { })
  }

  // Lúc chưa tồn tại boards > đang chờ gọi api thì hiện loading
  if (!boards && !loadError) {
    return <PageLoadingSpinner caption={t('boards.loadingBoards')} />
  }

  if (loadError) {
    return (
      <Box sx={{
        minHeight: '100vh',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#f4f5f7',
        color: (theme) => theme.palette.mode === 'dark' ? '#f1f5f9' : '#172b4d'
      }}>
        <AppBar />
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="error">{loadError}</Typography>
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#f4f5f7',
      color: (theme) => theme.palette.mode === 'dark' ? '#f1f5f9' : '#172b4d',
      transition: 'background-color 0.3s ease, color 0.3s ease'
    }}>
      <AppBar />
      <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 4 }, pb: { xs: 'calc(140px + env(safe-area-inset-bottom, 0px))', sm: 4 }, px: { xs: 1.5, sm: 3, md: 4 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Sidebar - ẩn trên mobile: bottom nav đã có tab Danh sách bảng,
              "Bảng đã đóng" nằm ở icon trên AppBar (mobile) */}
          <Paper
            elevation={0}
            data-tour="boards-sidebar"
            sx={{
              width: { xs: '100%', md: '260px' },
              flexShrink: 0,
              mr: { xs: 0, md: 4 },
              display: { xs: 'none', md: 'block' },
              p: 2,
              borderRadius: 3.5,
              border: '1px solid',
              borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? '#101828' : '#ffffff',
              boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.25)' : '0 4px 24px rgba(0, 82, 204, 0.05)',
              alignSelf: 'flex-start'
            }}
          >
            <Stack direction="column" spacing={0.75}>
              <Typography
                variant="caption"
                sx={{
                  px: 1.5,
                  pt: 0.5,
                  pb: 0.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  fontSize: '0.72rem',
                  display: 'block'
                }}
              >
                {t('boards.sidebarMenu') || 'Menu'}
              </Typography>

              <SidebarItem
                component={Link}
                to="/boards"
                className={!isClosedView ? 'active' : ''}
              >
                <SpaceDashboardIcon fontSize="small" />
                {t('boards.sidebarBoards')}
              </SidebarItem>

              <SidebarItem
                component={Link}
                to="/boards?closed=true"
                className={isClosedView ? 'active' : ''}
              >
                <FolderOffOutlinedIcon fontSize="small" />
                {t('boards.sidebarClosedBoards')}
              </SidebarItem>

              {/* Bảng lịch (Schedule) - xem giờ nào làm cái nào */}
              <SidebarItem
                component={Link}
                to="/schedule"
                className={location.pathname.startsWith('/schedule') ? 'active' : ''}
              >
                <CalendarMonthRoundedIcon fontSize="small" />
                {t('appBar.schedule')}
              </SidebarItem>

              {/* Focus Timer - tập trung Pomodoro */}
              <SidebarItem
                component={Link}
                to="/focus"
                className={location.pathname.startsWith('/focus') ? 'active' : ''}
              >
                <TimerRoundedIcon fontSize="small" />
                {t('focusTimer.title')}
              </SidebarItem>

              <Divider sx={{ my: 1.5 }} />

              <Typography
                variant="caption"
                sx={{
                  px: 1.5,
                  pb: 0.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  fontSize: '0.72rem',
                  display: 'block'
                }}
              >
                {t('boards.actions') || 'Hành động'}
              </Typography>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleRequestCreateBoard}
                sx={{
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1.1,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  bgcolor: '#0052cc',
                  boxShadow: '0 4px 14px rgba(0, 82, 204, 0.28)',
                  '&:hover': {
                    bgcolor: '#0747a6'
                  }
                }}
              >
                {t('boards.createBoard')}
              </Button>

              <Button
                variant="outlined"
                startIcon={<AutoAwesomeRoundedIcon sx={{ color: '#7c3aed' }} />}
                onClick={() => setOpenAiGenerateModal(true)}
                sx={{
                  justifyContent: 'space-between',
                  px: 2,
                  py: 1,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.4)' : 'rgba(124, 58, 237, 0.35)',
                  color: (theme) => theme.palette.mode === 'dark' ? '#c4b5fd' : '#6d28d9'
                }}
              >
                <span>{t('boards.aiCreateBoardBtn')}</span>
                {!isPro && <Chip size="small" label="PRO" color="warning" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }} />}
              </Button>

              <Button
                variant="outlined"
                startIcon={<FileUploadOutlinedIcon />}
                onClick={() => setOpenImportBoardModal(true)}
                sx={{
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  border: '1px solid',
                  borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.18)' : 'rgba(0, 82, 204, 0.25)',
                  color: (theme) => theme.palette.mode === 'dark' ? '#93c5fd' : '#0052cc',
                  '&:hover': {
                    borderColor: '#0052cc',
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 82, 204, 0.12)' : 'rgba(0, 82, 204, 0.05)'
                  }
                }}
              >
                {t('boards.importBoardBtn')}
              </Button>

              {!isPro && limits?.maxActiveBoards && currentUser?.email !== 'guest@duycuong.dev' && (
                <Paper
                  variant="outlined"
                  onClick={() => dispatch(openUpgradeModal('UNLIMITED_BOARDS'))}
                  sx={{
                    mt: 1,
                    p: 1.4,
                    borderRadius: 2.5,
                    cursor: 'pointer',
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(245, 158, 11, 0.08)' : '#fffbeb',
                    borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(245, 158, 11, 0.3)' : '#fde68a'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.4 }}>
                    <Typography variant="caption" fontWeight={700}>{t('billing.freeBoardsQuota')}</Typography>
                    <WorkspacePremiumRoundedIcon sx={{ fontSize: 16, color: '#f59e0b' }} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {myBilling?.usage?.activeOwnedBoards ?? 0} / {limits.maxActiveBoards} {t('boards.sidebarBoards').toLowerCase()}
                  </Typography>
                </Paper>
              )}
            </Stack>
          </Paper>

          {/* Main Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {isClosedView ? t('boards.closedBoards') : t('boards.yourBoards')}
              </Typography>

              {!isClosedView && (
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                    component={Link}
                    to="/boards?closed=true"
                    startIcon={<FolderOffOutlinedIcon />}
                    size="small"
                    variant="outlined"
                    sx={{
                      display: { xs: 'inline-flex', md: 'none' },
                      minHeight: 36,
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2
                    }}
                  >
                    {t('boards.sidebarClosedBoards')}
                  </Button>
                  <Button
                    startIcon={<FileUploadOutlinedIcon />}
                    size="small"
                    variant="outlined"
                    onClick={() => setOpenImportBoardModal(true)}
                    sx={{
                      display: { xs: 'inline-flex', md: 'none' },
                      minHeight: 36,
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2
                    }}
                  >
                    {t('boards.importBoardBtn')}
                  </Button>
                  <Button
                    startIcon={<AddIcon />}
                    size="small"
                    variant="contained"
                    onClick={() => setOpenCreateBoardModal(true)}
                    sx={{
                      display: { xs: 'inline-flex', md: 'none' },
                      minHeight: 36,
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2,
                      boxShadow: '0 4px 14px rgba(12, 102, 228, 0.35)'
                    }}
                  >
                    {t('boards.createBoard')}
                  </Button>
                </Stack>
              )}
            </Box>

            {/* Trường hợp gọi API nhưng không tồn tại cái board nào trong Database trả về */}
            {boards?.length === 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
                  {isClosedView ? t('boards.noClosedBoards') : t('boards.noResults')}
                </Typography>
                {!isClosedView && (
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(5, minmax(0, 1fr))' }, gap: 2.5 }}>
                    <CreateBoardTile onClick={handleRequestCreateBoard} />
                    <ImportBoardTile onClick={() => setOpenImportBoardModal(true)} />
                  </Box>
                )}
              </Box>
            )}

            {/* Render danh sách boards theo CSS Grid: 2 cột gọn gàng trên mobile, 5 cột trên desktop */}
            {boards?.length > 0 && (
              <Box data-tour="boards-grid" sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, minmax(0, 1fr))',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(3, minmax(0, 1fr))',
                  lg: 'repeat(5, minmax(0, 1fr))'
                },
                gap: { xs: 1.5, sm: 2.5 }
              }}>
                {boards.map((b, index) => (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4), ease: 'easeOut' }}
                    style={{ minWidth: 0, width: '100%' }}
                  >
                    <Card
                      onClick={() => navigate(`/boards/${b._id}/${b.slug || slugify(b.title)}`)}
                      sx={{
                        cursor: 'pointer',
                        width: '100%',
                        height: { xs: '116px', sm: '140px' },
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
                        border: '1px solid',
                        borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                        boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 6px rgba(0,0,0,0.04)',
                        transition: 'all 0.2s ease',
                        '&:active': { transform: { xs: 'scale(0.98)', sm: 'none' } },
                        '&:hover': {
                          transform: 'translateY(-3px)',
                          borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0, 82, 204, 0.35)',
                          boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 8px 20px rgba(0,0,0,0.5)' : '0 8px 20px rgba(0,0,0,0.1)'
                        }
                      }}
                    >
                      <Box sx={{
                        height: { xs: '42px', sm: '50px' },
                        // Dùng shorthand `background` để hỗ trợ cả ảnh, gradient và màu đặc
                        background: b.background?.startsWith('http')
                          ? `url("${b.background}") center/cover no-repeat`
                          : (b.background || randomColor({ seed: b._id })),
                        flexShrink: 0
                      }} />

                      <CardContent sx={{
                        p: 1.5,
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        '&:last-child': { pb: 1.5 }
                      }}>
                        <Typography
                          variant="subtitle1"
                          component="div"
                          sx={{
                            fontWeight: 600,
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                            lineHeight: 1.3
                          }}
                        >
                          {b.title}
                        </Typography>

                        {isClosedView ? (
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', pt: 0.8, borderTop: '1px solid', borderColor: 'divider' }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<UndoIcon fontSize="small" />}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleReopenBoard(b._id)
                              }}
                              sx={{ textTransform: 'none', fontSize: '11px', py: 0.2, px: 0.8 }}
                            >
                              {t('boards.reopen')}
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              startIcon={<DeleteOutlineIcon fontSize="small" />}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteBoard(b)
                              }}
                              sx={{ textTransform: 'none', fontSize: '11px', py: 0.2, px: 0.8 }}
                            >
                              {t('boards.delete')}
                            </Button>
                          </Box>
                        ) : (
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.8, borderTop: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize', fontSize: '11px' }}>
                              {t('boards.workspace')}
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </Box>
            )}

            {/* Modal tạo board dùng chung cho ô trong lưới */}
            <CreateBoardModal
              open={openCreateBoardModal}
              onClose={() => setOpenCreateBoardModal(false)}
              afterCreateNewBoard={afterCreateNewBoard}
            />

            {/* Modal nhập board từ JSON */}
            <ImportBoardModal
              open={openImportBoardModal}
              onClose={() => setOpenImportBoardModal(false)}
              afterImportBoard={afterCreateNewBoard}
            />

            {/* Modal tạo bảng thông minh bằng AI (Pro) */}
            <AiGenerateBoardModal
              open={openAiGenerateModal}
              onClose={() => setOpenAiGenerateModal(false)}
              afterCreate={afterCreateNewBoard}
            />

            {/* Phân trang */}
            {(totalBoards > DEFAULT_ITEMS_PER_PAGE) && (
              <Box sx={{ my: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Pagination
                  size="large"
                  color="primary"
                  showFirstButton
                  showLastButton
                  count={Math.ceil(totalBoards / DEFAULT_ITEMS_PER_PAGE)}
                  page={page}
                  renderItem={(item) => {
                    const params = new URLSearchParams()
                    if (isClosedView) params.set('closed', 'true')
                    if (item.page !== DEFAULT_PAGE) params.set('page', item.page)
                    const searchStr = params.toString() ? `?${params.toString()}` : ''
                    return (
                      <PaginationItem
                        component={Link}
                        to={`/boards${searchStr}`}
                        {...item}
                      />
                    )
                  }}
                />
              </Box>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

export default Boards
