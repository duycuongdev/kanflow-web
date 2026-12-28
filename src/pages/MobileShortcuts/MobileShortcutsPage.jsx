import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import AppBar from '~/components/AppBar/AppBar'
import { getShortcuts } from '~/components/Modal/KeyboardShortcutsModal/KeyboardShortcutsModal'

function MobileShortcutsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const SHORTCUTS = getShortcuts(t)

  return (
    <Box sx={{ minHeight: '100vh', '@supports (height: 100dvh)': { minHeight: '100dvh' }, bgcolor: 'background.default', pb: 10 }}>
      <AppBar />

      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <IconButton onClick={() => navigate('/profile')} size='small' sx={{ borderRadius: '5px' }}>
            <ArrowBackRoundedIcon sx={{ color: '#2563eb' }} />
          </IconButton>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {t('shortcuts.title')}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            {t('shortcuts.subtitle')}
          </Typography>

          {SHORTCUTS.map((section, idx) => (
            <Box key={section.category} sx={{ mb: idx < SHORTCUTS.length - 1 ? 2.5 : 0.5 }}>
              <Typography
                variant='overline'
                sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: 1, display: 'block', mb: 1 }}
              >
                {section.category}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {section.items.map((item) => (
                  <Box
                    key={item.key}
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
                  >
                    <Typography variant='body2' color='text.primary'>
                      {item.description}
                    </Typography>
                    <Box
                      component='kbd'
                      sx={{
                        px: 1,
                        py: 0.35,
                        borderRadius: '5px',
                        bgcolor: 'action.hover',
                        border: '1px solid',
                        borderColor: 'divider',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        flexShrink: 0
                      }}
                    >
                      {item.key}
                    </Box>
                  </Box>
                ))}
              </Box>
              {idx < SHORTCUTS.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          ))}
        </Paper>
      </Box>
    </Box>
  )
}

export default MobileShortcutsPage
