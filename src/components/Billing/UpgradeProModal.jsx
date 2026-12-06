import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import { closeUpgradeModal, selectUpgradeModalState } from '~/redux/billing/billingSlice'
import PricingCheckoutContent from './PricingCheckoutContent'

export default function UpgradeProModal() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const { open, feature } = useSelector(selectUpgradeModalState)

  const handleClose = () => {
    dispatch(closeUpgradeModal())
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '5px',
          p: { xs: 0.5, sm: 1 },
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box sx={{
            width: 36,
            height: 36,
            borderRadius: '5px',
            bgcolor: '#2563EB',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <WorkspacePremiumRoundedIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} lineHeight={1.2}>
              {t('billing.upgradeModalTitle')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('billing.upgradeModalSubtitle')}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} aria-label={t('common.close')}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1.5 }}>
        <PricingCheckoutContent
          triggerFeature={feature}
          compact
          onSuccessComplete={handleClose}
        />
      </DialogContent>
    </Dialog>
  )
}
