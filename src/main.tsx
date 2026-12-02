import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import App from './App'
import { ThemeProvider, useTheme } from './components/ThemeProvider'
import { installShareSync } from './lib/share'
import './index.css'

installShareSync()

function AppRoot() {
  const { theme } = useTheme()
  return (
    <>
      <App />
      <Toaster
        theme={theme}
        position="top-center"
        toastOptions={{
          classNames: {
            toast: 'cg-toast !rounded-[16px]',
            title: '!font-semibold',
            description: '!text-ink-2',
            success: '[&_[data-icon]]:!text-success',
            error: '[&_[data-icon]]:!text-danger',
            warning: '[&_[data-icon]]:!text-warning',
          },
        }}
      />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AppRoot />
    </ThemeProvider>
  </StrictMode>,
)
