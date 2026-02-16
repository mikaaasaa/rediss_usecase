"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { X } from "lucide-react"

interface DataStructure {
  id: string
  name: string
  icon: string
  description: string
  useCase: string
  commands: string[]
  color: string
  animationType: string
}

const dataStructures: DataStructure[] = [
  {
    id: "strings",
    name: "Strings",
    icon: "📝",
    description: "Binary-safe data up to 512MB with atomic operations",
    useCase: "Counters and Caching",
    commands: ["INCR", "SET", "GET"],
    color: "#d4af37",
    animationType: "counter"
  },
  {
    id: "hashes",
    name: "Hashes",
    icon: "🗂️",
    description: "Field-value pairs for efficient object storage",
    useCase: "User Profiles",
    commands: ["HSET", "HGET", "HGETALL"],
    color: "#3b82f6",
    animationType: "profile"
  },
  {
    id: "lists",
    name: "Lists",
    icon: "📋",
    description: "Ordered collections with O(1) head/tail operations",
    useCase: "Message Queues",
    commands: ["LPUSH", "RPUSH", "LPOP"],
    color: "#10b981",
    animationType: "queue"
  },
  {
    id: "sets",
    name: "Sets",
    icon: "🎯",
    description: "Unordered unique collections for membership testing",
    useCase: "Tag Clouds",
    commands: ["SADD", "SMEMBERS", "SINTER"],
    color: "#f59e0b",
    animationType: "tags"
  },
  {
    id: "sorted-sets",
    name: "Sorted Sets",
    icon: "🏆",
    description: "Scored members for ranking systems",
    useCase: "Leaderboards",
    commands: ["ZADD", "ZRANGE", "ZRANK"],
    color: "#ef4444",
    animationType: "leaderboard"
  },
  {
    id: "streams",
    name: "Streams",
    icon: "〰️",
    description: "High-velocity event data with consumer groups",
    useCase: "Event Timeline",
    commands: ["XADD", "XREAD", "XGROUP"],
    color: "#8b5cf6",
    animationType: "timeline"
  }
]

function CounterAnimation() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => (prev + 1) % 1000)
    }, 100)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48">
      <div className="text-center">
        <div className="text-7xl font-bold text-[#d4af37] font-mono animate-pulse">
          {count}
        </div>
        <div className="text-sm text-muted-foreground mt-4">Page Views</div>
      </div>
    </div>
  )
}

function ProfileAnimation() {
  const fields = ["name", "email", "age", "status"]
  const [activeField, setActiveField] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveField(prev => (prev + 1) % fields.length)
    }, 800)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48 p-6">
      <div className="w-full max-w-xs space-y-3">
        {fields.map((field, idx) => (
          <div
            key={field}
            className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
              idx === activeField
                ? "bg-[#3b82f6]/20 border-2 border-[#3b82f6] scale-105"
                : "bg-card/50 border border-border"
            }`}
          >
            <span className="text-sm font-mono text-muted-foreground">{field}</span>
            <span className="text-sm font-mono text-[#3b82f6]">
              {idx === activeField ? "updating..." : "stored"}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function QueueAnimation() {
  const [messages, setMessages] = useState([1, 2, 3, 4])

  useEffect(() => {
    const interval = setInterval(() => {
      setMessages(prev => {
        const next = [...prev]
        next.shift()
        next.push((prev[prev.length - 1] || 0) + 1)
        return next
      })
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48 p-6">
      <div className="space-y-2 w-full max-w-xs">
        {messages.map((msg, idx) => (
          <div
            key={`${msg}-${idx}`}
            className="p-3 bg-[#10b981]/20 border border-[#10b981] rounded-lg animate-in slide-in-from-right duration-300"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-mono text-[#10b981]">
                Message #{msg}
              </span>
              <span className="text-xs text-muted-foreground">
                {idx === 0 ? "processing..." : "queued"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TagsAnimation() {
  const tags = ["redis", "cache", "database", "nosql", "memory", "fast"]
  const [activeTags, setActiveTags] = useState<Set<number>>(new Set([0]))

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTags(prev => {
        const next = new Set(prev)
        const random = Math.floor(Math.random() * tags.length)
        if (next.has(random)) {
          next.delete(random)
        } else {
          next.add(random)
        }
        return next
      })
    }, 600)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48 p-6">
      <div className="flex flex-wrap gap-2 justify-center max-w-xs">
        {tags.map((tag, idx) => (
          <div
            key={tag}
            className={`px-3 py-1.5 rounded-full text-sm font-mono transition-all duration-300 cursor-pointer ${
              activeTags.has(idx)
                ? "bg-[#f59e0b] text-black scale-110 shadow-lg shadow-[#f59e0b]/50"
                : "bg-card border border-border text-muted-foreground hover:border-[#f59e0b]/50"
            }`}
          >
            {tag}
          </div>
        ))}
      </div>
    </div>
  )
}

function LeaderboardAnimation() {
  const [players, setPlayers] = useState([
    { name: "Alice", score: 1850 },
    { name: "Bob", score: 1720 },
    { name: "Carol", score: 1690 },
    { name: "Dave", score: 1550 }
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setPlayers(prev => {
        const next = prev.map(p => ({
          ...p,
          score: p.score + Math.floor(Math.random() * 50) - 20
        }))
        return next.sort((a, b) => b.score - a.score)
      })
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48 p-6">
      <div className="w-full max-w-xs space-y-2">
        {players.map((player, idx) => (
          <div
            key={player.name}
            className="flex items-center justify-between p-3 rounded-lg bg-card/50 border border-border transition-all duration-500"
            style={{ transform: `translateY(${idx * 4}px)` }}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  idx === 0
                    ? "bg-[#ef4444] text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {idx + 1}
              </span>
              <span className="font-mono text-sm">{player.name}</span>
            </div>
            <span className="font-mono text-sm text-[#ef4444] font-bold">
              {player.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TimelineAnimation() {
  const [events, setEvents] = useState([
    { id: 1, text: "User logged in", time: "0s" },
    { id: 2, text: "Item added to cart", time: "2s" },
    { id: 3, text: "Payment processed", time: "5s" }
  ])

  useEffect(() => {
    let id = 4
    const interval = setInterval(() => {
      setEvents(prev => {
        const actions = ["Order placed", "Email sent", "Notification pushed", "Database updated"]
        return [...prev.slice(-2), {
          id: id++,
          text: actions[Math.floor(Math.random() * actions.length)],
          time: `${(id - 1) * 2}s`
        }]
      })
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center justify-center h-48 p-6">
      <div className="relative w-full max-w-xs">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[#8b5cf6]/30"></div>
        <div className="space-y-4">
          {events.map((event, idx) => (
            <div
              key={event.id}
              className="relative pl-10 animate-in fade-in slide-in-from-bottom-2 duration-500"
            >
              <div className="absolute left-2 top-1 w-4 h-4 rounded-full bg-[#8b5cf6] ring-4 ring-[#8b5cf6]/20"></div>
              <div className="text-sm text-foreground font-medium">{event.text}</div>
              <div className="text-xs text-muted-foreground">{event.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AnimationComponent({ type }: { type: string }) {
  switch (type) {
    case "counter":
      return <CounterAnimation />
    case "profile":
      return <ProfileAnimation />
    case "queue":
      return <QueueAnimation />
    case "tags":
      return <TagsAnimation />
    case "leaderboard":
      return <LeaderboardAnimation />
    case "timeline":
      return <TimelineAnimation />
    default:
      return null
  }
}

export function RedisDataStructureExplorer() {
  const [selectedStructure, setSelectedStructure] = useState<DataStructure | null>(null)
  const [hoveredCommand, setHoveredCommand] = useState<string | null>(null)

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dataStructures.map((structure, idx) => (
          <Card
            key={structure.id}
            className="group relative overflow-hidden bg-card/50 backdrop-blur-sm border-border hover:border-[var(--color)] hover:shadow-lg hover:shadow-[var(--color)]/20 transition-all duration-300 cursor-pointer"
            style={{ "--color": structure.color } as any}
            onClick={() => setSelectedStructure(structure)}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl">{structure.icon}</div>
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: structure.color }}
                ></div>
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-[var(--color)] transition-colors">
                {structure.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {structure.description}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Use Case:</span>
                <span className="text-xs font-mono text-foreground/80">
                  {structure.useCase}
                </span>
              </div>
            </div>
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none"
              style={{
                background: `radial-gradient(circle at center, ${structure.color}, transparent)`
              }}
            ></div>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedStructure} onOpenChange={(open) => !open && setSelectedStructure(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          {selectedStructure && (
            <div className="relative">
              <button
                onClick={() => setSelectedStructure(null)}
                className="absolute right-0 top-0 p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="pt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-5xl">{selectedStructure.icon}</div>
                  <div>
                    <h2
                      className="text-3xl font-bold mb-1"
                      style={{ color: selectedStructure.color }}
                    >
                      {selectedStructure.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {selectedStructure.description}
                    </p>
                  </div>
                </div>

                <div className="mb-6 p-4 rounded-lg bg-muted/30 border border-border">
                  <div className="text-sm text-muted-foreground mb-2">Primary Use Case</div>
                  <div className="text-lg font-semibold text-foreground">
                    {selectedStructure.useCase}
                  </div>
                </div>

                <div
                  className="mb-6 rounded-lg border-2 overflow-hidden"
                  style={{ borderColor: selectedStructure.color }}
                >
                  <AnimationComponent type={selectedStructure.animationType} />
                </div>

                <div>
                  <div className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                    Redis Commands
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedStructure.commands.map(command => (
                      <div
                        key={command}
                        className="relative group/cmd"
                        onMouseEnter={() => setHoveredCommand(command)}
                        onMouseLeave={() => setHoveredCommand(null)}
                      >
                        <div
                          className="px-4 py-2 rounded-md font-mono text-sm font-bold transition-all duration-300 cursor-pointer border-2"
                          style={{
                            backgroundColor: hoveredCommand === command
                              ? selectedStructure.color
                              : "transparent",
                            borderColor: selectedStructure.color,
                            color: hoveredCommand === command
                              ? "#030712"
                              : selectedStructure.color,
                            transform: hoveredCommand === command ? "scale(1.05)" : "scale(1)"
                          }}
                        >
                          {command}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
