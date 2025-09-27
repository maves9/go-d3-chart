import { useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { renderForceGraph } from '../lib/d3Utils'

type Node = d3.SimulationNodeDatum & { id: string; group?: number }
type Link = d3.SimulationLinkDatum<Node> & { value?: number }

export default function ForceGraph() {
  const { data } = useQuery<{ nodes: Node[]; links: Link[] }>({
    queryKey: ['graph'],
    queryFn: async () => fetch('http://localhost:8080/api/graph').then((r) => r.json()),
  })

  const ref = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (!data || !ref.current) return
    const cleanup = renderForceGraph(ref.current, data)
    return () => {
      if (typeof cleanup === 'function') cleanup()
    }
  }, [data])

  return <svg ref={ref} width={600} height={300} />
}
