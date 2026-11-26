/** Formato de moneda, números y fechas (es-MX). */
const currencyFmt = new Intl.NumberFormat(
  'es-MX',
  {
    style: 'currency',
    currency: (import.meta.env.VITE_CURRENCY as string | undefined) || 'MXN',
  },
)
const numberFmt = new Intl.NumberFormat('es-MX')
const dateFmt = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' })
const dateTimeFmt = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const isEmpty = (v: unknown) =>
  v === null || v === undefined || v === '' || v === '—'

export const formatMoney = (value: number | string | null | undefined): string =>
  isEmpty(value) || Number.isNaN(Number(value))
    ? '—'
    : currencyFmt.format(Number(value))

export const formatNumber = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : numberFmt.format(value)

export const formatDate = (iso: string | null | undefined): string =>
  iso ? dateFmt.format(new Date(iso)) : '—'

export const formatDateTime = (iso: string | null | undefined): string =>
  iso ? dateTimeFmt.format(new Date(iso)) : '—'