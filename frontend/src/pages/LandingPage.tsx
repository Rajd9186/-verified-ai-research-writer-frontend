import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Shield,
  GitBranch,
  FileSearch,
  AlertTriangle,
  Sparkles,
  Building2,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { WorkflowGraph } from '@/flows/WorkflowGraph'

const features = [
  { icon: GitBranch, title: 'Multi-Agent Orchestration', desc: 'LangGraph workflows with live agent supervision and transparent execution paths.' },
  { icon: FileSearch, title: 'Evidence Intelligence', desc: 'Automated retrieval, verification, and trust scoring across authoritative sources.' },
  { icon: AlertTriangle, title: 'Contradiction Detection', desc: 'Real-time conflict analysis with severity scoring and resolution workflows.' },
  { icon: Shield, title: 'Citation Verification', desc: 'Hyperlink health monitoring, authority analysis, and inline citation validation.' },
]

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-glow" />
            <span className="font-semibold">Verified AI Research Writer</span>
          </motion.div>
          <div className="flex items-center gap-3">
            <Link to="/app/dashboard">
              <Button variant="ghost">Enter Command Center</Button>
            </Link>
            <Link to="/app/generate">
              <Button>Start Research <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <BadgeHero />
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mt-6">
              Autonomous AI
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent-glow to-info">
                Research Command Center
              </span>
            </h1>
            <p className="text-lg text-muted mt-6 max-w-xl">
              Supervise intelligent agents performing live research, evidence verification,
              and citation validation — not just generating articles.
            </p>
            <div className="flex gap-4 mt-8">
              <Link to="/app/generate">
                <Button size="lg">Launch Mission Control</Button>
              </Link>
              <Link to="/app/dashboard">
                <Button size="lg" variant="secondary">View Dashboard</Button>
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
            <WorkflowGraph mini className="shadow-2xl shadow-accent/10" />
            <LiveFeedPreview />
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-6 border-t border-border">
        <motion.div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">Enterprise Research Intelligence</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                <Card className="h-full hover:border-accent/30">
                  <CardHeader>
                    <f.icon className="w-8 h-8 text-accent-glow mb-2" />
                    <CardTitle>{f.title}</CardTitle>
                    <CardDescription>{f.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-20 px-6 bg-surface/50">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl font-bold mb-4">Architecture Overview</h2>
            <p className="text-muted mb-6">Multi-layer verification pipeline with real-time streaming telemetry.</p>
            <ul className="space-y-3">
              {['FastAPI + LangGraph orchestration', 'Evidence retrieval & claim extraction', 'Contradiction detection engine', 'Research Copilot with SSE streaming'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Card glow>
            <CardHeader>
              <Building2 className="w-6 h-6 text-accent-glow" />
              <CardTitle>Enterprise Trust</CardTitle>
              <CardDescription>SOC2-ready observability, audit trails, and transparent agent decisions.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-center">
              {[{ v: '99.2%', l: 'Citation accuracy' }, { v: '<2s', l: 'Agent latency' }, { v: '24/7', l: 'Live monitoring' }].map((s) => (
                <div key={s.l}>
                  <p className="text-2xl font-bold text-accent-glow">{s.v}</p>
                  <p className="text-xs text-muted mt-1">{s.l}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-24 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to supervise AI research?</h2>
        <p className="text-muted mb-8 max-w-lg mx-auto">Enter the command center and watch agents verify, synthesize, and validate in real time.</p>
        <Link to="/app/generate">
          <Button size="lg">Get Started <ArrowRight className="w-4 h-4" /></Button>
        </Link>
      </section>
    </div>
  )
}

function BadgeHero() {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border border-accent/30 bg-accent/10 text-accent-glow">
      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
      Live agent orchestration
    </span>
  )
}

function LiveFeedPreview() {
  const events = [
    { t: 'Evidence verified', s: 'WHO guidelines', c: 'text-success' },
    { t: 'Claim extracted', s: 'AI diagnostics 2026', c: 'text-info' },
    { t: 'Citation validated', s: 'Nature Medicine', c: 'text-accent-glow' },
  ]
  return (
    <div className="mt-4 glass rounded-xl p-4 space-y-2">
      <p className="text-xs text-muted uppercase tracking-wider">Live Activity</p>
      {events.map((e, i) => (
        <motion.div key={e.t} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.2 }} className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0">
          <span className={e.c}>{e.t}</span>
          <span className="text-muted truncate ml-4">{e.s}</span>
        </motion.div>
      ))}
    </div>
  )
}
