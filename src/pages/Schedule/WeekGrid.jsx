import { useState, useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import dayjs from 'dayjs'

import { getHolidaysForYear } from './holidays'
import { SCHEDULE_COLOR_PALETTE } from './constants'

const HOUR_HEIGHT = 48 // px cho 1 giờ
const GUTTER_WIDTH = 56 // cột nhãn giờ bên trái
const HOURS = Array.from({ length: 24 }, (_, i) => i)

/**
 * Chia các entry overlap thành nhiều cột song song trong cùng 1 ngày.
 * Trả về mảng entry kèm { columnIndex, columnCount } để render width/left.
 */
const layoutEntriesForDay = (dayEntries) => {
  const sorted = [...dayEntries].sort((a, b) => {
    const aStart = dayjs(a.startAt).valueOf()
    const bStart = dayjs(b.startAt).valueOf()
    if (aStart !== bStart) return aStart - bStart
    return dayjs(a.endAt).valueOf() - dayjs(b.endAt).valueOf()
  })
  const result = []

  // Tách các cluster (nhóm entry giao nhau liên tiếp)
  let cluster = []
  let clusterEnd = 0
  const flushCluster = () => {
    if (cluster.length === 0) return
    // Gán column index: với mỗi entry, chọn column nhỏ nhất còn trống (theo endAt đã qua)
    const columnEnds = [] // endAt (ms) của entry cuối mỗi column
    const assigned = []
    for (const entry of cluster) {
      const eStart = dayjs(entry.startAt).valueOf()
      const eEnd = dayjs(entry.endAt).valueOf()
      let col = columnEnds.findIndex((end) => end <= eStart)
      if (col === -1) {
        col = columnEnds.length
        columnEnds.push(eEnd)
      } else {
        columnEnds[col] = eEnd
      }
      assigned.push({ ...entry, columnIndex: col })
    }
    const columnCount = columnEnds.length
    assigned.forEach((entry) => result.push({ ...entry, columnCount }))
    cluster = []
    clusterEnd = 0
  }

  for (const entry of sorted) {
    const eStart = dayjs(entry.startAt).valueOf()
    const eEnd = dayjs(entry.endAt).valueOf()
    if (cluster.length > 0 && eStart >= clusterEnd) {
      flushCluster()
    }
    cluster.push(entry)
    clusterEnd = Math.max(clusterEnd, eEnd)
  }
  flushCluster()

  return result
}

export default function WeekGrid({ weekStart, entries, isLoading, onSlotClick, onEntryClick, onEntryDrop, onEntryResize }) {
  const { t } = useTranslation()
  const [now, setNow] = useState(Date.now())
  // Slot đang hover: { dayStr, hour } - highlight đúng 1 khung giờ (vd 9:00-10:00)
  const [hoveredSlot, setHoveredSlot] = useState(null)
  // Phiên kéo entry: ghost hiển thị ở { dayStr, topMin, durationMin, isResize }; moved = đã kéo thật
  const [dragPreview, setDragPreview] = useState(null)
  const dragSessionRef = useRef(null)
  const resizeSessionRef = useRef(null)
  const suppressClickRef = useRef(false)

  const scrollBodyRef = useRef(null)
  // Bản ghost đang hiển thị (dùng ở pointerup để tính vị trí thả cuối)
  const dragPreviewStateRef = useRef(null)
  useEffect(() => { dragPreviewStateRef.current = dragPreview }, [dragPreview])

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day')), [weekStart])
  const todayStr = dayjs(now).format('YYYY-MM-DD')
  const holidayMap = useMemo(() => getHolidaysForYear(weekStart.year()), [weekStart])

  // Nhóm entry theo ngày + layout overlap
  const entriesByDay = useMemo(() => {
    const map = {}
    for (const day of weekDays) {
      const dayStr = day.format('YYYY-MM-DD')
      const dayEntries = entries.filter((e) =>
        dayjs(e.startAt).format('YYYY-MM-DD') === dayStr ||
        dayjs(e.endAt).format('YYYY-MM-DD') === dayStr
      )
      map[dayStr] = layoutEntriesForDay(dayEntries)
    }
    return map
  }, [weekDays, entries])

  // Vị trí đường "bây giờ" (nếu tuần này có hôm nay)
  const nowTop = (() => {
    const nowDayjs = dayjs(now)
    if (!weekDays.some((d) => d.format('YYYY-MM-DD') === todayStr)) return null
    return (nowDayjs.hour() + nowDayjs.minute() / 60) * HOUR_HEIGHT
  })()

  // Tự cuộn tới khung giờ hiện tại (hoặc 8h sáng) CHỈ khi mở lưới lần đầu hoặc khi đổi sang tuần khác
  const weekStartKey = weekStart.format('YYYY-MM-DD')
  const lastScrolledWeekRef = useRef(null)

  useEffect(() => {
    const body = scrollBodyRef.current
    if (!body) return
    if (lastScrolledWeekRef.current === weekStartKey) return
    lastScrolledWeekRef.current = weekStartKey

    const nowDayjs = dayjs()
    const isThisWeek = weekDays.some((d) => d.format('YYYY-MM-DD') === nowDayjs.format('YYYY-MM-DD'))
    const targetHour = isThisWeek ? Math.max(0, nowDayjs.hour() - 2) : 7
    body.scrollTop = targetHour * HOUR_HEIGHT
  }, [weekStartKey, weekDays])

  // ==================== Kéo-thả entry để dời giờ/ngày & Kéo dãn thời lượng ====================
  // 1. Nhấn giữ cạnh dưới entry -> resizeSessionRef -> thay đổi endAt (snap 30')
  // 2. Nhấn giữ thân entry -> dragSessionRef -> dời giờ/ngày (snap 30')

  const handleResizeMouseDown = (e, entry) => {
    e.stopPropagation() // Không kích hoạt kéo dời thân thẻ
    if (e.button !== 0) return
    setHoveredSlot(null)
    const startMs = dayjs(entry.startAt).valueOf()
    const endMs = dayjs(entry.endAt).valueOf()
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return
    const dayStr = dayjs(entry.startAt).format('YYYY-MM-DD')
    const topMin = dayjs(entry.startAt).hour() * 60 + dayjs(entry.startAt).minute()
    const initialDurationMin = Math.max(30, Math.round((endMs - startMs) / 60000))

    resizeSessionRef.current = {
      entry,
      dayStr,
      topMin,
      startClientY: e.clientY,
      initialDurationMin,
      moved: false
    }
  }

  const handleEntryMouseDown = (e, entry) => {
    if (e.button !== 0) return
    setHoveredSlot(null)
    const startMs = dayjs(entry.startAt).valueOf()
    const endMs = dayjs(entry.endAt).valueOf()
    // Chặn kéo entry có thời gian không hợp lệ (tránh sinh NaN khi tính vị trí mới)
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return
    // Không kéo khi bấm vào phần tử con tương tác (nếu có)
    const rect = e.currentTarget.getBoundingClientRect()
    const grabOffsetMin = Math.max(0, ((e.clientY - rect.top) / HOUR_HEIGHT) * 60)
    dragSessionRef.current = {
      entry,
      grabOffsetMin,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false
    }
  }

  useEffect(() => {
    const onPointerMove = (e) => {
      // 1. Xử lý kéo dãn cạnh dưới (Resize)
      if (resizeSessionRef.current) {
        const rSession = resizeSessionRef.current
        if (!rSession.moved && Math.abs(e.clientY - rSession.startClientY) < 4) return
        rSession.moved = true
        document.body.style.cursor = 'ns-resize'
        document.body.style.userSelect = 'none'

        const deltaPx = e.clientY - rSession.startClientY
        const deltaMin = (deltaPx / HOUR_HEIGHT) * 60
        const rawDurationMin = rSession.initialDurationMin + deltaMin
        // Snap 30 phút, tối thiểu 30 phút, tối đa không quá 24h từ start
        const maxDurationMin = 24 * 60 - rSession.topMin
        const snappedDurationMin = Math.max(30, Math.min(maxDurationMin, Math.round(rawDurationMin / 30) * 30))

        setDragPreview({
          entryId: rSession.entry._id,
          dayStr: rSession.dayStr,
          topMin: rSession.topMin,
          durationMin: snappedDurationMin,
          isResize: true
        })
        return
      }

      // 2. Xử lý kéo dời vị trí (Move)
      const session = dragSessionRef.current
      if (!session) return
      if (!session.moved && Math.hypot(e.clientX - session.startClientX, e.clientY - session.startClientY) < 4) return
      session.moved = true
      document.body.style.cursor = 'grabbing'
      document.body.style.userSelect = 'none'

      const el = document.elementFromPoint(e.clientX, e.clientY)
      const col = el?.closest('[data-day-col]')
      if (!col) return
      const dayStr = col.getAttribute('data-day-col')
      const colRect = col.getBoundingClientRect()
      const startMs = dayjs(session.entry.startAt).valueOf()
      const endMs = dayjs(session.entry.endAt).valueOf()
      const durationMin = Math.max(1, Math.round((endMs - startMs) / 60000))
      if (!Number.isFinite(durationMin)) return
      const rawMinutes = ((e.clientY - colRect.top) / HOUR_HEIGHT) * 60 - session.grabOffsetMin
      const snapped = Math.max(0, Math.min(24 * 60 - durationMin, Math.round(rawMinutes / 30) * 30))
      setDragPreview({ entryId: session.entry._id, dayStr, topMin: snapped, durationMin, isResize: false })
    }

    const onPointerUp = () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''

      // 1. Thả kết thúc phiên Resize
      if (resizeSessionRef.current) {
        const rSession = resizeSessionRef.current
        resizeSessionRef.current = null

        if (rSession.moved) {
          suppressClickRef.current = true
          setTimeout(() => { suppressClickRef.current = false }, 50)
          const preview = dragPreviewStateRef.current
          if (preview && preview.isResize && onEntryResize) {
            const newEndMs = dayjs(rSession.entry.startAt).valueOf() + preview.durationMin * 60000
            if (Number.isFinite(newEndMs)) {
              onEntryResize(rSession.entry, newEndMs)
            }
          }
        }
        setDragPreview(null)
        setHoveredSlot(null)
        return
      }

      // 2. Thả kết thúc phiên Move
      const session = dragSessionRef.current
      if (!session) return
      dragSessionRef.current = null

      if (session.moved) {
        // Chặn click mở popover / tạo lịch ngay sau khi kéo
        suppressClickRef.current = true
        setTimeout(() => { suppressClickRef.current = false }, 50)
        const preview = dragPreviewStateRef.current
        if (preview) {
          const dayStr = preview.dayStr
          const day = weekDays.find((d) => d.format('YYYY-MM-DD') === dayStr)
          const newStartMs = day ? day.startOf('day').valueOf() + preview.topMin * 60000 : NaN
          if (day && Number.isFinite(newStartMs)) {
            onEntryDrop(session.entry, newStartMs)
          }
        }
      }
      setDragPreview(null)
      setHoveredSlot(null)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [weekDays, dragPreviewStateRef, onEntryDrop, onEntryResize])

  const handleColumnMouseMove = (e, day) => {
    const bodyRect = e.currentTarget.getBoundingClientRect()
    const offsetY = e.clientY - bodyRect.top
    // Snap theo 30 phút: 48 slot trong ngày (0..47)
    const slotIndex = Math.max(0, Math.min(47, Math.floor(offsetY / (HOUR_HEIGHT / 2))))
    const hour = Math.floor(slotIndex / 2)
    const minute = (slotIndex % 2) * 30
    setHoveredSlot({ dayStr: day.format('YYYY-MM-DD'), hour, minute })
  }

  const handleColumnLeave = () => {
    setHoveredSlot(null)
  }

  const handleColumnClick = (e, day) => {
    // Bỏ qua nếu click vào entry (entry tự stopPropagation)
    if (e.defaultPrevented) return
    const bodyRect = e.currentTarget.getBoundingClientRect()
    const offsetY = e.clientY - bodyRect.top
    // Snap theo 30 phút (48 slot trong ngày)
    const slotIndex = Math.max(0, Math.min(47, Math.floor(offsetY / (HOUR_HEIGHT / 2))))
    const slotMinutes = slotIndex * 30
    const slotStart = day.startOf('day').add(slotMinutes, 'minute')
    onSlotClick(slotStart, e.currentTarget)
  }

  return (
    <Box sx={{
      bgcolor: (theme) => theme.palette.mode === 'dark' ? '#101828' : '#fff',
      borderRadius: '5px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
    }}>
      {/* MỘT scroll container duy nhất chứa header (sticky) + body ⇒ header và 7 cột
          luôn thẳng hàng (không bị lệch do scrollbar chiếm chỗ) */}
      <Box ref={scrollBodyRef} sx={{ maxHeight: 'calc(100dvh - 220px)', overflowY: 'auto', position: 'relative' }}>
        {isLoading && (
          <Box sx={{
            position: 'absolute', inset: 0, zIndex: 6, display: 'flex', alignItems: 'center',
            justifyContent: 'center', bgcolor: 'rgba(0,0,0,0.06)'
          }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {/* Header ngày - sticky nằm TRONG scroll container */}
        <Box sx={{
          display: 'flex',
          position: 'sticky', top: 0, zIndex: 4,
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#101828' : '#fff',
          borderBottom: '1px solid', borderColor: 'divider'
        }}>
          <Box sx={{ width: GUTTER_WIDTH, flexShrink: 0 }} />
          {weekDays.map((day) => {
            const dayStr = day.format('YYYY-MM-DD')
            const isToday = dayStr === todayStr
            const holiday = holidayMap.get(dayStr)
            return (
              <Box
                key={dayStr}
                sx={{
                  flex: 1, textAlign: 'center', py: 0.75,
                  borderLeft: '1px solid', borderColor: 'divider',
                  ...(isToday ? { bgcolor: 'rgba(0, 82, 204, 0.08)' } : {})
                }}
              >
                <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600, display: 'block', lineHeight: 1.4 }}>
                  {day.format('ddd')}
                </Typography>
                <Typography sx={{
                  fontWeight: isToday ? 800 : 600,
                  fontSize: '1.05rem',
                  display: 'inline-block',
                  ...(isToday ? {
                    color: '#fff', bgcolor: '#0052cc',
                    width: 30, height: 30, borderRadius: '50%',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
                  } : {})
                }}>
                  {day.date()}
                </Typography>
                {holiday && (
                  <Typography sx={{
                    fontSize: '0.6rem', color: '#ff5630', fontWeight: 600,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', px: 0.5
                  }}>
                    {holiday.name}
                  </Typography>
                )}
              </Box>
            )
          })}
        </Box>

        {/* Body: nhãn giờ + 7 cột ngày */}
        <Box sx={{ display: 'flex' }}>
          {/* Cột nhãn giờ */}
          <Box sx={{ width: GUTTER_WIDTH, flexShrink: 0 }}>
            {HOURS.map((hour) => (
              <Box key={hour} sx={{ height: HOUR_HEIGHT }}>
                <Typography
                  variant='caption'
                  sx={{ color: 'text.secondary', display: 'block', transform: 'translateY(-6px)', pr: 1, textAlign: 'right' }}
                >
                  {hour > 0 ? `${String(hour).padStart(2, '0')}:00` : ''}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* 7 cột ngày */}
          {weekDays.map((day) => {
            const dayStr = day.format('YYYY-MM-DD')
            const isToday = dayStr === todayStr
            const dayEntries = entriesByDay[dayStr] || []
            const isSlotHovered = !dragPreview && hoveredSlot?.dayStr === dayStr
            return (
              <Box
                key={dayStr}
                data-day-col={dayStr}
                onMouseMove={(e) => { if (!dragSessionRef.current && !resizeSessionRef.current) handleColumnMouseMove(e, day) }}
                onMouseLeave={handleColumnLeave}
                onClick={(e) => { if (!suppressClickRef.current) handleColumnClick(e, day) }}
                sx={{
                  flex: 1, position: 'relative', cursor: 'pointer',
                  borderLeft: '1px solid', borderColor: 'divider',
                  ...(isToday ? { bgcolor: 'rgba(0, 82, 204, 0.04)' } : {})
                }}
              >
                {/* Lưới kẻ giờ và vạch mờ 30 phút */}
                {HOURS.map((hour) => (
                  <Box
                    key={hour}
                    sx={{
                      height: HOUR_HEIGHT,
                      borderBottom: '1px solid',
                      borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                      position: 'relative',
                      pointerEvents: 'none'
                    }}
                  >
                    <Box sx={{
                      position: 'absolute',
                      top: HOUR_HEIGHT / 2,
                      left: 0,
                      right: 0,
                      borderBottom: '1px dashed',
                      borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'
                    }} />
                  </Box>
                ))}

                {/* Highlight khung giờ đang hover (snap 30 phút, vd 02:30 - 03:30)
                    Chỉ hiển thị khi khung giờ còn TRỐNG, không đè lên các lịch đã có */}
                {isSlotHovered && (() => {
                  const slotStart = day.startOf('day').add(hoveredSlot.hour * 60 + hoveredSlot.minute, 'minute')
                  const slotEnd = slotStart.add(1, 'hour')
                  const slotStartMs = slotStart.valueOf()
                  const slotEndMs = slotEnd.valueOf()

                  // Nếu khung giờ này đã có lịch (trùng với bất kỳ entry nào trong ngày), không hiện preview tạo mới
                  const hasOverlap = dayEntries.some((entry) => {
                    const eStart = dayjs(entry.startAt).valueOf()
                    const eEnd = dayjs(entry.endAt).valueOf()
                    return eStart < slotEndMs && eEnd > slotStartMs
                  })
                  if (hasOverlap) return null

                  const top = (hoveredSlot.hour + hoveredSlot.minute / 60) * HOUR_HEIGHT
                  return (
                    <Box sx={{
                      position: 'absolute', left: 0, right: 0,
                      top, height: HOUR_HEIGHT,
                      bgcolor: 'rgba(0, 82, 204, 0.10)',
                      border: '1px dashed rgba(0, 82, 204, 0.35)',
                      borderRadius: 0.5,
                      pointerEvents: 'none',
                      zIndex: 1
                    }}>
                      <Typography variant='caption' sx={{
                        position: 'absolute', top: 2, left: 4,
                        fontSize: '0.6rem', color: '#0052cc', fontWeight: 600
                      }}>
                        {slotStart.format('HH:mm')} – {slotEnd.format('HH:mm')}
                      </Typography>
                    </Box>
                  )
                })()}

                {/* Thẻ đang được kéo tới vị trí này (chuẩn Google Calendar: thẻ thật nổi lên với đổ bóng cao, không dùng khung viền nét đứt) */}
                {dragPreview && !dragPreview.isResize && dragPreview.dayStr === dayStr && (() => {
                  const draggingEntry = entries.find((e) => e._id === dragPreview.entryId)
                  if (!draggingEntry) return null
                  const color = SCHEDULE_COLOR_PALETTE[draggingEntry.colorKey] || SCHEDULE_COLOR_PALETTE.blue
                  const previewStart = day.startOf('day').add(dragPreview.topMin, 'minute')
                  const previewEnd = previewStart.add(dragPreview.durationMin, 'minute')
                  const previewHeight = Math.max(24, (dragPreview.durationMin / 60) * HOUR_HEIGHT)
                  return (
                    <Box sx={{
                      position: 'absolute',
                      top: (dragPreview.topMin / 60) * HOUR_HEIGHT,
                      height: previewHeight,
                      left: '2%', width: '96%',
                      zIndex: 10, pointerEvents: 'none',
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? `${color}3d` : `${color}28`,
                      borderLeft: `4px solid ${color}`,
                      borderRadius: 1,
                      px: 0.75, py: 0.25,
                      overflow: 'hidden',
                      boxShadow: (theme) => theme.palette.mode === 'dark'
                        ? '0 8px 24px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.12)'
                        : '0 8px 24px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.08)',
                      opacity: 0.95
                    }}>
                      <Typography sx={{
                        fontSize: '0.72rem', fontWeight: 700, color,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3
                      }}>
                        <Typography component='span' sx={{ fontWeight: 800, mr: 0.5, fontSize: '0.72rem' }}>
                          {previewStart.format('HH:mm')} – {previewEnd.format('HH:mm')}
                        </Typography>
                        {draggingEntry.title}
                      </Typography>
                      {previewHeight > 48 && (draggingEntry.itemTitle || draggingEntry.cardTitle) && (
                        <Typography sx={{
                          fontSize: '0.68rem', color: 'text.secondary',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                        }}>
                          {draggingEntry.itemTitle ? `📌 ${draggingEntry.itemTitle}` : `🎯 ${draggingEntry.cardTitle}`}
                        </Typography>
                      )}
                    </Box>
                  )
                })()}

                {/* Đường "bây giờ" */}
                {isToday && nowTop !== null && (
                  <Box sx={{
                    position: 'absolute', left: 0, right: 0, top: nowTop,
                    height: 2, bgcolor: '#ff5630', zIndex: 3, pointerEvents: 'none',
                    '&::before': {
                      content: '""', position: 'absolute', left: -5, top: -3,
                      width: 8, height: 8, borderRadius: '50%', bgcolor: '#ff5630'
                    }
                  }} />
                )}

                {/* Entries */}
                {dayEntries.map((entry) => {
                  const entryStart = dayjs(entry.startAt)
                  const entryEnd = dayjs(entry.endAt)
                  // Entry có thể tràn từ ngày khác sang: kẹp hiển thị trong biên ngày này
                  const dayStart = day.startOf('day')
                  const dayEnd = day.endOf('day')
                  const clippedStart = entryStart.isBefore(dayStart) ? dayStart : entryStart
                  const clippedEnd = entryEnd.isAfter(dayEnd) ? dayEnd : entryEnd
                  const top = (clippedStart.hour() + clippedStart.minute() / 60) * HOUR_HEIGHT
                  const height = Math.max(
                    22,
                    (clippedEnd.diff(clippedStart, 'minute') / 60) * HOUR_HEIGHT
                  )
                  const color = SCHEDULE_COLOR_PALETTE[entry.colorKey] || SCHEDULE_COLOR_PALETTE.blue
                  const widthPct = 100 / (entry.columnCount || 1)
                  const leftPct = widthPct * (entry.columnIndex || 0)

                  // Khi đang resize: thẻ tự dãn dài trực tiếp (chuẩn Google Calendar, không hiện bóng tách rời)
                  const isCurrentResizing = dragPreview?.isResize && dragPreview?.entryId === entry._id
                  const isCurrentMoving = dragPreview && !dragPreview.isResize && dragPreview.entryId === entry._id
                  const currentHeight = isCurrentResizing
                    ? Math.max(22, (dragPreview.durationMin / 60) * HOUR_HEIGHT)
                    : height
                  const currentEndFormatted = isCurrentResizing
                    ? day.startOf('day').add(dragPreview.topMin + dragPreview.durationMin, 'minute').format('HH:mm')
                    : entryEnd.format('HH:mm')

                  return (
                    <Box
                      key={entry._id}
                      onMouseEnter={() => setHoveredSlot(null)}
                      onMouseMove={(e) => {
                        e.stopPropagation()
                        if (hoveredSlot) setHoveredSlot(null)
                      }}
                      onMouseDown={(e) => handleEntryMouseDown(e, entry)}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (suppressClickRef.current) return
                        onEntryClick(entry, e.currentTarget)
                      }}
                      sx={{
                        position: 'absolute',
                        top,
                        height: currentHeight,
                        left: `${leftPct + 1}%`,
                        width: `calc(${widthPct}% - 4px)`,
                        zIndex: isCurrentResizing ? 10 : (isCurrentMoving ? 1 : 2),
                        opacity: isCurrentMoving ? 0.35 : 1,
                        background: (theme) => theme.palette.mode === 'dark'
                          ? `linear-gradient(${color}2a, ${color}2a), #131c2d`
                          : `linear-gradient(${color}1c, ${color}1c), #ffffff`,
                        border: '1px solid',
                        borderColor: (theme) => theme.palette.mode === 'dark' ? `${color}40` : `${color}35`,
                        borderLeft: `3px solid ${color}`,
                        borderRadius: 1,
                        px: 0.75, py: 0.25,
                        overflow: 'hidden',
                        cursor: isCurrentResizing ? 'ns-resize' : 'pointer',
                        boxShadow: isCurrentResizing
                          ? '0 4px 16px rgba(0, 82, 204, 0.28)'
                          : '0 1px 2px rgba(0,0,0,0.05)',
                        transition: isCurrentResizing ? 'none' : 'transform 0.1s ease, box-shadow 0.1s ease',
                        '&:hover': {
                          transform: isCurrentResizing ? 'none' : 'scale(1.01)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.14)',
                          zIndex: 5
                        }
                      }}
                    >
                      <Typography sx={{
                        fontSize: '0.72rem', fontWeight: 700, color,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3
                      }}>
                        {currentHeight > 34 && (
                          <Typography component='span' sx={{ fontWeight: 800, mr: 0.5, fontSize: '0.72rem' }}>
                            {isCurrentResizing ? `${entryStart.format('HH:mm')} – ${currentEndFormatted}` : entryStart.format('HH:mm')}
                          </Typography>
                        )}
                        {entry.title}
                      </Typography>
                      {currentHeight > 48 && entry.itemTitle && (
                        <Typography sx={{
                          fontSize: '0.68rem', color: 'text.secondary',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                        }}>
                          📌 {entry.itemTitle}
                        </Typography>
                      )}
                      {currentHeight > 48 && !entry.itemTitle && entry.cardTitle && (
                        <Typography sx={{
                          fontSize: '0.68rem', color: 'text.secondary',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                        }}>
                          🎯 {entry.cardTitle}
                        </Typography>
                      )}

                      {/* Cạnh dưới kéo dãn thời lượng (resize) */}
                      <Box
                        onMouseDown={(e) => handleResizeMouseDown(e, entry)}
                        sx={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: 8,
                          cursor: 'ns-resize',
                          zIndex: 3,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'background-color 0.15s ease',
                          '&:hover': {
                            bgcolor: `${color}40`,
                            '&::after': { opacity: 1 }
                          },
                          '&::after': {
                            content: '""',
                            width: 18,
                            height: 2,
                            borderRadius: 1,
                            bgcolor: color,
                            opacity: 0.55,
                            transition: 'opacity 0.15s ease'
                          }
                        }}
                      />
                    </Box>
                  )
                })}
              </Box>
            )
          })}
        </Box>
      </Box>

      {/* Hint */}
      <Box sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {t('schedule.weekHint')}
        </Typography>
      </Box>
    </Box>
  )
}
