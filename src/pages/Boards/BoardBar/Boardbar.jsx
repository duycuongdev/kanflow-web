import { useState, useEffect, useRef } from 'react'
import dayjs from 'dayjs'
import { useSelector, useDispatch } from 'react-redux'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Dialog from '@mui/material/Dialog'
import Paper from '@mui/material/Paper'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import ListItemIcon from '@mui/material/ListItemIcon'
import Typography from '@mui/material/Typography'
import DashboardIcon from '@mui/icons-material/Dashboard'
import FilterIcon from '@mui/icons-material/FilterList'
import WallpaperOutlinedIcon from '@mui/icons-material/WallpaperOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined'
import ExitToAppIcon from '@mui/icons-material/ExitToApp'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import Tooltip from '@mui/material/Tooltip'
import { selectCardFilter, setCardFilter, updateCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { removeBoardFromQueue } from '~/redux/focusTimer/focusTimerSlice'
import { updateBoardDetailsAPI, closeBoardAPI, removeBoardMemberAPI } from '~/apis'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { toast } from 'react-toastify'
import { useConfirm } from 'material-ui-confirm'
import { useNavigate } from 'react-router-dom'
import { slugify } from '~/utils/formatter'
import BoardUserGroup from './BoardUserGroup'
import InviteBoardUser from './InviteBoardUser'
import BoardCardFilterPopover from './BoardCardFilterPopover'
import ChangeBoardBackgroundPopover from './ChangeBoardBackgroundPopover'
import ArchivedItemsDrawer from './ArchivedItemsDrawer'
import { emitBoardUpdate, BOARD_ACTION_TYPES } from '~/sockets/boardSocketClient'
import { useTranslation } from 'react-i18next'

const MENU_STYLES = {
  color: 'white',
  bgcolor: 'transparent',
  border: 'none',
  paddingX: '5px',
  borderRadius: '5px',
  '& .MuiSvgIcon-root': {
    color: 'white'
  },
  '&:hover': {
    bgcolor: 'primary.50'
  }
}

function BoardBar({ board, onlineUsers = [] }) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const currentUser = useSelector(selectCurrentUser)
  const isOwner = (board?.ownerIds || []).some(id => id.toString() === currentUser?._id?.toString())
  const isInvitedMember = Boolean(currentUser?._id) && !isOwner

  const [filterAnchorEl, setFilterAnchorEl] = useState(null)
  const isFilterOpen = Boolean(filterAnchorEl)

  const [bgAnchorEl, setBgAnchorEl] = useState(null)
  const isBgOpen = Boolean(bgAnchorEl)
  const [isArchivedOpen, setIsArchivedOpen] = useState(false)

  // Trên mobile (xs): các chip công cụ bị tràn thanh -> gom vào menu "⋯"
  const [moreAnchorEl, setMoreAnchorEl] = useState(null)
  const isMoreOpen = Boolean(moreAnchorEl)
  const moreBtnRef = useRef(null)

  const handleOpenBgFromMore = () => {
    setMoreAnchorEl(null)
    setBgAnchorEl(moreBtnRef.current)
  }
  const handleOpenArchivedFromMore = () => {
    setMoreAnchorEl(null)
    setIsArchivedOpen(true)
  }

  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState(board?.title || '')

  useEffect(() => {
    setTitleValue(board?.title || '')
  }, [board?.title])

  const handleCloseBoard = () => {
    confirm({
      title: t('boardBar.closeBoardTitle'),
      description: t('boardBar.closeBoardDesc'),
      confirmationText: t('boardBar.close'),
      cancellationText: t('common.cancel')
    }).then(async () => {
      try {
        await closeBoardAPI(board._id)
        dispatch(removeBoardFromQueue(board._id))
        toast.success(t('boardBar.boardClosed'))
        navigate('/boards')
      } catch (error) {
        toast.error(error?.response?.data?.message || t('boardBar.closeFailed'))
      }
    }).catch(() => {})
  }

  const handleLeaveBoard = () => {
    confirm({
      title: t('boardBar.leaveBoardTitle'),
      description: t('boardBar.leaveBoardDesc', { title: board?.title }),
      confirmationText: t('boardBar.leaveBoard'),
      cancellationText: t('common.cancel')
    }).then(async () => {
      try {
        await removeBoardMemberAPI(board._id, currentUser._id)
        emitBoardUpdate({
          boardId: board._id,
          actionType: BOARD_ACTION_TYPES.UPDATE_BOARD,
          payload: { removedMemberId: currentUser._id },
          currentUser
        })
        toast.success(t('boardBar.leftBoard', { title: board?.title }))
        navigate('/boards')
      } catch (error) {
        toast.error(error?.response?.data?.message || t('boardBar.leaveFailed'))
      }
    }).catch(() => {})
  }

  const handleExportBoard = () => {
    try {
      if (!board) return
      const exportData = {
        title: board.title,
        description: board.description || '',
        exportedAt: new Date().toISOString(),
        version: '1.0',
        columns: (board.columns || []).map(col => ({
          title: col.title,
          cards: (col.cards || []).filter(c => !c.FE_PlaceholderCard).map(card => ({
            title: card.title,
            description: card.description || '',
            dueDate: card.dueDate || null,
            isDueDateComplete: Boolean(card.isDueDateComplete),
            labels: card.labels || [],
            checklists: (card.checklists || []).map(cl => ({
              title: cl.title,
              items: (cl.items || []).map(item => ({
                title: item.title,
                isDone: Boolean(item.isDone)
              }))
            }))
          }))
        }))
      }

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(exportData, null, 2))}`
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', jsonString)
      const fileName = `${slugify(board.title || 'board')}-export-${dayjs().format('YYYYMMDD-HHmmss')}.json`
      downloadAnchor.setAttribute('download', fileName)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()

      toast.success(t('boardBar.exportSuccess'))
    } catch (_err) {
      toast.error('Export failed!')
    }
  }

  const cardFilter = useSelector(selectCardFilter)

  const activeFilterCount = (cardFilter?.search ? 1 : 0) + (cardFilter?.labelIds?.length || 0) + (cardFilter?.onlyMyCards ? 1 : 0) + (cardFilter?.memberIds?.length || 0)
  const hasActiveFilter = activeFilterCount > 0

  const handleOpenFilter = (e) => setFilterAnchorEl(e.currentTarget)
  const handleCloseFilter = () => setFilterAnchorEl(null)

  const handleOpenBgPopover = (e) => setBgAnchorEl(e.currentTarget)
  const handleCloseBgPopover = () => setBgAnchorEl(null)

  // Phím tắt bàn phím: bấm 'F' để bật/tắt nhanh bộ lọc "Thẻ của tôi" khi đang xem board
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.key === 'f' || event.key === 'F') &&
        !['INPUT', 'TEXTAREA'].includes(event.target?.tagName) &&
        !event.target?.isContentEditable
      ) {
        event.preventDefault()
        dispatch(setCardFilter({ onlyMyCards: !cardFilter?.onlyMyCards }))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dispatch, cardFilter?.onlyMyCards])

  const handleUpdateBoardTitle = (newTitle) => {
    if (!newTitle || newTitle.trim() === board?.title) return
    const updatedTitle = newTitle.trim()

    const newSlug = slugify(updatedTitle)
    dispatch(updateCurrentActiveBoard({ ...board, title: updatedTitle, slug: newSlug }))

    emitBoardUpdate({
      boardId: board._id,
      actionType: BOARD_ACTION_TYPES.UPDATE_BOARD,
      payload: { title: updatedTitle, slug: newSlug },
      currentUser
    })

    updateBoardDetailsAPI(board._id, { title: updatedTitle })
      // Không toast success - giao diện đã hiển thị tiêu đề mới ngay lập tức
      .catch(() => {
        dispatch(updateCurrentActiveBoard(board))
        toast.error(t('board.boardTitleUpdateFailed'))
      })
  }

  const handleSelectBackground = (newBackground) => {
    // Cập nhật Redux ngay lập tức để giao diện mượt mà không có độ trễ
    dispatch(updateCurrentActiveBoard({ ...board, background: newBackground }))

    emitBoardUpdate({
      boardId: board._id,
      actionType: BOARD_ACTION_TYPES.UPDATE_BOARD,
      payload: { background: newBackground },
      currentUser
    })

    updateBoardDetailsAPI(board._id, { background: newBackground })
      // Không toast success - giao diện đã hiển thị nền mới ngay lập tức
      .catch(() => {
        dispatch(updateCurrentActiveBoard(board))
        toast.error(t('board.boardBackgroundUpdateFailed'))
      })
  }

  const handleUploadBackgroundFile = (file) => {
    const formData = new FormData()
    formData.append('boardBackground', file)

    toast.promise(
      updateBoardDetailsAPI(board._id, formData).then((updatedBoard) => {
        dispatch(updateCurrentActiveBoard({ ...board, ...updatedBoard, columns: board.columns, FE_allUsers: board.FE_allUsers }))
        emitBoardUpdate({
          boardId: board._id,
          actionType: BOARD_ACTION_TYPES.UPDATE_BOARD,
          payload: { background: updatedBoard?.background },
          currentUser
        })
      }),
      {
        pending: t('board.boardBackgroundUploading'),
        success: t('board.boardBackgroundUpdated'),
        error: t('board.boardBackgroundUpdateFailed')
      }
    )
  }

  return (
    <Box sx={{
      width: '100%',
      // PWA standalone (iPhone): chừa chỗ cho thanh trạng thái/notch
      height: (theme) => `calc(${theme.trello.boardBarHeight} + env(safe-area-inset-top, 0px))`,
      paddingTop: 'env(safe-area-inset-top, 0px)',
      display: 'flex',
      alignItems: 'center',
      // Tách 2 bên trên mọi kích thước: cụm công cụ bên trái - live/mời/avatar bên phải
      justifyContent: 'space-between',
      gap: { xs: 2, sm: 0.5 },
      overflow: 'auto',
      // Lề trái 16px khớp với ml của cột đầu tiên trong BoardContent (cả mobile lẫn desktop)
      pl: 2,
      pr: { xs: 1, sm: 2 },
      bgcolor: board?.background
        ? 'rgba(0, 0, 0, 0.55)'
        : (theme) => (theme.palette.mode === 'dark' ? '#1e293b' : '#0747a6'),
      backdropFilter: board?.background ? 'blur(16px)' : 'none',
      borderBottom: board?.background ? '1px solid rgba(255, 255, 255, 0.15)' : 'none',
      transition: 'background 0.3s ease',
      // thanh scroll thẳng với list card
      '&::-webkit-scrollbar-track': { m: 2 }
    }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, sm: 0.5 },
        // Chiếm toàn bộ khoảng trống còn lại để đẩy cụm live/mời/avatar sang mép phải
        flex: '1 1 auto',
        minWidth: 0
      }}>
        {!isEditingTitle ? (
          <Tooltip title={t('board.clickToEditTitle')}>
            <Chip
              sx={{
                ...MENU_STYLES,
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                // Mobile: tên board chiếm khoảng trống còn lại; desktop: co theo nội dung để các nút nằm sát nhau
                flex: { xs: '1 1 auto', sm: '0 1 auto' },
                // Chip căn giữa nội dung theo mặc định MUI → ép icon + tên dồn về lề trái
                justifyContent: 'flex-start',
                maxWidth: { sm: '320px' },
                minWidth: 0,
                // Mobile: bỏ đệm trái để icon + tên board thẳng hàng với viền cột đầu tiên (16px)
                pl: { xs: 0, sm: '5px' },
                pr: { xs: 1.25, sm: '5px' },
                '& .MuiChip-icon': { ml: { xs: 0, sm: '5px' } },
                '& .MuiChip-label': {
                  display: 'block',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  textAlign: 'left'
                },
                '&:hover, &:focus, &:active, &.MuiChip-clickable:hover, &.MuiChip-clickable:active': {
                  bgcolor: 'transparent'
                },
                '@media (hover: hover)': {
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.14)'
                  }
                }
              }}
              icon={<DashboardIcon sx={{ color: 'white !important', fontSize: '18px' }} />}
              label={board?.title || t('board.untitled')}
              clickable
              onClick={() => {
                setTitleValue(board?.title || '')
                setIsEditingTitle(true)
              }}
            />
          </Tooltip>
        ) : (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              height: 32,
              pl: { xs: 0, sm: 1 },
              pr: 1,
              borderRadius: '5px',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? '#22272b' : '#ffffff',
              boxShadow: '0 0 0 2px #0052cc'
            }}
          >
            <DashboardIcon sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#9fadbc' : '#0052cc', fontSize: 18 }} />
            <Box
              component="input"
              autoFocus
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onFocus={(e) => e.target.select()}
              onBlur={() => {
                setIsEditingTitle(false)
                if (titleValue.trim() && titleValue.trim() !== board?.title) {
                  handleUpdateBoardTitle(titleValue)
                } else {
                  setTitleValue(board?.title || '')
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.target.blur()
                } else if (e.key === 'Escape') {
                  setTitleValue(board?.title || '')
                  setIsEditingTitle(false)
                }
              }}
              sx={{
                border: 'none',
                outline: 'none',
                bgcolor: 'transparent',
                color: (theme) => theme.palette.mode === 'dark' ? '#b6c2cf' : '#172b4d',
                fontSize: '14px',
                fontWeight: 700,
                fontFamily: 'inherit',
                p: 0,
                m: 0,
                width: `${Math.max((titleValue || '').length * 8.5 + 20, 80)}px`,
                maxWidth: '320px'
              }}
            />
          </Box>
        )}

        <Box data-tour="board-tools" sx={{ display: { xs: 'none', sm: 'inline-flex' }, alignItems: 'center', gap: 0.5 }}>
          <Chip
            sx={{
              ...MENU_STYLES,
              display: 'inline-flex',
              ...(hasActiveFilter && {
                bgcolor: 'rgba(255, 255, 255, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.6)',
                fontWeight: 600
              })
            }}
            icon={<FilterIcon />}
            label={hasActiveFilter ? `${t('boardBar.filters')} (${activeFilterCount})` : t('boardBar.filters')}
            clickable
            onClick={handleOpenFilter}
          />

          <BoardCardFilterPopover
            anchorEl={filterAnchorEl}
            isOpen={isFilterOpen}
            onClose={handleCloseFilter}
            board={board}
          />

          {/* Nút Thay đổi Hình nền / Màu nền cho Bảng */}
          <Chip
            sx={{
              ...MENU_STYLES,
              display: 'inline-flex',
              ...(board?.background && {
                bgcolor: 'rgba(255, 255, 255, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.6)',
                fontWeight: 600
              })
            }}
            icon={<WallpaperOutlinedIcon />}
            label={t('boardBar.background')}
            clickable
            onClick={handleOpenBgPopover}
          />

          <ChangeBoardBackgroundPopover
            anchorEl={bgAnchorEl}
            isOpen={isBgOpen}
            onClose={handleCloseBgPopover}
            currentBackground={board?.background}
            onSelectBackground={handleSelectBackground}
            onUploadBackgroundFile={handleUploadBackgroundFile}
          />

          {/* Nút Mở Danh sách Lưu trữ (Archived Items) */}
          <Chip
            sx={{ ...MENU_STYLES, display: 'inline-flex' }}
            icon={<ArchiveOutlinedIcon />}
            label={t('boardBar.archived')}
            clickable
            onClick={() => setIsArchivedOpen(true)}
          />

          {/* Nút Xuất dữ liệu Bảng (Export Board JSON) */}
          <Chip
            sx={{ ...MENU_STYLES, display: 'inline-flex' }}
            icon={<FileDownloadOutlinedIcon />}
            label={t('boardBar.exportBoard')}
            clickable
            onClick={handleExportBoard}
          />
        </Box>

        <ArchivedItemsDrawer
          isOpen={isArchivedOpen}
          onClose={() => setIsArchivedOpen(false)}
          boardId={board?._id}
        />

        {/* Nút Đóng Bảng (Chỉ dành cho Owner) */}
        {isOwner && (
          <Chip
            sx={{
              ...MENU_STYLES,
              display: { xs: 'none', sm: 'inline-flex' },
              '&:hover': {
                bgcolor: 'error.main'
              }
            }}
            icon={<FolderOffOutlinedIcon />}
            label={t('boardBar.closeBoard')}
            clickable
            onClick={handleCloseBoard}
          />
        )}

        {/* Nút Rời Bảng (Dành cho Thành viên được mời) */}
        {isInvitedMember && (
          <Chip
            sx={{
              ...MENU_STYLES,
              display: { xs: 'none', sm: 'inline-flex' },
              '&:hover': {
                bgcolor: 'error.main'
              }
            }}
            icon={<ExitToAppIcon />}
            label={t('boardBar.leaveBoard')}
            clickable
            onClick={handleLeaveBoard}
          />
        )}

        {/* Trang Tùy chọn bảng toàn màn hình trên mobile (thay cho dropdown "⋯") */}
        <Dialog
          fullScreen
          open={isMoreOpen}
          onClose={() => setMoreAnchorEl(null)}
        >
          <Box sx={{
            minHeight: '100vh',
            '@supports (height: 100dvh)': { minHeight: '100dvh' },
            bgcolor: 'background.default',
            px: 2,
            pt: 'calc(16px + env(safe-area-inset-top, 0px))',
            pb: 'calc(24px + env(safe-area-inset-bottom, 0px))'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconButton
                onClick={() => setMoreAnchorEl(null)}
                aria-label={t('common.back', 'Back')}
                sx={{ width: 40, height: 40, borderRadius: '6px' }}
              >
                <ArrowBackRoundedIcon sx={{ color: '#2563eb' }} />
              </IconButton>
              <Typography variant="h6" sx={{ fontWeight: 700 }} noWrap>
                {board?.title || t('boardBar.options', 'Tùy chọn bảng')}
              </Typography>
            </Box>

            <Paper elevation={0} sx={{ borderRadius: '5px', border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <List disablePadding>
                <ListItemButton onClick={(e) => { setMoreAnchorEl(null); handleOpenFilter(e) }} sx={{ py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <ListItemIcon sx={{ color: '#0052cc', minWidth: 40 }}>
                    <FilterIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('boardBar.filters')} primaryTypographyProps={{ fontWeight: 500 }} />
                  <ChevronRightRoundedIcon color="action" />
                </ListItemButton>
                <ListItemButton onClick={handleOpenBgFromMore} sx={{ py: 1.5 }}>
                  <ListItemIcon sx={{ color: '#8b5cf6', minWidth: 40 }}>
                    <WallpaperOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('boardBar.background')} primaryTypographyProps={{ fontWeight: 500 }} />
                  <ChevronRightRoundedIcon color="action" />
                </ListItemButton>
                <ListItemButton onClick={handleOpenArchivedFromMore} divider sx={{ py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                  <ListItemIcon sx={{ color: '#f59e0b', minWidth: 40 }}>
                    <ArchiveOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('boardBar.archived')} primaryTypographyProps={{ fontWeight: 500 }} />
                  <ChevronRightRoundedIcon color="action" />
                </ListItemButton>
                <ListItemButton onClick={() => { setMoreAnchorEl(null); handleExportBoard() }} sx={{ py: 1.5 }}>
                  <ListItemIcon sx={{ color: '#0ea5e9', minWidth: 40 }}>
                    <FileDownloadOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('boardBar.exportBoard')} primaryTypographyProps={{ fontWeight: 500 }} />
                  <ChevronRightRoundedIcon color="action" />
                </ListItemButton>
                {isOwner && (
                  <ListItemButton onClick={() => { setMoreAnchorEl(null); handleCloseBoard() }} sx={{ py: 1.5, borderTop: '1px solid', borderColor: 'divider', color: 'error.main' }}>
                    <ListItemIcon sx={{ color: '#ef4444', minWidth: 40 }}>
                      <FolderOffOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={t('boardBar.closeBoard')} primaryTypographyProps={{ fontWeight: 600 }} />
                  </ListItemButton>
                )}
                {isInvitedMember && (
                  <ListItemButton onClick={() => { setMoreAnchorEl(null); handleLeaveBoard() }} sx={{ py: 1.5, borderTop: '1px solid', borderColor: 'divider', color: 'error.main' }}>
                    <ListItemIcon sx={{ color: '#ef4444', minWidth: 40 }}>
                      <ExitToAppIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={t('boardBar.leaveBoard')} primaryTypographyProps={{ fontWeight: 600 }} />
                  </ListItemButton>
                )}
              </List>
            </Paper>
          </Box>
        </Dialog>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1 }, flexShrink: 0 }}>
        {/* Live Active Viewers Indicator */}
        {onlineUsers.length > 0 && (
          <Tooltip title={t('boardBar.onlineOnBoard', { users: onlineUsers.map(u => u.displayName || u.email).join(', ') })}>
            <Chip
              size="small"
              icon={
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#22c55e',
                  boxShadow: '0 0 6px #22c55e',
                  ml: 0.5
                }} />
              }
              label={t('boardBar.liveCount', { count: onlineUsers.length })}
              sx={{
                bgcolor: 'rgba(34, 197, 94, 0.2)',
                color: '#bbf7d0',
                border: '1px solid rgba(74, 222, 128, 0.4)',
                fontWeight: 600,
                height: 28,
                cursor: 'pointer',
                display: { xs: 'none', sm: 'inline-flex' },
                '& .MuiChip-label': { px: 1, fontSize: '0.75rem' }
              }}
            />
          </Tooltip>
        )}

        {/* Mobile (xs): chỉ giữ Mời + ⋯ (Lọc thẻ đã chuyển vào menu ⋯) */}

        <Box sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
          <InviteBoardUser boardId={board?._id} board={board} iconOnly />
        </Box>

        {/* Desktop (sm+): nút mời thành viên - trước đây chỉ có trên mobile */}
        <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
          <InviteBoardUser boardId={board?._id} board={board} />
        </Box>

        {/* Mobile (xs): menu "⋯" gom các công cụ bị tràn thanh */}
        <Tooltip title={t('boardBar.more')}>
          <IconButton
            ref={moreBtnRef}
            onClick={(e) => setMoreAnchorEl(e.currentTarget)}
            aria-label={t('boardBar.more')}
            aria-haspopup="menu"
            sx={{
              display: { xs: 'inline-flex', sm: 'none' },
              color: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.15)',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
            }}
          >
            <MoreHorizIcon />
          </IconButton>
        </Tooltip>

        {/* handle user group */}
        <BoardUserGroup
          boardUsers={board?.FE_allUsers}
          onlineUsers={onlineUsers}
          boardId={board?._id}
          ownerIds={board?.ownerIds}
          isOwner={isOwner}
          excludeUserId={currentUser?._id}
        />
      </Box>
    </Box>
  )
}

export default BoardBar
