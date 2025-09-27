import { useRef, useEffect } from 'react'
import { renderHierarchyTree } from '../lib/d3Utils'
import { useQuery } from '@tanstack/react-query'

type Hier = { name: string; children?: Hier[] }

export default function HierarchyTree() {
  const { data } = useQuery<Hier | null>({
    queryKey: ['hierarchy'],
    queryFn: async () => fetch('http://localhost:8080/api/hierarchy').then((r) => r.json()),
  })

  const ref = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (!data || !ref.current) return
    renderHierarchyTree(ref.current, data)
  }, [data])

  return <svg ref={ref} width={680} height={320} />
}
