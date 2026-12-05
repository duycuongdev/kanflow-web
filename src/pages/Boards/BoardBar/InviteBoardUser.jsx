import { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Popover from '~/components/Common/ResponsivePopover'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import TextField from '@mui/material/TextField'
import { useForm } from 'react-hook-form'
import { EMAIL_RULE } from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { inviteUserToBoardAPI } from '~/apis'
import { useTranslation } from 'react-i18next'
import { socketIoInstance } from '~/socketClient'

function InviteBoardUser({ boardId, board, iconOnly = false }) {
  const { t } = useTranslation()
  /**
   * Xử lý Popover để ẩn hoặc hiện một popup nhỏ, tương tự docs để tham khảo ở đây:
   * https://mui.com/material-ui/react-popover/
  */
  const [anchorPopoverElement, setAnchorPopoverElement] = useState(null)
  const isOpenPopover = Boolean(anchorPopoverElement)
  const popoverId = isOpenPopover ? 'invite-board-user-popover' : undefined
  const handleTogglePopover = (event) => {
    if (!anchorPopoverElement) setAnchorPopoverElement(event.currentTarget)
    else setAnchorPopoverElement(null)
  }

  const { register, handleSubmit, setValue, formState: { errors } } = useForm()
  const submitInviteUserToBoard = (data) => {
    const { inviteeEmail } = data

    // call api to invite user to board
    inviteUserToBoardAPI({ inviteeEmail, boardId }).then(invitation => {
      // Clear input and close popover
      setValue('inviteeEmail', null)
      setAnchorPopoverElement(null)

      // invite successfully, also have an totice to user invited (real time)
      socketIoInstance.emit('FE_USER_INVITED_TO_BOARD', invitation)
    })

  }

  return (
    <Box>
      <Tooltip title={t('board.inviteUser')}>
        {iconOnly ? (
          /* Mobile: icon nền kính - đồng bộ với nút Lọc và dấu ⋯ (không dùng borderoutlined dễ bị cắt) */
          <IconButton
            aria-describedby={popoverId}
            onClick={handleTogglePopover}
            aria-label={t('board.inviteUser')}
            sx={{
              color: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.15)',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
            }}
          >
            <PersonAddIcon />
          </IconButton>
        ) : (
          <Button
            aria-describedby={popoverId}
            onClick={handleTogglePopover}
            variant="outlined"
            startIcon={<PersonAddIcon />}
            sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: 'white' } }}
          >
            {t('board.invite')}
          </Button>
        )}
      </Tooltip>

      {/* Khi Click vào butotn Invite ở trên thì sẽ mở popover */}
      <Popover
        id={popoverId}
        open={isOpenPopover}
        anchorEl={anchorPopoverElement}
        onClose={handleTogglePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <form onSubmit={handleSubmit(submitInviteUserToBoard)} style={{ width: '360px', maxWidth: 'calc(100vw - 32px)' }}>
          <Box sx={{ p: '16px 18px', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Typography variant="span" sx={{ fontWeight: 'bold', fontSize: '15px' }}>{t('board.inviteUser')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <TextField
                  autoFocus
                  fullWidth
                  size="small"
                  label={t('board.inviteEmailPlaceholder')}
                  type="text"
                  variant="outlined"
                  {...register('inviteeEmail', {
                    required: t('validation.required'),
                    pattern: { value: EMAIL_RULE, message: t('validation.emailInvalid') }
                  })}
                  error={!!errors['inviteeEmail']}
                />
                <FieldErrorAlert errors={errors} fieldName={'inviteeEmail'} />
              </Box>

              <Button
                className="interceptor-loading"
                type="submit"
                variant="contained"
                color="primary"
                sx={{ height: 40, px: 2, flexShrink: 0, borderRadius: '5px' }}
              >
                {t('board.invite')}
              </Button>
            </Box>

            {/* Danh sách thành viên hiện tại của bảng */}
            {(board?.FE_allUsers || []).length > 0 && (
              <>
                <Divider />
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {t('board.currentMembers')} ({board.FE_allUsers.length})
                  </Typography>
                  <Box sx={{ mt: 1, maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1, pr: 0.5 }}>
                    {board.FE_allUsers.map((user) => {
                      const userIsOwner = (board?.ownerIds || []).some(id => id?.toString() === user?._id?.toString())
                      return (
                        <Box key={user?._id} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Avatar sx={{ width: 30, height: 30 }} alt={user?.displayName} src={user?.avatar} />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user?.displayName || t('notifications.someone')}
                              </Typography>
                              {userIsOwner && (
                                <Chip size="small" label={t('board.ownerBadge')} sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(0, 82, 204, 0.12)', color: '#0052cc' }} />
                              )}
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {user?.email}
                            </Typography>
                          </Box>
                        </Box>
                      )
                    })}
                  </Box>
                </Box>
              </>
            )}
          </Box>
        </form>
      </Popover>
    </Box>
  )
}

export default InviteBoardUser
