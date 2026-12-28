import { useState, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import Pagination from '@mui/material/Pagination'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded'
import TimerRoundedIcon from '@mui/icons-material/TimerRounded'
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded'

import AppBar from '~/components/AppBar/AppBar'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { formatDurationShort } from '~/redux/focusTimer/focusTimerSlice'
import { getFocusLeaderboardAPI } from '~/apis'

const RANK_MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }
const PODIUM_STYLES = {
  1: { border: '#f59e0b', badgeBg: '#f59e0b', avatarSize: { xs: 64, sm: 76 }, order: { xs: 1, sm: 2 }, pt: { sm: 0 } },
  2: { border: '#94a3b8', badgeBg: '#64748b', avatarSize: { xs: 52, sm: 62 }, order: { xs: 2, sm: 1 }, pt: { sm: 3 } },
  3: { border: '#d97706', badgeBg: '#b45309', avatarSize: { xs: 52, sm: 62 }, order: { xs: 3, sm: 3 }, pt: { sm: 3 } }
}

const getInitial = (name) => name?.trim()?.charAt(0)?.toUpperCase() || '?'

export default function FocusLeaderboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const currentUser = useSelector(selectCurrentUser)

  const [period, setPeriod] = useState('week')
  const [page, setPage] = useState(1)
  const [leaderboard, setLeaderboard] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchLeaderboard = useCallback(async () => {
    if (!currentUser) return
    setLoading(true)
    try {
      const nowDayjs = dayjs()
      const [from, to] = period === 'month'
        ? [nowDayjs.startOf('month').valueOf(), nowDayjs.endOf('month').valueOf() + 1]
        : [nowDayjs.startOf('week').valueOf(), nowDayjs.endOf('week').valueOf() + 1]
      const data = await getFocusLeaderboardAPI(from, to, page)
      setLeaderboard(data)
    } catch {
      // im lặng (interceptor đã thông báo lỗi nếu cần)
    } finally {
      setLoading(false)
    }
  }, [currentUser, period, page])

  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  const handleChangePeriod = (nextPeriod) => {
    if (nextPeriod === period) return
    setPeriod(nextPeriod)
    setPage(1)
  }

  const rows = leaderboard?.top || []
  const isFirstPage = (leaderboard?.page || 1) === 1
  const podiumRows = isFirstPage ? rows.slice(0, 3) : []
  const myRankOutside = leaderboard?.me && !rows.some((r) => r.userId === currentUser?._id)

  return (
    <Box sx={{
      minHeight: '100vh',
      '@supports (height: 100dvh)': { minHeight: '100dvh' },
      background: (themeBg) => themeBg.palette.mode === 'dark'
        ? 'linear-gradient(180deg, #0f172a 0%, #101828 100%)'
        : 'linear-gradient(180deg, #f4f5f7 0%, #eaf1fb 100%)',
      pb: { xs: 'calc(76px + env(safe-area-inset-bottom, 0px))', sm: 5 }
    }}>
      <AppBar />

      <Container maxWidth='md' sx={{ pt: { xs: 2, sm: 3.5 } }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          mb: 2.5
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => navigate('/focus')}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '5px', flexShrink: 0 }}
            >
              {t('common.back', 'Back')}
            </Button>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <EmojiEventsRoundedIcon sx={{ fontSize: 26, color: '#ffab00' }} />
              <Typography variant='h5' sx={{ fontWeight: 800, fontSize: { xs: '1.2rem', sm: '1.45rem' } }}>
                {t('focusTimer.leaderboard')}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 0.75 }}>
            {['week', 'month'].map((p) => (
              <Chip
                key={p}
                label={t(`focusTimer.period.${p === 'week' ? 'thisWeekShort' : 'thisMonthShort'}`)}
                onClick={() => handleChangePeriod(p)}
                sx={{
                  fontWeight: 700,
                  px: 0.75,
                  cursor: 'pointer',
                  ...(period === p
                    ? { bgcolor: '#0052cc', color: '#fff', '&:hover': { bgcolor: '#0747a6' } }
                    : { bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? '#1e293b' : '#fff', border: '1px solid', borderColor: 'divider' })
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Tóm tắt thứ hạng của bạn */}
        {leaderboard?.me && (
          <Paper elevation={0} sx={{
            p: { xs: 1.75, sm: 2.25 },
            mb: 2.5,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'rgba(0, 82, 204, 0.28)',
            bgcolor: (themeBg) => themeBg.palette.mode === 'dark' ? 'rgba(0, 82, 204, 0.14)' : 'rgba(0, 82, 204, 0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap'
          }}>
            <Avatar
              src={leaderboard.me.avatar || undefined}
              alt={leaderboard.me.displayName}
              sx={{ width: 46, height: 46, bgcolor: '#0052cc', fontWeight: 700, border: '2px solid #0052cc' }}
            >
              {getInitial(leaderboard.me.displayName)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 160 }}>
              <Typography variant='body2' sx={{ color: 'text.secondary', fontSize: '0.78rem', fontWeight: 600 }}>
                {leaderboard.me.displayName} ({t('focusTimer.you')})
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: 'text.primary' }}>
                {leaderboard.me.rank ? `#${leaderboard.me.rank}` : '—'}
                {leaderboard.totalRankedUsers > 0 && leaderboard.me.rank && (
                  <Typography component='span' variant='caption' sx={{ ml: 0.75, color: 'text.secondary', fontWeight: 500 }}>
                    / {leaderboard.totalRankedUsers}
                  </Typography>
                )}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#0052cc' }}>
                  {formatDurationShort(leaderboard.me.totalMs || 0)}
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {leaderboard.me.sessionCount || 0} {t('focusTimer.sessionsUnit')}
                </Typography>
              </Box>
            </Box>
          </Paper>
        )}

        {/* Loading */}
        {loading && !leaderboard && (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={32} />
          </Box>
        )}

        {/* Empty state */}
        {!loading && rows.length === 0 && (
          <Paper elevation={0} sx={{
            p: { xs: 4, sm: 6 },
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            textAlign: 'center'
          }}>
            <EmojiEventsRoundedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
            <Typography sx={{ color: 'text.secondary', fontWeight: 500, mb: 2 }}>
              {t('focusTimer.leaderboardEmpty')}
            </Typography>
            <Button
              variant='contained'
              startIcon={<TimerRoundedIcon />}
              onClick={() => navigate('/focus')}
              sx={{ textTransform: 'none', fontWeight: 700, bgcolor: '#0052cc', '&:hover': { bgcolor: '#0747a6' } }}
            >
              {t('focusTimer.title')}
            </Button>
          </Paper>
        )}

        {/* Top 3 Podium (hiển thị trên trang 1 khi có dữ liệu) */}
        {podiumRows.length > 0 && (
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: `repeat(${Math.min(podiumRows.length, 3)}, 1fr)` },
            gap: 1.5,
            mb: 2.5
          }}>
            {podiumRows.map((row) => {
              const style = PODIUM_STYLES[row.rank] || PODIUM_STYLES[3]
              const isMe = row.userId === currentUser?._id
              return (
                <Paper
                  key={row.userId}
                  elevation={0}
                  sx={{
                    order: style.order,
                    p: 2,
                    mt: { xs: 0, sm: style.pt },
                    borderRadius: '5px',
                    border: '1px solid',
                    borderColor: isMe ? '#0052cc' : 'divider',
                    bgcolor: 'background.paper',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    boxShadow: row.rank === 1 ? '0 8px 24px rgba(245, 158, 11, 0.16)' : '0 2px 10px rgba(0, 82, 204, 0.05)',
                    position: 'relative'
                  }}
                >
                  <Box sx={{ position: 'relative', mb: 1.25 }}>
                    <Avatar
                      src={row.avatar || undefined}
                      alt={row.displayName}
                      sx={{
                        width: style.avatarSize,
                        height: style.avatarSize,
                        fontSize: row.rank === 1 ? '1.6rem' : '1.3rem',
                        fontWeight: 800,
                        border: `3px solid ${style.border}`,
                        bgcolor: '#0052cc'
                      }}
                    >
                      {getInitial(row.displayName)}
                    </Avatar>
                    <Box sx={{
                      position: 'absolute',
                      bottom: -4,
                      right: -4,
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      bgcolor: 'background.paper',
                      border: `2px solid ${style.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem'
                    }}>
                      {RANK_MEDALS[row.rank] || row.rank}
                    </Box>
                  </Box>

                  <Typography noWrap sx={{ maxWidth: '100%', fontWeight: 700, fontSize: '0.95rem' }}>
                    {row.displayName}{isMe ? ` (${t('focusTimer.you')})` : ''}
                  </Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: '#0052cc', mt: 0.25 }}>
                    {formatDurationShort(row.totalMs)}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {row.sessionCount || 0} {t('focusTimer.sessionsUnit')}
                  </Typography>
                </Paper>
              )
            })}
          </Box>
        )}

        {/* Danh sách xếp hạng đầy đủ (có phân trang & avatar) */}
        {rows.length > 0 && (
          <Paper elevation={0} sx={{
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            overflow: 'hidden',
            opacity: loading ? 0.65 : 1,
            transition: 'opacity 0.2s ease'
          }}>
            <Box sx={{
              px: 2,
              py: 1.25,
              borderBottom: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
                <PeopleOutlineRoundedIcon sx={{ fontSize: 18 }} />
                <Typography variant='caption' sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {leaderboard?.totalRankedUsers || 0} {t('focusTimer.usersUnit', 'users')}
                </Typography>
              </Box>
              {(leaderboard?.totalPages || 1) > 1 && (
                <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  {leaderboard?.page || 1} / {leaderboard?.totalPages || 1}
                </Typography>
              )}
            </Box>

            {rows.map((row, idx) => {
              const isMe = row.userId === currentUser?._id
              return (
                <Box
                  key={row.userId}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: { xs: 1.5, sm: 2.25 },
                    py: 1.25,
                    borderBottom: idx < rows.length - 1 ? '1px solid' : 'none',
                    borderColor: 'divider',
                    ...(isMe ? { bgcolor: 'rgba(0, 82, 204, 0.08)' } : {}),
                    '&:hover': {
                      bgcolor: (themeBg) => isMe
                        ? 'rgba(0, 82, 204, 0.12)'
                        : themeBg.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
                    }
                  }}
                >
                  <Typography sx={{ width: 28, textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', flexShrink: 0 }}>
                    {RANK_MEDALS[row.rank] || row.rank}
                  </Typography>
                  <Avatar
                    src={row.avatar || undefined}
                    alt={row.displayName}
                    sx={{ width: 38, height: 38, fontSize: '0.95rem', fontWeight: 700, bgcolor: '#0052cc', flexShrink: 0 }}
                  >
                    {getInitial(row.displayName)}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ fontSize: '0.92rem', fontWeight: isMe ? 700 : 600 }}>
                      {row.displayName}{isMe ? ` (${t('focusTimer.you')})` : ''}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {row.sessionCount || 0} {t('focusTimer.sessionsUnit')}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: '#0052cc', flexShrink: 0 }}>
                    {formatDurationShort(row.totalMs)}
                  </Typography>
                </Box>
              )
            })}

            {myRankOutside && leaderboard?.me?.rank && (
              <>
                <Divider />
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: { xs: 1.5, sm: 2.25 },
                  py: 1.25,
                  bgcolor: 'rgba(0, 82, 204, 0.08)'
                }}>
                  <Typography sx={{ width: 28, textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', flexShrink: 0 }}>
                    {leaderboard.me.rank}
                  </Typography>
                  <Avatar
                    src={leaderboard.me.avatar || undefined}
                    alt={leaderboard.me.displayName}
                    sx={{ width: 38, height: 38, fontSize: '0.95rem', fontWeight: 700, bgcolor: '#0052cc', flexShrink: 0 }}
                  >
                    {getInitial(leaderboard.me.displayName)}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ fontSize: '0.92rem', fontWeight: 700 }}>
                      {leaderboard.me.displayName} ({t('focusTimer.you')})
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {leaderboard.me.sessionCount || 0} {t('focusTimer.sessionsUnit')}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: '#0052cc', flexShrink: 0 }}>
                    {formatDurationShort(leaderboard.me.totalMs)}
                  </Typography>
                </Box>
              </>
            )}

            {(leaderboard?.totalPages || 1) > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Pagination
                  count={leaderboard.totalPages}
                  page={leaderboard?.page || 1}
                  onChange={(_e, newPage) => setPage(newPage)}
                  size='small'
                  color='primary'
                />
              </Box>
            )}
          </Paper>
        )}
      </Container>
    </Box>
  )
}
