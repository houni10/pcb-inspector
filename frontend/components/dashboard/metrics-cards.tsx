"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react"

interface MetricsCardsProps {
  dailyStats: {
    totalInspections?: number
    conformeCount?: number
    nonConformeCount?: number
    avgProcessingTime?: number
    defectRate?: number
    efficiency?: number
  }
}

export default function MetricsCards({ dailyStats }: MetricsCardsProps) {
  const metrics = [
    {
      title: "Total Inspections",
      value: (dailyStats.totalInspections || 0).toLocaleString(),
      icon: BarChart3,
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
      borderColor: "border-blue-500/30",
      trend: { value: "+12%", type: "up" as const },
    },
    {
      title: "Conformes",
      value: (dailyStats.conformeCount || 0).toLocaleString(),
      icon: CheckCircle,
      color: "text-green-400",
      bgColor: "bg-green-500/20",
      borderColor: "border-green-500/30",
      trend: { value: "+5%", type: "up" as const },
    },
    {
      title: "Non Conformes",
      value: (dailyStats.nonConformeCount || 0).toLocaleString(),
      icon: XCircle,
      color: "text-red-400",
      bgColor: "bg-red-500/20",
      borderColor: "border-red-500/30",
      trend: { value: "-8%", type: "down" as const },
    },
    {
      title: "Temps Moyen",
      value: `${(typeof dailyStats.avgProcessingTime === 'number' ? dailyStats.avgProcessingTime : 2.1).toFixed(1)}s`,
      icon: Clock,
      color: "text-yellow-400",
      bgColor: "bg-yellow-500/20",
      borderColor: "border-yellow-500/30",
      trend: { value: "0%", type: "neutral" as const },
    },
  ]

  const getTrendIcon = (type: "up" | "down" | "neutral") => {
    switch (type) {
      case "up":
        return TrendingUp
      case "down":
        return TrendingDown
      default:
        return Minus
    }
  }

  const getTrendColor = (type: "up" | "down" | "neutral") => {
    switch (type) {
      case "up":
        return "text-green-300"
      case "down":
        return "text-red-300"
      default:
        return "text-slate-300"
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const Icon = metric.icon
        const TrendIcon = getTrendIcon(metric.trend.type)

        return (
          <Card
            key={index}
            className={`bg-slate-800/90 backdrop-blur-xl border ${metric.borderColor} hover:bg-slate-700/90 transition-all duration-300 group`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">{metric.title}</CardTitle>
              <div
                className={`p-2 rounded-lg ${metric.bgColor} group-hover:scale-110 transition-transform duration-200`}
              >
                <Icon className={`h-4 w-4 ${metric.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold text-white">{metric.value}</div>
                <Badge className={`${getTrendColor(metric.trend.type)} bg-transparent border-0 text-xs font-medium`}>
                  <TrendIcon className="h-3 w-3 mr-1" />
                  {metric.trend.value}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
