"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Check, Database, Server, Cloud, Shield, ChevronRight, ChevronLeft, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

type DeploymentPattern = {
  id: string
  name: string
  description: string
  features: string[]
  bestFor: string[]
  availability: string
  complexity: string
  cost: string
  icon: typeof Server
}

const deploymentPatterns: DeploymentPattern[] = [
  {
    id: "standalone",
    name: "Standalone",
    description: "Single Redis instance - simple and straightforward",
    features: [
      "Single master node",
      "No automatic failover",
      "Simple configuration",
      "Best for development"
    ],
    bestFor: [
      "Development environments",
      "Non-critical caching",
      "Small applications",
      "Testing and prototyping"
    ],
    availability: "No HA",
    complexity: "Low",
    cost: "$$",
    icon: Database
  },
  {
    id: "sentinel",
    name: "Redis Sentinel",
    description: "High availability with automatic failover",
    features: [
      "Master-replica replication",
      "Automatic failover",
      "Sentinel monitoring",
      "99.9% uptime"
    ],
    bestFor: [
      "Production applications",
      "High availability needs",
      "Single-region deployments",
      "Up to 100K ops/sec"
    ],
    availability: "High (99.9%)",
    complexity: "Medium",
    cost: "$$$",
    icon: Shield
  },
  {
    id: "cluster",
    name: "Redis Cluster",
    description: "Horizontal scalability through data sharding",
    features: [
      "Automatic data sharding",
      "Multiple master nodes",
      "Horizontal scaling",
      "Handles massive datasets"
    ],
    bestFor: [
      "Large-scale applications",
      "Data exceeds single node capacity",
      "100K+ ops/sec throughput",
      "Multi-region requirements"
    ],
    availability: "Very High",
    complexity: "High",
    cost: "$$$$",
    icon: Server
  },
  {
    id: "cloud",
    name: "Cloud-Managed",
    description: "Fully managed Redis with zero operational overhead",
    features: [
      "Automatic backups",
      "Managed scaling",
      "Built-in monitoring",
      "99.95% SLA"
    ],
    bestFor: [
      "Teams without DevOps",
      "Fast deployment",
      "Enterprise applications",
      "Global distribution"
    ],
    availability: "Highest (99.95%)",
    complexity: "Low",
    cost: "$$$-$$$$",
    icon: Cloud
  }
]

type Question = {
  id: string
  question: string
  options: { value: string; label: string; description: string }[]
}

const questions: Question[] = [
  {
    id: "availability",
    question: "What are your high availability requirements?",
    options: [
      {
        value: "none",
        label: "No HA needed",
        description: "Development or non-critical workloads"
      },
      {
        value: "high",
        label: "High availability",
        description: "Production with minimal acceptable downtime"
      },
      {
        value: "critical",
        label: "Mission-critical",
        description: "Cannot tolerate any downtime"
      }
    ]
  },
  {
    id: "scale",
    question: "What is your expected data size and throughput?",
    options: [
      {
        value: "small",
        label: "Small scale",
        description: "< 10GB data, < 10K ops/sec"
      },
      {
        value: "medium",
        label: "Medium scale",
        description: "10-100GB data, 10-100K ops/sec"
      },
      {
        value: "large",
        label: "Large scale",
        description: "> 100GB data, > 100K ops/sec"
      }
    ]
  },
  {
    id: "complexity",
    question: "How much operational complexity can you manage?",
    options: [
      {
        value: "minimal",
        label: "Minimal complexity",
        description: "Prefer managed services"
      },
      {
        value: "moderate",
        label: "Moderate complexity",
        description: "Can manage some infrastructure"
      },
      {
        value: "advanced",
        label: "Advanced operations",
        description: "Full DevOps capability"
      }
    ]
  }
]

export function DeploymentPatternWizard() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResults, setShowResults] = useState(false)

  const currentQuestion = questions[step]
  const isLastQuestion = step === questions.length - 1

  const handleAnswer = (value: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: value })
  }

  const handleNext = () => {
    if (isLastQuestion) {
      setShowResults(true)
    } else {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    }
  }

  const handleReset = () => {
    setStep(0)
    setAnswers({})
    setShowResults(false)
  }

  const getRecommendation = (): DeploymentPattern => {
    const { availability, scale, complexity } = answers

    // Cloud-managed for minimal complexity preference
    if (complexity === "minimal") {
      return deploymentPatterns.find(p => p.id === "cloud")!
    }

    // Cluster for large scale
    if (scale === "large") {
      return deploymentPatterns.find(p => p.id === "cluster")!
    }

    // Sentinel for high availability with moderate scale
    if (availability === "high" || availability === "critical") {
      return deploymentPatterns.find(p => p.id === "sentinel")!
    }

    // Standalone as default/fallback
    return deploymentPatterns.find(p => p.id === "standalone")!
  }

  const recommendation = showResults ? getRecommendation() : null
  const Icon = recommendation?.icon

  if (showResults && recommendation) {
    return (
      <div className="space-y-6">
        {/* Recommendation Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold">Your Recommendation</span>
          </div>
          <h3 className="text-3xl font-bold text-foreground">
            {recommendation.name}
          </h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {recommendation.description}
          </p>
        </div>

        {/* Architecture Visualization */}
        <Card className="p-8 bg-card/50 backdrop-blur-sm border-gold/20">
          <div className="space-y-8">
            {/* Diagram */}
            <div className="relative min-h-[240px] flex items-center justify-center">
              <ArchitectureDiagram pattern={recommendation.id} />
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-border">
              <div className="text-center space-y-1">
                <div className="text-sm text-muted-foreground">Availability</div>
                <div className="text-lg font-semibold text-foreground">
                  {recommendation.availability}
                </div>
              </div>
              <div className="text-center space-y-1">
                <div className="text-sm text-muted-foreground">Complexity</div>
                <div className="text-lg font-semibold text-foreground">
                  {recommendation.complexity}
                </div>
              </div>
              <div className="text-center space-y-1">
                <div className="text-sm text-muted-foreground">Cost</div>
                <div className="text-lg font-semibold text-foreground">
                  {recommendation.cost}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Features & Best For */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-card/30 backdrop-blur-sm border-border">
            <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Check className="w-5 h-5 text-gold" />
              Key Features
            </h4>
            <ul className="space-y-2">
              {recommendation.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 bg-card/30 backdrop-blur-sm border-border">
            <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" />
              Best For
            </h4>
            <ul className="space-y-2">
              {recommendation.bestFor.map((use, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
                  {use}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-center pt-4">
          <Button
            onClick={handleReset}
            variant="outline"
            className="gap-2 border-gold/30 hover:border-gold/50 hover:bg-gold/10"
          >
            <ChevronLeft className="w-4 h-4" />
            Start Over
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Question {step + 1} of {questions.length}
          </span>
          <span className="text-gold font-medium">
            {Math.round(((step + 1) / questions.length) * 100)}%
          </span>
        </div>
        <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-gold to-gold-dim transition-all duration-500"
            style={{ width: `${((step + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-foreground text-center">
          {currentQuestion.question}
        </h3>

        <RadioGroup
          value={answers[currentQuestion.id]}
          onValueChange={handleAnswer}
          className="space-y-4"
        >
          {currentQuestion.options.map((option) => (
            <label
              key={option.value}
              className={cn(
                "group relative flex items-start gap-4 p-6 rounded-lg border-2 cursor-pointer transition-all",
                "hover:border-gold/50 hover:bg-gold/5",
                answers[currentQuestion.id] === option.value
                  ? "border-gold bg-gold/10"
                  : "border-border bg-card/30"
              )}
            >
              <RadioGroupItem
                value={option.value}
                id={option.value}
                className="mt-0.5 border-2"
              />
              <div className="flex-1 space-y-1">
                <div className="font-semibold text-foreground group-hover:text-gold transition-colors">
                  {option.label}
                </div>
                <div className="text-sm text-muted-foreground">
                  {option.description}
                </div>
              </div>
              {answers[currentQuestion.id] === option.value && (
                <Check className="w-5 h-5 text-gold shrink-0" />
              )}
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4">
        <Button
          onClick={handleBack}
          variant="ghost"
          disabled={step === 0}
          className="gap-2 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!answers[currentQuestion.id]}
          className="gap-2 bg-gold hover:bg-gold-dim text-midnight font-semibold disabled:opacity-40"
        >
          {isLastQuestion ? "View Recommendation" : "Continue"}
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

function ArchitectureDiagram({ pattern }: { pattern: string }) {
  if (pattern === "standalone") {
    return (
      <div className="flex flex-col items-center gap-8 animate-in fade-in duration-700">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">
          Client Applications
        </div>
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-12 h-12 rounded-lg bg-surface-elevated border border-border flex items-center justify-center animate-in fade-in slide-in-from-top-4"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <Database className="w-6 h-6 text-muted-foreground" />
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center gap-2">
          <svg width="2" height="40" className="text-gold">
            <line
              x1="1"
              y1="0"
              x2="1"
              y2="40"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="animate-pulse"
            />
          </svg>
          <div className="relative group">
            <div className="absolute inset-0 bg-gold/20 blur-xl rounded-full animate-pulse" />
            <div className="relative w-24 h-24 rounded-xl bg-gradient-to-br from-gold/30 to-gold/10 border-2 border-gold flex items-center justify-center">
              <Server className="w-12 h-12 text-gold" />
            </div>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium text-gold">
              Redis Master
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (pattern === "sentinel") {
    return (
      <div className="flex flex-col items-center gap-6 animate-in fade-in duration-700">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">
          High Availability Architecture
        </div>
        
        <div className="flex items-center gap-12">
          {/* Master */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative group">
              <div className="absolute inset-0 bg-gold/20 blur-xl rounded-full animate-pulse" />
              <div className="relative w-20 h-20 rounded-xl bg-gradient-to-br from-gold/30 to-gold/10 border-2 border-gold flex items-center justify-center">
                <Server className="w-10 h-10 text-gold" />
              </div>
            </div>
            <div className="text-xs font-medium text-gold">Master</div>
          </div>

          {/* Replication Arrow */}
          <div className="flex flex-col items-center">
            <svg width="60" height="2" className="text-gold/60">
              <line
                x1="0"
                y1="1"
                x2="60"
                y2="1"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            </svg>
          </div>

          {/* Replicas */}
          <div className="flex flex-col gap-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="w-16 h-16 rounded-lg bg-card border-2 border-blue-500/50 flex items-center justify-center">
                  <Database className="w-8 h-8 text-blue-400" />
                </div>
                <div className="text-xs text-muted-foreground">Replica {i}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sentinel Nodes */}
        <div className="flex gap-3 pt-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-1 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${(i + 2) * 150}ms` }}
            >
              <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-green-500/50 flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-[10px] text-muted-foreground">S{i}</div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (pattern === "cluster") {
    return (
      <div className="flex flex-col items-center gap-8 animate-in fade-in duration-700">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">
          Distributed Cluster Architecture
        </div>
        
        <div className="grid grid-cols-3 gap-8">
          {[1, 2, 3].map((shard) => (
            <div
              key={shard}
              className="flex flex-col items-center gap-3 animate-in fade-in zoom-in-95"
              style={{ animationDelay: `${shard * 100}ms` }}
            >
              <div className="text-[10px] text-gold uppercase tracking-wider">
                Shard {shard}
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-gold/10 blur-lg rounded-full" />
                <div className="relative w-16 h-16 rounded-xl bg-gradient-to-br from-gold/20 to-gold/5 border-2 border-gold/60 flex items-center justify-center">
                  <Server className="w-8 h-8 text-gold" />
                </div>
              </div>
              <svg width="2" height="20" className="text-border">
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="2 2"
                />
              </svg>
              <div className="w-14 h-14 rounded-lg bg-card border border-blue-500/30 flex items-center justify-center">
                <Database className="w-7 h-7 text-blue-400/70" />
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-center text-muted-foreground max-w-sm">
          Automatic sharding across {3} master nodes with replication
        </div>
      </div>
    )
  }

  if (pattern === "cloud") {
    return (
      <div className="flex flex-col items-center gap-8 animate-in fade-in duration-700">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">
          Fully Managed Service
        </div>
        
        <div className="relative">
          {/* Cloud Icon */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gold/20 blur-2xl rounded-full animate-pulse" />
            <div className="relative w-32 h-32 rounded-2xl bg-gradient-to-br from-gold/30 via-gold/10 to-transparent border-2 border-gold flex items-center justify-center">
              <Cloud className="w-16 h-16 text-gold" />
            </div>
          </div>

          {/* Feature badges around cloud */}
          <div className="absolute -top-4 -right-4 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-[10px] text-green-400 font-medium animate-in fade-in slide-in-from-top-2"
               style={{ animationDelay: "200ms" }}>
            Auto-Scaling
          </div>
          <div className="absolute -bottom-4 -right-4 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-[10px] text-blue-400 font-medium animate-in fade-in slide-in-from-bottom-2"
               style={{ animationDelay: "400ms" }}>
            Monitoring
          </div>
          <div className="absolute -top-4 -left-4 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-[10px] text-purple-400 font-medium animate-in fade-in slide-in-from-top-2"
               style={{ animationDelay: "300ms" }}>
            Backups
          </div>
          <div className="absolute -bottom-4 -left-4 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-[10px] text-orange-400 font-medium animate-in fade-in slide-in-from-bottom-2"
               style={{ animationDelay: "500ms" }}>
            99.95% SLA
          </div>
        </div>

        <div className="flex gap-6 pt-4">
          {["AWS", "Azure", "Redis Cloud"].map((provider, i) => (
            <div
              key={provider}
              className="px-4 py-2 rounded-lg bg-surface-elevated border border-border text-xs text-muted-foreground font-medium animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${(i + 6) * 100}ms` }}
            >
              {provider}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return null
}
