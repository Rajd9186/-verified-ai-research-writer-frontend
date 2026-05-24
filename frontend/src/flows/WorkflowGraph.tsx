import { memo, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { cn } from '@/lib/utils'
import type { WorkflowState } from '@/types'

const statusStyles: Record<string, string> = {
  active: 'border-accent glow-active bg-accent/10',
  completed: 'border-success bg-success/5',
  failed: 'border-danger bg-danger/5',
  retrying: 'border-warning bg-warning/5',
  idle: 'border-border bg-surface-elevated',
}

function AgentNode({ data }: { data: { label: string; agent: string; status: string; task?: string } }) {
  return (
    <div className={cn('px-4 py-3 rounded-xl border-2 min-w-[160px] transition-all', statusStyles[data.status] ?? statusStyles.idle)}>
      <p className="text-[10px] text-muted uppercase tracking-wider">{data.agent}</p>
      <p className="text-sm font-medium mt-0.5">{data.label}</p>
      {data.task && <p className="text-[10px] text-muted mt-1 truncate max-w-[140px]">{data.task}</p>}
      {data.status === 'active' && (
        <span className="inline-block mt-2 w-2 h-2 rounded-full bg-accent animate-pulse" />
      )}
    </div>
  )
}

const nodeTypes = { agent: AgentNode }

interface WorkflowGraphProps {
  workflow?: WorkflowState | null
  className?: string
  mini?: boolean
}

export const WorkflowGraph = memo(function WorkflowGraph({ workflow, className, mini }: WorkflowGraphProps) {
  const { nodes, edges } = useMemo(() => {
    const wfNodes = workflow?.nodes ?? defaultNodes
    const wfEdges = workflow?.edges ?? defaultEdges

    const nodes: Node[] = wfNodes.map((n, i) => ({
      id: n.id,
      type: 'agent',
      position: { x: (i % 3) * 220, y: Math.floor(i / 3) * 120 },
      data: { label: n.label, agent: n.agent, status: n.status, task: n.task },
      className: n.status === 'active' ? 'active-node' : '',
    }))

    const edges: Edge[] = wfEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: e.animated ?? true,
      markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
      style: { stroke: '#6366f1', strokeWidth: 2 },
      className: e.animated ? 'animated' : '',
    }))

    return { nodes, edges }
  }, [workflow])

  return (
    <div className={cn('rounded-xl border border-border bg-surface/50', className, mini ? 'h-[280px]' : 'h-[400px]')}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
        nodesDraggable={!mini}
        nodesConnectable={false}
        panOnDrag={!mini}
        zoomOnScroll={!mini}
      >
        <Background color="#1e1e2e" gap={16} />
        {!mini && <Controls className="!bg-surface-elevated !border-border" />}
        {!mini && <MiniMap className="!bg-surface-elevated !border-border" nodeColor="#6366f1" />}
      </ReactFlow>
    </div>
  )
})

const defaultNodes = [
  { id: '1', label: 'Research', agent: 'Research Agent', status: 'completed' as const },
  { id: '2', label: 'Extract Claims', agent: 'Claims Agent', status: 'completed' as const },
  { id: '3', label: 'Verify', agent: 'Verification Agent', status: 'active' as const, task: 'Cross-checking citations' },
  { id: '4', label: 'Synthesize', agent: 'Writer Agent', status: 'idle' as const },
  { id: '5', label: 'Review', agent: 'QA Agent', status: 'idle' as const },
]

const defaultEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e2-3', source: '2', target: '3', animated: true },
  { id: 'e3-4', source: '3', target: '4' },
  { id: 'e4-5', source: '4', target: '5' },
]
