import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import StopRoundedIcon from '@mui/icons-material/StopRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import AmbientBackdrop3D from '~/components/AmbientBackdrop3D/AmbientBackdrop3D'
import { formatCountdown, startFocusTimer, pauseFocusTimer, stopFocusSession } from '~/redux/focusTimer/focusTimerSlice'
import CardChecklistPanel from './CardChecklistPanel'

/**
 * Chế độ TOÀN MÀN HÌNH: hiện khi timer đang chạy / đang nghỉ / tạm dừng giữa chừng.
 * Chỉ thoát khi bấm Dừng (hoặc chuỗi hoàn thành tự nhiên).
 */
export default function FocusFullscreen({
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
  const isStopwatch = timerState.timingMode === 'stopwatch'
  const isBreak = !isStopwatch && timerState.mode !== 'focus'
  const phaseLabel = isStopwatch
    ? t('focusTimer.timingMode.stopwatch', 'Stopwatch')
    : (plan.active
      ? (isBreak
        ? t(`focusTimer.mode.${modeConfig.label}`)
        : t('focusPage.roundOf', { round: plan.round, repeats: plan.repeats }))
      : t(`focusTimer.mode.${modeConfig.label}`))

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
