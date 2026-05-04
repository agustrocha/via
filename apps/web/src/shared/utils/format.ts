import dayjs from 'dayjs'
import 'dayjs/locale/es'
import relativeTime from 'dayjs/plugin/relativeTime'
import duration from 'dayjs/plugin/duration'

dayjs.extend(relativeTime)
dayjs.extend(duration)
dayjs.locale('es')

export function formatTime(date: Date | string): string {
  return dayjs(date).format('HH:mm')
}

export function formatDate(date: Date | string): string {
  return dayjs(date).format('DD/MM/YYYY')
}

export function formatDateTime(date: Date | string): string {
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

export function formatRelative(date: Date | string): string {
  return dayjs(date).fromNow()
}

export function formatDuration(startDate: Date | string, endDate: Date | string): string {
  const diff = dayjs(endDate).diff(dayjs(startDate), 'minute')
  if (diff < 60) return `${diff}m`
  const h = Math.floor(diff / 60)
  const m = diff % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export function formatMinutesFromMidnight(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function isToday(date: Date | string): boolean {
  return dayjs(date).isSame(dayjs(), 'day')
}

export function isSameDay(a: Date | string, b: Date | string): boolean {
  return dayjs(a).isSame(dayjs(b), 'day')
}
