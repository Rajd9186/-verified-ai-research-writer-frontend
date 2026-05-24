import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function Card({
  className,
  children,
  glow,
}: {
  className?: string
  children: React.ReactNode
  glow?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'glass rounded-xl p-4 transition-all hover:border-border-subtle',
        glow && 'glow-active border-accent/40',
        className,
      )}
    >
      {children}
    </motion.div>
  )
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <motion.div className={cn('flex flex-col gap-1 mb-3', className)}>{children}</motion.div>
}

export function CardTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h3 className={cn('text-sm font-semibold text-foreground', className)}>{children}</h3>
}

export function CardDescription({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn('text-xs text-muted', className)}>{children}</p>
}

export function CardContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <motion.div className={cn('', className)}>{children}</motion.div>
}

export function Badge({
  className,
  children,
  variant = 'default',
}: {
  className?: string
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}) {
  const variants = {
    default: 'bg-accent/10 text-accent-glow border-accent/20',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    danger: 'bg-danger/10 text-danger border-danger/20',
    info: 'bg-info/10 text-info border-info/20',
  }
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border', variants[variant], className)}>
      {children}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('rounded-lg shimmer bg-surface-elevated', className)} />
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <motion.div className={cn('h-1.5 rounded-full bg-surface-elevated overflow-hidden', className)}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-accent to-accent-glow"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.5 }}
      />
    </motion.div>
  )
}
