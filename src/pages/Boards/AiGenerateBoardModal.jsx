import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import CircularProgress from '@mui/material/CircularProgress'
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import { aiGenerateBoardAPI } from '~/apis'
import { selectIsPro, openUpgradeModal } from '~/redux/billing/billingSlice'

export default function AiGenerateBoardModal({ open, onClose, afterCreate }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const isPro = useSelector(selectIsPro)

  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  const suggestions = [
    t('copilot.quickPrompt1'),
    t('copilot.quickPrompt4')
  ]

  const handleClose = () => {
    if (loading) return
    setPrompt('')
    onClose()
  }

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!isPro) {
      handleClose()
      dispatch(openUpgradeModal('AI_BOARD_GENERATE'))
      return
    }
    const cleanPrompt = prompt.trim()
    if (cleanPrompt.length < 5) return

    setLoading(true)
    try {
      const createdBoard = await aiGenerateBoardAPI({ prompt: cleanPrompt })
      setPrompt('')
      onClose()
      if (createdBoard?._id) {
        navigate(`/boards/${createdBoard._id}/${createdBoard.slug || 'board'}`)
      } else if (afterCreate) {
        afterCreate()
      }
    } catch {
      // Interceptor handles toast + PRO_REQUIRED
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeRoundedIcon sx={{ color: '#8b5cf6' }} />
          <Typography variant="h6" fontWeight={800}>
            {t('boards.aiCreateBoardTitle')}
          </Typography>
          <Chip
            size="small"
            icon={<WorkspacePremiumRoundedIcon sx={{ fontSize: 14 }} />}
            label="PRO"
            color="warning"
            sx={{ fontWeight: 800, height: 22 }}
          />
        </Box>
        <IconButton onClick={handleClose} disabled={loading} aria-label={t('common.close')}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleGenerate}>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('boards.aiCreateBoardSubtitle')}
          </Typography>

          <TextField
            autoFocus
            multiline
            rows={4}
            fullWidth
            label={t('boards.aiPromptLabel')}
            placeholder={t('boards.aiPromptPlaceholder')}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">{t('boards.aiPromptSuggestions')}</Typography>
            {suggestions.map((s, i) => (
              <Chip key={i} size="small" label={s} onClick={() => setPrompt(s)} clickable />
            ))}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={loading} color="inherit">{t('common.cancel')}</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || (isPro && prompt.trim().length < 5)}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeRoundedIcon />}
            sx={{ fontWeight: 700, bgcolor: isPro ? '#7c3aed' : '#2563EB' }}
          >
            {isPro
              ? (loading ? t('boards.aiGenerating') : t('boards.aiGenerateSubmit'))
              : t('billing.unlockWithPro')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
