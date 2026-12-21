import { useEffect, useRef } from 'react'
import { useTheme } from '@mui/material/styles'

/**
 * Nền hiệu ứng 3D nhẹ (pure Canvas 2D projection, ~60 FPS, 0 thư viện ngoài).
 * - mode="focus": hạt sáng 3D trôi chậm quanh đồng hồ Pomodoro toàn màn hình
 * - mode="home": mạng lưới node 3D tương tác chuột (tự đổi màu theo light/dark mode)
 * - mode="auth": sóng lưới 3D uốn lượn nhẹ phía sau form đăng nhập / đăng ký
 *
 * Tự tôn trọng prefers-reduced-motion và tạm dừng khi tab bị ẩn để tiết kiệm pin.
 */
export default function AmbientBackdrop3D({ mode = 'focus', opacity = 1, style }) {
  const canvasRef = useRef(null)
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let rafId = null
    let t = 0
    let isVisible = document.visibilityState === 'visible'
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

    // Khởi tạo dữ liệu cảnh theo mode
    const particles = mode === 'focus'
      ? Array.from({ length: 110 }, () => ({
        x: (Math.random() - 0.5) * 2.8,
        y: (Math.random() - 0.5) * 2.0,
        z: Math.random() * 2.2 + 0.3,
        r: Math.random() * 1.9 + 0.6,
        hue: Math.random() > 0.3 ? 215 : 238,
        phase: Math.random() * Math.PI * 2
      }))
      : []

    const nodes = mode === 'home'
      ? Array.from({ length: 44 }, () => ({
        x: (Math.random() - 0.5) * 3.6,
        y: (Math.random() - 0.5) * 2.1,
        z: (Math.random() - 0.5) * 2.2,
        vx: (Math.random() - 0.5) * 0.0022,
        vy: (Math.random() - 0.5) * 0.0022,
        vz: (Math.random() - 0.5) * 0.0022
      }))
      : []

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const project = (x, y, z, fov = 260) => {
      const scale = fov / (fov + z * 110)
      return {
        x: width / 2 + x * scale * Math.max(180, width * 0.24),
        y: height / 2 + y * scale * Math.max(140, height * 0.28),
        s: scale
      }
    }

    const rotateY = (x, z, a) => {
      const c = Math.cos(a)
      const s = Math.sin(a)
      return [x * c - z * s, x * s + z * c]
    }

    const rotateX = (y, z, a) => {
      const c = Math.cos(a)
      const s = Math.sin(a)
      return [y * c - z * s, y * s + z * c]
    }

    const drawFocus = () => {
      const ay = t * 0.14 + mouse.x * 0.28
      const ax = Math.sin(t * 0.22) * 0.1 + mouse.y * 0.18

      for (const p of particles) {
        let px = p.x
        let py = p.y + Math.sin(t * 0.55 + p.phase) * 0.08
        let pz = p.z - 1.15
        ;[px, pz] = rotateY(px, pz, ay)
        ;[py, pz] = rotateX(py, pz, ax)
        const depth = pz + 1.9
        if (depth < 0.2) continue

        const proj = project(px, py, depth, 250)
        const alpha = Math.max(0.06, Math.min(0.75, 1.08 - depth * 0.28))
        const radius = Math.max(0.7, p.r * proj.s * 2.2)

        const g = ctx.createRadialGradient(proj.x, proj.y, 0, proj.x, proj.y, radius * 3.2)
        g.addColorStop(0, `hsla(${p.hue}, 95%, 82%, ${alpha})`)
        g.addColorStop(0.38, `hsla(${p.hue}, 90%, 62%, ${alpha * 0.42})`)
        g.addColorStop(1, `hsla(${p.hue}, 90%, 50%, 0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(proj.x, proj.y, radius * 3.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawHome = () => {
      const ay = t * 0.16 + mouse.x * 0.35
      const ax = mouse.y * 0.2 + 0.14

      const projected = nodes.map((n) => {
        if (!reducedMotion) {
          n.x += n.vx
          n.y += n.vy
          n.z += n.vz
          if (Math.abs(n.x) > 1.85) n.vx *= -1
          if (Math.abs(n.y) > 1.1) n.vy *= -1
          if (Math.abs(n.z) > 1.2) n.vz *= -1
        }
        const [rx, rz] = rotateY(n.x, n.z, ay)
        const [ry, rz2] = rotateX(n.y, rz, ax)
        const depth = rz2 + 2.4
        return { ...project(rx, ry, depth, 270), rx, ry, rz: rz2, depth }
      })

      // Đường nối
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i]
          const b = projected[j]
          const dx = a.rx - b.rx
          const dy = a.ry - b.ry
          const dz = a.rz - b.rz
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
          if (dist < 1.0) {
            const baseAlpha = isDark ? 0.34 : 0.18
            const alpha = (1 - dist / 1.0) * baseAlpha
            ctx.strokeStyle = isDark
              ? `rgba(96, 165, 250, ${alpha})`
              : `rgba(0, 82, 204, ${alpha})`
            ctx.lineWidth = Math.max(0.6, (1 - dist) * 1.4)
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Các node
      for (const p of projected) {
        const alpha = Math.max(isDark ? 0.22 : 0.18, Math.min(isDark ? 0.85 : 0.45, 1.2 - p.depth * 0.28))
        const r = Math.max(1.5, p.s * 3.8)
        ctx.fillStyle = isDark
          ? `rgba(147, 197, 253, ${alpha})`
          : `rgba(0, 82, 204, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawAuth = () => {
      const cols = 24
      const rows = 14
      const tilt = 0.68 + mouse.y * 0.12
      const yaw = mouse.x * 0.16

      for (let r = 0; r < rows; r++) {
        ctx.beginPath()
        let started = false
        for (let c = 0; c < cols; c++) {
          const x = (c / (cols - 1) - 0.5) * 4.8
          const z = (r / (rows - 1) - 0.5) * 2.8
          const wave = Math.sin(x * 1.7 + t * 0.9) * 0.18 + Math.cos(z * 2.2 + t * 0.75) * 0.14
          const y = wave + 0.62
          const [rx, rz] = rotateY(x, z, yaw)
          const [ry, rz2] = rotateX(y, rz, tilt)
          const p = project(rx, ry, rz2 + 2.1, 270)
          if (!started) {
            ctx.moveTo(p.x, p.y)
            started = true
          } else {
            ctx.lineTo(p.x, p.y)
          }
        }
        const alpha = (isDark ? 0.1 : 0.08) + (r / rows) * (isDark ? 0.24 : 0.2)
        ctx.strokeStyle = isDark
          ? `rgba(147, 197, 253, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height)
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05

      if (mode === 'focus') drawFocus()
      else if (mode === 'home') drawHome()
      else drawAuth()
    }

    const loop = () => {
      if (!isVisible) return
      t += 0.016
      renderFrame()
      rafId = requestAnimationFrame(loop)
    }

    const handlePointerMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const handlePointerLeave = () => {
      mouse.tx = 0
      mouse.ty = 0
    }

    const handleVisibility = () => {
      isVisible = document.visibilityState === 'visible'
      if (isVisible && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(loop)
      } else if (!isVisible && rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    resize()
    renderFrame()

    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
      document.addEventListener('pointerleave', handlePointerLeave)
      document.addEventListener('visibilitychange', handleVisibility)
      rafId = requestAnimationFrame(loop)
    }
    window.addEventListener('resize', resize)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [mode, isDark])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity,
        ...style
      }}
    />
  )
}
