import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Collapse from '@mui/material/Collapse'
import Paper from '@mui/material/Paper'
import LinearProgress from '@mui/material/LinearProgress'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded'
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded'
import { fetchBoardsAPI, fetchBoardDetailsAPI } from '~/apis'
import { mapOrder } from '~/utils/sorts'
import { toggleQueueCardCompleted } from '~/redux/focusTimer/focusTimerSlice'
import CardChecklistPanel from './CardChecklistPanel'

let cachedBoards = null

/**
 * Khu vực Quản lý Hàng đợi Thẻ Tập Trung (Focus Queue)
 * Cho phép chọn nhiều thẻ từ các bảng, theo dõi tiến độ, đánh dấu xong và tự động chuyển thẻ tiếp theo
 */
export default function FocusQueueSection({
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
