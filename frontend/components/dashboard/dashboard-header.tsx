"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RefreshCw, Download, Wifi, WifiOff, Clock, Activity } from "lucide-react"

interface DashboardHeaderProps {
  isLive: boolean
  setIsLive: (live: boolean) => void
  lastUpdate: Date
  uptime?: number
  isConnected: boolean
  inspections?: any[] // Add inspections data for CSV export
}

export default function DashboardHeader({
  isLive,
  setIsLive,
  lastUpdate,
  uptime = 98.7,
  isConnected,
  inspections = [],
}: DashboardHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const getTimeSinceUpdate = () => {
    const diff = Math.floor((currentTime.getTime() - lastUpdate.getTime()) / 1000)
    if (diff < 60) return `${diff}s`
    if (diff < 3600) return `${Math.floor(diff / 60)}m`
    return `${Math.floor(diff / 3600)}h`
  }

  const exportToCSV = () => {
    if (!inspections.length) {
      alert('Aucune donnée à exporter')
      return
    }

    // Helper function to parse defects
    const parseDefects = (defects: any) => {
      try {
        const parsed = typeof defects === 'string' ? JSON.parse(defects) : defects
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(defect => defect.type || defect).join('; ')
        }
        return 'Aucun'
      } catch {
        return String(defects || 'Aucun')
      }
    }

    // Prepare CSV headers
    const headers = [
      'ID',
      'PCB ID', 
      'Statut',
      'Défauts',
      'Opérateur',
      'Station',
      'Date',
      'Horodatage'
    ]

    // Prepare CSV rows
    const rows = inspections.map(inspection => [
      inspection.id || '',
      inspection.pcb_id || '',
      inspection.status === 'passed' ? 'Conforme' : 'Non Conforme',
      parseDefects(inspection.defects),
      inspection.operator || '',
      inspection.station || '',
      new Date(inspection.timestamp).toLocaleDateString('fr-FR'),
      new Date(inspection.timestamp).toLocaleString('fr-FR')
    ])

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => 
        row.map(cell => 
          // Escape quotes and wrap in quotes if contains comma/quotes/newline
          typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))
            ? `"${cell.replace(/"/g, '""')}"` 
            : cell
        ).join(',')
      )
    ].join('\n')

    // Create and download file
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `inspections_pcb_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="bg-slate-800/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        {/* Title and Status */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-bold text-white">Tableau de Bord PCB Inspector</h1>
            <Badge
              className={cn(
                "text-xs font-medium",
                isConnected ? "bg-green-600 text-white border-green-500" : "bg-red-600 text-white border-red-500",
              )}
            >
              {isConnected ? (
                <>
                  <Wifi className="h-3 w-3 mr-1" />
                  Connecté
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 mr-1" />
                  Déconnecté
                </>
              )}
            </Badge>
          </div>

          <div className="flex items-center space-x-6 text-sm text-slate-200">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>{formatTime(currentTime)}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>Uptime: {uptime}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-4 w-4" />
              <span>Dernière MAJ: {getTimeSinceUpdate()}</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          <Button
            variant={isLive ? "destructive" : "default"}
            size="sm"
            onClick={() => setIsLive(!isLive)}
            className="transition-all duration-200"
          >
            {isLive ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Live
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-600"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-600"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>
    </div>
  )
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ")
}
