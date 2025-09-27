import React, { useRef, useEffect } from 'react'
import { renderScatterPlot } from '../lib/d3Utils'
import { useQuery } from '@tanstack/react-query'

type Point = { x: number; y: number }

export default function ScatterPlot() {
  const { data } = useQuery<Point[]>({
    queryKey: ['points'],
    queryFn: async () => fetch('http://localhost:8080/api/points').then((r) => r.json()),
  })

  const ref = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (!data || data.length === 0 || !ref.current) return
    renderScatterPlot(ref.current, data)
  }, [data])

  return <svg ref={ref} width={600} height={200} />
}
