import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import Switch from '@mui/material/Switch'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded'

const PLAN_OPTIONS = ['pro_monthly', 'pro_yearly', 'pro_lifetime']

const toDateTimeLocal = (epochMs) => dayjs(epochMs || Date.now()).format('YYYY-MM-DDTHH:mm')

export default function CouponFormDialog({ open, coupon, onClose, onSave }) {
  const { t } = useTranslation()
  const isEditing = Boolean(coupon?._id)

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [discountType, setDiscountType] = useState('percentage')
  const [discountValue, setDiscountValue] = useState('25')
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('')
  const [currency, setCurrency] = useState('ALL')
  const [applicablePlans, setApplicablePlans] = useState([])
  const [minOrderValue, setMinOrderValue] = useState('0')
  const [validFromStr, setValidFromStr] = useState(toDateTimeLocal(Date.now()))
  const [validUntilStr, setValidUntilStr] = useState(toDateTimeLocal(Date.now() + 7 * 86400000))
  const [usageLimit, setUsageLimit] = useState('')
  const [perUserLimit, setPerUserLimit] = useState('1')
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (coupon) {
      setCode(coupon.code || '')
      setName(coupon.name || '')
      setDescription(coupon.description || '')
      setDiscountType(coupon.discountType || 'percentage')
      setDiscountValue(String(coupon.discountValue ?? '25'))
      setMaxDiscountAmount(coupon.maxDiscountAmount ? String(coupon.maxDiscountAmount) : '')
      setCurrency(coupon.currency || 'ALL')
      setApplicablePlans(Array.isArray(coupon.applicablePlans) ? coupon.applicablePlans : [])
      setMinOrderValue(String(coupon.minOrderValue ?? '0'))
      setValidFromStr(toDateTimeLocal(coupon.validFrom))
      setValidUntilStr(toDateTimeLocal(coupon.validUntil))
      setUsageLimit(coupon.usageLimit ? String(coupon.usageLimit) : '')
      setPerUserLimit(String(coupon.perUserLimit ?? '1'))
      setIsActive(Boolean(coupon.isActive))
      setIsFeatured(Boolean(coupon.isFeatured))
    } else {
      const now = Date.now()
      setCode('')
      setName('')
      setDescription('')
      setDiscountType('percentage')
      setDiscountValue('25')
      setMaxDiscountAmount('')
      setCurrency('ALL')
      setApplicablePlans([])
      setMinOrderValue('0')
      setValidFromStr(toDateTimeLocal(now))
      setValidUntilStr(toDateTimeLocal(now + 7 * 86400000))
      setUsageLimit('')
      setPerUserLimit('1')
      setIsActive(true)
      setIsFeatured(false)
    }
  }, [open, coupon])

  const generateCode = () => {
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase()
    setCode(`KANFLOW${suffix}`)
  }

  const applyPresetDays = (days) => {
    const baseMs = Date.parse(validFromStr) || Date.now()
    setValidUntilStr(toDateTimeLocal(baseMs + days * 86400000))
  }

  const togglePlan = (planId) => {
    setApplicablePlans(prev =>
      prev.includes(planId) ? prev.filter(id => id !== planId) : [...prev, planId]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validFrom = Date.parse(validFromStr)
    const validUntil = Date.parse(validUntilStr)
    if (!code.trim() || !name.trim() || Number.isNaN(validFrom) || Number.isNaN(validUntil)) return

    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim(),
      discountType,
      discountValue: Number(discountValue),
      maxDiscountAmount: maxDiscountAmount.trim() ? Number(maxDiscountAmount) : null,
      currency: discountType === 'fixed' && currency === 'ALL' ? 'VND' : currency,
      applicablePlans,
      minOrderValue: Number(minOrderValue) || 0,
      validFrom,
      validUntil,
      usageLimit: usageLimit.trim() ? Number(usageLimit) : null,
      perUserLimit: Math.max(1, Number(perUserLimit) || 1),
      isActive,
      isFeatured
    }

    setSaving(true)
    try {
      await onSave(payload)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={800}>
          {isEditing ? t('adminCoupons.editTitle') : t('adminCoupons.createTitle')}
        </Typography>
        <IconButton onClick={onClose} aria-label={t('common.close')}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              required
              fullWidth
              size="small"
              label={t('adminCoupons.codeLabel')}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
              placeholder="BLACKFRIDAY30"
            />
            <Button
              variant="outlined"
              startIcon={<AutoFixHighRoundedIcon />}
              onClick={generateCode}
              sx={{ flexShrink: 0, fontWeight: 600 }}
            >
              {t('adminCoupons.generate')}
            </Button>
          </Box>

          <TextField
            required
            fullWidth
            size="small"
            label={t('adminCoupons.campaignNameLabel')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Flash Sale 12/12"
          />

          <TextField
            fullWidth
            size="small"
            label={t('common.description')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
            <TextField
              select
              size="small"
              label={t('adminCoupons.discountType')}
              value={discountType}
              onChange={(e) => {
                const nextType = e.target.value
                setDiscountType(nextType)
                if (nextType === 'fixed' && currency === 'ALL') {
                  setCurrency('VND')
                }
              }}
            >
              <MenuItem value="percentage">{t('adminCoupons.typePercent')}</MenuItem>
              <MenuItem value="fixed">{t('adminCoupons.typeFixed')}</MenuItem>
            </TextField>

            <TextField
              required
              size="small"
              type="number"
              label={discountType === 'percentage' ? t('adminCoupons.percentValue') : t('adminCoupons.fixedValue')}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              inputProps={{ min: 1, max: discountType === 'percentage' ? 100 : undefined, step: 'any' }}
            />

            <TextField
              select
              size="small"
              label={t('adminCoupons.currencyScope')}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {discountType === 'percentage' && <MenuItem value="ALL">{t('adminCoupons.currencyAll')}</MenuItem>}
              <MenuItem value="VND">VND (₫)</MenuItem>
              <MenuItem value="USD">USD ($)</MenuItem>
            </TextField>
          </Box>

          {discountType === 'percentage' && (
            <TextField
              size="small"
              type="number"
              label={t('adminCoupons.maxDiscountOptional')}
              value={maxDiscountAmount}
              onChange={(e) => setMaxDiscountAmount(e.target.value)}
              inputProps={{ min: 1, step: 'any' }}
            />
          )}

          <Box>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              {t('adminCoupons.applicablePlansHint')}
            </Typography>
            <Stack direction="row" flexWrap="wrap" spacing={1}>
              {PLAN_OPTIONS.map((planId) => (
                <FormControlLabel
                  key={planId}
                  control={
                    <Checkbox
                      size="small"
                      checked={applicablePlans.includes(planId)}
                      onChange={() => togglePlan(planId)}
                    />
                  }
                  label={<Typography variant="body2">{t(`billing.plans.${planId}.name`)}</Typography>}
                />
              ))}
            </Stack>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField
              required
              size="small"
              type="datetime-local"
              label={t('adminCoupons.validFrom')}
              value={validFromStr}
              onChange={(e) => setValidFromStr(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              required
              size="small"
              type="datetime-local"
              label={t('adminCoupons.validUntil')}
              value={validUntilStr}
              onChange={(e) => setValidUntilStr(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="caption" color="text.secondary">{t('adminCoupons.quickDuration')}:</Typography>
            {[1, 3, 7, 30].map((d) => (
              <Chip key={d} size="small" label={`+${d} ${t('adminCoupons.daysUnit')}`} onClick={() => applyPresetDays(d)} clickable />
            ))}
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
            <TextField
              size="small"
              type="number"
              label={t('adminCoupons.usageLimitOptional')}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              inputProps={{ min: 1 }}
            />
            <TextField
              size="small"
              type="number"
              label={t('adminCoupons.perUserLimit')}
              value={perUserLimit}
              onChange={(e) => setPerUserLimit(e.target.value)}
              inputProps={{ min: 1 }}
            />
            <TextField
              size="small"
              type="number"
              label={t('adminCoupons.minOrderValue')}
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              inputProps={{ min: 0, step: 'any' }}
            />
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControlLabel
              control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
              label={t('adminCoupons.isActiveLabel')}
            />
            <FormControlLabel
              control={<Switch checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} color="warning" />}
              label={t('adminCoupons.isFeaturedLabel')}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={saving} sx={{ fontWeight: 700, bgcolor: '#2563EB' }}>
            {saving ? t('common.loading') : (isEditing ? t('common.save') : t('common.create'))}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
