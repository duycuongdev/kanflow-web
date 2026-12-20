import ReactDOM from 'react-dom/client'
// i18n song ngữ (EN/VI) - khởi tạo trước App
import '~/i18n'
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import theme from '~/theme'
import App from '~/App.jsx'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
// cấu hình MUI dialog
import { ConfirmProvider } from 'material-ui-confirm'
// Redux
import { Provider } from 'react-redux'
import { store } from '~/redux/store'
// cấu hình react-router-dom với BrowserRouter
import { BrowserRouter } from 'react-router-dom'

// Cấu hình Redux-Persist
import { PersistGate } from 'redux-persist/integration/react'
import { persistStore } from 'redux-persist'
const persistor = persistStore(store)

// kỹ thuật Inject store vào authorizeAxios.js để sử dụng biến store trong file authorizeAxios.js
import { injectStore } from '~/utils/authorizeAxios'
import GoogleProvider from '~/components/GoogleProvider'
import { MotionConfig } from 'framer-motion'
import ErrorBoundary from '~/components/ErrorBoundary/ErrorBoundary'
injectStore(store)

// PWA: kiểm tra service worker mới khi người dùng quay lại app.
// iOS PWA khôi phục nguyên trạng webview khi mở lại (không có navigation) nên trình duyệt
// không tự check update - phải chủ động gọi registration.update() rồi để plugin auto-reload.
const checkSWUpdate = () => navigator.serviceWorker?.getRegistration().then((reg) => reg?.update()).catch(() => {})
window.addEventListener('focus', checkSWUpdate)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkSWUpdate()
})

// SW chỉ tồn tại ở bản build (vite.config.js emit sw.js); dev không cache để tránh giữ mã cũ
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <GoogleProvider>
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <BrowserRouter basename='/'>
          <CssVarsProvider theme={theme}>
            <ConfirmProvider defaultOptions={{
              dialogProps: { maxWidth: 'xs' },
              confirmationButtonProps: { color: 'secondary', variant: 'outlined' },
              cancellationButtonProps: { color: 'inherit' },
              allowClose: false,
              buttonOrder: ['confirm', 'cancel']
            }}>
              <GlobalStyles styles={(muiTheme) => ({
                a: { textDecoration: 'none' },
                html: {
                  backgroundColor: `${muiTheme.palette.mode === 'dark' ? '#0f172a' : '#0052cc'} !important`,
                  minHeight: '100%'
                },
                body: {
                  backgroundColor: `${muiTheme.palette.mode === 'dark' ? '#0f172a' : '#0052cc'} !important`,
                  minHeight: '100%',
                  overscrollBehaviorY: 'none'
                },
                '#root': {
                  minHeight: '100vh',
                  '@supports (height: 100dvh)': { minHeight: '100dvh' },
                  backgroundColor: muiTheme.palette.mode === 'dark' ? '#0b1120' : '#ffffff'
                },
                // iOS Safari/PWA tự zoom cả trang khi focus vào input có font-size < 16px
                // và trong PWA standalone nó không tự reset -> ép 16px trên mobile
                '@media (max-width: 896px)': {
                  'input, textarea, select': { fontSize: '16px !important' }
                },
                // Modern Floating Glass Toast (phong cách iOS / Linear / Sonner):
                // Nền tối mờ tương phản cao, chỉ tô màu icon, ẩn progress bar, chuẩn safe-area mobile
                '.Toastify__toast-container': {
                  width: 'min(calc(100vw - 24px), 380px) !important',
                  left: '50% !important',
                  transform: 'translateX(-50%) !important',
                  top: 'calc(12px + env(safe-area-inset-top, 0px)) !important',
                  padding: '0 !important',
                  zIndex: '99999 !important'
                },
                '.Toastify__toast': {
                  borderRadius: '5px !important',
                  minHeight: '46px !important',
                  padding: '10px 14px !important',
                  fontSize: '14px !important',
                  fontWeight: '500 !important',
                  color: '#f8fafc !important',
                  background: 'rgba(15, 23, 42, 0.92) !important',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                  border: '1px solid rgba(255, 255, 255, 0.14) !important',
                  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.32), 0 2px 6px rgba(0, 0, 0, 0.16) !important',
                  marginBottom: '8px !important',
                  alignItems: 'center !important'
                },
                '.Toastify__toast--error': {
                  borderColor: 'rgba(239, 68, 68, 0.45) !important'
                },
                '.Toastify__toast--success': {
                  borderColor: 'rgba(34, 197, 94, 0.35) !important'
                },
                '.Toastify__toast--warning': {
                  borderColor: 'rgba(245, 158, 11, 0.4) !important'
                },
                '.Toastify__toast--info': {
                  borderColor: 'rgba(56, 189, 248, 0.35) !important'
                },
                '.Toastify__toast-body': {
                  padding: '0 !important',
                  margin: '0 !important',
                  lineHeight: '1.42 !important',
                  color: '#f8fafc !important'
                },
                '.Toastify__toast-icon': {
                  width: '20px !important',
                  marginInlineEnd: '10px !important',
                  flexShrink: '0 !important'
                },
                '.Toastify__toast--success .Toastify__toast-icon svg': {
                  fill: '#22c55e !important'
                },
                '.Toastify__toast--error .Toastify__toast-icon svg': {
                  fill: '#ef4444 !important'
                },
                '.Toastify__toast--warning .Toastify__toast-icon svg': {
                  fill: '#f59e0b !important'
                },
                '.Toastify__toast--info .Toastify__toast-icon svg': {
                  fill: '#38bdf8 !important'
                },
                '.Toastify__close-button': {
                  alignSelf: 'center !important',
                  color: '#94a3b8 !important',
                  opacity: '0.85 !important',
                  padding: '6px !important',
                  marginLeft: '4px !important'
                },
                '.Toastify__close-button:hover': {
                  color: '#ffffff !important',
                  opacity: '1 !important'
                }
              })} />
              <CssBaseline />
              {/* reducedMotion="user": tự tắt animation khi người dùng bật Reduce Motion trong hệ điều hành */}
              <MotionConfig reducedMotion="user">
                <ErrorBoundary>
                  <App />
                </ErrorBoundary>
              </MotionConfig>
              <ToastContainer
                position='top-center'
                autoClose={2800}
                limit={2}
                hideProgressBar
                newestOnTop
                closeOnClick
                draggable
                draggablePercent={35}
                pauseOnFocusLoss={false}
                pauseOnHover
                theme='dark'
              />
            </ConfirmProvider>
          </CssVarsProvider>
        </BrowserRouter>
      </PersistGate>
    </Provider>
  </GoogleProvider>
)
