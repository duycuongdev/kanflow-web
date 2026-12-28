import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Unstable_Grid2'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Avatar from '@mui/material/Avatar'
import AvatarGroup from '@mui/material/AvatarGroup'
import Divider from '@mui/material/Divider'
import KanflowIcon from '~/components/Icons/KanflowIcon'
import ModeSelect from '~/components/ModeSelect/ModeSelect'
import LanguageSelect from '~/components/LanguageSelect/LanguageSelect'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import AmbientBackdrop3D from '~/components/AmbientBackdrop3D/AmbientBackdrop3D'
import { selectCurrentUser } from '~/redux/user/userSlice'

// Material UI Icons
import DashboardIcon from '@mui/icons-material/Dashboard'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import WatchLaterOutlinedIcon from '@mui/icons-material/WatchLaterOutlined'
import WallpaperOutlinedIcon from '@mui/icons-material/WallpaperOutlined'
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import FilterListIcon from '@mui/icons-material/FilterList'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import TranslateIcon from '@mui/icons-material/Translate'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'

function Home() {
  const { t } = useTranslation()
  const currentUser = useSelector(selectCurrentUser)

  const scrollToFeatures = () => {
    const section = document.getElementById('features')
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      '@supports (height: 100dvh)': { minHeight: '100dvh' },
      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0b1120' : '#ffffff',
      color: (theme) => theme.palette.mode === 'dark' ? '#f1f5f9' : '#0f172a',
      transition: 'background-color 0.3s ease'
    }}>
      {/* 1. Header / Navbar - đồng bộ màu xanh với AppBar các trang trong app */}
      <Box sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#0052cc',
        borderBottom: '1px solid',
        borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
        transition: 'background-color 0.3s ease'
      }}>
        <Container maxWidth="lg" sx={{ pt: 'calc(12px + env(safe-area-inset-top, 0px))', pb: 1.5, px: { xs: 1.5, sm: 3 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" aria-label="Kanflow" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <KanflowIcon sx={{ fontSize: 26, color: 'white' }} />
            <Typography component="span" variant="h5" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' }, fontWeight: 800, color: 'white', letterSpacing: '-0.5px' }}>
              Kanflow
            </Typography>
          </Link>

          {/* Action buttons */}
          <Stack direction="row" spacing={{ xs: 0.8, sm: 1.5 }} alignItems="center">
            <ModeSelect variant="appbar" />

            <LanguageSelect variant="appbar" />

            {currentUser ? (
              <>
                <Chip
                  avatar={<Avatar src={currentUser.avatar} alt={currentUser.displayName || currentUser.username} />}
                  label={currentUser.displayName || currentUser.username}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    fontWeight: 600,
                    color: 'white',
                    bgcolor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.25)'
                  }}
                />
                <Button
                  component={Link}
                  to="/boards"
                  variant="contained"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: { xs: '16px', sm: '20px' } }} />}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    textTransform: 'none',
                    fontWeight: 700,
                    px: { xs: 1.8, sm: 2.5 },
                    py: { xs: 0.8, sm: 1 },
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    borderRadius: '5px',
                    whiteSpace: 'nowrap',
                    bgcolor: 'white',
                    // Dark mode: primary.main là xanh nhạt, không đủ tương phản trên nền nút trắng
                    color: '#0052cc',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.18)',
                    '&:hover': { bgcolor: '#f1f5f9', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)' }
                  }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('home.goToBoards')}</Box>
                  <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{t('home.boardsShort')}</Box>
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  variant="text"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    textTransform: 'none',
                    fontWeight: 600,
                    color: 'white',
                    px: { xs: 1, sm: 1.5 },
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    minWidth: 'auto',
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.12)' }
                  }}
                >
                  {t('home.logIn')}
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    textTransform: 'none',
                    fontWeight: 700,
                    px: { xs: 1.8, sm: 2.5 },
                    py: { xs: 0.8, sm: 1 },
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    borderRadius: '5px',
                    whiteSpace: 'nowrap',
                    bgcolor: 'white',
                    // Dark mode: primary.main là xanh nhạt, không đủ tương phản trên nền nút trắng
                    color: '#0052cc',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.18)',
                    '&:hover': { bgcolor: '#f1f5f9', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)' }
                  }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('home.getTrelloFree')}</Box>
                  <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{t('auth.signUp')}</Box>
                </Button>
              </>
            )}
          </Stack>
        </Container>
      </Box>

      {/* 2. Hero Section */}
      <Box sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: { xs: 6, md: 9 },
        pb: { xs: 8, md: 12 },
        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0b1120' : '#f8fafc',
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}>
        {/* Mạng lưới node 3D tương tác chuột */}
        <AmbientBackdrop3D mode="home" />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <Box sx={{ textAlign: 'center', maxWidth: 840, mx: 'auto', mb: { xs: 5, md: 8 } }}>
              <Chip
                label={t('home.badge')}
                color="primary"
                variant="outlined"
                sx={{
                  mb: 3,
                  fontWeight: 600,
                  fontSize: { xs: '0.75rem', sm: '0.85rem' },
                  borderRadius: '5px',
                  maxWidth: '100%',
                  height: 'auto',
                  py: { xs: 0.5, sm: 0.8 },
                  borderColor: 'primary.light',
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(37, 99, 235, 0.1)' : 'rgba(0, 82, 204, 0.08)',
                  '& .MuiChip-label': {
                    whiteSpace: 'normal',
                    textAlign: 'center',
                    px: { xs: 1, sm: 1.5 }
                  }
                }}
              />

              <Typography
                component="h1"
                variant="h2"
                sx={{
                  fontWeight: 700,
                  letterSpacing: { xs: '-0.02em', sm: '-0.025em' },
                  lineHeight: 1.18,
                  fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.75rem' },
                  mb: { xs: 2, sm: 2.5 }
                }}
              >
                {t('home.heroTitle')}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: (theme) => theme.palette.mode === 'dark' ? '#94a3b8' : '#475569',
                  fontWeight: 400,
                  lineHeight: 1.6,
                  maxWidth: 640,
                  mx: 'auto',
                  mb: { xs: 3, sm: 4 },
                  fontSize: { xs: '0.9375rem', md: '1.0625rem' }
                }}
              >
                {t('home.heroSubtitle')}
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                justifyContent="center"
                alignItems="center"
                sx={{ width: '100%' }}
              >
                <Button
                  component={Link}
                  to={currentUser ? '/boards' : '/register'}
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    py: { xs: 1.4, sm: 1.6 },
                    px: { xs: 3, sm: 4 },
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    fontWeight: 700,
                    borderRadius: '5px',
                    textTransform: 'none',
                    width: { xs: '100%', sm: 'auto' },
                    maxWidth: { xs: '320px', sm: 'none' },
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)'
                  }}
                >
                  {currentUser ? t('home.goToBoards') : t('home.getTrelloFree')}
                </Button>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={scrollToFeatures}
                  sx={{
                    py: { xs: 1.4, sm: 1.6 },
                    px: { xs: 3, sm: 3.5 },
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    fontWeight: 600,
                    borderRadius: '5px',
                    textTransform: 'none',
                    width: { xs: '100%', sm: 'auto' },
                    maxWidth: { xs: '320px', sm: 'none' }
                  }}
                >
                  {t('home.exploreFeatures')}
                </Button>
              </Stack>
            </Box>
          </motion.div>

          {/* 3. Interactive-Style Kanban Mockup Preview */}
          <Box sx={{
            p: { xs: 1.5, sm: 2.5 },
            borderRadius: '5px',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#0052cc',
            boxShadow: (theme) => theme.palette.mode === 'dark'
              ? '0 16px 40px -12px rgba(0, 0, 0, 0.5)'
              : '0 16px 40px -12px rgba(15, 23, 42, 0.18)',
            border: '1px solid',
            borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 82, 204, 0.2)'
          }}>
            {/* Mockup Header */}
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: { xs: 1.5, sm: 2 },
              pb: 2,
              px: 1,
              borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'white'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexWrap: 'wrap' }}>
                <DashboardIcon />
                <Typography variant="h6" fontWeight={700} sx={{ color: 'white', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  {t('home.mockupTitle')}
                </Typography>
                <Chip size="small" label={t('home.mockupPublic')} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }} />
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Chip size="small" icon={<FilterListIcon sx={{ color: 'white !important' }} />} label={t('home.mockupFilter')} sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white' }} />
                <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 26, height: 26, fontSize: 11, borderColor: 'transparent' } }}>
                  <Avatar sx={{ bgcolor: '#e11d48' }}>A</Avatar>
                  <Avatar sx={{ bgcolor: '#0284c7' }}>B</Avatar>
                  <Avatar sx={{ bgcolor: '#10b981' }}>C</Avatar>
                </AvatarGroup>
              </Box>
            </Box>

            {/* Mockup Columns */}
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {/* Column 1: To Do */}
              <Grid xs={12} md={4}>
                <Box sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#ebecf0',
                  borderRadius: '5px',
                  p: 1.5,
                  minHeight: 280
                }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, px: 0.5 }}>
                    {t('home.colTodo')}
                  </Typography>

                  {/* Card 1 */}
                  <Card sx={{ mb: 1.5, borderRadius: '5px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                        <Box sx={{ width: 40, height: 6, bgcolor: '#8b5cf6', borderRadius: 1 }} />
                        <Box sx={{ width: 40, height: 6, bgcolor: '#06b6d4', borderRadius: 1 }} />
                      </Box>
                      <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                        {t('home.mockCard1')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'text.secondary', fontSize: 12 }}>
                        <Chip size="small" icon={<WatchLaterOutlinedIcon sx={{ fontSize: '14px !important', color: '#f59e0b !important' }} />} label="Oct 28" sx={{ height: 22, fontSize: 11 }} />
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                            <TaskAltIcon sx={{ fontSize: 14, color: '#10b981' }} /> 2/5
                          </Box>
                          <Avatar sx={{ width: 22, height: 22, fontSize: 10, bgcolor: '#0284c7' }}>B</Avatar>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>

                  {/* Card 2 */}
                  <Card sx={{ borderRadius: '5px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Typography variant="body2" fontWeight={600}>
                        {t('home.mockCard2')}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>

              {/* Column 2: In Progress */}
              <Grid xs={12} md={4}>
                <Box sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#ebecf0',
                  borderRadius: '5px',
                  p: 1.5,
                  minHeight: 280
                }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, px: 0.5 }}>
                    {t('home.colInProgress')}
                  </Typography>

                  {/* Card with cover & checklist */}
                  <Card sx={{ mb: 1.5, borderRadius: '5px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <Box sx={{ height: 38, bgcolor: '#22c55e' }} />
                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                        <Box sx={{ width: 40, height: 6, bgcolor: '#22c55e', borderRadius: 1 }} />
                      </Box>
                      <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                        {t('home.mockCard3')}
                      </Typography>

                      {/* Checklist progress bar */}
                      <Box sx={{ mb: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#16a34a', mb: 0.5 }}>
                          <span>{t('card.checklist')}</span>
                          <span>100%</span>
                        </Box>
                        <Box sx={{ height: 6, bgcolor: '#e2e8f0', borderRadius: 1, overflow: 'hidden' }}>
                          <Box sx={{ width: '100%', height: '100%', bgcolor: '#22c55e' }} />
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'text.secondary', fontSize: 12 }}>
                        <Chip size="small" label={t('card.completed')} color="success" sx={{ height: 20, fontSize: 10, fontWeight: 700 }} />
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><AttachFileIcon sx={{ fontSize: 14, color: '#0ea5e9' }} /> 2</Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><ChatBubbleOutlineIcon sx={{ fontSize: 14, color: '#6366f1' }} /> 4</Box>
                          <Avatar sx={{ width: 22, height: 22, fontSize: 10, bgcolor: '#e11d48' }}>A</Avatar>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>

              {/* Column 3: Done */}
              <Grid xs={12} md={4}>
                <Box sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0f172a' : '#ebecf0',
                  borderRadius: '5px',
                  p: 1.5,
                  minHeight: 280
                }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, px: 0.5 }}>
                    {t('home.colDone')}
                  </Typography>

                  <Card sx={{ mb: 1.5, borderRadius: '5px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                        <Box sx={{ width: 40, height: 6, bgcolor: '#3b82f6', borderRadius: 1 }} />
                      </Box>
                      <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                        {t('home.mockCard4')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Chip size="small" icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#16a34a' }} />} label={t('home.verified')} sx={{ height: 22, fontSize: 11 }} />
                        <Avatar sx={{ width: 22, height: 22, fontSize: 10, bgcolor: '#10b981' }}>C</Avatar>
                      </Box>
                    </CardContent>
                  </Card>

                  <Card sx={{ borderRadius: '5px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Typography variant="body2" fontWeight={600}>
                        {t('home.mockCard5')}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* 4. Feature Cards Section */}
      <Box id="features" sx={{ py: { xs: 8, md: 12 }, bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0b1120' : '#f8fafc' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 700, mx: 'auto', mb: 8 }}>
            <Typography variant="overline" color="primary" fontWeight={700} letterSpacing={1.5}>
              {t('home.capabilitiesTag')}
            </Typography>
            <Typography component="h2" variant="h3" fontWeight={700} letterSpacing="-0.02em" sx={{ mt: 1, mb: 1.5, fontSize: { xs: '1.5rem', md: '2rem' } }}>
              {t('home.capabilitiesTitle')}
            </Typography>
            <Typography variant="body1" color="text.secondary" fontSize="0.95rem">
              {t('home.capabilitiesSubtitle')}
            </Typography>
          </Box>

          {/* Featured Chatbot Highlight Section (2-Column) */}
          <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center" sx={{ mb: 6 }}>
            <Grid xs={12} md={5}>
              <Typography
                variant="overline"
                sx={{
                  display: 'block',
                  color: 'primary.main',
                  fontWeight: 700,
                  letterSpacing: 1,
                  mb: 1
                }}
              >
                {t('home.aiCardBadge')}
              </Typography>
              <Typography
                component="h3"
                variant="h4"
                fontWeight={700}
                letterSpacing="-0.015em"
                sx={{ mb: 1.5, lineHeight: 1.25, fontSize: { xs: '1.375rem', md: '1.75rem' } }}
              >
                {t('home.aiCardTitle')}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65, fontSize: '0.9375rem' }}>
                {t('home.aiCardDesc')}
              </Typography>
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <AutoAwesomeOutlinedIcon sx={{ fontSize: 18, color: '#8b5cf6', flexShrink: 0 }} />
                  <Typography variant="body2" fontWeight={500}>
                    {t('home.aiPoint1')}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <TranslateIcon sx={{ fontSize: 18, color: '#10b981', flexShrink: 0 }} />
                  <Typography variant="body2" fontWeight={500}>
                    {t('home.aiPoint2')}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid xs={12} md={7}>
              <Card
                sx={{
                  borderRadius: '5px',
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 16px rgba(0, 0, 0, 0.35)' : '0 2px 10px rgba(15, 23, 42, 0.05)'
                }}
              >
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2, mb: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '5px',
                          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(0, 82, 204, 0.08)',
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <SmartToyOutlinedIcon sx={{ fontSize: 18, color: '#0ea5e9' }} />
                      </Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {t('home.aiDemoTitle')}
                      </Typography>
                    </Box>
                    <Chip
                      label={t('home.aiDemoBadge')}
                      size="small"
                      sx={{
                        borderRadius: '5px',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(22, 163, 74, 0.18)' : '#dcfce7',
                        color: (theme) => theme.palette.mode === 'dark' ? '#86efac' : '#15803d'
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <Box
                      sx={{
                        px: 2,
                        py: 1.25,
                        borderRadius: '5px',
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        maxWidth: '90%'
                      }}
                    >
                      {t('home.aiDemoPrompt')}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: '5px',
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                      border: '1px solid',
                      borderColor: 'divider',
                      maxWidth: '90%'
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {t('home.aiDemoReplyPrefix')}
                      <Box component="strong" sx={{ color: 'text.primary' }}>
                        {t('home.aiDemoReplyBoard')}
                      </Box>
                      :
                    </Typography>

                    <Grid container spacing={1.5}>
                      <Grid xs={12} sm={6}>
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: '5px',
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider'
                          }}
                        >
                          <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'primary.main', mb: 0.25 }}>
                            {t('home.aiDemoCard1Title')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t('home.aiDemoCard1Desc')}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid xs={12} sm={6}>
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: '5px',
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider'
                          }}
                        >
                          <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'success.main', mb: 0.25 }}>
                            {t('home.aiDemoCard2Title')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t('home.aiDemoCard2Desc')}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {/* Feature 1 */}
            <Grid xs={12} sm={6} md={3}>
              <Card sx={{
                height: '100%',
                borderRadius: '5px',
                p: 1,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.1)',
                  borderColor: 'primary.light'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 46,
                    height: 46,
                    borderRadius: '5px',
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(0, 82, 204, 0.09)',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5
                  }}>
                    <DashboardIcon />
                  </Box>
                  <Typography component="h3" variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                    {t('home.feature1Title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                    {t('home.feature1Desc')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Feature 2 */}
            <Grid xs={12} sm={6} md={3}>
              <Card sx={{
                height: '100%',
                borderRadius: '5px',
                p: 1,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.1)',
                  borderColor: '#10b981'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 46,
                    height: 46,
                    borderRadius: '5px',
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(5, 150, 105, 0.10)',
                    color: (t) => t.palette.mode === 'dark' ? '#34d399' : '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5
                  }}>
                    <TaskAltIcon />
                  </Box>
                  <Typography component="h3" variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                    {t('home.feature2Title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                    {t('home.feature2Desc')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Feature 3 */}
            <Grid xs={12} sm={6} md={3}>
              <Card sx={{
                height: '100%',
                borderRadius: '5px',
                p: 1,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.1)',
                  borderColor: '#8b5cf6'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 46,
                    height: 46,
                    borderRadius: '5px',
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.16)' : 'rgba(124, 58, 237, 0.10)',
                    color: (t) => t.palette.mode === 'dark' ? '#a78bfa' : '#7c3aed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5
                  }}>
                    <WallpaperOutlinedIcon />
                  </Box>
                  <Typography component="h3" variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                    {t('home.feature3Title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                    {t('home.feature3Desc')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Feature 4 */}
            <Grid xs={12} sm={6} md={3}>
              <Card sx={{
                height: '100%',
                borderRadius: '5px',
                p: 1,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.1)',
                  borderColor: '#f59e0b'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 46,
                    height: 46,
                    borderRadius: '5px',
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(245, 158, 11, 0.16)' : 'rgba(217, 119, 6, 0.10)',
                    color: (t) => t.palette.mode === 'dark' ? '#fbbf24' : '#d97706',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5
                  }}>
                    <GroupOutlinedIcon />
                  </Box>
                  <Typography component="h3" variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                    {t('home.feature4Title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
                    {t('home.feature4Desc')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 5. Deep Dive Feature Highlights (2-Column) */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid xs={12} md={6}>
            <Typography
              variant="overline"
              sx={{
                display: 'block',
                color: 'primary.main',
                fontWeight: 700,
                letterSpacing: 1,
                mb: 1
              }}
            >
              {t('home.deepTag')}
            </Typography>
            <Typography component="h2" variant="h3" fontWeight={700} letterSpacing="-0.02em" sx={{ mb: 2, lineHeight: 1.2, fontSize: { xs: '1.5rem', md: '1.875rem' } }}>
              {t('home.deepTitle')}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2.5, fontSize: '0.9375rem', lineHeight: 1.65 }}>
              {t('home.deepDesc')}
            </Typography>

            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleOutlineIcon color="success" sx={{ fontSize: 20, flexShrink: 0 }} />
                <Typography variant="body2" fontWeight={500}>{t('home.deepPoint1')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleOutlineIcon color="success" sx={{ fontSize: 20, flexShrink: 0 }} />
                <Typography variant="body2" fontWeight={500}>{t('home.deepPoint2')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleOutlineIcon color="success" sx={{ fontSize: 20, flexShrink: 0 }} />
                <Typography variant="body2" fontWeight={500}>{t('home.deepPoint3')}</Typography>
              </Box>
            </Stack>
          </Grid>

          <Grid xs={12} md={6}>
            <Card
              sx={{
                borderRadius: '5px',
                overflow: 'hidden',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 16px rgba(0, 0, 0, 0.35)' : '0 4px 18px rgba(15, 23, 42, 0.06)'
              }}
            >
              <Box
                sx={{
                  px: 2.5,
                  py: 1.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <Typography variant="caption" fontWeight={700}>
                  {t('home.deepCardHeader')}
                </Typography>
                <MoreHorizIcon sx={{ fontSize: 18, opacity: 0.9 }} />
              </Box>

              <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Chip
                    label={t('home.deepCardTag1')}
                    size="small"
                    sx={{
                      borderRadius: '5px',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(0, 82, 204, 0.08)',
                      color: 'primary.main'
                    }}
                  />
                  <Chip
                    label={t('home.deepCardTag2')}
                    size="small"
                    sx={{
                      borderRadius: '5px',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(22, 163, 74, 0.18)' : '#dcfce7',
                      color: (theme) => theme.palette.mode === 'dark' ? '#86efac' : '#15803d'
                    }}
                  />
                </Stack>

                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  {t('home.deepCardTitle')}
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    mb: 2.5,
                    borderRadius: '5px',
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" fontWeight={700}>
                      {t('home.deepCardSubtasks')}
                    </Typography>
                    <Typography variant="caption" fontWeight={700} color="success.main">
                      {t('home.deepCardProgress')}
                    </Typography>
                  </Box>
                  <Box sx={{ height: 6, borderRadius: 99, bgcolor: 'success.main', width: '100%' }} />
                </Box>

                <Divider sx={{ mb: 1.5 }} />

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'text.secondary' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <AttachFileIcon sx={{ fontSize: 16, color: '#0ea5e9' }} />
                    <Typography variant="caption" fontWeight={500}>
                      {t('home.deepCardAttachment')}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <ArchiveOutlinedIcon sx={{ fontSize: 16, color: '#f97316' }} />
                    <Typography variant="caption" fontWeight={500}>
                      {t('home.deepCardArchive')}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* 6. Call To Action Banner */}
      <Box sx={{
        bgcolor: 'primary.main',
        color: 'white',
        py: { xs: 8, md: 10 },
        textAlign: 'center'
      }}>
        <Container maxWidth="md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <Typography component="h2" variant="h3" fontWeight={700} letterSpacing="-0.02em" sx={{ mb: 1.5, fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
              {t('home.ctaTitle')}
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, fontWeight: 400, mb: 3.5, maxWidth: 560, mx: 'auto', fontSize: '0.95rem' }}>
              {t('home.ctaSubtitle')}
            </Typography>
            <Button
              component={Link}
              to={currentUser ? '/boards' : '/register'}
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                py: 1.5,
                px: 3.5,
                fontSize: '0.95rem',
                fontWeight: 700,
                borderRadius: '5px',
                textTransform: 'none',
                '&:hover': {
                  bgcolor: '#f8fafc',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)'
                }
              }}
            >
              {currentUser ? t('home.goToBoards') : t('home.getStartedFree')}
            </Button>
          </motion.div>
        </Container>
      </Box>

      {/* 7. Footer */}
      <Box sx={{
        pt: 5,
        pb: 'calc(40px + env(safe-area-inset-bottom, 0px))',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#070d18' : '#0f172a',
        color: '#94a3b8',
        borderTop: '1px solid',
        borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.1)'
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <KanflowIcon fontSize="small" sx={{ color: 'primary.light' }} />
              <Typography variant="subtitle1" fontWeight={700} color="white">
                Kanflow
              </Typography>
              <Typography variant="body2" sx={{ ml: 1 }}>
                {t('auth.footerCopyright')}
              </Typography>
            </Box>

            <Stack direction="row" spacing={3}>
              <Link to="/boards" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px' }}>
                {t('home.boardsShort')}
              </Link>
              <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px' }}>
                {t('home.logIn')}
              </Link>
              <Link to="/register" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px' }}>
                {t('auth.signUp')}
              </Link>
            </Stack>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}

export default Home

