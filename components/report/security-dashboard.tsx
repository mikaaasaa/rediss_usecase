"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Key,
  Globe,
  FileCode,
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  CheckCheck,
  Fingerprint,
  Network,
  Eye,
  Bug,
} from "lucide-react"

/* ───────────────────────────── Types ───────────────────────────── */

interface ChecklistItem {
  id: string
  title: string
  subtitle: string
  icon: React.ElementType
  severity: "critical" | "high" | "medium"
  explanation: string
  code: string
  codeLabel: string
}

/* ──────────────────────── Checklist Data ──────────────────────── */

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "acl",
    title: "Enable ACLs",
    subtitle: "Fine-grained access control (Redis 6+)",
    icon: Key,
    severity: "critical",
    explanation:
      "Access Control Lists let you define named users with specific permissions on keys and commands. Replace the default user with least-privilege accounts for each service connecting to Redis. This prevents a compromised client from executing dangerous commands like FLUSHALL or CONFIG.",
    code: `# Create a read-only analytics user
ACL SETUSER analytics_svc
  on
  >StrongP@ss2025!
  ~analytics:*
  +GET +MGET +HGETALL +SCAN
  -@dangerous

# Create an app user with write access
ACL SETUSER app_svc
  on
  >AnotherStr0ng!
  ~app:*  ~session:*
  +@read +@write +@set
  -KEYS -FLUSHALL -FLUSHDB -CONFIG

# Verify active ACL rules
ACL LIST`,
    codeLabel: "redis-cli",
  },
  {
    id: "tls",
    title: "Use TLS Encryption",
    subtitle: "Encrypt data in transit between clients and server",
    icon: Lock,
    severity: "critical",
    explanation:
      "By default Redis sends all data in plaintext. Enabling TLS encrypts client-server traffic, protecting against eavesdropping and man-in-the-middle attacks on your network. Use certificates signed by your internal CA for production environments.",
    code: `# redis.conf — TLS configuration
tls-port 6380
port 0                         # Disable non-TLS port

tls-cert-file /etc/redis/tls/redis.crt
tls-key-file  /etc/redis/tls/redis.key
tls-ca-cert-file /etc/redis/tls/ca.crt

tls-auth-clients optional     # Require client certs
tls-protocols "TLSv1.2 TLSv1.3"
tls-ciphersuites TLS_AES_256_GCM_SHA384`,
    codeLabel: "redis.conf",
  },
  {
    id: "bind",
    title: "Bind to Private Interfaces",
    subtitle: "Never expose Redis to the public internet",
    icon: Network,
    severity: "critical",
    explanation:
      "Redis should only listen on localhost or private network interfaces. Exposing Redis to 0.0.0.0 without firewalls is the most common attack vector. Combine binding with firewall rules and VPC security groups to create defense in depth.",
    code: `# redis.conf — Network binding
bind 127.0.0.1 10.0.1.50      # Localhost + private IP
protected-mode yes             # Reject external conns

# Firewall rule (iptables)
iptables -A INPUT -p tcp \\
  --dport 6379 -s 10.0.1.0/24 \\
  -j ACCEPT
iptables -A INPUT -p tcp \\
  --dport 6379 -j DROP`,
    codeLabel: "redis.conf + iptables",
  },
  {
    id: "rename",
    title: "Rename Dangerous Commands",
    subtitle: "Disable or obscure high-risk commands",
    icon: FileCode,
    severity: "high",
    explanation:
      'Commands like FLUSHALL, CONFIG, DEBUG, and EVAL can be destructive or exploitable. Renaming them to an empty string effectively disables them. This is especially important if you cannot use ACLs (pre Redis 6) or as an additional defense layer.',
    code: `# redis.conf — Command renaming
rename-command FLUSHALL ""
rename-command FLUSHDB  ""
rename-command CONFIG   ""
rename-command DEBUG    ""
rename-command SHUTDOWN ""

# Or rename to a secret string
rename-command EVAL "EVAL_a8f3b9c2d1e4"`,
    codeLabel: "redis.conf",
  },
  {
    id: "monitor",
    title: "Enable Monitoring & Alerts",
    subtitle: "Track anomalous patterns and slow queries",
    icon: Eye,
    severity: "high",
    explanation:
      "Configure SLOWLOG to capture commands exceeding your latency threshold. Monitor connected clients, memory usage, and command statistics. Set up alerts for unexpected spikes in connections, rejected commands, and memory consumption to catch breaches or misuse early.",
    code: `# redis.conf — Monitoring
slowlog-log-slower-than 10000  # 10ms threshold
slowlog-max-len 256

# Runtime monitoring commands
SLOWLOG GET 10         # Last 10 slow queries
INFO clients           # Connected client stats
INFO commandstats      # Command usage breakdown
CLIENT LIST            # Active connections
LATENCY LATEST         # Latency events`,
    codeLabel: "redis-cli",
  },
  {
    id: "lua",
    title: "Restrict Lua Scripting",
    subtitle: "Mitigate CVE-2025-49844 and similar exploits",
    icon: Bug,
    severity: "critical",
    explanation:
      "The CVE-2025-49844 RCE vulnerability exploits a Use-After-Free bug in the Lua scripting engine that existed for 13 years. If your application does not use Lua scripts, disable EVAL and EVALSHA entirely via ACLs or command renaming. If Lua is required, ensure you are running a patched version.",
    code: `# Disable Lua via ACLs (Redis 6+)
ACL SETUSER default on
  -EVAL -EVALSHA -SCRIPT

# Or disable via rename (all versions)
rename-command EVAL    ""
rename-command EVALSHA ""
rename-command SCRIPT  ""

# Verify Lua is disabled
ACL GETUSER default`,
    codeLabel: "redis-cli / redis.conf",
  },
]

/* ───────────────────── Severity Styling ─────────────────────── */

const severityStyles = {
  critical: {
    badge: "bg-[#991b1b]/20 text-[#fca5a5] border-[#991b1b]/40",
    dot: "bg-[#ef4444]",
    label: "Critical",
  },
  high: {
    badge: "bg-[#92400e]/20 text-[#fbbf24] border-[#92400e]/40",
    dot: "bg-[#f59e0b]",
    label: "High",
  },
  medium: {
    badge: "bg-[#1e40af]/20 text-[#93c5fd] border-[#1e40af]/40",
    dot: "bg-[#3b82f6]",
    label: "Medium",
  },
}

/* ───────────────────── Alert Pulse Effect ────────────────────── */

function CveAlert() {
  return (
    <div className="relative rounded-lg border border-[#991b1b]/50 bg-[#991b1b]/8 p-5 overflow-hidden">
      {/* Pulsing border glow */}
      <div
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          boxShadow: "inset 0 0 20px rgba(239, 68, 68, 0.08)",
          animation: "cve-pulse 3s ease-in-out infinite",
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start gap-4">
        <div className="shrink-0 mt-0.5">
          <div className="relative">
            <ShieldAlert className="h-6 w-6 text-[#ef4444]" />
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#ef4444]"
              style={{ animation: "cve-dot-pulse 2s ease-in-out infinite" }}
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-sm font-bold text-[#fca5a5]">
              CVE-2025-49844
            </span>
            <span className="inline-flex items-center rounded-full border border-[#991b1b]/50 bg-[#991b1b]/25 px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase text-[#fca5a5]">
              CVSS 10.0
            </span>
            <span className="inline-flex items-center rounded-full border border-[#991b1b]/50 bg-[#991b1b]/25 px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase text-[#fca5a5]">
              RCE
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#e2e8f0]/80">
            Remote code execution via 13-year-old Use-After-Free bug in Lua
            scripting engine. Affects all unpatched Redis versions.{" "}
            <span className="font-semibold text-[#fca5a5]">
              Update immediately
            </span>{" "}
            or disable Lua scripting via ACLs.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#e2e8f0]/50 font-mono">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 text-[#ef4444]" />
              Patched: Oct 3, 2025
            </span>
            <span className="hidden sm:inline text-[#e2e8f0]/20">|</span>
            <span>Vector: NETWORK / LOW complexity</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ──────────────────── Code Block with Copy ──────────────────── */

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="rounded-lg border border-[#1e293b] bg-[#030712] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e293b] bg-[#0a1120]">
        <span className="font-mono text-[11px] tracking-wider uppercase text-[#64748b]">
          {label}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] text-[#64748b] hover:text-[#d4af37] transition-colors cursor-pointer font-mono"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? (
            <>
              <CheckCheck className="h-3 w-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-[#cbd5e1]">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/* ──────────────── Checklist Item Component ──────────────────── */

function ChecklistRow({
  item,
  checked,
  expanded,
  onToggle,
}: {
  item: ChecklistItem
  checked: boolean
  expanded: boolean
  onToggle: () => void
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = useState(0)

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight)
    }
  }, [expanded])

  const Icon = item.icon
  const severity = severityStyles[item.severity]

  return (
    <div
      className={cn(
        "rounded-lg border transition-all duration-300",
        checked
          ? "border-[#d4af37]/30 bg-[#d4af37]/[0.03]"
          : "border-[#1e293b] bg-[#0a1120]/50 hover:border-[#1e293b]/80"
      )}
    >
      {/* Row header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 px-4 py-4 md:px-5 cursor-pointer text-left group"
        aria-expanded={expanded}
      >
        {/* Checkbox */}
        <div
          className={cn(
            "shrink-0 h-5 w-5 rounded flex items-center justify-center border transition-all duration-200",
            checked
              ? "bg-[#d4af37] border-[#d4af37]"
              : "border-[#64748b]/40 group-hover:border-[#64748b]"
          )}
        >
          {checked && <Check className="h-3.5 w-3.5 text-[#030712]" strokeWidth={3} />}
        </div>

        {/* Icon */}
        <div
          className={cn(
            "shrink-0 h-8 w-8 rounded-md flex items-center justify-center transition-colors duration-200",
            checked ? "bg-[#d4af37]/15 text-[#d4af37]" : "bg-[#1e293b]/60 text-[#64748b] group-hover:text-[#94a3b8]"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <span
            className={cn(
              "text-sm font-semibold transition-colors duration-200",
              checked ? "text-[#e2e8f0]" : "text-[#cbd5e1] group-hover:text-[#e2e8f0]"
            )}
          >
            {item.title}
          </span>
          <span className="hidden sm:inline text-sm text-[#64748b] ml-2">
            &mdash; {item.subtitle}
          </span>
        </div>

        {/* Severity badge */}
        <span
          className={cn(
            "hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-semibold tracking-wider uppercase",
            severity.badge
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", severity.dot)} />
          {severity.label}
        </span>

        {/* Expand chevron */}
        <ChevronDown
          className={cn(
            "shrink-0 h-4 w-4 text-[#64748b] transition-transform duration-300",
            expanded && "rotate-180"
          )}
        />
      </button>

      {/* Expandable content */}
      <div
        className="overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ maxHeight: expanded ? contentHeight : 0 }}
      >
        <div ref={contentRef} className="px-4 pb-5 md:px-5 md:pb-6">
          <div className="ml-0 md:ml-[3.25rem]">
            {/* Explanation */}
            <p className="text-sm leading-relaxed text-[#94a3b8] mb-4">
              {item.explanation}
            </p>

            {/* Code block */}
            <CodeBlock code={item.code} label={item.codeLabel} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ──────────────── Score Ring SVG ──────────────────────────────── */

function ScoreRing({ checked, total }: { checked: number; total: number }) {
  const pct = total > 0 ? checked / total : 0
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - pct)

  const getColor = () => {
    if (pct >= 1) return "#10b981"
    if (pct >= 0.6) return "#d4af37"
    if (pct >= 0.3) return "#f59e0b"
    return "#ef4444"
  }

  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
        {/* Track */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#1e293b"
          strokeWidth="5"
        />
        {/* Progress */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono text-2xl font-bold transition-colors duration-500"
          style={{ color: getColor() }}
        >
          {checked}
        </span>
        <span className="font-mono text-[10px] text-[#64748b]">
          / {total}
        </span>
      </div>
    </div>
  )
}

/* ───────────────────── Status Label ──────────────────────────── */

function StatusLabel({ checked, total }: { checked: number; total: number }) {
  if (checked === 0) {
    return (
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-[#ef4444]" />
        <span className="text-sm font-semibold text-[#ef4444]">Vulnerable</span>
      </div>
    )
  }
  if (checked < total) {
    return (
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-[#f59e0b]" />
        <span className="text-sm font-semibold text-[#f59e0b]">Partially Secured</span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-2">
      <ShieldCheck className="h-4 w-4 text-[#10b981]" />
      <span className="text-sm font-semibold text-[#10b981]">Fully Hardened</span>
    </div>
  )
}

/* ═══════════════════ Main Component ═══════════════════════════ */

export function SecurityDashboard() {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
  const [expandedItem, setExpandedItem] = useState<string | null>(null)

  const handleToggle = (id: string) => {
    const newChecked = new Set(checkedItems)
    if (newChecked.has(id)) {
      newChecked.delete(id)
      if (expandedItem === id) setExpandedItem(null)
    } else {
      newChecked.add(id)
      setExpandedItem(id)
    }
    setCheckedItems(newChecked)
  }

  const checkedCount = checkedItems.size
  const total = CHECKLIST_ITEMS.length
  const criticalUnchecked = CHECKLIST_ITEMS.filter(
    (i) => i.severity === "critical" && !checkedItems.has(i.id)
  ).length

  return (
    <div
      id="widget-security-checklist"
      className="rounded-xl border border-[#1e293b] bg-[#0a1120]/80 overflow-hidden"
    >
      {/* ── Keyframe styles ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes cve-pulse {
              0%, 100% { box-shadow: inset 0 0 20px rgba(239,68,68,0.06); }
              50% { box-shadow: inset 0 0 30px rgba(239,68,68,0.12); }
            }
            @keyframes cve-dot-pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.5; transform: scale(1.4); }
            }
            @keyframes scan-line {
              0% { transform: translateY(-100%); }
              100% { transform: translateY(100%); }
            }
          `,
        }}
      />

      {/* ── Header ── */}
      <div className="border-b border-[#1e293b] bg-[#0a1120] px-5 py-4 md:px-6 md:py-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-8 w-8 rounded-md flex items-center justify-center bg-[#d4af37]/10">
            <Fingerprint className="h-4 w-4 text-[#d4af37]" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#e2e8f0] tracking-tight">
              Security Command Center
            </h4>
            <p className="text-[11px] font-mono text-[#64748b] tracking-wide uppercase">
              Redis Hardening Checklist
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 md:p-6 flex flex-col gap-6">
        {/* ── CVE Alert ── */}
        <CveAlert />

        {/* ── Score + Status Strip ── */}
        <div className="flex items-center gap-6 rounded-lg border border-[#1e293b] bg-[#030712]/60 p-4 md:p-5">
          <ScoreRing checked={checkedCount} total={total} />
          <div className="flex-1 min-w-0">
            <StatusLabel checked={checkedCount} total={total} />
            <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
              {checkedCount === total
                ? "All security best practices have been addressed."
                : `${total - checkedCount} item${total - checkedCount !== 1 ? "s" : ""} remaining.`}
              {criticalUnchecked > 0 && checkedCount < total && (
                <span className="text-[#fca5a5] font-medium">
                  {" "}
                  {criticalUnchecked} critical.
                </span>
              )}
            </p>

            {/* Mini progress bar */}
            <div className="mt-3 h-1.5 w-full rounded-full bg-[#1e293b] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: `${(checkedCount / total) * 100}%`,
                  backgroundColor:
                    checkedCount === total
                      ? "#10b981"
                      : checkedCount >= total * 0.6
                        ? "#d4af37"
                        : checkedCount >= total * 0.3
                          ? "#f59e0b"
                          : "#ef4444",
                }}
              />
            </div>

            {/* Legend */}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-[#64748b]">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                Critical
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
                High
              </span>
            </div>
          </div>
        </div>

        {/* ── Checklist ── */}
        <div className="flex flex-col gap-2">
          {CHECKLIST_ITEMS.map((item) => (
            <ChecklistRow
              key={item.id}
              item={item}
              checked={checkedItems.has(item.id)}
              expanded={expandedItem === item.id}
              onToggle={() => handleToggle(item.id)}
            />
          ))}
        </div>

        {/* ── Footer tip ── */}
        <div className="flex items-start gap-3 rounded-lg border border-[#1e293b]/60 bg-[#030712]/40 px-4 py-3">
          <Globe className="h-4 w-4 text-[#64748b] mt-0.5 shrink-0" />
          <p className="text-xs text-[#64748b] leading-relaxed">
            <span className="font-semibold text-[#94a3b8]">Network tip:</span>{" "}
            Deploy Redis inside a VPC with security groups limiting access to
            application subnets only. Use private endpoints for cloud-managed
            Redis services.
          </p>
        </div>
      </div>
    </div>
  )
}
