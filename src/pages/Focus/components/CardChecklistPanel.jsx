import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import LinearProgress from '@mui/material/LinearProgress'
import Checkbox from '@mui/material/Checkbox'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'

/** Danh sách việc cần làm (Checklists) của thẻ với hộp kiểm hoàn thành và thanh tiến độ */
export default function CardChecklistPanel({
  checklists = [],
  onToggleItemDone,
  isGlassmorphic = false,
  collapsible = false,
  defaultExpanded = true,
  maxHeight = 220,
  renderFooter = null
}) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(defaultExpanded)

  const allItems = (checklists || []).flatMap(cl => (cl.items || []).map(it => ({ ...it, checklistId: cl._id || cl.title, checklistTitle: cl.title })))
  const totalItems = allItems.length
  const completedItems = allItems.filter(it => it.isDone).length
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

  if (totalItems === 0) return null

  return (
    <Box
      sx={{
        borderRadius: '5px',
        p: 1.5,
        border: '1px solid',
        ...(isGlassmorphic ? {
          bgcolor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
        } : {
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,82,204,0.03)',
          borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,82,204,0.12)'
        })
      }}
    >
      {/* Header với tiến độ */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{
            fontWeight: 700,
            fontSize: isGlassmorphic ? '0.85rem' : '0.9rem',
            color: isGlassmorphic ? 'rgba(255,255,255,0.95)' : 'text.primary'
          }}>
            📋 {t('focusPage.cardChecklists')}
          </Typography>
          <Chip
            size='small'
            label={`${completedItems}/${totalItems} (${progressPercent}%)`}
            sx={{
              height: 20,
              fontSize: '0.68rem',
              fontWeight: 700,
              ...(isGlassmorphic ? {
                bgcolor: progressPercent === 100 ? 'rgba(0,135,90,0.85)' : 'rgba(0,82,204,0.7)',
                color: '#fff'
              } : {
                bgcolor: progressPercent === 100 ? '#00875a' : '#0052cc',
                color: '#fff'
              })
            }}
          />
        </Box>
        {collapsible && (
          <IconButton
            size='small'
            onClick={() => setExpanded(!expanded)}
            sx={{ color: isGlassmorphic ? 'rgba(255,255,255,0.7)' : 'text.secondary', p: 0.25 }}
          >
            {expanded ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        )}
      </Box>

      {/* Thanh tiến độ */}
      <LinearProgress
        variant='determinate'
        value={progressPercent}
        sx={{
          height: 5,
          borderRadius: '5px',
          mb: expanded ? 1 : 0,
          bgcolor: isGlassmorphic ? 'rgba(255,255,255,0.12)' : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,82,204,0.1)',
          '& .MuiLinearProgress-bar': {
            borderRadius: '5px',
            bgcolor: progressPercent === 100 ? '#36b37e' : (isGlassmorphic ? '#4c9aff' : '#0052cc')
          }
        }}
      />

      {/* Danh sách các checklist items */}
      <Collapse in={expanded}>
        <Box sx={{
          maxHeight,
          overflowY: 'auto',
          pr: 0.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          '&::-webkit-scrollbar': { width: 5 },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: '5px',
            bgcolor: isGlassmorphic ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'
          }
        }}>
          {(checklists || []).map((cl) => {
            const clId = cl._id || cl.title
            return (
              <Box key={clId}>
                {checklists.length > 1 && (
                  <Typography sx={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: isGlassmorphic ? 'rgba(255,255,255,0.55)' : 'text.secondary',
                    mt: 0.5,
                    mb: 0.25
                  }}>
                    {cl.title}
                  </Typography>
                )}
                {(cl.items || []).map((it) => {
                  const itId = it._id || it.title
                  return (
                    <Box
                      key={itId}
                      onClick={() => onToggleItemDone && onToggleItemDone(clId, itId, !it.isDone)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 1,
                        py: 0.6,
                        borderRadius: '5px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        border: '1px solid',
                        ...(isGlassmorphic ? {
                          bgcolor: it.isDone ? 'rgba(0,135,90,0.22)' : 'rgba(255,255,255,0.04)',
                          borderColor: it.isDone ? 'rgba(54,179,126,0.35)' : 'rgba(255,255,255,0.06)',
                          '&:hover': {
                            bgcolor: it.isDone ? 'rgba(0,135,90,0.3)' : 'rgba(255,255,255,0.08)'
                          }
                        } : {
                          bgcolor: (theme) => it.isDone
                            ? (theme.palette.mode === 'dark' ? 'rgba(0,135,90,0.12)' : 'rgba(0,135,90,0.07)')
                            : (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'),
                          borderColor: it.isDone ? 'rgba(0,135,90,0.3)' : 'transparent',
                          '&:hover': {
                            bgcolor: (theme) => it.isDone
                              ? (theme.palette.mode === 'dark' ? 'rgba(0,135,90,0.16)' : 'rgba(0,135,90,0.1)')
                              : (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)')
                          }
                        })
                      }}
                    >
                      <Checkbox
                        checked={Boolean(it.isDone)}
                        size='small'
                        onChange={(e) => {
                          e.stopPropagation()
                          onToggleItemDone && onToggleItemDone(clId, itId, e.target.checked)
                        }}
                        sx={{
                          p: 0,
                          color: isGlassmorphic ? 'rgba(255,255,255,0.45)' : '#00875a',
                          '&.Mui-checked': { color: '#36b37e' }
                        }}
                      />
                      <Typography
                        sx={{
                          flex: 1,
                          fontSize: '0.82rem',
                          fontWeight: it.isDone ? 500 : 600,
                          textDecoration: it.isDone ? 'line-through' : 'none',
                          color: isGlassmorphic
                            ? (it.isDone ? 'rgba(255,255,255,0.45)' : '#fff')
                            : (it.isDone ? 'text.disabled' : 'text.primary'),
                          lineHeight: 1.35,
                          userSelect: 'none'
                        }}
                      >
                        {it.title}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>
            )
          })}
        </Box>
      </Collapse>
      {renderFooter && (
        <Box sx={{
          mt: 1,
          pt: 1,
          borderTop: isGlassmorphic ? '1px solid rgba(255,255,255,0.12)' : '1px solid divider',
          display: 'flex',
          justifyContent: 'center'
        }}>
          {renderFooter}
        </Box>
      )}
    </Box>
  )
}
