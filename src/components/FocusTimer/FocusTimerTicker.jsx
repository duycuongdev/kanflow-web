import { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { selectFocusTimerState, hydrateTimerState, completeFocusSession, formatCountdown } from '~/redux/focusTimer/focusTimerSlice'
import { playFocusBell } from '~/utils/focusAudio'

/**
 * Bộ não toàn cục của Focus Timer (mount 1 lần ở App, không render gì ra DOM):
 * - Hydrate trạng thái từ localStorage khi mount / đổi user + persist trở lại mỗi khi đổi
 * - Tick 500ms, phát hiện timer hết giờ và dispatch completeFocusSession
 *   (log phiên + orchestration chuỗi lặp trong slice)
 */
export default function FocusTimerTicker() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const timerState = useSelector(selectFocusTimerState)
  const defaultTitleRef = useRef(typeof document !== 'undefined' ? document.title : 'Kanflow')

  // Khóa localStorage cho trạng thái timer theo từng người dùng
  const timerStorageKey = currentUser?._id
    ? `kanflow_focus_state_${currentUser._id}`
    : 'kanflow_focus_state_guest'

  // Persist vào localStorage mỗi khi state đổi (chỉ sau khi đã hydrate cho đúng user)
  const hydratedKeyRef = useRef(null)
  const isRemoteSyncRef = useRef(false)
  useEffect(() => {
    if (hydratedKeyRef.current !== timerStorageKey) return
    if (isRemoteSyncRef.current) {
      isRemoteSyncRef.current = false
      return
    }
    try {
      const persistable = { ...timerState }
      delete persistable.hydrated // cờ phiên, không persist
      localStorage.setItem(timerStorageKey, JSON.stringify(persistable))
    } catch {
      // ignore
    }
  }, [timerStorageKey, timerState])

  // Đồng bộ trạng thái Focus Timer giữa nhiều tab trình duyệt theo thời gian thực
  // (bấm Start / Pause / Stop / đổi mode ở 1 tab -> các tab khác tự cập nhật theo ngay)
  useEffect(() => {
    const handleStorageSync = (event) => {
      if (event.key !== timerStorageKey || !event.newValue) return
      try {
        const parsed = JSON.parse(event.newValue)
        isRemoteSyncRef.current = true
        dispatch(hydrateTimerState(parsed))
      } catch {
        // ignore invalid JSON
      }
    }
    window.addEventListener('storage', handleStorageSync)
    return () => window.removeEventListener('storage', handleStorageSync)
  }, [timerStorageKey, dispatch])

  // Hydrate từ localStorage khi mount / người dùng đổi tài khoản
  useEffect(() => {
    try {
      const saved = localStorage.getItem(timerStorageKey)
      dispatch(hydrateTimerState(saved ? JSON.parse(saved) : null))
    } catch {
      dispatch(hydrateTimerState(null))
    }
    hydratedKeyRef.current = timerStorageKey
  }, [timerStorageKey, dispatch])

  // Tick 500ms chỉ khi timer đang chạy (tránh tốn CPU và render thừa khi idle)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!timerState.isRunning) return
    const interval = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(interval)
  }, [timerState.isRunning])

  // Phát hiện hết giờ -> hoàn thành phiên (dispatch là idempotent: applyCompleted set isRunning=false)
  useEffect(() => {
    if (timerState.isRunning && timerState.endAt && now >= timerState.endAt) {
      playFocusBell()
      dispatch(completeFocusSession())
    }
  }, [now, timerState.isRunning, timerState.endAt, dispatch])

  // Hiển thị thời gian đếm ngược / bấm giờ trên tiêu đề tab trình duyệt khi đang chạy
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (timerState.isRunning && timerState.timingMode === 'stopwatch' && timerState.segStartAt) {
      const elapsed = (timerState.focusedMs || 0) + Math.max(0, now - timerState.segStartAt)
      document.title = `${formatCountdown(elapsed)} • ${t('focusTimer.timingMode.stopwatch', 'Stopwatch')} | Kanflow`
    } else if (timerState.isRunning && timerState.endAt) {
      const remaining = Math.max(0, timerState.endAt - now)
      const modeLabel = t(`focusTimer.mode.${timerState.mode || 'focus'}`)
      document.title = `${formatCountdown(remaining)} • ${modeLabel} | Kanflow`
    } else {
      document.title = defaultTitleRef.current
    }
  }, [now, timerState.isRunning, timerState.timingMode, timerState.segStartAt, timerState.focusedMs, timerState.endAt, timerState.mode, t])

  useEffect(() => {
    const savedTitle = defaultTitleRef.current
    return () => {
      if (typeof document !== 'undefined') {
        document.title = savedTitle
      }
    }
  }, [])

  return null
}
