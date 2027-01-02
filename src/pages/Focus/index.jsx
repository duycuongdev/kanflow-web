import { useState, useEffect, useCallback, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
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
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Divider from '@mui/material/Divider'
import Slider from '@mui/material/Slider'
import { useTheme } from '@mui/material/styles'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import StopRoundedIcon from '@mui/icons-material/StopRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import TimerRoundedIcon from '@mui/icons-material/TimerRounded'
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded'
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded'
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded'
import SkipPreviousRoundedIcon from '@mui/icons-material/SkipPreviousRounded'
import SkipNextRoundedIcon from '@mui/icons-material/SkipNextRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { toast } from 'react-toastify'
import AppBar from '~/components/AppBar/AppBar'
import { unlockFocusAudio } from '~/utils/focusAudio'
import { fetchBoardDetailsAPI, updateCardDetailsAPI } from '~/apis'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { updateCardInBoard } from '~/redux/activeBoard/activeBoardSlice'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import {
  TIMER_MODES,
  formatCountdown,
  selectFocusTimerState,
  selectFocusPlan,
  selectFocusTask,
  startFocusTimer,
  pauseFocusTimer,
  stopFocusSession,
  resetFocusTimer,
  switchTimerMode,
  setCustomMinutes,
  setTimingMode,
  startFocusPlan,
  selectFocusQueue,
  addCardToQueue,
  removeCardFromQueue,
  removeBoardFromQueue,
  completeCurrentCardAndNext,
  selectCardFromQueue,
  clearTaskQueue
} from '~/redux/focusTimer/focusTimerSlice'
import { FOCUS_TRACKS } from './constants'
import FocusQueueSection from './components/FocusQueueSection'
import FocusFullscreen from './components/FocusFullscreen'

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

  // Tự động tải dữ liệu thẻ khi focusTask có cardId & boardId
  // Nếu bảng/thẻ đã bị xóa (404 hoặc không còn trong DB), tự động dọn khỏi hàng đợi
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
        if (!boardDetails || boardDetails._destroy) {
          dispatch(removeBoardFromQueue(focusTask.boardId))
          setActiveCardData(null)
          return
        }
        const card = (boardDetails?.columns || []).flatMap((col) => col.cards || []).find((c) => c._id === focusTask.cardId)
        if (card) {
          setActiveCardData(card)
        } else {
          dispatch(removeCardFromQueue(focusTask.cardId))
          setActiveCardData(null)
        }
      })
      .catch((error) => {
        if (!isMounted) return
        const status = error?.response?.status
        if (status === 404 || status === 403 || status === 410) {
          dispatch(removeBoardFromQueue(focusTask.boardId))
          setActiveCardData(null)
        }
      })

    return () => { isMounted = false }
  }, [focusTask?.cardId, focusTask?.boardId, activeCardData?._id, dispatch])

  // Tự động dọn các thẻ trong queue thuộc bảng đã bị xóa khi vào trang Focus
  useEffect(() => {
    if (!currentUser || taskQueue.length === 0) return
    const uniqueBoardIds = [...new Set(taskQueue.map((item) => item.boardId).filter(Boolean))]
    if (uniqueBoardIds.length === 0) return

    let isMounted = true
    Promise.allSettled(uniqueBoardIds.map((bId) => fetchBoardDetailsAPI(bId))).then((results) => {
      if (!isMounted) return
      results.forEach((res, idx) => {
        const bId = uniqueBoardIds[idx]
        if (res.status === 'fulfilled' && (!res.value || res.value._destroy)) {
          dispatch(removeBoardFromQueue(bId))
          return
        }
        if (res.status === 'rejected') {
          const status = res.reason?.response?.status
          if (status === 404 || status === 403 || status === 410) {
            dispatch(removeBoardFromQueue(bId))
          }
        }
      })
    })

    return () => { isMounted = false }
    // Chỉ kiểm tra khi mount / đổi user / số lượng thẻ trong queue đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id, taskQueue.length])

  const [soundPlaying, setSoundPlaying] = useState(false)
  const audioRef = useRef(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const trackIndexRef = useRef(0)
  const [audioVolume, setAudioVolume] = useState(0.5)
  const currentTrack = FOCUS_TRACKS[trackIndex]

  // Khởi tạo src đúng 1 lần khi mount (tránh React re-render ghi đè thuộc tính src
  // làm hủy audio.play() với AbortError khi tự động chuyển bài)
  useEffect(() => {
    const audio = audioRef.current
    if (audio && !audio.getAttribute('src')) {
      audio.src = FOCUS_TRACKS[trackIndexRef.current].src
      audio.volume = audioVolume
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
    const wrapped = (nextIndex + FOCUS_TRACKS.length) % FOCUS_TRACKS.length
    trackIndexRef.current = wrapped
    setTrackIndex(wrapped)
    setSoundPlaying(true)
    const audio = audioRef.current
    if (audio) {
      audio.src = FOCUS_TRACKS[wrapped].src
      audio.currentTime = 0
      audio.volume = audioVolume
      audio.play().catch((err) => {
        if (err?.name !== 'AbortError') {
          setSoundPlaying(false)
        }
      })
    }
  }

  const handlePrevTrack = () => {
    playTrackAt(trackIndexRef.current - 1)
  }

  const handleNextTrack = () => {
    playTrackAt(trackIndexRef.current + 1)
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

  const isStopwatch = timerState.timingMode === 'stopwatch'
  const stopwatchElapsedMs = isStopwatch
    ? (timerState.focusedMs || 0) + (timerState.isRunning && timerState.segStartAt ? Math.max(0, now - timerState.segStartAt) : 0)
    : 0

  const remainingMs = timerState.isRunning && timerState.endAt
    ? Math.max(0, timerState.endAt - now)
    : timerState.remainingMs

  const displayMs = isStopwatch ? stopwatchElapsedMs : remainingMs

  // Khi idle ở mode Focus (countdown): vòng đếm luôn phản ánh đúng cấu hình chuỗi (plan form là nguồn chuẩn)
  useEffect(() => {
    if (!hydrated || isStopwatch) return
    if (!plan.active && !timerState.isRunning && timerState.mode === 'focus') {
      dispatch(setCustomMinutes(plan.focusMinutes))
    }
  }, [hydrated, isStopwatch, plan.focusMinutes, plan.active, timerState.isRunning, timerState.mode, dispatch])

  // Phiên đang diễn ra (đang chạy / nghỉ trong chuỗi / tạm dừng giữa chừng / stopwatch active) -> toàn màn hình
  const sessionActive = isStopwatch
    ? (timerState.isRunning || Boolean(timerState.stopwatchActive))
    : (timerState.isRunning || plan.active || remainingMs !== timerState.durationMs)

  const modeConfig = TIMER_MODES[timerState.mode]
  const isBreak = timerState.mode !== 'focus'
  const phaseLabel = isStopwatch
    ? t('focusTimer.timingMode.stopwatch', 'Stopwatch')
    : (plan.active
      ? (isBreak
        ? t(`focusTimer.mode.${modeConfig.label}`)
        : t('focusPage.roundOf', { round: plan.round, repeats: plan.repeats }))
      : t(`focusTimer.mode.${modeConfig.label}`))
  const progress = isStopwatch
    ? (stopwatchElapsedMs % 60000) / 60000
    : (timerState.durationMs > 0 ? 1 - remainingMs / timerState.durationMs : 0)
  const ringStroke = 10
  const ringRadius = (200 - ringStroke) / 2
  const ringCircumference = 2 * Math.PI * ringRadius

  const handleStartPlan = () => {
    unlockFocusAudio()
    if (isStopwatch) {
      dispatch(startFocusTimer({ now: Date.now() }))
      return
    }
    dispatch(startFocusPlan({ focusMinutes: Math.max(1, Number(focusMinutes) || 1), repeats: Math.max(1, Number(repeats) || 1), breakMode }))
  }
  const handleStartWithPlan = handleStartPlan

  const handleStopSession = () => {
    dispatch(stopFocusSession())
  }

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
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2.5, alignItems: 'flex-start' }}>
          {/* CỘT TRÁI (380px - 400px): Đồng hồ Pomodoro, Nút Start, Cấu hình chuỗi lặp & nút Ranking */}
          <Paper elevation={0} sx={{
            flexShrink: 0, width: { xs: '100%', md: 400 },
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            p: { xs: 2.5, md: 3 }, borderRadius: '5px',
            border: '1px solid', borderColor: 'divider',
            bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#101828' : '#fff',
            boxShadow: (themeBg) => themeBg.palette.mode === 'dark' ? '0 2px 12px rgba(0, 0, 0, 0.35)' : '0 1px 3px rgba(15, 23, 42, 0.06)'
          }}>
            {/* Chọn kiểu tính giờ (bên ngoài; khóa khi vào fullscreen) */}
            <ToggleButtonGroup
              fullWidth
              exclusive
              size='small'
              value={isStopwatch ? 'stopwatch' : 'countdown'}
              onChange={(_e, val) => val && dispatch(setTimingMode(val))}
              disabled={sessionActive}
              sx={{
                mb: 1.5,
                gap: 1,
                '& .MuiToggleButtonGroup-grouped': {
                  borderRadius: '6px !important',
                  border: '1px solid',
                  borderColor: 'divider',
                  textTransform: 'none',
                  fontWeight: 600,
                  py: 0.65,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(0, 82, 204, 0.12)',
                    color: '#0052cc',
                    borderColor: 'rgba(0, 82, 204, 0.45)',
                    '&:hover': { bgcolor: 'rgba(0, 82, 204, 0.18)' }
                  }
                }
              }}
            >
              <ToggleButton value='countdown'>{t('focusTimer.timingMode.countdown', 'Countdown')}</ToggleButton>
              <ToggleButton value='stopwatch'>{t('focusTimer.timingMode.stopwatch', 'Stopwatch')}</ToggleButton>
            </ToggleButtonGroup>

            {/* Vòng lặp đang chạy */}
            {!isStopwatch && plan.active && (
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
                  {formatCountdown(displayMs)}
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
            <Divider sx={{ my: 2.5, alignSelf: 'stretch' }} />

            {/* Cấu hình chuỗi lặp (chỉ hiện ở chế độ Đếm ngược) */}
            {isStopwatch ? (
              <Typography variant='body2' sx={{ color: 'text.secondary', textAlign: 'center', fontSize: '0.84rem', px: 1 }}>
                {t('focusTimer.stopwatchHint', 'Count up freely and stop anytime. Sessions ≥ 1 minute are saved to the leaderboard.')}
              </Typography>
            ) : (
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
            )}

            <Divider sx={{ my: 2, alignSelf: 'stretch' }} />

            {/* Nút mở trang Ranking */}
            <Button
              fullWidth
              variant='outlined'
              startIcon={<EmojiEventsRoundedIcon sx={{ color: '#f59e0b' }} />}
              endIcon={<ArrowForwardRoundedIcon />}
              onClick={() => navigate('/focus/leaderboard')}
              sx={{
                justifyContent: 'space-between',
                px: 2,
                py: 1.2,
                borderRadius: '5px',
                textTransform: 'none',
                fontWeight: 700,
                borderColor: 'divider',
                color: 'text.primary',
                '& .MuiButton-startIcon': { mr: 1 },
                '&:hover': {
                  borderColor: '#f59e0b',
                  bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.06)'
                }
              }}
            >
              {t('focusTimer.leaderboard', 'Ranking')}
            </Button>
          </Paper>

          {/* CỘT PHẢI (flex: 1): Không gian làm việc Focus Queue */}
          <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* CARD 1: HÀNG ĐỢI TẬP TRUNG (FOCUS QUEUE) & ACTIVE CARD WORKSPACE */}
            <Paper elevation={0} sx={{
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
            remainingMs={displayMs}
            modeConfig={modeConfig}
            progress={progress}
            cardChecklists={activeCardData?.checklists || []}
            onToggleChecklistItem={handleToggleChecklistItem}
            musicBar={musicBar}
            soundPlaying={soundPlaying}
          />
        )}
      </AnimatePresence>
      <audio ref={audioRef} preload='auto' onEnded={handleNextTrack} />
    </Box>
  )
}
