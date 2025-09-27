import React, { useRef, useEffect } from 'react'
import { renderLineChart } from '../lib/d3Utils'
import { useQuery } from '@tanstack/react-query'

type TimePoint = { date: string; value: number }

export default function LineChart() {
  const { data } = useQuery<TimePoint[]>({
    queryKey: ['line'],
    queryFn: async () => fetch('http://localhost:8080/api/line').then((r) => r.json()),
  })
  const ref = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (!data || data.length === 0 || !ref.current) return
    // render via utility
    renderLineChart(ref.current, data)
  }, [data])

  return <svg ref={ref} width={600} height={250} />
}
