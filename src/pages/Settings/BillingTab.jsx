import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import LinearProgress from '@mui/material/LinearProgress'
import Divider from '@mui/material/Divider'
import Alert from '@mui/material/Alert'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import {
  fetchMyBillingAPI,
  openUpgradeModal,
  selectMyBilling
} from '~/redux/billing/billingSlice'
import { formatMoney } from '~/components/Billing/billingUtils'

export default function BillingTab() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const myBilling = useSelector(selectMyBilling)

  useEffect(() => {
    dispatch(fetchMyBillingAPI())
  }, [dispatch])

  const sub = myBilling?.subscription || {}
  const usage = myBilling?.usage || { activeOwnedBoards: 0, aiUsedToday: 0 }
  const orders = myBilling?.orders || []
  const limits = sub.limits || {}

  const boardPercent = limits.maxActiveBoards
    ? Math.min(100, Math.round((usage.activeOwnedBoards / limits.maxActiveBoards) * 100))
    : 0
  const aiPercent = limits.aiDailyLimit
    ? Math.min(100, Math.round((usage.aiUsedToday / limits.aiDailyLimit) * 100))
    : 0

  return (
    <Box sx={{ maxWidth: 920, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
      {sub.needsRenewalReminder && (
        <Alert
          severity="warning"
          sx={{ borderRadius: '5px', alignItems: 'center' }}
          action={
            <Button
              size="small"
              variant="contained"
              color="warning"
              onClick={() => dispatch(openUpgradeModal())}
              sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
            >
              {t('billing.renewNowBtn')}
            </Button>
          }
        >
          {sub.cancelAtPeriodEnd
            ? t('billing.canceledGraceNotice', { days: sub.daysRemaining })
            : t('billing.payosRenewalReminder', { days: sub.daysRemaining })}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: '5px' }}>
        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2
        }}>
          <Box>
            <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 0.8 }}>
              <WorkspacePremiumRoundedIcon color={sub.isPro ? 'primary' : 'disabled'} />
              <Typography variant="h6" fontWeight={800}>
                {sub.isPro ? t(`billing.plans.${sub.plan || 'pro_monthly'}.name`) : t('billing.freePlanName')}
              </Typography>
              <Chip
                size="small"
                color={sub.isPro ? 'success' : 'default'}
                label={sub.isPro ? t('billing.statusActive') : t('billing.tierFree')}
                sx={{ fontWeight: 700 }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {sub.isPro
                ? (sub.endDate
                  ? t('billing.validUntilDate', { date: dayjs(sub.endDate).format('DD/MM/YYYY HH:mm') })
                  : t('billing.lifetimeAccessDesc'))
                : t('billing.freePlanSummary')}
            </Typography>
            {sub.isPro && sub.endDate && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.4 }}>
                {sub.autoRenew
                  ? t('billing.autoRenewActiveNote')
                  : t('billing.manualRenewalPayosNote')}
              </Typography>
            )}
          </Box>

          <Button
            variant="contained"
            startIcon={<WorkspacePremiumRoundedIcon />}
            onClick={() => dispatch(openUpgradeModal())}
            sx={{ borderRadius: '5px', px: 2.5, py: 1.1, fontWeight: 700, bgcolor: '#2563EB' }}
          >
            {sub.isPro ? t('billing.extendProBtn') : t('billing.upgradeNow')}
          </Button>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
              <Typography variant="body2" fontWeight={600}>{t('billing.usageBoards')}</Typography>
              <Typography variant="body2" fontWeight={700}>
                {limits.maxActiveBoards
                  ? `${usage.activeOwnedBoards} / ${limits.maxActiveBoards}`
                  : `${usage.activeOwnedBoards} / ${t('billing.unlimited')}`}
              </Typography>
            </Box>
            {limits.maxActiveBoards && (
              <LinearProgress variant="determinate" value={boardPercent} sx={{ height: 7, borderRadius: '5px' }} />
            )}
          </Box>

          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
              <Typography variant="body2" fontWeight={600}>{t('billing.usageAiToday')}</Typography>
              <Typography variant="body2" fontWeight={700}>
                {limits.aiDailyLimit
                  ? `${usage.aiUsedToday} / ${limits.aiDailyLimit}`
                  : `${usage.aiUsedToday} / ${t('billing.unlimited')}`}
              </Typography>
            </Box>
            {limits.aiDailyLimit && (
              <LinearProgress variant="determinate" value={aiPercent} color="secondary" sx={{ height: 7, borderRadius: '5px' }} />
            )}
          </Box>
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: '5px' }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <ReceiptLongRoundedIcon color="primary" />
          <Typography variant="h6" fontWeight={800}>{t('billing.orderHistory')}</Typography>
        </Stack>

        {orders.length === 0 ? (
          <Typography variant="body2" color="text.secondary">{t('billing.noOrdersYet')}</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.orderNumber')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.selectedPlan')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.promoCodeLabel')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.amountPaid')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.status')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('billing.date')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((ord) => (
                  <TableRow key={ord._id}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>{ord.orderNumber}</TableCell>
                    <TableCell>{t(`billing.plans.${ord.plan}.name`)}</TableCell>
                    <TableCell>{ord.couponCode ? <Chip size="small" label={ord.couponCode} /> : '-'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{formatMoney(ord.finalPrice, ord.currency)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={ord.status === 'completed' ? 'success' : ord.status === 'pending' ? 'warning' : 'default'}
                        label={t(`billing.orderStatus.${ord.status}`, { defaultValue: ord.status })}
                      />
                    </TableCell>
                    <TableCell>{dayjs(ord.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  )
}
