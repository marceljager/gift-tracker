import { createContext, useContext } from 'react'
import { LANGS, defaultLang, type Lang } from './i18n.ts'

export const THEMES = ['berry', 'night', 'christmas'] as const
export type Theme = (typeof THEMES)[number]

/** countdown: the day the countdown runs to, as YYYY-MM-DD; none means Christmas Eve this year */
/** prices: off hides every price and all spending, without deleting prices already entered */
export type Settings = { theme: Theme; lang: Lang; countdown?: string; prices: boolean }

const KEY = 'christmas-list:settings'
const DAY = /^\d{4}-\d{2}-\d{2}$/

export function loadSettings(): Settings {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      theme: THEMES.includes(data.theme) ? data.theme : 'christmas',
      lang: LANGS.includes(data.lang) ? data.lang : defaultLang(),
      countdown: DAY.test(data.countdown) ? data.countdown : undefined,
      prices: data.prices !== false,
    }
  } catch {
    return { theme: 'christmas', lang: defaultLang(), prices: true }
  }
}

/** Whether prices are shown; every price and spending view reads this. */
export const PricesContext = createContext(true)
export const usePrices = () => useContext(PricesContext)

export const saveSettings = (settings: Settings) => localStorage.setItem(KEY, JSON.stringify(settings))

/** The countdown's day as a local date: the chosen one, or Christmas Eve this year. */
export function countdownDate(countdown?: string, now = new Date()) {
  if (countdown) {
    const [y, m, d] = countdown.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return new Date(now.getFullYear(), 11, 24)
}

/** Whole days from today to the countdown day, or null once it has passed. */
export function daysLeft(countdown?: string, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((countdownDate(countdown, now).getTime() - today.getTime()) / 864e5)
  return days < 0 ? null : days
}

/** YYYY-MM-DD for a local date, the format a date input reads. */
export const toDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
