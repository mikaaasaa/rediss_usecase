import { HeroSection } from "@/components/report/hero-section"
import { SectionWrapper } from "@/components/report/section-wrapper"
import { SectionHeader } from "@/components/report/section-header"
import { SectionDivider } from "@/components/report/section-divider"
import { ScrollReveal } from "@/components/report/scroll-reveal"
import { MetricCard } from "@/components/report/metric-card"
import { InsightBox } from "@/components/report/insight-box"
import { ProseBlock } from "@/components/report/prose-block"
import { TwoColumn } from "@/components/report/two-column"
import { IndustryAdoptionGrid } from "@/components/report/industry-adoption-grid"
import { ScaleThresholdChart } from "@/components/report/scale-threshold-chart"
import { CachingStrategyComparison } from "@/components/report/caching-strategy-comparison"
import { PerformanceImpactVisualizer } from "@/components/report/performance-impact-visualizer"
import { MicroservicesArchDiagram } from "@/components/report/widget-microservices-arch"
import { WidgetCostCalculator } from "@/components/report/widget-cost-calculator"
import { SecurityDashboard } from "@/components/report/security-dashboard"
import { Footer } from "@/components/report/footer"
import { RedisDataStructureExplorer } from "@/components/redis-data-structure-explorer"
import { AlternativesTable } from "@/components/report/alternatives-table"
import { DeploymentPatternWizard } from "@/components/deployment-pattern-wizard"

export default function RedisReport() {
  return (
    <main>
      {/* ─── Hero ─── */}
      <HeroSection />

      {/* ─── Section 1: Fundamentals ─── */}
      <SectionWrapper id="fundamentals">
        <SectionHeader
          label="01 — Fundamentals"
          title="Architecture and Core Capabilities"
          description="Redis (Remote Dictionary Server) is an in-memory data structure store that keeps all data in RAM, delivering exceptional speed compared to disk-based databases."
        />

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="100ns"
                  description="RAM access speed vs 100&#181;s for SSDs"
                  sentiment="good"
                />
                <MetricCard
                  metric="1,000x"
                  description="Faster than the fastest persistent storage"
                  sentiment="good"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal>
            <ProseBlock>
              <p>
                RAM access operates at approximately 100 nanoseconds, while SSDs
                require 100 microseconds&mdash;making Redis 1,000 times faster
                than the fastest persistent storage.
              </p>
              <p>
                At its core, Redis uses a <strong>single-threaded event loop</strong>{" "}
                with I/O multiplexing, allowing it to handle millions of operations
                per second without the overhead of thread management. This design,
                combined with persistence options (RDB snapshots and AOF logging),
                enables Redis to function as both a cache and a primary database.
              </p>
            </ProseBlock>
          </ScrollReveal>

          {/* Heavy Widget #1: Data Structure Explorer */}
          <ScrollReveal className="mt-10">
            <RedisDataStructureExplorer />
          </ScrollReveal>

          <ScrollReveal className="mt-10">
            <ProseBlock>
              <h3>Versatile Data Structures</h3>
              <p>
                Redis supports over 20 data types, with core structures including:
              </p>
              <p>
                <strong>Strings</strong> store binary-safe data up to 512MB with
                atomic operations, ideal for counters and caching.{" "}
                <strong>Hashes</strong> map field-value pairs efficiently, perfect
                for object storage. <strong>Lists</strong> provide ordered
                collections with O(1) head/tail operations, enabling queue
                implementations. <strong>Sets</strong> offer unordered unique
                collections for membership testing and intersections.{" "}
                <strong>Sorted Sets</strong> maintain scored members for ranking
                systems and time-series data. <strong>Streams</strong> handle
                high-velocity event data with built-in consumer groups for
                distributed processing.
              </p>
            </ProseBlock>
          </ScrollReveal>
        </TwoColumn>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 2: Industry Adoption ─── */}
      <SectionWrapper id="industry" alternate>
        <SectionHeader
          label="02 — Industry Adoption"
          title="Why Modern Industries Use Redis"
          description="Redis addresses three fundamental challenges: database query latency, API bottlenecks from repeated computations, and computational overhead from complex operations."
        />

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="60-95%"
                  description="Typical response time reduction after Redis implementation"
                  sentiment="good"
                />
                <MetricCard
                  metric="30,000+"
                  description="Companies worldwide using Redis including Twitter, Airbnb, Netflix"
                  sentiment="neutral"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal>
            <ProseBlock>
              <p>
                When applications experience frequent database slowdowns, high
                error rates during traffic spikes, or response times exceeding
                100ms, Redis typically reduces latency by 60-95%.
              </p>

              <h3>Industry Adoption Patterns</h3>
              <p>
                <strong>E-commerce platforms</strong> like Gap Inc. use Redis for
                real-time inventory management, reducing response times by 60%
                during Black Friday peaks. <strong>Fintech companies</strong>{" "}
                leverage Redis for fraud detection&mdash;BioCatch processes 40,000
                operations per second with sub-40ms latency across 70 million users.
              </p>
              <p>
                <strong>Gaming companies</strong> rely on Redis for leaderboards
                and session management. Scopely handles millions of concurrent
                players using sorted sets for rankings and hashes for player data.{" "}
                <strong>Social media platforms</strong> including Twitter and Reddit
                use Redis for timeline caching and real-time notifications through
                pub/sub messaging.
              </p>
            </ProseBlock>
          </ScrollReveal>

          {/* Heavy Widget #2: Industry Adoption Grid */}
          <ScrollReveal className="mt-10">
            <IndustryAdoptionGrid />
          </ScrollReveal>

          <ScrollReveal className="mt-10">
            <InsightBox>
              <p>
                <strong>Key Insight:</strong> Companies adopt Redis when they need
                sub-millisecond latency at scale. The common pattern: start with
                caching, expand to session management, then leverage Redis as a
                primary database for real-time features. Organizations processing
                1,000+ queries per second or handling 10,000+ concurrent users
                typically see immediate ROI from Redis implementation.
              </p>
            </InsightBox>
          </ScrollReveal>
        </TwoColumn>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 3: When Redis Is Essential ─── */}
      <SectionWrapper id="thresholds">
        <SectionHeader
          label="03 — Scale Thresholds"
          title="When Redis Becomes Essential"
          description="The decision to implement Redis isn't about following trends—it's about recognizing precise performance thresholds where traditional databases become bottlenecks."
        />

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="1,000-5,000+"
                  description="QPS threshold for Redis consideration"
                  sentiment="warning"
                />
                <MetricCard
                  metric="<10ms"
                  description="Target latency for real-time applications"
                  sentiment="good"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal>
            <ProseBlock>
              <h3>Scale Thresholds: The Tipping Point</h3>
              <p>
                Redis becomes necessary when your application&apos;s queries per
                second consistently exceed 1,000-5,000 QPS, depending on query
                complexity and latency requirements. For applications demanding
                sub-10ms response times&mdash;gaming leaderboards, financial
                dashboards, real-time chat&mdash;Redis isn&apos;t optional.
              </p>
              <p>
                Userbase considerations scale non-linearly. With hundreds of
                concurrent users, traditional databases suffice. At 1,000+
                concurrent users with frequent read operations, caching becomes
                beneficial. Beyond 10,000+ users with complex session requirements
                and real-time features, Redis transitions to mission-critical
                infrastructure.
              </p>
            </ProseBlock>
          </ScrollReveal>

          {/* Heavy Widget #3: Scale Threshold Chart */}
          <ScrollReveal className="mt-10">
            <ScaleThresholdChart />
          </ScrollReveal>
        </TwoColumn>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 4: Implementation Patterns ─── */}
      <SectionWrapper id="use-cases" alternate>
        <SectionHeader
          label="04 — Implementation Patterns"
          title="Critical Use Cases and Strategies"
          description="From caching strategies to real-time analytics, Redis offers proven patterns for the most demanding workloads."
        />

        <ScrollReveal>
          <ProseBlock>
            <h3>Caching Strategies</h3>
            <p>
              The cache-aside pattern remains the gold standard for optimal caching.
              On cache miss, fetch from the database, populate Redis, then serve.
              Query caching reduces database load by 60-80% for read-heavy
              applications. API response caching with TTL-based expiration
              accelerates repeated requests without code refactoring.
            </p>
          </ProseBlock>
        </ScrollReveal>

        {/* Heavy Widget #4: Caching Strategy Comparison */}
        <ScrollReveal className="mt-10">
          <CachingStrategyComparison />
        </ScrollReveal>

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="60-80%"
                  description="Database load reduction with caching"
                  sentiment="good"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal className="mt-10">
            <ProseBlock>
              <h3>Session Management at Scale</h3>
              <p>
                Session storage in Redis eliminates database queries for
                authentication checks. With Redis handling sessions, authentication
                latency drops from 50-100ms to sub-millisecond ranges, critical for
                high-traffic applications processing thousands of login validations
                per second.
              </p>

              <h3>Real-Time Analytics and Leaderboards</h3>
              <p>
                Sorted sets power leaderboards with O(log N) complexity for updates
                and range queries. Real-time analytics using hash increments track
                metrics like page views, transactions, and user actions with minimal
                overhead. Event counters update at sub-millisecond speeds, enabling
                dashboards that reflect current state without lag.
              </p>

              <h3>Messaging and Event-Driven Architecture</h3>
              <p>
                Pub/Sub enables fire-and-forget messaging for real-time
                notifications and chat systems. Redis Streams provide durable
                message queuing with consumer groups, supporting event-driven
                microservices architectures that scale horizontally.
              </p>
            </ProseBlock>
          </ScrollReveal>

          {/* Heavy Widget #5: Performance Impact Visualizer */}
          <ScrollReveal className="mt-10">
            <PerformanceImpactVisualizer />
          </ScrollReveal>
        </TwoColumn>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 5: Microservices ─── */}
      <SectionWrapper id="microservices">
        <SectionHeader
          label="05 — Microservices"
          title="Redis in Microservices Architectures"
          description="Strategic implementation patterns for scalable architectures and service-to-service communication."
        />

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="4x"
                  description="Faster than using Kafka for microservices messaging"
                  sentiment="good"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal>
            <ProseBlock>
              <h3>Architecture Patterns</h3>
              <p>
                When implementing Redis across microservices, architecture decisions
                significantly impact scalability and operational complexity. Two
                primary patterns emerge: shared Redis instances and dedicated
                per-service instances.
              </p>
              <p>
                <strong>Shared Redis Pattern:</strong> Multiple services connect to
                a single Redis cluster, reducing infrastructure costs and
                operational overhead. This approach works well for small to medium
                deployments where service boundaries are clear and key collision
                risks are managed through namespace prefixes.
              </p>
              <p>
                <strong>Dedicated Redis Pattern:</strong> Each microservice maintains
                its own Redis instance, providing isolation and preventing
                &quot;noisy neighbor&quot; issues where one service&apos;s heavy load
                impacts others. This pattern becomes essential at scale but increases
                infrastructure complexity.
              </p>
              <p>
                <strong>Service Communication via Streams:</strong> Redis Streams
                enables event-driven microservices communication with message
                persistence and replayability. Unlike Pub/Sub&apos;s fire-and-forget
                model, Streams allow consumers to process messages at their own pace
                and recover from failures.
              </p>
            </ProseBlock>
          </ScrollReveal>
        </TwoColumn>

        {/* Heavy Widget #6: Microservices Architecture Diagram */}
        <ScrollReveal className="mt-12">
          <MicroservicesArchDiagram />
        </ScrollReveal>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 6: Startup Strategy ─── */}
      <SectionWrapper id="startups" alternate>
        <SectionHeader
          label="06 — Startup Considerations"
          title="Startup Adoption Strategy"
          description="Startups face a critical question: implement Redis early or wait until growth demands it?"
        />

        <ScrollReveal>
          <ProseBlock>
            <h3>When to Adopt Redis</h3>
            <p>
              <strong>Early Stage Indicators:</strong> If building a real-time
              application (gaming, chat, live feeds) or working with complex data
              structures (leaderboards, counters, geospatial data), implement Redis
              from the start. The development simplicity outweighs infrastructure
              costs.
            </p>
            <p>
              <strong>Growth Stage Signals:</strong> Database response times
              exceeding 100ms consistently, traffic surpassing 1,000 requests per
              second, or customer complaints about slowness indicate immediate Redis
              implementation needs.
            </p>
          </ProseBlock>
        </ScrollReveal>

        <ScrollReveal className="mt-8">
          <InsightBox variant="critical">
            <p>
              <strong>Critical Threshold:</strong> Once your database CPU
              consistently exceeds 70% or query latency crosses 50ms during normal
              traffic, Redis implementation becomes urgent rather than optional.
              Delaying beyond this point risks user experience degradation and
              competitive disadvantage.
            </p>
          </InsightBox>
        </ScrollReveal>

        {/* Heavy Widget #7: Startup Cost Calculator */}
        <ScrollReveal className="mt-10">
          <WidgetCostCalculator />
        </ScrollReveal>

        <ScrollReveal className="mt-10">
          <ProseBlock>
            <h3>Cost-Benefit Analysis</h3>
            <p>
              Infrastructure costs for managed Redis range from $15-50/month for
              starter tiers to $200+ for production workloads. However, the
              performance gains typically justify investment: 80-95% reduction in
              database load, sub-millisecond response times, and improved user
              retention.
            </p>
            <p>
              Operational complexity increases moderately&mdash;monitoring, backup
              strategies, and eviction policies require attention. Yet this
              complexity is far less than managing database performance issues at
              scale.
            </p>
          </ProseBlock>
        </ScrollReveal>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 7: Best Practices & Security ─── */}
      <SectionWrapper id="best-practices">
        <SectionHeader
          label="07 — Operational Excellence"
          title="Best Practices and Security"
          description="Implementing Redis effectively requires understanding core operational principles and avoiding common pitfalls."
        />

        <TwoColumn
          sidebar={
            <ScrollReveal>
              <div className="flex flex-col gap-4 lg:sticky lg:top-8">
                <MetricCard
                  metric="KEYS"
                  description="Never use in production"
                  sentiment="bad"
                />
                <MetricCard
                  metric="<1.5"
                  description="Target fragmentation ratio"
                  sentiment="good"
                />
                <MetricCard
                  metric="10.0"
                  description="CVE-2025-49844 severity (CVSS)"
                  sentiment="warning"
                />
              </div>
            </ScrollReveal>
          }
        >
          <ScrollReveal>
            <ProseBlock>
              <h3>Configuration and Memory Management</h3>
              <p>
                Set appropriate maxmemory policies based on use case: volatile-lru
                for caches with TTLs, allkeys-lru for general caching. Monitor
                memory fragmentation ratio (ideally below 1.5) and use MEMORY PURGE
                when needed. Configure persistence appropriately&mdash;AOF with fsync
                everysec balances durability and performance, while RDB snapshots
                provide disaster recovery.
              </p>

              <h3>Key Naming and Data Structure Optimization</h3>
              <p>
                Use consistent, hierarchical key naming conventions (e.g.,
                object:id:field) with delimiters for readability. Limit key lengths
                to reduce memory overhead while maintaining clarity. Choose
                appropriate data structures&mdash;hashes for objects, sorted sets for
                leaderboards, streams for event logs.
              </p>

              <h3>Critical Anti-Patterns to Avoid</h3>
              <p>
                The KEYS command scans the entire keyspace (O(n) complexity) and
                blocks Redis during execution. Use SCAN instead with cursor-based
                iteration. Avoid unbounded operations like HGETALL on large hashes
                or LRANGE 0 -1 on long lists&mdash;use HSCAN, LLEN checks, and
                paginated reads.
              </p>
              <p>
                Hot keys (frequently accessed) create bottlenecks in clusters since
                keys map to specific shards. Distribute load by splitting hot data
                across multiple keys. Large keys ({'>'}100KB) cause latency
                spikes&mdash;break them into smaller structures. Always use
                connection pooling to avoid the overhead of constantly
                opening/closing connections.
              </p>
            </ProseBlock>
          </ScrollReveal>
        </TwoColumn>

        {/* Interactive Security Dashboard */}
        <ScrollReveal className="mt-12">
          <SecurityDashboard />
        </ScrollReveal>

        <ScrollReveal className="mt-10">
          <InsightBox variant="critical">
            <p>
              <strong>Critical: CVE-2025-49844 RCE Vulnerability</strong> &mdash; A
              critical remote code execution vulnerability with CVSS score 10.0 was
              discovered in October 2025, exploiting a 13-year-old Use-After-Free
              bug in Lua scripting. Update immediately to patched versions. Disable
              Lua scripting if unused via ACLs or command renaming.
            </p>
          </InsightBox>
        </ScrollReveal>

        <ScrollReveal className="mt-8">
          <ProseBlock>
            <h3>Authentication and Access Control</h3>
            <p>
              Redis is not secure by default. Always enable authentication using
              ACLs (Redis 6+) with named users and fine-grained permissions, or
              requirepass for legacy setups. Bind Redis to localhost or private
              networks&mdash;never expose to the internet without firewalls and VPCs.
              Enable TLS encryption for data in transit.
            </p>
          </ProseBlock>
        </ScrollReveal>
      </SectionWrapper>

      <SectionDivider />

      {/* ─── Section 8: Alternatives & Deployment ─── */}
      <SectionWrapper id="alternatives" alternate>
        <SectionHeader
          label="08 — Ecosystem"
          title="Alternatives and Deployment Patterns"
          description="While Redis dominates in-memory data stores, alternatives suit specific scenarios. Choosing the right deployment pattern is equally critical."
        />

        {/* Heavy Widget #9: Alternatives Comparison Table */}
        <ScrollReveal>
          <AlternativesTable />
        </ScrollReveal>

        <ScrollReveal className="mt-12">
          <ProseBlock>
            <p>
              Choose Memcached for pure key-value caching with minimal features.
              Select DragonflyDB for extreme performance needs on powerful hardware.
              Use Hazelcast when distributed computing (not just data) is required.
              Redis remains the default choice for most scenarios due to its rich
              data structures, persistence options, and mature ecosystem.
            </p>

            <h3>Deployment Patterns</h3>
            <p>
              <strong>Standalone</strong> is acceptable only for development or
              non-critical caching where brief downtime is tolerable.{" "}
              <strong>Redis Sentinel</strong> provides high availability with
              automatic failover through master-replica replication and sentinel
              monitoring&mdash;ideal for applications requiring 99.9% uptime without
              horizontal scaling needs.
            </p>
            <p>
              <strong>Redis Cluster</strong> enables horizontal scalability through
              automatic sharding across multiple master nodes, each with replicas.
              Use clusters when data exceeds single-node memory capacity or
              throughput demands exceed single-node limits (typically {'>'}100K
              ops/sec). Requires cluster-aware clients and careful planning for key
              distribution.
            </p>
            <p>
              <strong>Cloud-Managed Redis:</strong> AWS ElastiCache, Azure Cache for
              Redis, and Redis Cloud offer fully managed services eliminating
              operational overhead. They provide automatic failover, scaling,
              backups, and monitoring. Redis Cloud offers cross-region Active-Active
              geo-replication with CRDT-based conflict resolution for globally
              distributed applications.
            </p>
          </ProseBlock>
        </ScrollReveal>

        {/* Heavy Widget #10: Deployment Pattern Selector */}
        <ScrollReveal className="mt-10">
          <div className="rounded-2xl bg-card/30 backdrop-blur-sm border border-border p-8 lg:p-12">
            <div className="max-w-4xl mx-auto">
              <div className="text-center space-y-4 mb-12">
                <h3 className="text-3xl font-bold text-foreground">
                  Choose Your Deployment Pattern
                </h3>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Answer a few questions to discover the Redis deployment pattern that best fits your needs
                </p>
              </div>
              <DeploymentPatternWizard />
            </div>
          </div>
        </ScrollReveal>
      </SectionWrapper>

      {/* ─── Footer ─── */}
      <Footer />
    </main>
  )
}
