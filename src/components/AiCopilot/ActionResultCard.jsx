import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded'
import { closeBoardAPI } from '~/apis'
import { removeBoardFromQueue } from '~/redux/focusTimer/focusTimerSlice'

const GENERIC_DONE_TYPES = [
  'COLUMN_UPDATED',
  'COLUMN_ARCHIVED',
  'COLUMN_RESTORED',
  'CARD_UPDATED',
  'CARD_ARCHIVED',
  'CARD_RESTORED',
  'CARD_MEMBER_ADDED',
  'CARD_MEMBER_REMOVED',
  'MEMBER_INVITED',
  'BOARD_REOPENED'
]

export default function ActionResultCard({
  msg,
  currentBoard,
  isMobile,
  navigate,
  setIsOpen,
  setMessages
}) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const { actionResult } = msg

  if (!actionResult) return null

  const handleConfirmCloseBoard = async () => {
    try {
      const boardId = actionResult.data._id
      await closeBoardAPI(boardId)
      dispatch(removeBoardFromQueue(boardId))
      toast.success(t('copilot.boardClosedDone', { title: actionResult.data?.title }))
      if (currentBoard?._id === boardId) {
        navigate('/boards/')
      }
      setMessages((prev) => prev.map((m) => (
        m.id === msg.id
          ? { ...m, actionResult: { ...m.actionResult, type: 'BOARD_CLOSED', data: m.actionResult.data } }
          : m
      )))
    } catch {
      /* lỗi đã toast ở interceptor */
    }
  }

  return (
    <Box
      sx={{
        mt: 1.5,
        p: 1.25,
        borderRadius: '6px',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.08)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: 1
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <CheckCircleRoundedIcon sx={{ fontSize: 18, color: '#10b981' }} />
        <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#10b981' }}>
          {actionResult.type === 'BOARD_CREATED' && t('copilot.boardCreatedSuccess')}
          {actionResult.type === 'COLUMN_CREATED' && t('copilot.columnCreatedSuccess', { title: actionResult.data?.title })}
          {actionResult.type === 'CARD_CREATED' && t('copilot.cardCreatedSuccess', { title: actionResult.data?.title })}
          {actionResult.type === 'SCHEDULE_CREATED' && t('copilot.scheduleCreatedSuccess', {
            title: actionResult.data?.title,
            time: actionResult.data?.startAt ? dayjs(actionResult.data.startAt).format('DD/MM/YYYY HH:mm') : ''
          })}
          {actionResult.type === 'CARDS_DUE_DATE_UPDATED' && t('copilot.cardsDueDateUpdated', { count: actionResult.data?.updatedCount || 0 })}
          {GENERIC_DONE_TYPES.includes(actionResult.type) && t('copilot.boardActionDone')}
        </Typography>

        {actionResult.type === 'BOARD_CLOSE_CONFIRMATION' && (
          <Box
            sx={{
              mt: 1,
              width: '100%',
              p: 1.25,
              borderRadius: '6px',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 86, 48, 0.12)' : 'rgba(255, 86, 48, 0.08)',
              border: '1px solid rgba(255, 86, 48, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: 1
            }}
          >
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#ff5630' }}>
              {t('copilot.boardCloseConfirmation', { title: actionResult.data?.title })}
            </Typography>
            <Button
              size='small'
              variant='contained'
              color='error'
              onClick={handleConfirmCloseBoard}
              sx={{
                textTransform: 'none',
                fontSize: '0.775rem',
                fontWeight: 700,
                py: 0.5,
                borderRadius: '6px'
              }}
            >
              {t('copilot.confirmCloseBoard')}
            </Button>
          </Box>
        )}
      </Box>

      {actionResult.type === 'BOARD_CREATED' && actionResult.data?._id && (
        <Button
          size='small'
          variant='contained'
          color='success'
          endIcon={<LaunchRoundedIcon sx={{ fontSize: '16px !important' }} />}
          onClick={() => {
            navigate(`/boards/${actionResult.data._id}`)
            if (isMobile) setIsOpen(false)
          }}
          sx={{
            textTransform: 'none',
            fontSize: '0.775rem',
            fontWeight: 600,
            py: 0.5,
            borderRadius: '6px'
          }}
        >
          {t('copilot.openBoard')}
        </Button>
      )}

      {actionResult.type === 'SCHEDULE_CREATED' && (
        <Button
          size='small'
          variant='contained'
          color='success'
          endIcon={<LaunchRoundedIcon sx={{ fontSize: '16px !important' }} />}
          onClick={() => {
            navigate('/schedule')
            if (isMobile) setIsOpen(false)
          }}
          sx={{
            textTransform: 'none',
            fontSize: '0.775rem',
            fontWeight: 600,
            py: 0.5,
            borderRadius: '6px'
          }}
        >
          {t('copilot.openSchedule')}
        </Button>
      )}
    </Box>
  )
}
