import { useState } from 'react'
import { Link, useNavigate, Navigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiCard from '@mui/material/Card'
import KanflowIcon from '~/components/Icons/KanflowIcon'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import CardEntrance from '~/components/Motion/CardEntrance'
import Alert from '@mui/material/Alert'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { useForm } from 'react-hook-form'
import {
  PASSWORD_RULE
} from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import PasswordStrengthMeter from '~/components/Form/PasswordStrengthMeter'
import { resetPasswordAPI } from '~/apis'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'

/**
 * Trang đặt lại mật khẩu: truy cập từ link trong email
 * (/reset-password?email=...&token=...). Sau khi đặt lại thành công,
 * mọi phiên đăng nhập khác đều bị đăng xuất (server thu hồi refresh token).
 */
function ResetPassword() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { email, token } = Object.fromEntries([...searchParams])

  const [showPassword, setShowPassword] = useState(false)
  const { handleSubmit, register, watch, formState: { errors, isSubmitting } } = useForm()

  if (!email || !token) {
    return <Navigate to='/404' replace />
  }

  const submitResetPassword = async (data) => {
    await resetPasswordAPI({ email, token, newPassword: data.newPassword })
    toast.success(t('resetPassword.successToast'))
    navigate(`/login?resetSuccess=${encodeURIComponent(email)}`, { replace: true })
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      '@supports (height: 100dvh)': { minHeight: '100dvh' },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
      pt: 'calc(16px + env(safe-area-inset-top, 0px))',
      pb: 'calc(16px + env(safe-area-inset-bottom, 0px))',
      background: (theme) => theme.palette.mode === 'dark'
        ? 'linear-gradient(135deg, #030712 0%, #0b1329 45%, #172554 100%)'
        : 'linear-gradient(135deg, #0747a6 0%, #0052cc 50%, #0c66e4 100%)',
      transition: 'background 0.3s ease'
    }}>
      <CardEntrance delay={0.1}>
        <MuiCard sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: '5px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1e293b' : '#ffffff',
          p: 3
        }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, mb: 2.5 }}>
            <KanflowIcon variant="color" sx={{ fontSize: 40 }} />
            <Typography component="h1" variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
              {t('resetPassword.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              {t('resetPassword.resettingFor', { email })}
            </Typography>
          </Box>

          <form onSubmit={handleSubmit(submitResetPassword)} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <TextField
                  autoFocus
                  fullWidth
                  label={t('resetPassword.newPassword')}
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  inputProps={{ autoComplete: 'new-password' }}
                  error={!!errors.newPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  {...register('newPassword', {
                    required: t('validation.required'),
                    pattern: { value: PASSWORD_RULE, message: t('validation.passwordRule') }
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName="newPassword" />
                <PasswordStrengthMeter password={watch('newPassword') || ''} />
              </Box>

              <Box>
                <TextField
                  fullWidth
                  label={t('resetPassword.confirmNewPassword')}
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  error={!!errors.confirmPassword}
                  {...register('confirmPassword', {
                    required: t('validation.required'),
                    validate: (value) => value === watch('newPassword') || t('validation.passwordsDoNotMatch')
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName="confirmPassword" />
              </Box>

              <Button
                className="interceptor-loading"
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={isSubmitting}
                sx={{ py: 1.3, borderRadius: '5px', fontWeight: 700, textTransform: 'none' }}
              >
                {t('resetPassword.resetButton')}
              </Button>
            </Box>
          </form>

          <Alert severity="info" sx={{ borderRadius: '5px', mt: 2.5 }}>
            {t('resetPassword.allSessionsNotice')}
          </Alert>

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              <Link to="/login" style={{ textDecoration: 'none', fontWeight: 700, color: '#0c66e4' }}>
                {t('forgotPassword.backToLogin')}
              </Link>
            </Typography>
          </Box>
        </MuiCard>
      </CardEntrance>
    </Box>
  )
}

export default ResetPassword
