'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, ArrowUpDown, Check, X, Zap, Database, Shield } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

type Alternative = {
  name: string
  bestFor: string
  keyDifferentiator: string
  dataStructures: string
  performance: string
  pros: string[]
  cons: string[]
  benchmarkData: { metric: string; value: number; color: string }[]
  isRedis?: boolean
}

const alternatives: Alternative[] = [
  {
    name: 'Redis',
    bestFor: 'Rich data structures & versatility',
    keyDifferentiator: 'Versatility, ecosystem, pub/sub, persistence',
    dataStructures: 'Strings, Hashes, Lists, Sets, Sorted Sets, Streams, Geospatial, Bitmaps',
    performance: 'Excellent',
    isRedis: true,
    pros: [
      'Over 20 data structures for diverse use cases',
      'Mature ecosystem with extensive tooling and community support',
      'Built-in pub/sub messaging and Streams for event-driven architectures',
      'Multiple persistence options (RDB, AOF) for durability',
      'Single-threaded simplicity with predictable performance',
      'Rich command set with atomic operations',
    ],
    cons: [
      'Single-threaded can limit vertical scaling on multi-core systems',
      'Memory-intensive for large datasets',
      'Cluster mode requires careful key distribution planning',
    ],
    benchmarkData: [
      { metric: 'Read Ops/s', value: 100000, color: '#d4af37' },
      { metric: 'Write Ops/s', value: 90000, color: '#d4af37' },
      { metric: 'Latency (μs)', value: 50, color: '#d4af37' },
    ],
  },
  {
    name: 'Memcached',
    bestFor: 'Simple key-value caching',
    keyDifferentiator: 'Multithreaded, but limited to strings',
    dataStructures: 'Strings only',
    performance: 'Good',
    pros: [
      'Multithreaded architecture leverages multi-core CPUs effectively',
      'Extremely simple API with minimal learning curve',
      'Lower memory overhead per key',
      'Battle-tested for pure caching workloads',
    ],
    cons: [
      'Only supports string data type - no hashes, lists, or sets',
      'No persistence - data lost on restart',
      'Limited feature set compared to Redis',
      'No built-in replication or clustering',
    ],
    benchmarkData: [
      { metric: 'Read Ops/s', value: 120000, color: '#3b82f6' },
      { metric: 'Write Ops/s', value: 110000, color: '#3b82f6' },
      { metric: 'Latency (μs)', value: 45, color: '#3b82f6' },
    ],
  },
  {
    name: 'DragonflyDB',
    bestFor: 'Extreme performance & high throughput',
    keyDifferentiator: '25x faster than Redis on vertical scaling',
    dataStructures: 'Redis-compatible data structures',
    performance: 'Exceptional',
    pros: [
      'Multi-threaded architecture with shared-nothing design',
      '25x higher throughput than Redis on powerful hardware',
      'Redis protocol compatible - drop-in replacement',
      'Lower memory fragmentation than Redis',
      'Automatic snapshotting without performance degradation',
    ],
    cons: [
      'Newer project with smaller community and ecosystem',
      'Requires powerful hardware to see full benefits',
      'Less mature tooling and monitoring solutions',
      'Some Redis commands not yet implemented',
    ],
    benchmarkData: [
      { metric: 'Read Ops/s', value: 2500000, color: '#10b981' },
      { metric: 'Write Ops/s', value: 2000000, color: '#10b981' },
      { metric: 'Latency (μs)', value: 30, color: '#10b981' },
    ],
  },
  {
    name: 'Hazelcast',
    bestFor: 'Distributed computing & data grids',
    keyDifferentiator: 'In-memory data grid with distributed transactions',
    dataStructures: 'Maps, Sets, Lists, Queues, Topics',
    performance: 'Good',
    pros: [
      'True distributed computing platform, not just data storage',
      'Built-in distributed transactions and ACID guarantees',
      'Integrated distributed computing (MapReduce, aggregations)',
      'Advanced replication and partition strategies',
      'Strong Java ecosystem integration',
    ],
    cons: [
      'Higher complexity and steeper learning curve',
      'More resource-intensive than pure caching solutions',
      'Primarily Java-focused, though clients exist for other languages',
      'Overkill for simple caching use cases',
    ],
    benchmarkData: [
      { metric: 'Read Ops/s', value: 80000, color: '#f59e0b' },
      { metric: 'Write Ops/s', value: 60000, color: '#f59e0b' },
      { metric: 'Latency (μs)', value: 75, color: '#f59e0b' },
    ],
  },
]

type SortField = 'name' | 'performance' | 'dataStructures' | 'bestFor'

export function AlternativesTable() {
  const [expandedRow, setExpandedRow] = useState<string | null>('Redis')
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [filter, setFilter] = useState<string>('')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedAlternatives = [...alternatives].sort((a, b) => {
    let comparison = 0
    if (sortField === 'name') {
      comparison = a.name.localeCompare(b.name)
    } else if (sortField === 'performance') {
      const perfOrder = { Exceptional: 4, Excellent: 3, Good: 2, Fair: 1 }
      comparison = perfOrder[a.performance as keyof typeof perfOrder] - perfOrder[b.performance as keyof typeof perfOrder]
    } else if (sortField === 'dataStructures') {
      comparison = a.dataStructures.length - b.dataStructures.length
    } else if (sortField === 'bestFor') {
      comparison = a.bestFor.localeCompare(b.bestFor)
    }
    return sortDirection === 'asc' ? comparison : -comparison
  })

  const filteredAlternatives = sortedAlternatives.filter((alt) =>
    filter === '' ||
    alt.name.toLowerCase().includes(filter.toLowerCase()) ||
    alt.bestFor.toLowerCase().includes(filter.toLowerCase()) ||
    alt.keyDifferentiator.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="w-full">
      {/* Filter and Info */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-[#d4af37]" />
          <h3 className="text-xl font-semibold text-foreground">
            Redis vs Alternatives
          </h3>
        </div>
        <input
          type="text"
          placeholder="Filter by name, use case, or feature..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {/* Header */}
        <div className="hidden grid-cols-[1.2fr_1.5fr_2fr_1fr_auto] border-b border-border bg-surface-elevated px-4 py-3 text-sm font-medium text-muted-foreground md:grid">
          <button
            onClick={() => handleSort('name')}
            className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-foreground"
          >
            Solution
            <ArrowUpDown className="h-3 w-3" />
          </button>
          <button
            onClick={() => handleSort('bestFor')}
            className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-foreground"
          >
            Best For
            <ArrowUpDown className="h-3 w-3" />
          </button>
          <div className="text-left">Key Differentiator</div>
          <button
            onClick={() => handleSort('performance')}
            className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-foreground"
          >
            Performance
            <ArrowUpDown className="h-3 w-3" />
          </button>
          <div className="w-10"></div>
        </div>

        {/* Rows */}
        <div>
          {filteredAlternatives.map((alt, index) => (
            <div key={alt.name}>
              {/* Main Row */}
              <button
                onClick={() => setExpandedRow(expandedRow === alt.name ? null : alt.name)}
                className={`grid w-full cursor-pointer grid-cols-1 items-center gap-3 border-b border-border px-4 py-4 text-left transition-all md:grid-cols-[1.2fr_1.5fr_2fr_1fr_auto] ${
                  alt.isRedis
                    ? 'bg-[#d4af37]/5 hover:bg-[#d4af37]/10'
                    : 'hover:bg-surface-elevated/50'
                } ${expandedRow === alt.name ? 'bg-surface-elevated/50' : ''}`}
              >
                {/* Solution Name */}
                <div className="flex items-center gap-2">
                  {alt.isRedis && (
                    <div className="rounded-full bg-[#d4af37] p-1">
                      <Zap className="h-3 w-3 text-background" />
                    </div>
                  )}
                  <span
                    className={`text-base font-semibold ${
                      alt.isRedis ? 'text-[#d4af37]' : 'text-foreground'
                    }`}
                  >
                    {alt.name}
                  </span>
                  <span className="block text-xs text-muted-foreground md:hidden">
                    · {alt.performance}
                  </span>
                </div>

                {/* Best For */}
                <div className="text-sm text-foreground md:text-base">
                  {alt.bestFor}
                </div>

                {/* Key Differentiator */}
                <div className="text-sm text-muted-foreground">
                  {alt.keyDifferentiator}
                </div>

                {/* Performance Badge */}
                <div className="hidden md:block">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                      alt.performance === 'Exceptional'
                        ? 'bg-[#10b981]/10 text-[#10b981]'
                        : alt.performance === 'Excellent'
                          ? 'bg-[#d4af37]/10 text-[#d4af37]'
                          : 'bg-[#3b82f6]/10 text-[#3b82f6]'
                    }`}
                  >
                    {alt.performance}
                  </span>
                </div>

                {/* Expand Icon */}
                <div className="flex justify-end">
                  {expandedRow === alt.name ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Expanded Content */}
              {expandedRow === alt.name && (
                <div className="border-b border-border bg-surface-elevated/30 px-4 py-6">
                  <div className="grid gap-8 md:grid-cols-2">
                    {/* Left Column: Pros & Cons */}
                    <div className="space-y-6">
                      {/* Data Structures */}
                      <div>
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <Database className="h-4 w-4 text-[#d4af37]" />
                          Data Structures
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {alt.dataStructures}
                        </p>
                      </div>

                      {/* Pros */}
                      <div>
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <Check className="h-4 w-4 text-[#10b981]" />
                          Strengths
                        </h4>
                        <ul className="space-y-2">
                          {alt.pros.map((pro, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-foreground"
                            >
                              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#10b981]"></span>
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Cons */}
                      <div>
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                          <X className="h-4 w-4 text-[#ef4444]" />
                          Limitations
                        </h4>
                        <ul className="space-y-2">
                          {alt.cons.map((con, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-muted-foreground"
                            >
                              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#ef4444]"></span>
                              <span>{con}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Right Column: Performance Benchmarks */}
                    <div>
                      <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Shield className="h-4 w-4 text-[#d4af37]" />
                        Performance Benchmarks
                      </h4>
                      <div className="h-64 w-full rounded-lg bg-background/50 p-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={alt.benchmarkData}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <XAxis type="number" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} />
                            <YAxis
                              dataKey="metric"
                              type="category"
                              stroke="#64748b"
                              tick={{ fill: '#e2e8f0', fontSize: 12 }}
                              width={100}
                            />
                            <Tooltip
                              cursor={{ fill: '#1e293b' }}
                              contentStyle={{
                                backgroundColor: '#0a1120',
                                border: '1px solid #1e293b',
                                borderRadius: '8px',
                                color: '#e2e8f0',
                              }}
                              labelStyle={{ color: '#e2e8f0', fontWeight: 600 }}
                              itemStyle={{ color: '#cbd5e1' }}
                            />
                            <Bar dataKey="value" fill={alt.benchmarkData[0]?.color} radius={[0, 4, 4, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="mt-4 text-xs text-muted-foreground">
                        * Benchmark data represents typical performance characteristics. Actual results may vary based on hardware, configuration, and workload patterns.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Note */}
      <p className="mt-4 text-sm text-muted-foreground">
        Click any row to expand and view detailed strengths, limitations, and performance benchmarks.
        {filter && ` Showing ${filteredAlternatives.length} of ${alternatives.length} solutions.`}
      </p>
    </div>
  )
}
