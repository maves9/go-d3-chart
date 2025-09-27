import * as d3 from 'd3'

export type TimePoint = { date: string; value: number }
export type Point = { x: number; y: number }
export type Hier = { name: string; children?: Hier[] }
export type D3Node = d3.SimulationNodeDatum & { id: string; group?: number }
export type D3Link = d3.SimulationLinkDatum<D3Node> & { value?: number }

export function renderLineChart(svgEl: SVGSVGElement, data: TimePoint[]) {
  const svg = d3.select(svgEl)
  const width = 600
  const height = 250
  const margin = { top: 10, right: 20, bottom: 100, left: 40 }

  svg.selectAll('*').remove()

  const x = d3
    .scaleTime()
    .domain(d3.extent(data, (d) => new Date(d.date)) as [Date, Date])
    .range([margin.left, width - margin.right])

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.value) as number])
    .nice()
    .range([height - margin.bottom, margin.top])

  const xAxis = (g: any) =>
    g.attr('transform', `translate(0,${height - margin.bottom})`).call(
      d3.axisBottom(x).ticks(Math.min(data.length, 8)).tickFormat(d3.timeFormat('%Y-%m-%d') as any),
    )

  const yAxis = (g: any) => g.attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y))

  svg.append('g').call(xAxis).selectAll('text').attr('transform', 'rotate(-40)').style('text-anchor', 'end')
  svg.append('g').call(yAxis)

  const line = d3
    .line<TimePoint>()
    .x((d) => x(new Date(d.date)))
    .y((d) => y(d.value))

  svg
    .append('path')
    .datum(data)
    .attr('fill', 'none')
    .attr('stroke', 'steelblue')
    .attr('stroke-width', 1.5)
    .attr('d', line as any)
}

export function renderScatterPlot(svgEl: SVGSVGElement, data: Point[]) {
  const svg = d3.select(svgEl)
  const width = 600
  const height = 200
  const margin = { top: 10, right: 10, bottom: 30, left: 40 }

  svg.selectAll('*').remove()

  const x = d3.scaleLinear().domain(d3.extent(data, (d) => d.x) as [number, number]).range([margin.left, width - margin.right])
  const y = d3.scaleLinear().domain(d3.extent(data, (d) => d.y) as [number, number]).range([height - margin.bottom, margin.top])

  svg
    .append('g')
    .attr('transform', `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x))

  svg.append('g').attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y))

  svg
    .append('g')
    .selectAll('circle')
    .data(data)
    .join('circle')
    .attr('cx', (d: Point) => x(d.x))
    .attr('cy', (d: Point) => y(d.y))
    .attr('r', 3)
    .attr('fill', 'tomato')
}

export function renderHierarchyTree(svgEl: SVGSVGElement, data: Hier) {
  const svg = d3.select(svgEl)
  const width = 600
  const height = 300
  const margin = { top: 20, right: 90, bottom: 30, left: 90 }

  svg.selectAll('*').remove()

  const root = d3.hierarchy(data as Hier)
  const treeLayout = d3.tree().size([height - margin.top - margin.bottom, width - margin.left - margin.right])
  const treeData = treeLayout(root as any)

  const nodes = treeData.descendants()
  const links = treeData.links()

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.selectAll('.link')
    .data(links)
    .join('path')
    .attr('class', 'link')
    .attr('fill', 'none')
    .attr('stroke', '#555')
    .attr('stroke-width', 1.5)
    .attr('d', (d: any) => `M${d.source.y},${d.source.x}C${(d.source.y + d.target.y) / 2},${d.source.x} ${(d.source.y + d.target.y) / 2},${d.target.x} ${d.target.y},${d.target.x}`)

  const node = g
    .selectAll('.node')
    .data(nodes)
    .join('g')
    .attr('class', 'node')
    .attr('transform', (d: any) => `translate(${d.y},${d.x})`)

  node.append('circle').attr('r', 4.5).attr('fill', '#999')

  node
    .append('text')
    .attr('dy', 3)
    .attr('x', (d: any) => (d.children ? -8 : 8))
    .style('text-anchor', (d: any) => (d.children ? 'end' : 'start'))
    .style('fill', '#fff')
    .text((d: any) => d.data.name)
}

export function renderForceGraph(svgEl: SVGSVGElement, graph: { nodes: D3Node[]; links: D3Link[] }) {
  const svg = d3.select<SVGSVGElement, unknown>(svgEl)
  const width = 600
  const height = 300

  svg.selectAll('*').remove()

  const { nodes, links } = graph

  const sim = d3
    .forceSimulation<D3Node>(nodes)
    .force('link', d3.forceLink<D3Node, D3Link>(links).id((d: any) => d.id).distance(60))
    .force('charge', d3.forceManyBody<D3Node>())
    .force('center', d3.forceCenter(width / 2, height / 2))

  const charge = sim.force('charge') as d3.ForceManyBody<D3Node> | null
  if (charge) charge.strength(-200)

  const link = svg
    .append('g')
    .attr('stroke', '#999')
    .attr('stroke-opacity', 0.6)
    .selectAll<SVGLineElement, D3Link>('line')
    .data(links)
    .join('line')
    .attr('stroke-width', (d) => Math.sqrt(d.value || 1))

  const node = svg
    .append('g')
    .attr('stroke', '#fff')
    .attr('stroke-width', 1.5)
    .selectAll<SVGCircleElement, D3Node>('circle')
    .data(nodes)
    .join('circle')
    .attr('r', 6)
    .attr('fill', 'steelblue')
    .call(
      d3
        .drag<SVGCircleElement, D3Node>()
        .on('start', (event: d3.D3DragEvent<SVGCircleElement, D3Node, D3Node>, d: D3Node) => {
          if (!event.active) (sim as d3.Simulation<D3Node, undefined>).alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event: d3.D3DragEvent<SVGCircleElement, D3Node, D3Node>, d: D3Node) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event: d3.D3DragEvent<SVGCircleElement, D3Node, D3Node>, d: D3Node) => {
          if (!event.active) (sim as d3.Simulation<D3Node, undefined>).alphaTarget(0)
          d.fx = null
          d.fy = null
        }),
    )

  const label = svg
    .append('g')
    .selectAll<SVGTextElement, D3Node>('text')
    .data(nodes)
    .join('text')
    .attr('font-size', 10)
    .attr('dx', 8)
    .attr('dy', 3)
    .attr('fill', '#fff')
    .text((d: D3Node) => d.id)

  sim.on('tick', () => {
    link
      .attr('x1', (d: any) => ((d.source as D3Node).x ?? 0))
      .attr('y1', (d: any) => ((d.source as D3Node).y ?? 0))
      .attr('x2', (d: any) => ((d.target as D3Node).x ?? 0))
      .attr('y2', (d: any) => ((d.target as D3Node).y ?? 0))

    node.attr('cx', (d: D3Node) => d.x ?? 0).attr('cy', (d: D3Node) => d.y ?? 0)

    label.attr('x', (d: D3Node) => d.x ?? 0).attr('y', (d: D3Node) => d.y ?? 0)
  })

  return () => sim.stop()
}
