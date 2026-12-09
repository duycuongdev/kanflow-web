import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import DoneIcon from '@mui/icons-material/Done'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import {
  fetchInvitationsAPI,
  selectCurrentNotifications,
  updateBoardInvitationAPI
} from '~/redux/notifications/notificationsSlice'
import AppBar from '~/components/AppBar/AppBar'

const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

function MobileNotificationsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const rawNotifications = useSelector(selectCurrentNotifications)
  const notifications = Array.isArray(rawNotifications) ? rawNotifications : []

  useEffect(() => {
    dispatch(fetchInvitationsAPI())
  }, [dispatch])

  const handleUpdateInvitation = (status, invitationId) => {
    dispatch(updateBoardInvitationAPI({ status, invitationId }))
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 10 }}>
      <AppBar />

      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <IconButton onClick={() => navigate(-1)} size='small' sx={{ borderRadius: '5px' }}>
            <ArrowBackRoundedIcon />
          </IconButton>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {t('appBar.notifications')}
          </Typography>
        </Box>

        {notifications.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: '5px',
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center'
            }}
          >
            <NotificationsNoneIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
            <Typography color='text.secondary'>
              {t('notifications.empty')}
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {notifications.map((notification) => (
              <Paper
                key={notification._id}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '5px',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.25
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                  <GroupAddIcon fontSize='small' sx={{ color: 'primary.main', mt: 0.25 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant='body2' sx={{ lineHeight: 1.5 }}>
                      <strong>{notification.inviter?.displayName}</strong>{' '}
                      {t('notifications.invitedToBoard')}{' '}
                      <strong>{notification.board?.title}</strong>
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ''}
                    </Typography>
                  </Box>
                </Box>

                {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
                    <Button
                      variant='contained'
                      color='success'
                      size='small'
                      sx={{ borderRadius: '5px', textTransform: 'none', fontWeight: 600 }}
                      onClick={() => handleUpdateInvitation(BOARD_INVITATION_STATUS.ACCEPTED, notification._id)}
                    >
                      {t('notifications.accept')}
                    </Button>
                    <Button
                      variant='outlined'
                      color='secondary'
                      size='small'
                      sx={{ borderRadius: '5px', textTransform: 'none', fontWeight: 600 }}
                      onClick={() => handleUpdateInvitation(BOARD_INVITATION_STATUS.REJECTED, notification._id)}
                    >
                      {t('notifications.reject')}
                    </Button>
                  </Box>
                )}

                {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Chip icon={<DoneIcon />} label={t('notifications.accepted')} color='success' size='small' sx={{ borderRadius: '5px' }} />
                  </Box>
                )}

                {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.REJECTED && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Chip icon={<NotInterestedIcon />} label={t('notifications.rejected')} size='small' sx={{ borderRadius: '5px' }} />
                  </Box>
                )}
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default MobileNotificationsPage
