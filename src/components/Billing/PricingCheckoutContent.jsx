import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import QRCode from 'qrcode'
import { PolarEmbedCheckout } from '@polar-sh/checkout/embed'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import CircularProgress from '@mui/material/CircularProgress'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded'
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import LockOpenRoundedIcon from '@mui/icons-material/LockOpenRounded'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import PublicRoundedIcon from '@mui/icons-material/PublicRounded'
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded'

import {
  fetchBillingPlansAPI,
  fetchMyBillingAPI,
  selectBillingPlansData,
  selectMyBilling,
  selectIsPro
} from '~/redux/billing/billingSlice'
import { fetchCurrentUserAPI, selectCurrentUser } from '~/redux/user/userSlice'
import {
  validateCouponAPI,
  createCheckoutAPI,
  fetchOrderStatusAPI,
  confirmDemoOrderAPI
} from '~/apis'
import { socketIoInstance } from '~/socketClient'
import {
  PLAN_CATALOG_DEFAULTS,
  formatMoney,
  formatCountdownParts,
  roundPriceForCurrency
} from './billingUtils'

export default function PricingCheckoutContent({
  triggerFeature = null,
  initialPlan = 'pro_yearly',
  initialCoupon = '',
  compact = false,
  onSuccessComplete
}) {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const theme = useTheme()

  const currentUser = useSelector(selectCurrentUser)
  const plansData = useSelector(selectBillingPlansData)
  const myBilling = useSelector(selectMyBilling)
  const isPro = useSelector(selectIsPro)

  const [currency, setCurrency] = useState(() => (i18n.language?.startsWith('en') ? 'USD' : 'VND'))
  const [selectedPlan, setSelectedPlan] = useState(initialPlan || 'pro_yearly')
  const [couponInput, setCouponInput] = useState(initialCoupon || '')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [validatingCoupon, setValidatingCoupon] = useState(false)
  const [creatingCheckout, setCreatingCheckout] = useState(false)
  const [checkoutSession, setCheckoutSession] = useState(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [embedOpen, setEmbedOpen] = useState(false)
  const [confirmingDemo, setConfirmingDemo] = useState(false)
  const [paymentSucceeded, setPaymentSucceeded] = useState(false)
  const [nowTick, setNowTick] = useState(Date.now())

  useEffect(() => {
    if (!plansData) {
      dispatch(fetchBillingPlansAPI())
    }
    if (currentUser && !myBilling) {
      dispatch(fetchMyBillingAPI())
    }
  }, [dispatch, plansData, currentUser, myBilling])

  const featuredCampaign = plansData?.featuredCoupon || null
  const countdown = useMemo(
    () => (featuredCampaign?.validUntil ? formatCountdownParts(featuredCampaign.validUntil, nowTick) : null),
    [featuredCampaign?.validUntil, nowTick]
  )

  useEffect(() => {
    if (!featuredCampaign?.validUntil) return undefined
    const timer = setInterval(() => setNowTick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [featuredCampaign?.validUntil])

  const paidPlans = useMemo(() => {
    const source = plansData?.plans || PLAN_CATALOG_DEFAULTS
    return source.filter(p => p.id !== 'free')
  }, [plansData?.plans])

  const activePlanObj = useMemo(
    () => paidPlans.find(p => p.id === selectedPlan) || paidPlans[1] || paidPlans[0],
    [paidPlans, selectedPlan]
  )

  const handleApplyCoupon = useCallback(async (overrideCode = null, targetPlan = selectedPlan, targetCurrency = currency) => {
    const code = String(overrideCode !== null ? overrideCode : couponInput).trim().toUpperCase()
    if (!code) {
      setAppliedCoupon(null)
      setCouponError('')
      return
    }
    if (!currentUser) {
      navigate('/login')
      return
    }
    setValidatingCoupon(true)
    setCouponError('')
    try {
      const res = await validateCouponAPI({ code, plan: targetPlan, currency: targetCurrency })
      setAppliedCoupon(res)
      setCouponInput(code)
      toast.success(t('billing.couponAppliedToast', { code }))
    } catch (err) {
      setAppliedCoupon(null)
      setCouponError(err?.response?.data?.message || t('billing.couponInvalid'))
    } finally {
      setValidatingCoupon(false)
    }
  }, [couponInput, currentUser, currency, navigate, selectedPlan, t])

  // Nếu có coupon từ URL hoặc đổi gói/tiền tệ sau khi đã áp dụng mã -> kiểm tra lại tự động
  useEffect(() => {
    if (appliedCoupon?.coupon?.code && currentUser) {
      validateCouponAPI({
        code: appliedCoupon.coupon.code,
        plan: selectedPlan,
        currency
      }).then((res) => {
        setAppliedCoupon(res)
        setCouponError('')
      }).catch((err) => {
        setAppliedCoupon(null)
        setCouponError(err?.response?.data?.message || t('billing.couponInvalid'))
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlan, currency])

  // Tự động kiểm tra đơn hàng realtime qua polling + Socket khi đang mở màn hình chờ thanh toán
  useEffect(() => {
    const orderId = checkoutSession?.order?._id
    if (!orderId || paymentSucceeded || checkoutSession?.order?.status === 'completed') return undefined

    const markSuccess = () => {
      setPaymentSucceeded(true)
      dispatch(fetchMyBillingAPI())
      dispatch(fetchCurrentUserAPI())
      toast.success(t('billing.upgradeSuccessToast'))
      if (onSuccessComplete) onSuccessComplete()
    }

    const handleSocketUpdate = (payload) => {
      if (payload?.orderId === orderId) {
        markSuccess()
      }
    }
    socketIoInstance.on('BE_SUBSCRIPTION_UPDATED', handleSocketUpdate)

    const pollInterval = setInterval(async () => {
      try {
        const latest = await fetchOrderStatusAPI(orderId)
        if (latest?.status === 'completed') {
          clearInterval(pollInterval)
          markSuccess()
        } else if (latest?.status === 'canceled' || latest?.status === 'failed') {
          clearInterval(pollInterval)
          setCheckoutSession(prev => prev ? { ...prev, order: latest } : null)
        }
      } catch {
        // ignore transient poll error
      }
    }, 3000)

    return () => {
      socketIoInstance.off('BE_SUBSCRIPTION_UPDATED', handleSocketUpdate)
      clearInterval(pollInterval)
    }
  }, [checkoutSession?.order?._id, checkoutSession?.order?.status, dispatch, onSuccessComplete, paymentSucceeded, t])

  const estimatePlanPricing = (planObj) => {
    const basePrice = planObj.prices?.[currency] || 0
    if (!appliedCoupon?.coupon) {
      return { originalPrice: basePrice, finalPrice: basePrice, hasDiscount: false }
    }
    const c = appliedCoupon.coupon
    if (c.currency && c.currency !== 'ALL' && c.currency !== currency) {
      return { originalPrice: basePrice, finalPrice: basePrice, hasDiscount: false }
    }
    let disc = 0
    if (c.discountType === 'percentage') {
      disc = basePrice * (Number(c.discountValue) / 100)
      if (c.maxDiscountAmount) disc = Math.min(disc, Number(c.maxDiscountAmount))
    } else {
      disc = Number(c.discountValue)
    }
    const clampedDisc = Math.min(basePrice, roundPriceForCurrency(disc, currency))
    return {
      originalPrice: basePrice,
      finalPrice: roundPriceForCurrency(basePrice - clampedDisc, currency),
      hasDiscount: clampedDisc > 0
    }
  }

  const activeOriginalPrice = appliedCoupon?.valid
    ? appliedCoupon.originalPrice
    : (activePlanObj?.prices?.[currency] || 0)
  const activeDiscountAmount = appliedCoupon?.valid ? appliedCoupon.discountAmount : 0
  const activeFinalPrice = appliedCoupon?.valid ? appliedCoupon.finalPrice : activeOriginalPrice

  // Tạo ảnh VietQR inline từ chuỗi EMVCo khi thanh toán PayOS
  useEffect(() => {
    let active = true
    if (checkoutSession?.mode === 'live' && checkoutSession?.qrCode) {
      QRCode.toDataURL(checkoutSession.qrCode, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' }
      })
        .then((url) => { if (active) setQrDataUrl(url) })
        .catch(() => { if (active) setQrDataUrl('') })
    } else {
      setQrDataUrl('')
    }
    return () => { active = false }
  }, [checkoutSession?.mode, checkoutSession?.qrCode])

  const openPolarEmbeddedCheckout = useCallback(async (url) => {
    if (!url) return
    try {
      setEmbedOpen(true)
      const instance = await PolarEmbedCheckout.create(
        url,
        theme.palette.mode === 'dark' ? 'dark' : 'light'
      )
      instance.addEventListener('close', () => setEmbedOpen(false))
      instance.addEventListener('success', () => {
        setEmbedOpen(false)
        dispatch(fetchMyBillingAPI())
        dispatch(fetchCurrentUserAPI())
      })
    } catch {
      setEmbedOpen(false)
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }, [theme.palette.mode, dispatch])

  const handleCheckout = async () => {
    if (!currentUser) {
      navigate('/login')
      return
    }
    const provider = currency === 'VND' ? 'payos' : (plansData?.providers?.activeIntlProvider || 'intl')
    setCreatingCheckout(true)
    try {
      const res = await createCheckoutAPI({
        plan: selectedPlan,
        currency,
        provider,
        couponCode: appliedCoupon?.coupon?.code || ''
      })

      if (res.mode === 'instant_free' || res.order?.status === 'completed') {
        setCheckoutSession(res)
        setPaymentSucceeded(true)
        dispatch(fetchMyBillingAPI())
        dispatch(fetchCurrentUserAPI())
        toast.success(t('billing.upgradeSuccessToast'))
        if (onSuccessComplete) onSuccessComplete()
        return
      }

      setCheckoutSession(res)
      if (res.mode === 'live' && res.checkoutUrl && provider !== 'payos') {
        if (provider === 'polar') {
          openPolarEmbeddedCheckout(res.checkoutUrl)
        } else {
          window.open(res.checkoutUrl, '_blank', 'noopener,noreferrer')
        }
      }
    } catch {
      // Lỗi đã được interceptor thông báo
    } finally {
      setCreatingCheckout(false)
    }
  }

  const handleDemoConfirm = async (action) => {
    if (!checkoutSession?.order?._id) return
    setConfirmingDemo(true)
    try {
      const res = await confirmDemoOrderAPI(checkoutSession.order._id, action)
      if (action === 'complete' && res?.order?.status === 'completed') {
        setPaymentSucceeded(true)
        dispatch(fetchMyBillingAPI())
        dispatch(fetchCurrentUserAPI())
        toast.success(t('billing.upgradeSuccessToast'))
        if (onSuccessComplete) onSuccessComplete()
      } else {
        setCheckoutSession(null)
        toast.info(t('billing.orderCanceledToast'))
      }
    } catch {
      // handled
    } finally {
      setConfirmingDemo(false)
    }
  }

  const featureComparisonItems = [
    t('billing.featUnlimitedBoards'),
    t('billing.featUnlimitedAi'),
    t('billing.featAiBoardGen'),
    t('billing.featUnlimitedFocus'),
    t('billing.featExportBoard'),
    t('billing.featLargeAttachments')
  ]

  // Màn hình hoàn tất nâng cấp Pro
  if (paymentSucceeded) {
    return (
      <Box sx={{ textAlign: 'center', py: { xs: 3, sm: 5 }, px: 2 }}>
        <Box sx={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          mx: 'auto',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(16, 185, 129, 0.14)',
          color: '#10b981'
        }}>
          <VerifiedRoundedIcon sx={{ fontSize: 42 }} />
        </Box>
        <Typography variant="h5" fontWeight={800} sx={{ mb: 1 }}>
          {t('billing.welcomeProTitle')}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mb: 3 }}>
          {t('billing.welcomeProSubtitle')}
        </Typography>
        <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            onClick={() => {
              setPaymentSucceeded(false)
              setCheckoutSession(null)
              if (onSuccessComplete) onSuccessComplete()
              else navigate('/boards')
            }}
            sx={{ borderRadius: '5px', px: 3, py: 1.2, fontWeight: 700, bgcolor: '#0052cc' }}
          >
            {t('billing.startUsingPro')}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              setPaymentSucceeded(false)
              setCheckoutSession(null)
              if (onSuccessComplete) onSuccessComplete()
              navigate('/settings/billing')
            }}
            sx={{ borderRadius: '5px', px: 3, py: 1.2, fontWeight: 600 }}
          >
            {t('billing.viewBillingDetails')}
          </Button>
        </Stack>
      </Box>
    )
  }

  // Màn hình chờ thanh toán (QR PayOS / Lemon Squeezy / Sandbox Demo)
  if (checkoutSession) {
    const order = checkoutSession.order
    const isDemo = checkoutSession.mode === 'demo'
    const isVnd = order?.currency === 'VND'

    return (
      <Box sx={{ py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isVnd ? <QrCode2RoundedIcon color="primary" /> : <CreditCardRoundedIcon color="primary" />}
            <Typography variant="h6" fontWeight={700}>
              {isVnd ? t('billing.payosTitle') : t('billing.intlCheckoutTitle')}
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<CloseRoundedIcon />}
            onClick={() => setCheckoutSession(null)}
            sx={{ fontWeight: 600 }}
          >
            {t('billing.changePlan')}
          </Button>
        </Box>

        {isDemo && (
          <Alert severity="info" sx={{ mb: 2.5, borderRadius: '5px' }}>
            {t('billing.sandboxNotice')}
          </Alert>
        )}

        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: '5px', mb: 2.5 }}>
          <Stack spacing={1.5}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">{t('billing.orderNumber')}</Typography>
              <Typography fontWeight={700} sx={{ fontFamily: 'monospace' }}>{order?.orderNumber}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">{t('billing.selectedPlan')}</Typography>
              <Typography fontWeight={700}>{t(`billing.plans.${order?.plan}.name`)}</Typography>
            </Box>
            {order?.couponCode && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">{t('billing.promoCodeLabel')}</Typography>
                <Chip size="small" color="success" label={`${order.couponCode} (-${formatMoney(order.discountAmount, order.currency)})`} />
              </Box>
            )}
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>{t('billing.totalDue')}</Typography>
              <Typography variant="h5" fontWeight={800} color="primary.main">
                {formatMoney(order?.finalPrice, order?.currency)}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {checkoutSession.mode === 'live' && isVnd && (checkoutSession.qrCode || checkoutSession.checkoutUrl) && (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderRadius: '5px',
              mb: 1,
              bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.7)' : '#f8fafc'
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: 3 }}>
              {/* Mã VietQR quét trực tiếp trong web */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '5px',
                  bgcolor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 224,
                  height: 224
                }}
              >
                {qrDataUrl ? (
                  <Box
                    component="img"
                    src={qrDataUrl}
                    alt="VietQR"
                    sx={{ width: '100%', height: '100%', display: 'block', borderRadius: 1 }}
                  />
                ) : (
                  <CircularProgress size={28} />
                )}
              </Box>

              {/* Thông tin chuyển khoản thủ công & Copy nhanh */}
              <Box sx={{ flex: 1, width: '100%' }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <AccountBalanceRoundedIcon fontSize="small" color="primary" />
                  {t('billing.payosLiveInstruction')}
                </Typography>

                <Stack spacing={1} sx={{ mb: 2 }}>
                  {checkoutSession.bankInfo?.accountName && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" color="text.secondary">Chủ TK</Typography>
                      <Typography variant="body2" fontWeight={700}>{checkoutSession.bankInfo.accountName}</Typography>
                    </Box>
                  )}
                  {checkoutSession.bankInfo?.accountNumber && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" color="text.secondary">Số TK</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums' }}>
                          {checkoutSession.bankInfo.accountNumber}
                        </Typography>
                        <IconButton
                          size="small"
                          aria-label="Copy account number"
                          onClick={() => {
                            navigator.clipboard?.writeText(checkoutSession.bankInfo.accountNumber)
                            toast.success('Đã sao chép số tài khoản')
                          }}
                        >
                          <ContentCopyRoundedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Box>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" color="text.secondary">Nội dung CK</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                        {`Kanflow ${order?.orderNumber || ''}`}
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label="Copy transfer note"
                        onClick={() => {
                          navigator.clipboard?.writeText(`Kanflow ${order?.orderNumber || ''}`)
                          toast.success('Đã sao chép nội dung chuyển khoản')
                        }}
                      >
                        <ContentCopyRoundedIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>
                  </Box>
                </Stack>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">
                    {t('billing.waitingPaymentSync')}
                  </Typography>
                </Box>

                {checkoutSession.checkoutUrl && (
                  <Button
                    size="small"
                    variant="text"
                    endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 14 }} />}
                    href={checkoutSession.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ px: 0, fontWeight: 600 }}
                  >
                    {t('billing.openPayosCheckout')}
                  </Button>
                )}
              </Box>
            </Box>
          </Paper>
        )}

        {checkoutSession.mode === 'live' && !isVnd && checkoutSession.checkoutUrl && (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('billing.lsLiveInstruction')}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" alignItems="center" sx={{ mb: 2 }}>
              <Button
                variant="contained"
                size="large"
                disabled={embedOpen}
                startIcon={<CreditCardRoundedIcon />}
                onClick={() => openPolarEmbeddedCheckout(checkoutSession.checkoutUrl)}
                sx={{ borderRadius: '5px', px: 3.5, py: 1.3, fontWeight: 700, bgcolor: '#0052cc' }}
              >
                {embedOpen ? t('billing.waitingPaymentSync') : t('billing.openLemonCheckout')}
              </Button>
              <Button
                variant="text"
                size="small"
                endIcon={<OpenInNewRoundedIcon />}
                href={checkoutSession.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ fontWeight: 600 }}
              >
                Mở tab mới
              </Button>
            </Stack>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1 }}>
              <CircularProgress size={16} />
              <Typography variant="caption" color="text.secondary">
                {t('billing.waitingPaymentSync')}
              </Typography>
            </Box>
          </Box>
        )}

        {isDemo && (
          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: '5px',
              textAlign: 'center',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(37, 99, 235, 0.08)' : '#f8fafc'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1.5 }}>
              {isVnd ? <QrCode2RoundedIcon sx={{ fontSize: 36, color: '#0052cc' }} /> : <CreditCardRoundedIcon sx={{ fontSize: 36, color: '#0052cc' }} />}
              <Typography variant="subtitle1" fontWeight={700}>
                {isVnd ? t('billing.demoQrTitle') : t('billing.demoCardTitle')}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              {isVnd ? t('billing.demoQrDesc') : t('billing.demoCardDesc')}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
              <Button
                variant="contained"
                color="success"
                disabled={confirmingDemo}
                onClick={() => handleDemoConfirm('complete')}
                startIcon={confirmingDemo ? <CircularProgress size={16} color="inherit" /> : <CheckCircleRoundedIcon />}
                sx={{ borderRadius: '5px', px: 3, py: 1.2, fontWeight: 700 }}
              >
                {t('billing.demoConfirmSuccess')}
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                disabled={confirmingDemo}
                onClick={() => handleDemoConfirm('cancel')}
                sx={{ borderRadius: '5px', px: 3, py: 1.2, fontWeight: 600 }}
              >
                {t('common.cancel')}
              </Button>
            </Stack>
          </Paper>
        )}
      </Box>
    )
  }

  return (
    <Box>
      {/* Cảnh báo ngữ cảnh khi tính năng Pro bị khóa kích hoạt modal */}
      {triggerFeature && (
        <Alert
          severity="info"
          icon={<LockOpenRoundedIcon />}
          sx={{ mb: 2.5, borderRadius: '5px', fontWeight: 500 }}
        >
          {t(`billing.triggerReasons.${triggerFeature}`, { defaultValue: t('billing.triggerReasons.DEFAULT') })}
        </Alert>
      )}

      {/* Banner Chiến dịch Mã giảm giá nổi bật theo thời điểm */}
      {featuredCampaign && countdown && !countdown.expired && (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.8, sm: 2.2 },
            mb: 3,
            borderRadius: '5px',
            background: (theme) => theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(234, 88, 12, 0.22) 0%, rgba(37, 99, 235, 0.22) 100%)'
              : 'linear-gradient(135deg, #fff7ed 0%, #eff6ff 100%)',
            border: '1px solid',
            borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(251, 146, 60, 0.35)' : '#fed7aa',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: '5px',
              bgcolor: '#ea580c',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <LocalOfferRoundedIcon fontSize="small" />
            </Box>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography fontWeight={800} sx={{ fontSize: '0.95rem' }}>
                  {featuredCampaign.name}
                </Typography>
                <Chip
                  size="small"
                  label={featuredCampaign.discountType === 'percentage'
                    ? `-${featuredCampaign.discountValue}%`
                    : `-${formatMoney(featuredCampaign.discountValue, featuredCampaign.currency === 'USD' ? 'USD' : 'VND')}`}
                  sx={{ bgcolor: '#ea580c', color: 'white', fontWeight: 800, height: 22 }}
                />
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5, color: 'text.secondary' }}>
                <AccessTimeRoundedIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption" fontWeight={600}>
                  {t('billing.campaignEndsIn', {
                    time: `${countdown.days > 0 ? `${countdown.days}d ` : ''}${countdown.hours}:${countdown.minutes}:${countdown.seconds}`
                  })}
                </Typography>
              </Stack>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
            <Chip
              label={featuredCampaign.code}
              variant="outlined"
              icon={<ContentCopyRoundedIcon sx={{ fontSize: 14 }} />}
              onClick={() => {
                navigator.clipboard?.writeText(featuredCampaign.code)
                toast.info(t('billing.copiedCode', { code: featuredCampaign.code }))
              }}
              sx={{
                fontWeight: 800,
                fontFamily: 'monospace',
                cursor: 'pointer',
                borderStyle: 'dashed',
                borderColor: '#ea580c'
              }}
            />
            <Button
              size="small"
              variant="contained"
              onClick={() => handleApplyCoupon(featuredCampaign.code)}
              sx={{
                bgcolor: '#ea580c',
                '&:hover': { bgcolor: '#c2410c' },
                fontWeight: 700,
                borderRadius: '5px',
                px: 2,
                minHeight: 36
              }}
            >
              {t('billing.applyNow')}
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Thanh chọn Tiền tệ (VND nội địa / USD quốc tế) + Trạng thái hiện tại */}
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 1.5,
        mb: 2.5
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            {t('billing.selectRegionCurrency')}
          </Typography>
          {isPro && (
            <Chip
              size="small"
              icon={<WorkspacePremiumRoundedIcon sx={{ fontSize: 15 }} />}
              label={t('billing.currentlyPro')}
              color="primary"
              sx={{ fontWeight: 700 }}
            />
          )}
        </Box>

        <ToggleButtonGroup
          value={currency}
          exclusive
          size="small"
          onChange={(_e, nextCurrency) => {
            if (nextCurrency) setCurrency(nextCurrency)
          }}
          sx={{
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
            borderRadius: '5px',
            p: 0.4,
            '& .MuiToggleButton-root': {
              border: 0,
              borderRadius: '5px !important',
              px: 1.8,
              py: 0.7,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.82rem'
            }
          }}
        >
          <ToggleButton value="VND">
            <AccountBalanceRoundedIcon sx={{ fontSize: 16, mr: 0.7 }} />
            VND ({t('billing.vietnamPayos')})
          </ToggleButton>
          <ToggleButton value="USD">
            <PublicRoundedIcon sx={{ fontSize: 16, mr: 0.7 }} />
            USD ({t('billing.globalCard')})
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Lưới 3 gói Pro (Monthly, Yearly, Lifetime) */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
        gap: 2,
        mb: 3
      }}>
        {paidPlans.map((plan) => {
          const isSelected = selectedPlan === plan.id
          const { originalPrice, finalPrice, hasDiscount } = estimatePlanPricing(plan)
          return (
            <Paper
              key={plan.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedPlan(plan.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setSelectedPlan(plan.id)
                }
              }}
              elevation={0}
              sx={{
                position: 'relative',
                p: 2.5,
                borderRadius: '5px',
                cursor: 'pointer',
                border: '2px solid',
                borderColor: isSelected
                  ? '#2563EB'
                  : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : '#e2e8f0',
                bgcolor: isSelected
                  ? (theme) => theme.palette.mode === 'dark' ? 'rgba(37, 99, 235, 0.14)' : 'rgba(37, 99, 235, 0.04)'
                  : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#ffffff',
                transition: 'all 0.18s ease',
                '&:hover': {
                  borderColor: '#2563EB',
                  transform: 'translateY(-2px)'
                },
                '&:focus-visible': {
                  outline: '2px solid #2563EB',
                  outlineOffset: 2
                }
              }}
            >
              {(plan.popular || plan.earlyBird) && (
                <Chip
                  size="small"
                  label={plan.popular ? t('billing.bestValue') : t('billing.earlyBird')}
                  sx={{
                    position: 'absolute',
                    top: -11,
                    right: 14,
                    fontWeight: 800,
                    fontSize: '0.7rem',
                    bgcolor: plan.popular ? '#2563EB' : '#8b5cf6',
                    color: 'white',
                    height: 22
                  }}
                />
              )}

              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 0.5 }}>
                {t(`billing.plans.${plan.id}.name`)}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', minHeight: 34, mb: 1.5 }}>
                {t(`billing.plans.${plan.id}.desc`)}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap', fontVariantNumeric: 'tabular-nums' }}>
                <Typography variant="h5" fontWeight={800} color={isSelected ? 'primary.main' : 'text.primary'} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatMoney(finalPrice, currency)}
                </Typography>
                {hasDiscount && (
                  <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums' }}>
                    {formatMoney(originalPrice, currency)}
                  </Typography>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                {t(`billing.plans.${plan.id}.cycleLabel`)}
              </Typography>
            </Paper>
          )
        })}
      </Box>

      {/* Bố cục dưới: Quyền lợi Pro (trái) + Thanh toán & Mã giảm giá (phải) */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: compact ? '1fr' : '1.1fr 0.9fr' },
        gap: 2.5,
        alignItems: 'start'
      }}>
        {/* Danh sách tính năng Pro */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: '5px',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#f8fafc'
          }}
        >
          <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <WorkspacePremiumRoundedIcon fontSize="small" color="primary" />
            {t('billing.proUnlocksTitle')}
          </Typography>
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: compact ? '1fr 1fr' : '1fr' },
            gap: 1.1
          }}>
            {featureComparisonItems.map((label, idx) => (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleRoundedIcon sx={{ fontSize: 18, color: '#10b981', flexShrink: 0 }} />
                <Typography variant="body2" fontWeight={500}>{label}</Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* Ô nhập Mã giảm giá + Tổng thanh toán */}
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '5px' }}>
          <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1.5 }}>
            {t('billing.checkoutSummary')}
          </Typography>

          {/* Nhập mã giảm giá */}
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <TextField
              size="small"
              fullWidth
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value.toUpperCase())
                if (couponError) setCouponError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleApplyCoupon()
                }
              }}
              placeholder={t('billing.couponPlaceholder')}
              inputProps={{ 'aria-label': t('billing.couponPlaceholder') }}
            />
            <Button
              variant="outlined"
              disabled={validatingCoupon || !couponInput.trim()}
              onClick={() => handleApplyCoupon()}
              sx={{ minWidth: 96, minHeight: 40, fontWeight: 700, borderRadius: '5px' }}
            >
              {validatingCoupon ? <CircularProgress size={16} /> : t('billing.applyBtn')}
            </Button>
          </Box>

          {couponError && (
            <Typography variant="caption" color="error" sx={{ display: 'block', mb: 1.5, fontWeight: 600 }}>
              {couponError}
            </Typography>
          )}

          {appliedCoupon?.valid && appliedCoupon?.coupon && (
            <Alert
              severity="success"
              sx={{ mb: 1.5, py: 0.3, borderRadius: '5px' }}
              action={
                <IconButton
                  size="small"
                  aria-label={t('common.close')}
                  onClick={() => {
                    setAppliedCoupon(null)
                    setCouponInput('')
                  }}
                >
                  <CloseRoundedIcon fontSize="inherit" />
                </IconButton>
              }
            >
              <Typography variant="caption" fontWeight={700}>
                {t('billing.couponSuccessLine', {
                  code: appliedCoupon.coupon.code,
                  saved: formatMoney(activeDiscountAmount, currency)
                })}
              </Typography>
            </Alert>
          )}

          <Stack spacing={1} sx={{ my: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">{t('billing.originalPrice')}</Typography>
              <Typography variant="body2" fontWeight={600}>{formatMoney(activeOriginalPrice, currency)}</Typography>
            </Box>
            {activeDiscountAmount > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="success.main">{t('billing.discount')}</Typography>
                <Typography variant="body2" fontWeight={700} color="success.main">
                  -{formatMoney(activeDiscountAmount, currency)}
                </Typography>
              </Box>
            )}
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={800}>{t('billing.totalDue')}</Typography>
              <Typography variant="h5" fontWeight={800} color="primary.main" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatMoney(activeFinalPrice, currency)}
              </Typography>
            </Box>
          </Stack>

          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            {currency === 'VND' ? t('billing.paymentMethodPayosHint') : t('billing.paymentMethodLemonHint')}
          </Typography>

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={creatingCheckout}
            onClick={handleCheckout}
            startIcon={creatingCheckout ? <CircularProgress size={18} color="inherit" /> : <WorkspacePremiumRoundedIcon />}
            sx={{
              minHeight: 46,
              borderRadius: '5px',
              fontWeight: 800,
              fontSize: '0.95rem',
              bgcolor: '#2563EB',
              '&:hover': { bgcolor: '#1d4ed8' }
            }}
          >
            {activeFinalPrice === 0
              ? t('billing.activateFreeWithCoupon')
              : (isPro ? t('billing.extendProBtn') : t('billing.upgradeCheckoutBtn'))}
          </Button>
        </Paper>
      </Box>
    </Box>
  )
}
