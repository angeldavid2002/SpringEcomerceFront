import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Lleva el scroll arriba al cambiar de ruta (router basado en componentes). */
export const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}