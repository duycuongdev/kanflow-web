import { useState, useEffect, useCallback, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AmbientBackdrop3D from '~/components/AmbientBackdrop3D/AmbientBackdrop3D'
import { motion, AnimatePresence } from 'framer-motion'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Collapse from '@mui/material/Collapse'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import LinearProgress from '@mui/material/LinearProgress'
import Divider from '@mui/material/Divider'
import Avatar from '@mui/material/Avatar'
import Slider from '@mui/material/Slider'
import { useTheme } from '@mui/material/styles'
import dayjs from 'dayjs'
import dayOfYearPlugin from 'dayjs/plugin/dayOfYear'

dayjs.extend(dayOfYearPlugin)

import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import StopRoundedIcon from '@mui/icons-material/StopRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import TimerRoundedIcon from '@mui/icons-material/TimerRounded'
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded'
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded'
import SkipPreviousRoundedIcon from '@mui/icons-material/SkipPreviousRounded'
import SkipNextRoundedIcon from '@mui/icons-material/SkipNextRounded'

const FOCUS_TRACKS = [
  { title: 'Lofi Coffee Shop', src: '/audio/alex-morgan-lofi-coffee-shop-568150.mp3' },
  { title: 'Lofi Study Rainy Night', src: '/audio/alex-morgan-lofi-study-rainy-night-568166.mp3' },
  { title: 'Lofi Study Session', src: '/audio/alex-morgan-lofi-study-session-568160.mp3' },
  { title: 'Study Lofi Music', src: '/audio/alex-morgan-study-lofi-music-548638.mp3' },
  { title: 'Ambient Lofi Study', src: '/audio/echoes_of_lumen-ambient-lofi-homework-study-586982.mp3' },
  { title: 'Good Night Cozy Chill', src: '/audio/fassounds-good-night-lofi-cozy-chill-music-160166.mp3' },
  { title: 'Lofi Open Window', src: '/audio/ornave-lofi-open-window-553420.mp3' },
  { title: 'Lofi Study Chill', src: '/audio/sub_clair-lofi-study-628178.mp3' },
  { title: 'Beautiful Lofi', src: '/audio/zephiramusic-beautiful-lofi-603162.mp3' },
  { title: 'Lofi Study Beats', src: '/audio/zephiramusic-lofi-study-581724.mp3' },
  { title: 'Tokyo Lofi', src: '/audio/zephiramusic-tokyo-lofi-604786.mp3' }
]

import AppBar from '~/components/AppBar/AppBar'
import { unlockFocusAudio } from '~/utils/focusAudio'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { updateCardInBoard } from '~/redux/activeBoard/activeBoardSlice'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import {
  TIMER_MODES,
  formatCountdown,
  formatDurationShort,
  selectFocusTimerState,
  selectFocusPlan,
  selectFocusTask,
  startFocusTimer,
  pauseFocusTimer,
  stopFocusSession,
  resetFocusTimer,
  switchTimerMode,
  setCustomMinutes,
  startFocusPlan,
  selectFocusQueue,
  addCardToQueue,
  removeCardFromQueue,
  completeCurrentCardAndNext,
  toggleQueueCardCompleted,
  selectCardFromQueue,
  clearTaskQueue
} from '~/redux/focusTimer/focusTimerSlice'
import { toast } from 'react-toastify'
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded'
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'

import Checkbox from '@mui/material/Checkbox'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { fetchBoardsAPI, fetchBoardDetailsAPI, getFocusStatsAPI, getFocusLeaderboardAPI, updateCardDetailsAPI } from '~/apis'
import { mapOrder } from '~/utils/sorts'

// Cache danh sách boards ở tầng module để tránh fetch lại mỗi lần component TaskCascade mount
let cachedBoards = null

/** Danh sách việc cần làm (Checklists) của thẻ với hộp kiểm hoàn thành và thanh tiến độ */
function CardChecklistPanel({
  checklists = [],
  onToggleItemDone,
  isGlassmorphic = false,
  collapsible = false,
  defaultExpanded = true,
  maxHeight = 220,
  renderFooter = null
}) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(defaultExpanded)

  const allItems = (checklists || []).flatMap(cl => (cl.items || []).map(it => ({ ...it, checklistId: cl._id || cl.title, checklistTitle: cl.title })))
  const totalItems = allItems.length
  const completedItems = allItems.filter(it => it.isDone).length
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

  if (totalItems === 0) return null

  return (
    <Box
      sx={{
        borderRadius: '5px',
        p: 1.5,
        border: '1px solid',
        ...(isGlassmorphic ? {
          bgcolor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
        } : {
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,82,204,0.03)',
          borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,82,204,0.12)'
        })
      }}
    >
      {/* Header với tiến độ */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{
            fontWeight: 700,
            fontSize: isGlassmorphic ? '0.85rem' : '0.9rem',
            color: isGlassmorphic ? 'rgba(255,255,255,0.95)' : 'text.primary'
          }}>
            📋 {t('focusPage.cardChecklists')}
          </Typography>
          <Chip
            size='small'
            label={`${completedItems}/${totalItems} (${progressPercent}%)`}
            sx={{
              height: 20,
              fontSize: '0.68rem',
              fontWeight: 700,
              ...(isGlassmorphic ? {
                bgcolor: progressPercent === 100 ? 'rgba(0,135,90,0.85)' : 'rgba(0,82,204,0.7)',
                color: '#fff'
              } : {
                bgcolor: progressPercent === 100 ? '#00875a' : '#0052cc',
                color: '#fff'
              })
            }}
          />
        </Box>
        {collapsible && (
          <IconButton
            size='small'
            onClick={() => setExpanded(!expanded)}
            sx={{ color: isGlassmorphic ? 'rgba(255,255,255,0.7)' : 'text.secondary', p: 0.25 }}
          >
            {expanded ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        )}
      </Box>

      {/* Thanh tiến độ */}
      <LinearProgress
        variant='determinate'
        value={progressPercent}
        sx={{
          height: 5,
          borderRadius: '5px',
          mb: expanded ? 1 : 0,
          bgcolor: isGlassmorphic ? 'rgba(255,255,255,0.12)' : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,82,204,0.1)',
          '& .MuiLinearProgress-bar': {
            borderRadius: '5px',
            bgcolor: progressPercent === 100 ? '#36b37e' : (isGlassmorphic ? '#4c9aff' : '#0052cc')
          }
        }}
      />

      {/* Danh sách các checklist items */}
      <Collapse in={expanded}>
        <Box sx={{
          maxHeight,
          overflowY: 'auto',
          pr: 0.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          '&::-webkit-scrollbar': { width: 5 },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: '5px',
            bgcolor: isGlassmorphic ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'
          }
        }}>
          {(checklists || []).map((cl) => {
            const clId = cl._id || cl.title
            return (
              <Box key={clId}>
                {checklists.length > 1 && (
                  <Typography sx={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: isGlassmorphic ? 'rgba(255,255,255,0.55)' : 'text.secondary',
                    mt: 0.5,
                    mb: 0.25
                  }}>
                    {cl.title}
                  </Typography>
                )}
                {(cl.items || []).map((it) => {
                  const itId = it._id || it.title
                  return (
                    <Box
                      key={itId}
                      onClick={() => onToggleItemDone && onToggleItemDone(clId, itId, !it.isDone)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 1,
                        py: 0.6,
                        borderRadius: '5px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        border: '1px solid',
                        ...(isGlassmorphic ? {
                          bgcolor: it.isDone ? 'rgba(0,135,90,0.22)' : 'rgba(255,255,255,0.04)',
                          borderColor: it.isDone ? 'rgba(54,179,126,0.35)' : 'rgba(255,255,255,0.06)',
                          '&:hover': {
                            bgcolor: it.isDone ? 'rgba(0,135,90,0.3)' : 'rgba(255,255,255,0.08)'
                          }
                        } : {
                          bgcolor: (theme) => it.isDone
                            ? (theme.palette.mode === 'dark' ? 'rgba(0,135,90,0.12)' : 'rgba(0,135,90,0.07)')
                            : (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'),
                          borderColor: it.isDone ? 'rgba(0,135,90,0.3)' : 'transparent',
                          '&:hover': {
                            bgcolor: (theme) => it.isDone
                              ? (theme.palette.mode === 'dark' ? 'rgba(0,135,90,0.16)' : 'rgba(0,135,90,0.1)')
                              : (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)')
                          }
                        })
                      }}
                    >
                      <Checkbox
                        checked={Boolean(it.isDone)}
                        size='small'
                        onChange={(e) => {
                          e.stopPropagation()
                          onToggleItemDone && onToggleItemDone(clId, itId, e.target.checked)
                        }}
                        sx={{
                          p: 0,
                          color: isGlassmorphic ? 'rgba(255,255,255,0.45)' : '#00875a',
                          '&.Mui-checked': { color: '#36b37e' }
                        }}
                      />
                      <Typography
                        sx={{
                          flex: 1,
                          fontSize: '0.82rem',
                          fontWeight: it.isDone ? 500 : 600,
                          textDecoration: it.isDone ? 'line-through' : 'none',
                          color: isGlassmorphic
                            ? (it.isDone ? 'rgba(255,255,255,0.45)' : '#fff')
                            : (it.isDone ? 'text.disabled' : 'text.primary'),
                          lineHeight: 1.35,
                          userSelect: 'none'
                        }}
                      >
                        {it.title}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>
            )
          })}
        </Box>
      </Collapse>
      {renderFooter && (
        <Box sx={{
          mt: 1,
          pt: 1,
          borderTop: isGlassmorphic ? '1px solid rgba(255,255,255,0.12)' : '1px solid divider',
          display: 'flex',
          justifyContent: 'center'
        }}>
          {renderFooter}
        </Box>
      )}
    </Box>
  )
}

/** Cascade chọn nhiệm vụ: Bảng → Card → Checklist → Item (tái dùng pattern của Schedule popover) */
// eslint-disable-next-line no-unused-vars
function TaskCascade({ onChainChange, initialTask, onClearTask, onActiveCardChange, activeCardChecklists, onToggleChecklistItem }) {
  const { t } = useTranslation()
  const [boards, setBoards] = useState(() => cachedBoards || [])
  const [boardId, setBoardId] = useState(() => initialTask?.boardId || '')
  const [cardId, setCardId] = useState(() => initialTask?.cardId || '')
  const [checklistId, setChecklistId] = useState(() => initialTask?.checklistId || '')
  const [itemId, setItemId] = useState(() => initialTask?.checklistItemId || '')
  const [cardOptions, setCardOptions] = useState([])
  const [loadingBoard, setLoadingBoard] = useState(false)
  // false = đã chọn xong nhiệm vụ (thu gọn chỉ hiện nhiệm vụ); true = đang mở lại các ô chọn
  const [editingAttach, setEditingAttach] = useState(false)
  const [, setSavingComplete] = useState(false)

  // Đồng bộ khi initialTask từ bên ngoài thay đổi (ví dụ khi user bấm "Tập trung" từ thẻ khác hoặc lịch)
  useEffect(() => {
    if (initialTask?.cardId) {
      if (initialTask.boardId) setBoardId(initialTask.boardId)
      setCardId(initialTask.cardId)
      setChecklistId(initialTask.checklistId || '')
      setItemId(initialTask.checklistItemId || '')
      setEditingAttach(false)
    } else if (initialTask === null) {
      setBoardId('')
      setCardId('')
      setChecklistId('')
      setItemId('')
      setEditingAttach(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTask?.cardId, initialTask?.boardId, initialTask?.checklistId, initialTask?.checklistItemId])

  const selectedCardLocal = cardOptions.find((c) => c._id === cardId)
  const selectedChecklistLocal = selectedCardLocal?.checklists?.find((cl) => (cl._id || cl.title) === checklistId)
  const selectedItemLocal = selectedChecklistLocal?.items?.find((it) => (it._id || it.title) === itemId)
    || (selectedCardLocal?.checklists || []).flatMap(cl => cl.items || []).find((it) => (it._id || it.title) === itemId)

  // Thu gọn cascade khi đã có cardId (trừ khi user bấm "Đổi nhiệm vụ")
  const cascadeCollapsed = Boolean(cardId) && !editingAttach

  const boardTitleDisplay = boards.find((b) => b._id === boardId)?.title || initialTask?.boardTitle || ''
  const cardTitleDisplay = selectedCardLocal?.title || initialTask?.cardTitle || initialTask?.title || ''
  const checklistTitleDisplay = selectedChecklistLocal?.title || initialTask?.checklistTitle || ''
  const itemTitleDisplay = selectedItemLocal?.title || initialTask?.itemTitle || ''

  /**
   * Đánh dấu hoàn thành/xóa hoàn thành của item checklist được chọn.
   * Cập nhật cả card (PUT /v1/cards) => board của card đồng bộ theo (socket BE_BOARD_UPDATED)
   */
  const handleToggleItemDone = async (checked) => {
    if (!selectedCardLocal || !selectedItemLocal) return
    setSavingComplete(true)
    try {
      const parentCl = selectedChecklistLocal || selectedCardLocal.checklists?.find(cl => cl.items?.some(it => (it._id || it.title) === (selectedItemLocal._id || selectedItemLocal.title)))
      if (!parentCl) return

      const newChecklists = selectedCardLocal.checklists.map((cl) =>
        (cl._id || cl.title) === (parentCl._id || parentCl.title)
          ? {
            ...cl,
            items: cl.items.map((it) =>
              (it._id || it.title) === (selectedItemLocal._id || selectedItemLocal.title)
                ? { ...it, isDone: checked }
                : it
            )
          }
          : cl
      )
      await updateCardDetailsAPI(selectedCardLocal._id, { checklists: newChecklists })
      // Cập nhật local để checkbox + preview phản ánh ngay
      setCardOptions((prev) => prev.map((c) => (c._id === selectedCardLocal._id ? { ...c, checklists: newChecklists } : c)))
    } catch {
      // lỗi đã toast ở interceptor
    } finally {
      setSavingComplete(false)
    }
  }

  useEffect(() => {
    if (cachedBoards && cachedBoards.length > 0) {
      setBoards(cachedBoards)
      return
    }
    fetchBoardsAPI('?page=1&itemsPerPage=100')
      .then((data) => {
        const list = data.boards || []
        cachedBoards = list
        setBoards(list)
      })
      .catch(() => { /* lỗi đã toast ở interceptor */ })
  }, [])

  useEffect(() => {
    if (!boardId) {
      setCardOptions([])
      return
    }
    let cancelled = false
    setLoadingBoard(true)
    fetchBoardDetailsAPI(boardId)
      .then((boardDetails) => {
        if (cancelled) return
        // Sắp xếp column theo board.columnOrderIds và card theo column.cardOrderIds chuẩn theo Board
        const orderedColumns = mapOrder(boardDetails.columns || [], boardDetails.columnOrderIds || [], '_id')
        const cards = orderedColumns.flatMap((column) => {
          const orderedCards = mapOrder(column.cards || [], column.cardOrderIds || [], '_id')
          return orderedCards.map((c) => ({ ...c, columnTitle: column.title }))
        })
        setCardOptions(cards)

        const targetCardId = cardId || initialTask?.cardId
        const matchedCard = cards.find((c) => c._id === targetCardId)

        if (matchedCard) {
          if (cardId !== matchedCard._id) {
            setCardId(matchedCard._id)
          }
          if (onActiveCardChange) {
            onActiveCardChange(matchedCard)
          }
          const targetClId = checklistId || initialTask?.checklistId
          const matchedCl = matchedCard.checklists?.find((cl) => (cl._id || cl.title) === targetClId)
          if (matchedCl && checklistId !== (matchedCl._id || matchedCl.title)) {
            setChecklistId(matchedCl._id || matchedCl.title)
          }
          const targetItemId = itemId || initialTask?.checklistItemId
          const matchedItem = (matchedCl?.items || (matchedCard.checklists || []).flatMap(cl => cl.items || [])).find((it) => (it._id || it.title) === targetItemId)
          if (matchedItem && itemId !== (matchedItem._id || matchedItem.title)) {
            setItemId(matchedItem._id || matchedItem.title)
          }
        } else if (!editingAttach && !targetCardId) {
          onChainChange({ boardId, boardTitle: boardDetails.title, cardId: null, cardTitle: null, checklistId: null, checklistTitle: null, checklistItemId: null, itemTitle: null })
          setCardId('')
          setChecklistId('')
          setItemId('')
          if (onActiveCardChange) onActiveCardChange(null)
        }
      })
      .catch(() => { /* lỗi đã toast ở interceptor */ })
      .finally(() => { if (!cancelled) setLoadingBoard(false) })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId])

  const selectedCard = cardOptions.find((c) => c._id === cardId)
  const selectedChecklist = selectedCard?.checklists?.find((cl) => (cl._id || cl.title) === checklistId)

  const handleCard = (value) => {
    setCardId(value)
    setChecklistId('')
    setItemId('')
    const card = cardOptions.find((c) => c._id === value)
    const board = boards.find((b) => b._id === boardId)
    if (onActiveCardChange) onActiveCardChange(card || null)
    onChainChange({
      boardId,
      boardTitle: board?.title || boardTitleDisplay || null,
      cardId: value || null,
      cardTitle: card?.title || null,
      checklistId: null,
      checklistTitle: null,
      checklistItemId: null,
      itemTitle: null
    })
    if (value) setEditingAttach(false)
  }

  const handleChecklist = (value) => {
    setChecklistId(value)
    setItemId('')
    const checklist = selectedCard?.checklists?.find((cl) => (cl._id || cl.title) === value)
    const board = boards.find((b) => b._id === boardId)
    onChainChange({
      boardId,
      boardTitle: board?.title || boardTitleDisplay || null,
      cardId,
      cardTitle: selectedCard?.title || cardTitleDisplay || null,
      checklistId: value || null,
      checklistTitle: checklist?.title || null,
      checklistItemId: null,
      itemTitle: null
    })
  }

  const handleItem = (value) => {
    setItemId(value)
    const targetCl = selectedChecklist || selectedCard?.checklists?.find((cl) => cl.items?.some((it) => (it._id || it.title) === value))
    const item = targetCl?.items?.find((it) => (it._id || it.title) === value)
    const board = boards.find((b) => b._id === boardId)
    onChainChange({
      boardId,
      boardTitle: board?.title || boardTitleDisplay || null,
      cardId,
      cardTitle: selectedCard?.title || cardTitleDisplay || null,
      checklistId: targetCl?._id || targetCl?.title || checklistId || null,
      checklistTitle: targetCl?.title || null,
      checklistItemId: value || null,
      itemTitle: item?.title || null
    })
    if (value) setEditingAttach(false)
  }

  const handleClear = () => {
    setBoardId('')
    setCardId('')
    setChecklistId('')
    setItemId('')
    setEditingAttach(false)
    if (onActiveCardChange) onActiveCardChange(null)
    if (onClearTask) onClearTask()
    onChainChange({ boardId: null, boardTitle: null, cardId: null, cardTitle: null, checklistId: null, checklistTitle: null, checklistItemId: null, itemTitle: null })
  }

  return (
    <Box>
      {!cascadeCollapsed && (
        <Select
          fullWidth
          size='small'
          displayEmpty
          value={boardId}
          onChange={(e) => setBoardId(e.target.value)}
          sx={{ mb: 1, borderRadius: '5px' }}
          MenuProps={{ PaperProps: { sx: { maxHeight: 260, mt: 0.5, borderRadius: '5px', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.1)' } } }}
          renderValue={(value) => {
            if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>{t('schedule.selectBoard')}</Typography>
            const board = boards.find((b) => b._id === value)
            return board?.title || value
          }}
        >
          {boards.map((board) => (
            <MenuItem key={board._id} value={board._id}>{board.title}</MenuItem>
          ))}
          {boards.length === 0 && (
            <MenuItem disabled value=''>
              <Typography sx={{ fontSize: '0.85rem' }}>{t('schedule.noBoards')}</Typography>
            </MenuItem>
          )}
        </Select>
      )}

      {(editingAttach || !cardId) && boardId && (
        <Select
          fullWidth
          size='small'
          displayEmpty
          value={cardId}
          onChange={(e) => handleCard(e.target.value)}
          sx={{ mb: 1, borderRadius: '5px' }}
          MenuProps={{ PaperProps: { sx: { maxHeight: 260, mt: 0.5, borderRadius: '5px', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.1)' } } }}
          renderValue={(value) => {
            if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>{t('schedule.selectCard')}</Typography>
            const card = cardOptions.find((c) => c._id === value)
            return card?.title || value
          }}
        >
          <MenuItem value=''>
            <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>{t('schedule.noCard')}</Typography>
          </MenuItem>
          {cardOptions.map((card) => (
            <MenuItem key={card._id} value={card._id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, overflow: 'hidden' }}>
                {card.columnTitle && (
                  <Chip
                    size='small'
                    label={card.columnTitle}
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
                    }}
                  />
                )}
                <Typography sx={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 240 }}>
                  {card.title}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      )}

      {cardId && !cascadeCollapsed && selectedCard?.checklists?.length > 0 && (
        <Select
          fullWidth
          size='small'
          displayEmpty
          value={checklistId}
          onChange={(e) => handleChecklist(e.target.value)}
          sx={{ mb: 1, borderRadius: '5px' }}
          MenuProps={{ PaperProps: { sx: { maxHeight: 260, mt: 0.5, borderRadius: '5px', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.1)' } } }}
          renderValue={(value) => {
            if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>{t('schedule.selectChecklist')}</Typography>
            const checklist = selectedCard.checklists.find((cl) => (cl._id || cl.title) === value)
            return checklist?.title || value
          }}
        >
          <MenuItem value=''>
            <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>{t('schedule.noChecklist')}</Typography>
          </MenuItem>
          {selectedCard.checklists.map((checklist) => (
            <MenuItem key={checklist._id || checklist.title} value={checklist._id || checklist.title}>
              <Typography sx={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 280 }}>
                {checklist.title}
              </Typography>
            </MenuItem>
          ))}
        </Select>
      )}

      {checklistId && !cascadeCollapsed && selectedChecklist?.items?.length > 0 && (
        <Select
          fullWidth
          size='small'
          displayEmpty
          value={itemId}
          onChange={(e) => handleItem(e.target.value)}
          MenuProps={{ PaperProps: { sx: { maxHeight: 260 } } }}
          renderValue={(value) => {
            if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>{t('schedule.selectItem')}</Typography>
            const item = selectedChecklist.items.find((it) => (it._id || it.title) === value)
            return item?.title || value
          }}
        >
          <MenuItem value=''>
            <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>{t('schedule.noItem')}</Typography>
          </MenuItem>
          {selectedChecklist.items.map((item) => (
            <MenuItem key={item._id || item.title} value={item._id || item.title}>
              <Typography sx={{
                fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 280,
                textDecoration: item.isDone ? 'line-through' : 'none',
                color: item.isDone ? 'text.disabled' : 'text.primary'
              }}>
                {item.title}
              </Typography>
            </MenuItem>
          ))}
        </Select>
      )}

      {/* Đã chọn xong nhiệm vụ: thu gọn chỉ hiện chuỗi đã chọn + nút đổi */}
      {cascadeCollapsed && cardId && (
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap',
          bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,82,204,0.05)',
          border: '1px solid', borderColor: 'divider',
          borderRadius: '5px', p: 1.25, mb: 1.25
        }}>
          {boardTitleDisplay && <Chip size='small' label={`🗂 ${boardTitleDisplay}`} sx={{ height: 22, fontSize: '0.7rem' }} />}
          {cardTitleDisplay && <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>›</Typography>}
          {cardTitleDisplay && <Chip size='small' label={`🎯 ${cardTitleDisplay}`} sx={{ height: 22, fontSize: '0.7rem' }} />}
          {checklistTitleDisplay && <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>›</Typography>}
          {checklistTitleDisplay && <Chip size='small' label={`☑ ${checklistTitleDisplay}`} sx={{ height: 22, fontSize: '0.7rem' }} />}
          {itemTitleDisplay && <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>›</Typography>}
          {itemTitleDisplay && <Chip size='small' label={`📌 ${itemTitleDisplay}`} sx={{ height: 22, fontSize: '0.7rem', bgcolor: 'rgba(0,82,204,0.12)' }} />}
          <Box sx={{ flex: 1 }} />
          <Button
            size='small'
            variant='text'
            startIcon={<EditRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={() => setEditingAttach(true)}
            sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, minWidth: 0, px: 0.75 }}
          >
            {t('schedule.changeTask')}
          </Button>
          <IconButton
            size='small'
            onClick={handleClear}
            title={t('schedule.clearTask') || 'Gỡ nhiệm vụ'}
            sx={{ p: 0.25, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      )}

      {/* Danh sách toàn bộ việc cần làm (Checklists) của thẻ */}
      {cascadeCollapsed && cardId && (
        <Box sx={{ mt: 1.25 }}>
          <CardChecklistPanel
            checklists={activeCardChecklists?.length > 0 ? activeCardChecklists : (selectedCardLocal?.checklists || [])}
            onToggleItemDone={onToggleChecklistItem || handleToggleItemDone}
            collapsible
            defaultExpanded
            maxHeight={240}
          />
        </Box>
      )}

      {loadingBoard && <LinearProgress sx={{ mt: 1 }} />}
    </Box>
  )
}


/**
 * Khu vực Quản lý Hàng đợi Thẻ Tập Trung (Focus Queue)
 * Cho phép chọn nhiều thẻ từ các bảng, theo dõi tiến độ, đánh dấu xong và tự động chuyển thẻ tiếp theo
 */
function FocusQueueSection({
  taskQueue = [],
  activeTask,
  activeCardData,
  onToggleChecklistItem,
  onCompleteActiveCard,
  onSelectCard,
  onRemoveCard,
  onClearQueue,
  onAddCard
}) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const [boards, setBoards] = useState(() => cachedBoards || [])
  const [selectedBoardId, setSelectedBoardId] = useState('')
  const [selectedCardId, setSelectedCardId] = useState('')
  const [cardOptions, setCardOptions] = useState([])
  const [loadingCards, setLoadingCards] = useState(false)
  const [showAddDrawer, setShowAddDrawer] = useState(() => taskQueue.length === 0)

  useEffect(() => {
    if (cachedBoards && cachedBoards.length > 0) {
      setBoards(cachedBoards)
      return
    }
    fetchBoardsAPI('?page=1&itemsPerPage=100')
      .then((data) => {
        const list = data.boards || []
        cachedBoards = list
        setBoards(list)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!selectedBoardId) {
      setCardOptions([])
      setSelectedCardId('')
      return
    }
    let cancelled = false
    setLoadingCards(true)
    fetchBoardDetailsAPI(selectedBoardId)
      .then((boardDetails) => {
        if (cancelled) return
        const orderedColumns = mapOrder(boardDetails.columns || [], boardDetails.columnOrderIds || [], '_id')
        const cards = orderedColumns.flatMap((column) => {
          const orderedCards = mapOrder(column.cards || [], column.cardOrderIds || [], '_id')
          return orderedCards.map((c) => ({ ...c, columnTitle: column.title }))
        })
        setCardOptions(cards)
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingCards(false) })
    return () => { cancelled = true }
  }, [selectedBoardId])

  const handleAddCurrentSelected = () => {
    if (!selectedCardId || !selectedBoardId) return
    const card = cardOptions.find((c) => c._id === selectedCardId)
    const board = boards.find((b) => b._id === selectedBoardId)
    if (!card) return
    onAddCard({
      cardId: card._id,
      boardId: selectedBoardId,
      cardTitle: card.title,
      boardTitle: board?.title || ''
    })
    setSelectedCardId('')
    if (taskQueue.length > 0) {
      setShowAddDrawer(false)
    }
  }

  const completedCount = taskQueue.filter((t) => t.isCompleted).length
  const totalCount = taskQueue.length
  const allCompleted = totalCount > 0 && completedCount === totalCount

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header Hàng đợi tập trung */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PlaylistAddCheckRoundedIcon sx={{ color: '#0052cc', fontSize: 24 }} />
          <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
            {t('focusPage.focusQueue')}
          </Typography>
          {totalCount > 0 && (
            <Chip
              size='small'
              label={`${completedCount}/${totalCount} ${t('focusPage.completed').toLowerCase()}`}
              sx={{
                height: 22,
                fontSize: '0.72rem',
                fontWeight: 700,
                bgcolor: allCompleted ? 'rgba(0,135,90,0.15)' : 'rgba(0,82,204,0.12)',
                color: allCompleted ? '#00875a' : '#0052cc'
              }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            size='small'
            variant={showAddDrawer ? 'outlined' : 'contained'}
            startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={() => setShowAddDrawer((prev) => !prev)}
            sx={{
              textTransform: 'none',
              fontSize: '0.8rem',
              fontWeight: 600,
              borderRadius: '5px',
              py: 0.5,
              px: 1.5
            }}
          >
            {showAddDrawer && totalCount > 0 ? (t('common.close') || 'Đóng') : t('focusPage.addCardToQueue')}
          </Button>
          {totalCount > 0 && (
            <Tooltip title={t('schedule.clearTask') || 'Xóa tất cả'}>
              <IconButton size='small' onClick={onClearQueue} sx={{ color: 'text.secondary', p: 0.6, '&:hover': { color: 'error.main' } }}>
                <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Form thêm thẻ vào hàng đợi */}
      <Collapse in={showAddDrawer || totalCount === 0}>
        <Paper
          variant='outlined'
          sx={{
            p: 2,
            mb: 2,
            borderRadius: '5px',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,82,204,0.02)',
            borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,82,204,0.15)'
          }}
        >
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1 }}>
            {t('focusPage.selectCardPrompt')}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}>
            <Select
              size='small'
              displayEmpty
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
              MenuProps={{ PaperProps: { sx: { maxHeight: 260 } } }}
              sx={{ flex: 1, minWidth: { xs: '100%', sm: 0 } }}
              renderValue={(value) => {
                if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('schedule.selectBoard')}</Typography>
                const b = boards.find((item) => item._id === value)
                return b?.title || value
              }}
            >
              {boards.map((b) => (
                <MenuItem key={b._id} value={b._id}>{b.title}</MenuItem>
              ))}
              {boards.length === 0 && (
                <MenuItem disabled value=''>
                  <Typography sx={{ fontSize: '0.85rem' }}>{t('schedule.noBoards')}</Typography>
                </MenuItem>
              )}
            </Select>

            {selectedBoardId && (
              <Select
                size='small'
                displayEmpty
                value={selectedCardId}
                onChange={(e) => setSelectedCardId(e.target.value)}
                MenuProps={{ PaperProps: { sx: { maxHeight: 260 } } }}
                sx={{ flex: 1, minWidth: { xs: '100%', sm: 0 } }}
                renderValue={(value) => {
                  if (!value) return <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('schedule.selectCard')}</Typography>
                  const c = cardOptions.find((item) => item._id === value)
                  return c?.title || value
                }}
              >
                <MenuItem value=''>
                  <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>{t('schedule.noCard')}</Typography>
                </MenuItem>
                {cardOptions.map((c) => {
                  const alreadyInQueue = taskQueue.some((item) => item.cardId === c._id)
                  return (
                    <MenuItem key={c._id} value={c._id} disabled={alreadyInQueue}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, overflow: 'hidden' }}>
                        {c.columnTitle && (
                          <Chip
                            size='small'
                            label={c.columnTitle}
                            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600 }}
                          />
                        )}
                        <Typography sx={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 260 }}>
                          {c.title}
                        </Typography>
                        {alreadyInQueue && (
                          <Chip size='small' label='✓ Đã thêm' sx={{ height: 18, fontSize: '0.6rem', ml: 'auto' }} />
                        )}
                      </Box>
                    </MenuItem>
                  )
                })}
              </Select>
            )}

            {selectedBoardId && selectedCardId && (
              <Button
                variant='contained'
                size='small'
                startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />}
                onClick={handleAddCurrentSelected}
                sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem', height: 38, px: 2, flexShrink: 0 }}
              >
                {t('focusPage.addSelectedCard')}
              </Button>
            )}
          </Box>
          {loadingCards && <LinearProgress sx={{ mt: 1 }} />}
        </Paper>
      </Collapse>

      {/* Khi tất cả thẻ trong hàng đợi đã hoàn thành */}
      {allCompleted && !showAddDrawer && (
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 2,
            borderRadius: '5px',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,135,90,0.12)' : 'rgba(0,135,90,0.08)',
            border: '1px solid',
            borderColor: 'rgba(54,179,126,0.4)',
            textAlign: 'center'
          }}
        >
          <Typography sx={{ fontWeight: 700, color: '#00875a', fontSize: '1rem', mb: 0.5 }}>
            {t('focusPage.allQueueCompleted')}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
            {t('focusPage.allQueueCompletedSub')}
          </Typography>
          <Button
            size='small'
            variant='contained'
            startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={() => setShowAddDrawer(true)}
            sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#00875a', '&:hover': { bgcolor: '#006644' }, borderRadius: '5px', px: 2 }}
          >
            {t('focusPage.addCardToQueue')}
          </Button>
        </Paper>
      )}

      {/* Thẻ đang Active (Đang tập trung làm) */}
      {activeCardData && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: '5px',
            border: '1.5px solid',
            borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,82,204,0.4)' : '#0052cc',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,82,204,0.08)' : 'rgba(0,82,204,0.03)',
            boxShadow: '0 4px 16px rgba(0,82,204,0.08)'
          }}
        >
          {/* Header thẻ đang làm */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
              <Chip
                size='small'
                icon={<PlayArrowRoundedIcon sx={{ fontSize: '15px !important', color: '#fff !important' }} />}
                label={t('focusPage.activeCardLabel')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  bgcolor: '#0052cc',
                  color: '#fff'
                }}
              />
              {activeTask?.boardTitle && (
                <Chip
                  size='small'
                  label={`🗂 ${activeTask.boardTitle}`}
                  sx={{ height: 24, fontSize: '0.75rem', fontWeight: 600 }}
                />
              )}
            </Box>
            <Button
              size='small'
              variant='outlined'
              color='success'
              startIcon={<CheckCircleRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={onCompleteActiveCard}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.82rem',
                borderRadius: '5px',
                px: 1.5,
                py: 0.5,
                color: '#00875a',
                borderColor: 'rgba(0, 135, 90, 0.38)',
                bgcolor: 'rgba(0, 135, 90, 0.08)',
                boxShadow: 'none',
                '&:hover': { bgcolor: 'rgba(0, 135, 90, 0.16)', borderColor: '#00875a' }
              }}
            >
              {taskQueue.length > 1 && taskQueue.filter(t => !t.isCompleted).length > 1
                ? t('focusPage.markDoneAndNext')
                : t('focusPage.completeCard')}
            </Button>
          </Box>

          <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', mb: 1.5, color: 'text.primary' }}>
            🎯 {activeCardData.title}
          </Typography>

          {/* Checklist tương tác của thẻ */}
          <CardChecklistPanel
            checklists={activeCardData.checklists || []}
            onToggleItemDone={onToggleChecklistItem}
            collapsible
            defaultExpanded
            maxHeight={320}
          />
        </Paper>
      )}

      {/* Danh sách các thẻ trong hàng đợi */}
      {totalCount > 0 && (
        <Box sx={{ mb: 1 }}>
          <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', mb: 1 }}>
            📋 {t('focusPage.upNext')} ({totalCount})
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {taskQueue.map((item, idx) => {
              const isActive = activeTask?.cardId === item.cardId
              return (
                <Paper
                  key={item.cardId || idx}
                  elevation={0}
                  onClick={() => !item.isCompleted && onSelectCard(item.cardId)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.2,
                    px: 1.5,
                    borderRadius: '5px',
                    cursor: item.isCompleted ? 'default' : 'pointer',
                    border: '1px solid',
                    borderColor: isActive
                      ? '#0052cc'
                      : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    bgcolor: isActive
                      ? (theme) => theme.palette.mode === 'dark' ? 'rgba(0,82,204,0.12)' : 'rgba(0,82,204,0.05)'
                      : (item.isCompleted
                        ? (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'
                        : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#fff'),
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: isActive ? '#0052cc' : 'primary.main',
                      bgcolor: isActive ? undefined : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,82,204,0.02)'
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
                    <IconButton
                      size='small'
                      onClick={(e) => {
                        e.stopPropagation()
                        dispatch(toggleQueueCardCompleted(item.cardId))
                      }}
                      sx={{ p: 0.25 }}
                    >
                      {item.isCompleted ? (
                        <CheckCircleRoundedIcon sx={{ fontSize: 20, color: '#00875a' }} />
                      ) : isActive ? (
                        <RadioButtonCheckedRoundedIcon sx={{ fontSize: 20, color: '#0052cc' }} />
                      ) : (
                        <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
                      )}
                    </IconButton>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography
                          sx={{
                            fontSize: '0.9rem',
                            fontWeight: isActive ? 700 : 500,
                            textDecoration: item.isCompleted ? 'line-through' : 'none',
                            color: item.isCompleted ? 'text.disabled' : (isActive ? 'primary.main' : 'text.primary'),
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {idx + 1}. {item.cardTitle}
                        </Typography>
                        {isActive && (
                          <Chip size='small' label={t('focusPage.inProgress')} sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(0,82,204,0.15)', color: '#0052cc' }} />
                        )}
                        {item.isCompleted && (
                          <Chip size='small' label={t('focusPage.completed')} sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(0,135,90,0.15)', color: '#00875a' }} />
                        )}
                      </Box>
                      {item.boardTitle && (
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                          🗂 {item.boardTitle}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ml: 1 }}>
                    {!isActive && !item.isCompleted && (
                      <Tooltip title={t('focusPage.switchCard')}>
                        <Button
                          size='small'
                          variant='outlined'
                          startIcon={<SwapHorizRoundedIcon sx={{ fontSize: 16 }} />}
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectCard(item.cardId)
                          }}
                          sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, py: 0.2, px: 1, borderRadius: '5px' }}
                        >
                          {t('focusPage.switchCard')}
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip title={t('focusPage.removeFromQueue')}>
                      <IconButton
                        size='small'
                        onClick={(e) => {
                          e.stopPropagation()
                          onRemoveCard(item.cardId)
                        }}
                        sx={{ p: 0.6, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                      >
                        <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Paper>
              )
            })}
          </Box>
        </Box>
      )}
    </Box>
  )
}

const RANK_MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }

/**
 * Chế độ TOÀN MÀN HÌNH: hiện khi timer đang chạy / đang nghỉ / tạm dừng giữa chừng.
 * Chỉ thoát khi bấm Dừng (hoặc chuỗi hoàn thành tự nhiên).
 */
function FocusFullscreen({
  timerState,
  plan,
  focusTask,
  taskQueue = [],
  onCompleteActiveCard,
  remainingMs,
  modeConfig,
  progress,
  cardChecklists = [],
  onToggleChecklistItem,
  musicBar,
  soundPlaying = false
}) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const ringSize = 200
  const ringStroke = 10
  const ringRadius = (ringSize - ringStroke) / 2
  const ringCircumference = 2 * Math.PI * ringRadius

  const hasChecklists = (cardChecklists || []).length > 0
  const isBreak = timerState.mode !== 'focus'
  const phaseLabel = plan.active
    ? (isBreak
      ? t(`focusTimer.mode.${modeConfig.label}`)
      : t('focusPage.roundOf', { round: plan.round, repeats: plan.repeats }))
    : t(`focusTimer.mode.${modeConfig.label}`)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1300 }}
    >
      <Box sx={{
        position: 'absolute', inset: 0,
        background: (themeBg) => themeBg.palette.mode === 'dark'
          ? 'radial-gradient(circle at 50% 25%, #1e3a8a 0%, #0f172a 60%)'
          : 'radial-gradient(circle at 50% 25%, #1e3a8a 0%, #0b1220 60%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 2,
        overflowY: 'auto',
        p: 2,
        py: { xs: 2.5, sm: 3.5 }
      }}>
        {/* Nền hạt sáng 3D nhẹ nhàng */}
        <AmbientBackdrop3D mode='focus' />
        {/* Chip vòng lặp */}
        {plan.active && (
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', justifyContent: 'center', px: 2 }}>
            {Array.from({ length: plan.repeats }, (_, i) => {
              const roundNo = i + 1
              const done = plan.phase === 'focus' ? roundNo < plan.round : roundNo <= plan.round - 1
              const current = roundNo === plan.round
              return (
                <Chip
                  key={roundNo}
                  size='small'
                  label={t('focusPage.roundChip', { n: roundNo })}
                  sx={{
                    fontWeight: 700,
                    ...(done ? { bgcolor: 'rgba(0,135,90,0.85)', color: '#fff' } : {}),
                    ...(current && !isBreak ? { bgcolor: '#0052cc', color: '#fff' } : {}),
                    ...(current && isBreak ? { bgcolor: '#6554c0', color: '#fff' } : {}),
                    ...(done || current ? {} : { bgcolor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.6)' })
                  }}
                />
              )
            })}
          </Box>
        )}

        {/* Bố cục 3 cột cân đối trên desktop (nhạc trái, đồng hồ giữa, task phải), xếp dọc trên mobile */}
        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'center', md: 'flex-start' },
          justifyContent: 'center',
          gap: { xs: 2.5, md: 8, lg: 10 },
          width: '100%',
          maxWidth: 1360,
          zIndex: 2
        }}>
          {/* Cột trái: Nhạc Lofi + nốt nhạc rơi bên dưới */}
          <Box sx={{ flex: 1, width: '100%', pt: { md: 4 }, display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', md: 'flex-end' }, order: { xs: 3, md: 1 } }}>
            {musicBar}
            {soundPlaying && (
              <Box sx={{ position: 'relative', width: 'min(100%, 340px)', height: 150, overflow: 'hidden', pointerEvents: 'none' }}>
                {['♪', '♫', '♬', '♩', '♪'].map((note, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ y: 0, x: 24 + idx * 62, opacity: 0 }}
                    animate={{
                      y: 140,
                      x: [24 + idx * 62, 34 + idx * 62, 18 + idx * 62],
                      opacity: [0, 0.75, 0.55, 0],
                      rotate: [0, 14, -14, 0]
                    }}
                    transition={{
                      duration: 3.2 + (idx % 3) * 0.8,
                      repeat: Infinity,
                      delay: idx * 0.55,
                      ease: 'linear'
                    }}
                    style={{
                      position: 'absolute',
                      top: 4,
                      fontSize: idx % 2 === 0 ? '18px' : '22px',
                      color: 'rgba(147, 197, 253, 0.8)',
                      userSelect: 'none'
                    }}
                  >
                    {note}
                  </motion.span>
                ))}
              </Box>
            )}
          </Box>

          {/* Cột giữa: Đồng hồ + Nút điều khiển */}
          <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', order: { xs: 1, md: 2 } }}>
            {/* Nhịp thở + vòng đếm khổng lồ */}
            <motion.div
              animate={{ scale: [1, 1.025, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Box sx={{
                position: 'relative',
                width: 'min(72vmin, 440px)',
                aspectRatio: '1/1'
              }}>
                <svg viewBox='-16 -16 232 232' style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)', overflow: 'visible' }}>
                  <circle
                    cx='100' cy='100' r={ringRadius}
                    fill='none' stroke='rgba(255,255,255,0.10)' strokeWidth={ringStroke}
                  />
                  <circle
                    cx='100' cy='100' r={ringRadius}
                    fill='none' stroke={modeConfig.color}
                    strokeWidth={ringStroke}
                    strokeLinecap='round'
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - progress)}
                    style={{ transition: 'stroke-dashoffset 0.5s linear', filter: 'drop-shadow(0 0 14px rgba(0,82,204,0.55))' }}
                  />
                </svg>
                <Box sx={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 0.5
                }}>
                  <Typography sx={{
                    fontSize: 'clamp(56px, 11vmin, 112px)',
                    fontWeight: 800, letterSpacing: 2,
                    color: '#fff', textShadow: '0 4px 30px rgba(0,0,0,0.35)', lineHeight: 1
                  }}>
                    {formatCountdown(remainingMs)}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 700, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
                    {phaseLabel}
                  </Typography>
                </Box>
              </Box>
            </motion.div>

            {/* Điều khiển: chỉ Pause/Resume + Stop - thoát toàn màn hình bằng Dừng */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 2, zIndex: 3 }}>
              {timerState.isRunning ? (
                <Button
                  variant='outlined'
                  size='large'
                  startIcon={<PauseRoundedIcon />}
                  onClick={() => dispatch(pauseFocusTimer({ now: Date.now() }))}
                  sx={{
                    textTransform: 'none', fontWeight: 700, px: 4, py: 1.2,
                    color: '#fff', borderColor: 'rgba(255,255,255,0.4)',
                    '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' }
                  }}
                >
                  {t('focusTimer.pause')}
                </Button>
              ) : (
                <Button
                  variant='contained'
                  size='large'
                  startIcon={<PlayArrowRoundedIcon />}
                  onClick={() => dispatch(startFocusTimer({ now: Date.now() }))}
                  sx={{ textTransform: 'none', fontWeight: 700, px: 4, py: 1.2, bgcolor: modeConfig.color }}
                >
                  {t('focusTimer.resume')}
                </Button>
              )}
              <Tooltip title={t('focusTimer.stopHint')}>
                <IconButton
                  onClick={() => dispatch(stopFocusSession())}
                  aria-label={t('focusTimer.stopHint')}
                  size='large'
                  sx={{
                    color: '#fff', bgcolor: 'rgba(255,86,48,0.85)',
                    '&:hover': { bgcolor: '#ff5630' },
                    width: 52, height: 52
                  }}
                >
                  <StopRoundedIcon />
                </IconButton>
              </Tooltip>
            </Box>

            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.45)', mt: 1 }}>
              {t('focusPage.fullscreenHint')}
            </Typography>
          </Box>

          {/* Cột phải: Task đang tập trung, Checklist & nút hoàn thành */}
          <Box sx={{ flex: 1, width: '100%', pt: { md: 4 }, display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', md: 'flex-start' }, gap: 1.5, order: { xs: 2, md: 3 } }}>
            {focusTask?.title && (
              <Chip
                label={`🎯 ${taskQueue.length > 1 ? `[${(taskQueue.findIndex(t => t.cardId === focusTask.cardId) + 1) || 1}/${taskQueue.length}] ` : ''}${t('focusTimer.focusingOn')}: ${focusTask.title}`}
                sx={{
                  maxWidth: '90vw', color: '#fff',
                  bgcolor: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontWeight: 600
                }}
              />
            )}

            {hasChecklists ? (
              <Box sx={{ width: 'min(92vw, 380px)', maxWidth: '100%', zIndex: 2 }}>
                <CardChecklistPanel
                  checklists={cardChecklists}
                  onToggleItemDone={onToggleChecklistItem}
                  isGlassmorphic
                  collapsible
                  defaultExpanded
                  maxHeight={240}
                  renderFooter={focusTask?.cardId && onCompleteActiveCard ? (
                    <Button
                      variant='contained'
                      size='small'
                      startIcon={<CheckCircleRoundedIcon sx={{ fontSize: 18 }} />}
                      onClick={onCompleteActiveCard}
                      sx={{
                        bgcolor: '#00875a',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        textTransform: 'none',
                        borderRadius: '5px',
                        px: 2.5,
                        py: 0.5,
                        boxShadow: '0 4px 14px rgba(0,135,90,0.4)',
                        '&:hover': { bgcolor: '#006644' }
                      }}
                    >
                      {taskQueue.length > 1 && taskQueue.filter(t => !t.isCompleted).length > 1
                        ? t('focusPage.markDoneAndNext')
                        : t('focusPage.completeCard')}
                    </Button>
                  ) : null}
                />
              </Box>
            ) : (
              focusTask?.cardId && onCompleteActiveCard && (
                <Button
                  size='small'
                  variant='outlined'
                  startIcon={<CheckCircleRoundedIcon sx={{ fontSize: 16 }} />}
                  onClick={onCompleteActiveCard}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    borderRadius: '5px',
                    color: '#4ade80',
                    borderColor: 'rgba(74, 222, 128, 0.45)',
                    bgcolor: 'rgba(74, 222, 128, 0.08)',
                    '&:hover': { bgcolor: 'rgba(74, 222, 128, 0.16)', borderColor: '#4ade80' }
                  }}
                >
                  {t('focusPage.completeCard', 'Hoàn thành thẻ')}
                </Button>
              )
            )}
          </Box>
        </Box>
      </Box>
    </motion.div>
  )
}

export default function Focus() {
  const { t } = useTranslation()
  const theme = useTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const timerState = useSelector(selectFocusTimerState)
  const plan = useSelector(selectFocusPlan)
  const focusTask = useSelector(selectFocusTask)
  const taskQueue = useSelector(selectFocusQueue)
  const currentUser = useSelector(selectCurrentUser)

  // Quản lý dữ liệu Thẻ đang được chọn (để hiển thị và tương tác Checklist cả trong và ngoài Fullscreen)
  const [activeCardData, setActiveCardData] = useState(null)

  // Tự động tải dữ liệu thẻ khi focusTask có cardId & boardId (ví dụ khi từ ActiveCard nhảy sang hoặc hydrate lại)
  useEffect(() => {
    if (!focusTask?.cardId || !focusTask?.boardId) {
      if (!focusTask?.cardId) setActiveCardData(null)
      return
    }
    if (activeCardData?._id === focusTask.cardId) return

    let isMounted = true
    fetchBoardDetailsAPI(focusTask.boardId)
      .then((boardDetails) => {
        if (!isMounted) return
        const card = (boardDetails?.columns || []).flatMap((col) => col.cards || []).find((c) => c._id === focusTask.cardId)
        if (card) {
          setActiveCardData(card)
        }
      })
      .catch(() => {})

    return () => { isMounted = false }
  }, [focusTask?.cardId, focusTask?.boardId, activeCardData?._id])

  const [soundPlaying, setSoundPlaying] = useState(false)
  const audioRef = useRef(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [audioVolume, setAudioVolume] = useState(0.5)
  const currentTrack = FOCUS_TRACKS[trackIndex]

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume
    }
  }, [audioVolume])

  useEffect(() => {
    if (!plan.active && audioRef.current) {
      audioRef.current.pause()
      setSoundPlaying(false)
    }
  }, [plan.active])

  const playTrackAt = (nextIndex) => {
    setTrackIndex(nextIndex)
    setSoundPlaying(true)
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load()
        audioRef.current.play().catch(() => setSoundPlaying(false))
      }
    }, 50)
  }

  const handlePrevTrack = () => {
    playTrackAt((trackIndex - 1 + FOCUS_TRACKS.length) % FOCUS_TRACKS.length)
  }

  const handleNextTrack = () => {
    playTrackAt((trackIndex + 1) % FOCUS_TRACKS.length)
  }

  const handleToggleSound = () => {
    if (!audioRef.current) return
    if (soundPlaying) {
      audioRef.current.pause()
      setSoundPlaying(false)
    } else {
      audioRef.current.play().then(() => setSoundPlaying(true)).catch(() => {})
    }
  }

  const handleChangeVolume = (_e, newVal) => {
    const vol = Array.isArray(newVal) ? newVal[0] : newVal
    setAudioVolume(vol)
  }

  const musicBar = (
    <Box
      sx={{
        mt: 2,
        px: 2,
        py: 1.25,
        borderRadius: '5px',
        border: '1px solid rgba(255,255,255,0.16)',
        bgcolor: 'rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: 520,
        width: '100%'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, maxWidth: 210 }}>
        <MusicNoteRoundedIcon sx={{ fontSize: 18, color: soundPlaying ? '#60a5fa' : 'rgba(255,255,255,0.7)', flexShrink: 0 }} />
        <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
          {currentTrack.title}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <IconButton
          size="small"
          onClick={handlePrevTrack}
          aria-label="Previous track"
          sx={{ color: 'rgba(255,255,255,0.85)', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}
        >
          <SkipPreviousRoundedIcon fontSize="small" />
        </IconButton>

        <IconButton
          size="small"
          onClick={handleToggleSound}
          aria-label={soundPlaying ? t('focusTimer.pause') : t('focusPage.playSound')}
          sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.16)', '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' } }}
        >
          {soundPlaying ? <PauseRoundedIcon fontSize="small" /> : <PlayArrowRoundedIcon fontSize="small" />}
        </IconButton>

        <IconButton
          size="small"
          onClick={handleNextTrack}
          aria-label="Next track"
          sx={{ color: 'rgba(255,255,255,0.85)', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}
        >
          <SkipNextRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: 96 }}>
        <VolumeUpRoundedIcon sx={{ fontSize: 16, color: 'rgba(255,255,255,0.7)' }} />
        <Slider
          size="small"
          min={0}
          max={1}
          step={0.05}
          value={audioVolume}
          onChange={handleChangeVolume}
          aria-label={t('focusPage.soundVolume')}
          sx={{ color: '#60a5fa' }}
        />
      </Box>
    </Box>
  )

  // Handler toggle checklist item: cập nhật optimistic, lưu DB qua API và đồng bộ Redux store
  const handleToggleChecklistItem = useCallback(async (checklistId, itemId, checked) => {
    const currentCard = activeCardData
    if (!currentCard?._id) return

    const updatedChecklists = (currentCard.checklists || []).map((cl) => {
      const matchCl = (cl._id || cl.title) === checklistId || cl.items?.some((it) => (it._id || it.title) === itemId)
      if (!matchCl) return cl
      return {
        ...cl,
        items: (cl.items || []).map((it) =>
          (it._id || it.title) === itemId
            ? { ...it, isDone: checked }
            : it
        )
      }
    })

    const totalItems = updatedChecklists.reduce((sum, cl) => sum + (cl.items?.length || 0), 0)
    const completedItems = updatedChecklists.reduce((sum, cl) => sum + (cl.items?.filter(i => i.isDone).length || 0), 0)
    let isDueDateComplete = currentCard.isDueDateComplete
    if (currentCard.dueDate && totalItems > 0) {
      isDueDateComplete = (completedItems === totalItems)
    }

    const optimisticCard = { ...currentCard, checklists: updatedChecklists, isDueDateComplete }
    setActiveCardData(optimisticCard)

    try {
      const updatePayload = { checklists: updatedChecklists }
      if (isDueDateComplete !== currentCard.isDueDateComplete) {
        updatePayload.isDueDateComplete = isDueDateComplete
      }
      const updatedCard = await updateCardDetailsAPI(currentCard._id, updatePayload)
      if (updatedCard) {
        setActiveCardData(updatedCard)
        dispatch(updateCardInBoard(updatedCard))
        dispatch(updateCurrentActiveCard(updatedCard))
      }
    } catch {
      setActiveCardData(currentCard)
    }
  }, [activeCardData, dispatch])

  // Hoàn thành thẻ hiện tại và tự động chuyển tiếp thẻ sau trong hàng đợi mà không dừng timer
  const handleCompleteActiveCard = useCallback(async () => {
    const currentCard = activeCardData
    if (!currentCard?._id) {
      dispatch(completeCurrentCardAndNext())
      return
    }
    const allCompletedChecklists = (currentCard.checklists || []).map((cl) => ({
      ...cl,
      items: (cl.items || []).map((it) => ({ ...it, isDone: true }))
    }))
    try {
      const updatedCard = await updateCardDetailsAPI(currentCard._id, {
        checklists: allCompletedChecklists,
        isDueDateComplete: true
      })
      if (updatedCard) {
        dispatch(updateCardInBoard(updatedCard))
        dispatch(updateCurrentActiveCard(updatedCard))
      }
      toast.success(t('focusPage.cardCompletedToast', { title: currentCard.title }))
    } catch {
      // lỗi API
    } finally {
      dispatch(completeCurrentCardAndNext())
    }
  }, [activeCardData, dispatch, t])

  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!timerState.isRunning) return
    const interval = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(interval)
  }, [timerState.isRunning])

  // Cấu hình chuỗi (local state cho form) - chỉ init SAU khi đã hydrate đúng user
  const hydrated = timerState.hydrated === true
  const [focusMinutes, setFocusMinutes] = useState(plan.focusMinutes)
  const [repeats, setRepeats] = useState(plan.repeats)
  const [breakMode, setBreakMode] = useState(plan.breakMode)

  // Khi hydrate xong (hoặc đổi user): nạp cấu hình chuỗi đã lưu vào form
  useEffect(() => {
    if (!hydrated) return
    setFocusMinutes(plan.focusMinutes)
    setRepeats(plan.repeats)
    setBreakMode(plan.breakMode)
    // Chỉ chạy khi cờ hydrated đổi - giữ nguyên form khi user đang gõ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated])

  const remainingMs = timerState.isRunning && timerState.endAt
    ? Math.max(0, timerState.endAt - now)
    : timerState.remainingMs

  // Khi idle ở mode Focus: vòng đếm luôn phản ánh đúng cấu hình chuỗi (plan form là nguồn chuẩn)
  useEffect(() => {
    if (!hydrated) return
    if (!plan.active && !timerState.isRunning && timerState.mode === 'focus') {
      dispatch(setCustomMinutes(plan.focusMinutes))
    }
  }, [hydrated, plan.focusMinutes, plan.active, timerState.isRunning, timerState.mode, dispatch])

  // Phiên đang diễn ra (đang chạy / nghỉ trong chuỗi / tạm dừng giữa chừng) -> toàn màn hình
  const sessionActive = timerState.isRunning || plan.active || remainingMs !== timerState.durationMs

  // ==================== Insights (stats + leaderboard preview) ====================
  const [stats, setStats] = useState(null)
  const [leaderboardPeriod, setLeaderboardPeriod] = useState('week')
  const [leaderboard, setLeaderboard] = useState(null)
  const [mobileTab, setMobileTab] = useState('focus')

  const loadInsights = useCallback(async () => {
    if (!currentUser) return
    try {
      const nowDayjs = dayjs()
      const ranges = {
        day: [nowDayjs.startOf('day').valueOf(), nowDayjs.endOf('day').valueOf() + 1],
        week: [nowDayjs.startOf('week').valueOf(), nowDayjs.endOf('week').valueOf() + 1],
        month: [nowDayjs.startOf('month').valueOf(), nowDayjs.endOf('month').valueOf() + 1]
      }
      const [day, week, month] = await Promise.all([
        getFocusStatsAPI(ranges.day[0], ranges.day[1]),
        getFocusStatsAPI(ranges.week[0], ranges.week[1]),
        getFocusStatsAPI(ranges.month[0], ranges.month[1])
      ])
      setStats({ day, week, month })

      const [from, to] = leaderboardPeriod === 'month'
        ? [nowDayjs.startOf('month').valueOf(), nowDayjs.endOf('month').valueOf() + 1]
        : [nowDayjs.startOf('week').valueOf(), nowDayjs.endOf('week').valueOf() + 1]
      setLeaderboard(await getFocusLeaderboardAPI(from, to, 1))
    } catch {
      // im lặng
    }
  }, [currentUser, leaderboardPeriod])

  useEffect(() => {
    loadInsights()
  }, [loadInsights, timerState.pomodoroCount])

  const modeConfig = TIMER_MODES[timerState.mode]
  const isBreak = timerState.mode !== 'focus'
  const phaseLabel = plan.active
    ? (isBreak
      ? t(`focusTimer.mode.${modeConfig.label}`)
      : t('focusPage.roundOf', { round: plan.round, repeats: plan.repeats }))
    : t(`focusTimer.mode.${modeConfig.label}`)
  const progress = timerState.durationMs > 0 ? 1 - remainingMs / timerState.durationMs : 0
  const ringStroke = 10
  const ringRadius = (200 - ringStroke) / 2
  const ringCircumference = 2 * Math.PI * ringRadius

  const handleStartPlan = () => {
    unlockFocusAudio()
    dispatch(startFocusPlan({ focusMinutes: Math.max(1, Number(focusMinutes) || 1), repeats: Math.max(1, Number(repeats) || 1), breakMode }))
  }
  const handleStartWithPlan = handleStartPlan

  const handleStopSession = () => {
    dispatch(stopFocusSession())
  }

  const renderStatRow = (label, data) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.75 }}>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {stats ? formatDurationShort(data?.totalMs || 0) : '—'}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {stats ? `· ${data?.sessionCount || 0} ${t('focusTimer.sessionsUnit')}` : ''}
        </Typography>
      </Box>
    </Box>
  )

  return (
    <Box sx={{
      minHeight: '100vh',
      '@supports (height: 100dvh)': { minHeight: '100dvh' },
      background: (themeBg) => themeBg.palette.mode === 'dark'
        ? 'linear-gradient(180deg, #0f172a 0%, #101828 100%)'
        : 'linear-gradient(180deg, #f4f5f7 0%, #eaf1fb 100%)',
      pb: { xs: 'calc(76px + env(safe-area-inset-bottom, 0px))', sm: 4 }
    }}>
      <AppBar />

      <Container maxWidth='xl' sx={{ pt: 2 }}>
        {/* Mobile tab switcher: Tập trung | Thống kê & Xếp hạng */}
        <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2 }}>
          <ToggleButtonGroup
            fullWidth
            exclusive
            size='small'
            value={mobileTab}
            onChange={(e, v) => v && setMobileTab(v)}
            sx={{
              bgcolor: 'background.paper',
              borderRadius: '5px',
              '& .MuiToggleButtonGroup-grouped': {
                borderRadius: '5px !important',
                textTransform: 'none',
                fontWeight: 600,
                py: 0.75,
                '&.Mui-selected': {
                  bgcolor: 'rgba(0, 82, 204, 0.12)',
                  color: '#0052cc',
                  '&:hover': { bgcolor: 'rgba(0, 82, 204, 0.18)' }
                }
              }
            }}
          >
            <ToggleButton value='focus'>{t('focusPage.titleMobile', 'Tập trung')}</ToggleButton>
            <ToggleButton value='stats'>{t('focusPage.statsTab', 'Thống kê & Xếp hạng')}</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2.5, alignItems: 'flex-start' }}>
          {/* CỘT TRÁI (380px - 400px): Đồng hồ Pomodoro, Nút Start, Cấu hình chuỗi lặp & Thống kê cá nhân */}
          <Paper elevation={0} sx={{
            flexShrink: 0, width: { xs: '100%', md: 400 },
            display: { xs: mobileTab === 'focus' ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', alignItems: 'center',
            p: { xs: 2.5, md: 3 }, borderRadius: '5px',
            border: '1px solid', borderColor: 'divider',
            bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#101828' : '#fff',
            boxShadow: (themeBg) => themeBg.palette.mode === 'dark' ? '0 2px 12px rgba(0, 0, 0, 0.35)' : '0 1px 3px rgba(15, 23, 42, 0.06)'
          }}>
            {/* Vòng lặp đang chạy */}
            {plan.active && (
              <Box sx={{ display: 'flex', gap: 0.75, mb: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                {Array.from({ length: plan.repeats }, (_, i) => {
                  const roundNo = i + 1
                  const done = plan.phase === 'focus' ? roundNo < plan.round : roundNo <= plan.round - 1
                  const current = roundNo === plan.round
                  return (
                    <Chip
                      key={roundNo}
                      size='small'
                      label={t('focusPage.roundChip', { n: roundNo })}
                      sx={{
                        fontWeight: 700,
                        ...(done ? { bgcolor: '#00875a', color: '#fff' } : {}),
                        ...(current ? { bgcolor: '#0052cc', color: '#fff' } : {}),
                        ...(done || current ? {} : { bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#1e293b' : '#f1f3f5' })
                      }}
                    />
                  )
                })}
              </Box>
            )}

            {/* Vòng tròn đếm ngược */}
            <Box sx={{ position: 'relative', width: 220, height: 220, my: 1.5 }}>
              <svg viewBox='0 0 200 200' style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)', overflow: 'visible' }}>
                <circle
                  cx='100' cy='100' r={ringRadius}
                  fill='none'
                  stroke={theme.palette.mode === 'dark' ? '#1e293b' : '#ebecf0'}
                  strokeWidth={ringStroke}
                />
                <circle
                  cx='100' cy='100' r={ringRadius}
                  fill='none' stroke={modeConfig.color}
                  strokeWidth={ringStroke}
                  strokeLinecap='round'
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - progress)}
                  style={{ transition: 'stroke-dashoffset 0.5s linear' }}
                />
              </svg>
              <Box sx={{
                position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 0.5
              }}>
                <Typography sx={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: 1, color: 'text.primary', lineHeight: 1 }}>
                  {formatCountdown(remainingMs)}
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.9rem' }}>
                  {phaseLabel}
                </Typography>
              </Box>
            </Box>

            {/* Nhiệm vụ đang focus kèm chip */}
            <AnimatePresence>
              {focusTask?.title && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Chip
                    label={`🎯 ${t('focusTimer.focusingOn')}: ${focusTask.title}`}
                    sx={{
                      maxWidth: 340, mb: 1,
                      fontWeight: 600,
                      bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? 'rgba(0, 82, 204, 0.2)' : 'rgba(0, 82, 204, 0.08)',
                      color: '#0052cc',
                      border: '1px solid rgba(0, 82, 204, 0.25)'
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Nút điều khiển */}
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mt: 0.5 }}>
              {!timerState.isRunning && (
                <Button
                  variant='contained'
                  size='large'
                  startIcon={<PlayArrowRoundedIcon />}
                  onClick={handleStartWithPlan}
                  sx={{
                    textTransform: 'none', fontWeight: 700, px: 4, py: 1.2,
                    borderRadius: '5px', bgcolor: modeConfig.color,
                    boxShadow: '0 4px 14px rgba(0, 82, 204, 0.35)'
                  }}
                >
                  {t('focusTimer.start')}
                </Button>
              )}
              {timerState.isRunning && (
                <Button
                  variant='outlined'
                  size='large'
                  startIcon={<PauseRoundedIcon />}
                  onClick={() => dispatch(pauseFocusTimer({ now: Date.now() }))}
                  sx={{ textTransform: 'none', fontWeight: 700, px: 3, py: 1.2, borderRadius: '5px' }}
                >
                  {t('focusTimer.pause')}
                </Button>
              )}
              {sessionActive && (
                <Tooltip title={t('focusTimer.stopHint')}>
                  <IconButton
                    onClick={handleStopSession}
                    aria-label={t('focusTimer.stopHint')}
                    size='large'
                    sx={{
                      color: '#fff', bgcolor: '#ff5630',
                      '&:hover': { bgcolor: '#de350b' },
                      width: 48, height: 48
                    }}
                  >
                    <StopRoundedIcon />
                  </IconButton>
                </Tooltip>
              )}
              {!timerState.isRunning && !sessionActive && (
                <Tooltip title={t('focusTimer.reset')}>
                  <IconButton onClick={() => dispatch(resetFocusTimer())} aria-label={t('focusTimer.reset')}>
                    <RestartAltRoundedIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            {/* Tổng focus hôm nay */}
            {stats && (
              <Chip
                label={`${t('focusPage.todayFocus')}: ${formatDurationShort(stats.day?.totalMs || 0)}`}
                sx={{
                  mt: 2,
                  fontWeight: 700,
                  bgcolor: 'rgba(0,82,204,0.10)',
                  color: '#0052cc'
                }}
              />
            )}

            <Divider sx={{ my: 2.5, alignSelf: 'stretch' }} />

            {/* Cấu hình chuỗi lặp (Repeat plan) */}
            <Box sx={{ alignSelf: 'stretch', width: '100%' }}>
              <Typography sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <TimerRoundedIcon sx={{ fontSize: 18, color: '#0052cc' }} />
                {t('focusPage.planSection')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'flex-end', mb: 1.5 }}>
                <TextField
                  type='number'
                  size='small'
                  label={t('focusPage.focusMinutes')}
                  value={focusMinutes}
                  disabled={plan.active}
                  onChange={(e) => {
                    setFocusMinutes(e.target.value)
                    dispatch(setCustomMinutes(e.target.value))
                    if (!timerState.isRunning && timerState.mode !== 'focus') {
                      dispatch(switchTimerMode('focus'))
                    }
                  }}
                  InputProps={{ inputProps: { min: 1, max: 180 } }}
                  sx={{ width: 130, '& input': { textAlign: 'center' } }}
                />
                <TextField
                  type='number'
                  size='small'
                  label={t('focusPage.repeats')}
                  value={repeats}
                  disabled={plan.active}
                  onChange={(e) => setRepeats(e.target.value)}
                  InputProps={{ inputProps: { min: 1, max: 12 } }}
                  sx={{ width: 120, '& input': { textAlign: 'center' } }}
                />
                <Box sx={{ width: '100%' }}>
                  <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                    {t('focusPage.breakMode')}
                  </Typography>
                  <ToggleButtonGroup
                    fullWidth
                    value={breakMode}
                    exclusive
                    onChange={(e, v) => v && setBreakMode(v)}
                    size='small'
                    disabled={plan.active}
                    sx={{
                      gap: 1.5,
                      '& .MuiToggleButtonGroup-grouped': {
                        borderRadius: '5px !important',
                        border: '1px solid',
                        borderColor: 'divider',
                        textTransform: 'none',
                        fontWeight: 600,
                        '&.Mui-selected': {
                          bgcolor: 'rgba(0, 82, 204, 0.12)',
                          color: '#0052cc',
                          borderColor: 'rgba(0, 82, 204, 0.45)',
                          '&:hover': { bgcolor: 'rgba(0, 82, 204, 0.18)' }
                        }
                      }
                    }}
                  >
                    <ToggleButton value='short'>{t('focusPage.breakShort')}</ToggleButton>
                    <ToggleButton value='long'>{t('focusPage.breakLong')}</ToggleButton>
                  </ToggleButtonGroup>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 2.5, alignSelf: 'stretch', display: { xs: 'none', md: 'block' } }} />

            {/* Thống kê cá nhân (Your stats) trong cột trái (desktop) */}
            <Box sx={{ alignSelf: 'stretch', width: '100%', display: { xs: 'none', md: 'block' } }}>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>
                {t('focusTimer.myStats')}
              </Typography>
              <Box sx={{ px: 0.5 }}>
                {renderStatRow(t('focusTimer.period.today'), stats?.day)}
                <Divider />
                {renderStatRow(t('focusTimer.period.thisWeek'), stats?.week)}
                <Divider />
                {renderStatRow(t('focusTimer.period.thisMonth'), stats?.month)}
              </Box>
            </Box>
          </Paper>

          {/* CỘT PHẢI (flex: 1): Không gian làm việc Focus Queue + Bảng xếp hạng */}
          <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Thống kê cá nhân riêng cho mobile khi chọn tab Thống kê */}
            {mobileTab === 'stats' && (
              <Paper elevation={0} sx={{
                display: { xs: 'block', md: 'none' },
                p: 2.5, borderRadius: '5px',
                border: '1px solid', borderColor: 'divider',
                bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#101828' : '#fff'
              }}>
                <Typography sx={{ fontWeight: 700, mb: 1 }}>
                  {t('focusTimer.myStats')}
                </Typography>
                <Box sx={{ px: 0.5 }}>
                  {renderStatRow(t('focusTimer.period.today'), stats?.day)}
                  <Divider />
                  {renderStatRow(t('focusTimer.period.thisWeek'), stats?.week)}
                  <Divider />
                  {renderStatRow(t('focusTimer.period.thisMonth'), stats?.month)}
                </Box>
              </Paper>
            )}

            {/* CARD 1: HÀNG ĐỢI TẬP TRUNG (FOCUS QUEUE) & ACTIVE CARD WORKSPACE */}
            <Paper elevation={0} sx={{
              display: { xs: mobileTab === 'focus' ? 'block' : 'none', md: 'block' },
              p: { xs: 2.5, md: 3 }, borderRadius: '5px',
              border: '1px solid', borderColor: 'divider',
              bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#101828' : '#fff',
              boxShadow: '0 4px 20px rgba(0, 82, 204, 0.08)'
            }}>
              <FocusQueueSection
                taskQueue={taskQueue}
                activeTask={focusTask}
                activeCardData={activeCardData}
                onToggleChecklistItem={handleToggleChecklistItem}
                onCompleteActiveCard={handleCompleteActiveCard}
                onSelectCard={(cId) => dispatch(selectCardFromQueue(cId))}
                onRemoveCard={(cId) => dispatch(removeCardFromQueue(cId))}
                onClearQueue={() => dispatch(clearTaskQueue())}
                onAddCard={(cardInfo) => {
                  dispatch(addCardToQueue(cardInfo))
                }}
              />
            </Paper>

            {/* CARD 2: BẢNG XẾP HẠNG (LEADERBOARD) */}
            <Paper elevation={0} sx={{
              display: { xs: mobileTab === 'stats' ? 'block' : 'none', md: 'block' },
              p: { xs: 2, md: 2.5 }, borderRadius: '5px',
              border: '1px solid', borderColor: 'divider',
              bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#101828' : '#fff',
              boxShadow: '0 4px 18px rgba(0, 82, 204, 0.07)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <EmojiEventsRoundedIcon sx={{ fontSize: 22, color: '#ffab00' }} />
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>
                    {t('focusTimer.leaderboard')}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.75 }}>
                  {['week', 'month'].map((period) => (
                    <Chip
                      key={period}
                      label={t(`focusTimer.period.${period === 'week' ? 'thisWeekShort' : 'thisMonthShort'}`)}
                      size='small'
                      onClick={() => setLeaderboardPeriod(period)}
                      sx={{
                        fontWeight: 600,
                        ...(leaderboardPeriod === period
                          ? { bgcolor: '#0052cc', color: '#fff' }
                          : { bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#1e293b' : '#f1f3f5' })
                      }}
                    />
                  ))}
                </Box>
              </Box>

              <Paper variant='outlined' sx={{ overflow: 'hidden', bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#0b1220' : '#fafbfc' }}>
                {(leaderboard?.top || []).length === 0 && (
                  <Typography sx={{ px: 1.5, py: 2.5, color: 'text.secondary', textAlign: 'center', fontSize: '0.85rem' }}>
                    {t('focusTimer.leaderboardEmpty')}
                  </Typography>
                )}
                {(leaderboard?.top || []).slice(0, 3).map((row, idx, arr) => {
                  const isMe = row.userId === currentUser._id
                  return (
                    <Box
                      key={row.userId}
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 1,
                        borderBottom: idx < arr.length - 1 ? '1px solid' : 'none',
                        borderColor: 'divider',
                        ...(isMe ? { bgcolor: 'rgba(0, 82, 204, 0.10)' } : {})
                      }}
                    >
                      <Typography sx={{ width: 26, textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', flexShrink: 0 }}>
                        {RANK_MEDALS[row.rank] || row.rank}
                      </Typography>
                      <Avatar
                        src={row.avatar || undefined}
                        alt={row.displayName}
                        sx={{ width: 32, height: 32, fontSize: '0.85rem', fontWeight: 700, bgcolor: '#0052cc', flexShrink: 0 }}
                      >
                        {row.displayName?.charAt(0)?.toUpperCase()}
                      </Avatar>
                      <Typography noWrap sx={{ flex: 1, minWidth: 0, fontSize: '0.9rem', fontWeight: isMe ? 700 : 500 }}>
                        {row.displayName}{isMe ? ` (${t('focusTimer.you')})` : ''}
                      </Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#0052cc', flexShrink: 0 }}>
                        {formatDurationShort(row.totalMs)}
                      </Typography>
                    </Box>
                  )
                })}

                {leaderboard?.me && leaderboard.me.rank > 3 && (
                  <>
                    <Divider />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 1, bgcolor: 'rgba(0, 82, 204, 0.10)' }}>
                      <Typography sx={{ width: 26, textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', flexShrink: 0 }}>
                        {leaderboard.me.rank}
                      </Typography>
                      <Avatar
                        src={leaderboard.me.avatar || undefined}
                        alt={leaderboard.me.displayName}
                        sx={{ width: 32, height: 32, fontSize: '0.85rem', fontWeight: 700, bgcolor: '#0052cc', flexShrink: 0 }}
                      >
                        {leaderboard.me.displayName?.charAt(0)?.toUpperCase()}
                      </Avatar>
                      <Typography noWrap sx={{ flex: 1, minWidth: 0, fontSize: '0.9rem', fontWeight: 700 }}>
                        {leaderboard.me.displayName} ({t('focusTimer.you')})
                      </Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#0052cc', flexShrink: 0 }}>
                        {formatDurationShort(leaderboard.me.totalMs)}
                      </Typography>
                    </Box>
                  </>
                )}
              </Paper>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.25 }}>
                <Button
                  size='small'
                  endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />}
                  onClick={() => navigate('/focus/leaderboard')}
                  sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.82rem' }}
                >
                  {t('common.viewAll', 'View all')}
                  {leaderboard?.totalRankedUsers > 0 ? ` (${leaderboard.totalRankedUsers})` : ''}
                </Button>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Container>

      {/* TOÀN MÀN HÌNH khi phiên đang chạy - chỉ thoát bằng Dừng / hoàn thành */}
      <AnimatePresence>
        {sessionActive && (
          <FocusFullscreen
            key='focus-fullscreen'
            timerState={timerState}
            plan={plan}
            focusTask={focusTask}
            taskQueue={taskQueue}
            onCompleteActiveCard={handleCompleteActiveCard}
            remainingMs={remainingMs}
            modeConfig={modeConfig}
            progress={progress}
            cardChecklists={activeCardData?.checklists || []}
            onToggleChecklistItem={handleToggleChecklistItem}
            musicBar={musicBar}
            soundPlaying={soundPlaying}
          />
        )}
      </AnimatePresence>
      <audio ref={audioRef} src={currentTrack.src} onEnded={handleNextTrack} />
    </Box>
  )
}
