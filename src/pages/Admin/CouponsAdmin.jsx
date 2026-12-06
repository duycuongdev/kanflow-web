import { useState, useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useConfirm } from 'material-ui-confirm'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import AppBar from '~/components/AppBar/AppBar'
import CouponFormDialog from './CouponFormDialog'
import { selectIsAdmin, fetchBillingPlansAPI } from '~/redux/billing/billingSlice'
import {
  fetchAdminBillingOverviewAPI,
  fetchAdminCouponsAPI,
  createAdminCouponAPI,
  updateAdminCouponAPI,
  deleteAdminCouponAPI
} from '~/apis'
import { formatMoney } from '~/components/Billing/billingUtils'

const getCouponStatus = (coupon) => {
  const now = Date.now()
  if (!coupon.isActive) return { key: 'paused', color: 'default' }
  if (now < coupon.validFrom) return { key: 'scheduled', color: 'info' }
  if (now > coupon.validUntil) return { key: 'expired', color: 'error' }
  if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
    return { key: 'exhausted', color: 'warning' }
  }
  return { key: 'active', color: 'success' }
}

export default function CouponsAdmin() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const isAdmin = useSelector(selectIsAdmin)

  const [overview, setOverview] = useState(null)
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [ov, list] = await Promise.all([
        fetchAdminBillingOverviewAPI(),
        fetchAdminCouponsAPI()
      ])
      setOverview(ov)
      setCoupons(list || [])
    } catch {
      // handled
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) loadData()
    else setLoading(false)
  }, [isAdmin, loadData])

  const handleSaveCoupon = async (payload) => {
    if (editingCoupon?._id) {
      await updateAdminCouponAPI(editingCoupon._id, payload)
      toast.success(t('adminCoupons.updatedToast'))
    } else {
      await createAdminCouponAPI(payload)
      toast.success(t('adminCoupons.createdToast'))
    }
    setDialogOpen(false)
    setEditingCoupon(null)
    dispatch(fetchBillingPlansAPI())
    loadData()
  }

  const handleToggleField = async (coupon, field) => {
    await updateAdminCouponAPI(coupon._id, { [field]: !coupon[field] })
    dispatch(fetchBillingPlansAPI())
    loadData()
  }

  const handleDelete = (coupon) => {
    confirm({
      title: t('adminCoupons.deleteTitle'),
      description: t('adminCoupons.deleteDesc', { code: coupon.code }),
      confirmationText: t('common.delete'),
      cancellationText: t('common.cancel')
    }).then(async () => {
      await deleteAdminCouponAPI(coupon._id)
      toast.success(t('adminCoupons.deletedToast'))
      dispatch(fetchBillingPlansAPI())
      loadData()
    }).catch(() => {})
  }

  const vndRev = overview?.revenueByCurrency?.find(r => r._id === 'VND')?.totalRevenue || 0
  const usdRev = overview?.revenueByCurrency?.find(r => r._id === 'USD')?.totalRevenue || 0

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0b1120' : '#f8fafc',
      pb: 8
    }}>
      <AppBar />
      <Container maxWidth="xl" sx={{ pt: 4 }}>
        {!isAdmin ? (
          <Alert severity="error" sx={{ borderRadius: '5px' }}>
            {t('adminCoupons.forbiddenNotice')}{' '}
            <Button component={Link} to="/boards" size="small" sx={{ ml: 1 }}>
              {t('board.goToMyBoards')}
            </Button>
          </Alert>
        ) : (
          <>
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              mb: 3
            }}>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocalOfferRoundedIcon color="primary" />
                  {t('adminCoupons.pageTitle')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('adminCoupons.pageSubtitle')}
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => { setEditingCoupon(null); setDialogOpen(true) }}
                sx={{ borderRadius: '5px', px: 2.5, py: 1.1, fontWeight: 700, bgcolor: '#2563EB' }}
              >
                {t('adminCoupons.newCouponBtn')}
              </Button>
            </Box>

            {/* Thống kê tổng quan */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              gap: 2,
              mb: 3
            }}>
              <Paper variant="outlined" sx={{ p: 2.2, borderRadius: '5px' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>{t('adminCoupons.revVnd')}</Typography>
                <Typography variant="h5" fontWeight={900} color="primary.main" sx={{ mt: 0.5 }}>{formatMoney(vndRev, 'VND')}</Typography>
              </Paper>
              <Paper variant="outlined" sx={{ p: 2.2, borderRadius: '5px' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>{t('adminCoupons.revUsd')}</Typography>
                <Typography variant="h5" fontWeight={900} color="primary.main" sx={{ mt: 0.5 }}>{formatMoney(usdRev, 'USD')}</Typography>
              </Paper>
              <Paper variant="outlined" sx={{ p: 2.2, borderRadius: '5px' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>{t('adminCoupons.activeProUsers')}</Typography>
                <Typography variant="h5" fontWeight={900} sx={{ mt: 0.5 }}>{overview?.activeProCount ?? 0}</Typography>
              </Paper>
              <Paper variant="outlined" sx={{ p: 2.2, borderRadius: '5px' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>{t('adminCoupons.runningCampaigns')}</Typography>
                <Typography variant="h5" fontWeight={900} color="success.main" sx={{ mt: 0.5 }}>{overview?.activeCouponsCount ?? 0}</Typography>
              </Paper>
            </Box>

            {/* Bảng quản lý mã giảm giá */}
            <Paper variant="outlined" sx={{ borderRadius: '5px', overflow: 'hidden', mb: 3 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.codeLabel')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.campaignNameLabel')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.discountCol')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.windowCol')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.usageCol')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('billing.status')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{t('adminCoupons.bannerCol')}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">{t('boards.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!loading && coupons.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          {t('adminCoupons.emptyList')}
                        </TableCell>
                      </TableRow>
                    )}
                    {coupons.map((c) => {
                      const st = getCouponStatus(c)
                      return (
                        <TableRow key={c._id} hover>
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800 }}>{c.code}</TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{c.currency}</Typography>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {c.discountType === 'percentage'
                              ? `-${c.discountValue}%`
                              : `-${formatMoney(c.discountValue, c.currency === 'USD' ? 'USD' : 'VND')}`}
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" display="block">
                              {dayjs(c.validFrom).format('DD/MM/YY HH:mm')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {dayjs(c.validUntil).format('DD/MM/YY HH:mm')}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {c.usedCount || 0} / {c.usageLimit ?? '∞'}
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Chip size="small" color={st.color} label={t(`adminCoupons.statuses.${st.key}`)} />
                              <Switch
                                size="small"
                                checked={Boolean(c.isActive)}
                                onChange={() => handleToggleField(c, 'isActive')}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Tooltip title={t('adminCoupons.isFeaturedLabel')}>
                              <IconButton size="small" onClick={() => handleToggleField(c, 'isFeatured')} color={c.isFeatured ? 'warning' : 'default'}>
                                {c.isFeatured ? <StarRoundedIcon /> : <StarOutlineRoundedIcon />}
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              aria-label={t('common.edit')}
                              onClick={() => { setEditingCoupon(c); setDialogOpen(true) }}
                            >
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              aria-label={t('common.delete')}
                              onClick={() => handleDelete(c)}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </>
        )}
      </Container>

      <CouponFormDialog
        open={dialogOpen}
        coupon={editingCoupon}
        onClose={() => { setDialogOpen(false); setEditingCoupon(null) }}
        onSave={handleSaveCoupon}
      />
    </Box>
  )
}
