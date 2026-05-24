import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

export function safeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol)) return '#'
    return parsed.href
  } catch {
    return '#'
  }
}

export function confidenceColor(score: number): string {
  if (score >= 0.85) return 'text-success'
  if (score >= 0.6) return 'text-warning'
  return 'text-danger'
}

export function confidenceBg(score: number): string {
  if (score >= 0.85) return 'bg-success/10 border-success/30'
  if (score >= 0.6) return 'bg-warning/10 border-warning/30'
  return 'bg-danger/10 border-danger/30'
}
