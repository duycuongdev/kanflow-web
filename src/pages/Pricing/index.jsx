import { useSelector } from 'react-redux'
import { useLocation, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded'
import AppBar from '~/components/AppBar/AppBar'
import ModeSelect from '~/components/ModeSelect/ModeSelect'
import LanguageSelect from '~/components/LanguageSelect/LanguageSelect'
import KanflowIcon from '~/components/Icons/KanflowIcon'
import PricingCheckoutContent from '~/components/Billing/PricingCheckoutContent'
import { selectCurrentUser } from '~/redux/user/userSlice'

export default function Pricing() {
  const { t } = useTranslation()
  const location = useLocation()
  const currentUser = useSelector(selectCurrentUser)
  const searchParams = new URLSearchParams(location.search)
  const initialPlan = searchParams.get('plan') || 'pro_yearly'
  const initialCoupon = searchParams.get('coupon') || ''

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0b1120' : '#f8fafc',
      pb: { xs: 10, sm: 6 }
    }}>
      {currentUser ? (
        <AppBar />
      ) : (
        <Box sx={{
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#0052cc',
          py: 1.5,
          px: 2,
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
              <KanflowIcon sx={{ color: 'white' }} />
              <Typography variant="h6" fontWeight={800} color="white">Kanflow</Typography>
            </Link>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ModeSelect variant="appbar" />
              <LanguageSelect variant="appbar" />
              <Button component={Link} to="/login" sx={{ color: 'white', fontWeight: 600 }}>
                {t('home.logIn')}
              </Button>
            </Box>
          </Container>
        </Box>
      )}

      <Container maxWidth="lg" sx={{ pt: { xs: 3, sm: 5 }, px: { xs: 1.5, sm: 3 } }}>
        <Box sx={{ mb: 2 }}>
          <Button
            component={Link}
            to={currentUser ? '/boards' : '/'}
            startIcon={<ArrowBackRoundedIcon />}
            size="small"
            sx={{ fontWeight: 600 }}
          >
            {currentUser ? t('board.goToMyBoards') : t('auth.footerHome')}
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.8,
            px: 1.8,
            py: 0.6,
            borderRadius: 99,
            bgcolor: 'rgba(37, 99, 235, 0.1)',
            color: '#2563EB',
            fontWeight: 700,
            fontSize: '0.82rem',
            mb: 1.5
          }}>
            <WorkspacePremiumRoundedIcon fontSize="small" />
            <span>Kanflow Pro</span>
          </Box>
          <Typography variant="h3" fontWeight={900} sx={{ fontSize: { xs: '1.85rem', sm: '2.6rem' }, mb: 1 }}>
            {t('billing.pageTitle')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 620, mx: 'auto', fontSize: '1rem' }}>
            {t('billing.pageSubtitle')}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 4 },
            borderRadius: '5px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#101828' : '#ffffff'
          }}
        >
          <PricingCheckoutContent initialPlan={initialPlan} initialCoupon={initialCoupon} />
        </Paper>
      </Container>
    </Box>
  )
}
