import { useEffect, useMemo, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import DoneIcon from '@mui/icons-material/Done'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined'
import CloseIcon from '@mui/icons-material/Close'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import {
  fetchInvitationsAPI,
  selectCurrentNotifications,
  updateBoardInvitationAPI
} from '~/redux/notifications/notificationsSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import AppBar from '~/components/AppBar/AppBar'

const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

function MobileNotificationsPage() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const rawNotifications = useSelector(selectCurrentNotifications)
  const notifications = useMemo(() => (Array.isArray(rawNotifications) ? rawNotifications : []), [rawNotifications])

  const userId = currentUser?._id
  const readStorageKey = userId ? `trello_read_notis_${userId}` : null
  const dismissedStorageKey = userId ? `trello_dismissed_notis_${userId}` : null

  const [readIds, setReadIds] = useState(() => {
    if (!readStorageKey) return []
    try { return JSON.parse(localStorage.getItem(readStorageKey) || '[]') } catch { return [] }
  })
  const [dismissedIds, setDismissedIds] = useState(() => {
    if (!dismissedStorageKey) return []
    try { return JSON.parse(localStorage.getItem(dismissedStorageKey) || '[]') } catch { return [] }
  })

  useEffect(() => {
    const syncFromStorage = () => {
      if (readStorageKey) {
        try { setReadIds(JSON.parse(localStorage.getItem(readStorageKey) || '[]')) } catch { setReadIds([]) }
      }
      if (dismissedStorageKey) {
        try { setDismissedIds(JSON.parse(localStorage.getItem(dismissedStorageKey) || '[]')) } catch { setDismissedIds([]) }
      }
    }
    syncFromStorage()
    window.addEventListener('KANFLOW_NOTIS_UPDATED', syncFromStorage)
    return () => window.removeEventListener('KANFLOW_NOTIS_UPDATED', syncFromStorage)
  }, [readStorageKey, dismissedStorageKey])

  useEffect(() => {
    dispatch(fetchInvitationsAPI())
  }, [dispatch])

  const activeNotifications = useMemo(
    () => notifications.filter((n) => !dismissedIds.includes(n._id)),
    [notifications, dismissedIds]
  )

  const unreadCount = useMemo(
    () => activeNotifications.filter((n) => !readIds.includes(n._id)).length,
    [activeNotifications, readIds]
  )

  const markAsRead = useCallback((id) => {
    if (!readStorageKey || readIds.includes(id)) return
    const updated = [...readIds, id]
    setReadIds(updated)
    try {
      localStorage.setItem(readStorageKey, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('KANFLOW_NOTIS_UPDATED'))
    } catch { /* ignore */ }
  }, [readIds, readStorageKey])

  const handleMarkAllAsRead = useCallback(() => {
    if (!readStorageKey) return
    const updated = Array.from(new Set([...readIds, ...activeNotifications.map((n) => n._id)]))
    setReadIds(updated)
    try {
      localStorage.setItem(readStorageKey, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('KANFLOW_NOTIS_UPDATED'))
    } catch { /* ignore */ }
  }, [activeNotifications, readIds, readStorageKey])

  const handleClearOne = useCallback((id, e) => {
    e.stopPropagation()
    if (!dismissedStorageKey || dismissedIds.includes(id)) return
    const updated = [...dismissedIds, id]
    setDismissedIds(updated)
    try {
      localStorage.setItem(dismissedStorageKey, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('KANFLOW_NOTIS_UPDATED'))
    } catch { /* ignore */ }
  }, [dismissedIds, dismissedStorageKey])

  const handleClearAll = useCallback(() => {
    if (!dismissedStorageKey) return
    const updated = Array.from(new Set([...dismissedIds, ...activeNotifications.map((n) => n._id)]))
    setDismissedIds(updated)
    try {
      localStorage.setItem(dismissedStorageKey, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('KANFLOW_NOTIS_UPDATED'))
    } catch { /* ignore */ }
  }, [activeNotifications, dismissedIds, dismissedStorageKey])

  const handleUpdateInvitation = (status, invitationId) => {
    markAsRead(invitationId)
    dispatch(updateBoardInvitationAPI({ status, invitationId }))
  }

  return (
    <Box sx={{ minHeight: '100vh', '@supports (height: 100dvh)': { minHeight: '100dvh' }, bgcolor: 'background.default', pb: 10 }}>
      <AppBar />

      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {t('appBar.notifications')}
          </Typography>

          {activeNotifications.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Tooltip title={t('notifications.markAllAsRead')}>
                <span>
                  <IconButton
                    size='small'
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                    aria-label={t('notifications.markAllAsRead')}
                    sx={{ borderRadius: '5px' }}
                  >
                    <DoneAllIcon fontSize='small' sx={{ color: '#10b981' }} />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={t('notifications.clearAll')}>
                <IconButton
                  size='small'
                  color='error'
                  onClick={handleClearAll}
                  aria-label={t('notifications.clearAll')}
                  sx={{ borderRadius: '5px' }}
                >
                  <DeleteSweepOutlinedIcon fontSize='small' sx={{ color: '#ef4444' }} />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

        {activeNotifications.length === 0 ? (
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
            {activeNotifications.map((notification) => {
              const isRead = readIds.includes(notification._id)
              return (
                <Paper
                  key={notification._id}
                  elevation={0}
                  onClick={() => markAsRead(notification._id)}
                  sx={{
                    p: 2,
                    borderRadius: '5px',
                    border: '1px solid',
                    borderColor: isRead ? 'divider' : 'primary.main',
                    bgcolor: isRead ? 'background.paper' : 'rgba(0, 82, 204, 0.04)',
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
                        {t('notifications.invitedToBoard', 'đã mời bạn vào bảng')}{' '}
                        <strong>{notification.board?.title}</strong>
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ''}
                      </Typography>
                    </Box>
                    <IconButton
                      size='small'
                      onClick={(e) => handleClearOne(notification._id, e)}
                      aria-label={t('common.delete', 'Xóa')}
                      sx={{ p: 0.5, borderRadius: '5px' }}
                    >
                      <CloseIcon fontSize='small' sx={{ color: '#64748b' }} />
                    </IconButton>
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
                      <Chip icon={<NotInterestedIcon sx={{ color: '#ef4444 !important' }} />} label={t('notifications.rejected')} size='small' sx={{ borderRadius: '5px' }} />
                    </Box>
                  )}
                </Paper>
              )
            })}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default MobileNotificationsPage
