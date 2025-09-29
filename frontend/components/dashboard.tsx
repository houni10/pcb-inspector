"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { WifiOff, LogOut, User } from "lucide-react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import MetricsCards from "@/components/dashboard/metrics-cards"
import InspectionsTable from "@/components/dashboard/inspections-table"
import DefectCharts from "@/components/dashboard/defect-charts"
import { AlertsCenter } from "@/components/alerts-center"
import { AIAssistant } from "@/components/ai-assistant"
import { ComplaintsModal } from "@/components/complaints-modal"
import { ReportsSection } from "@/components/reports-section-enhanced"
import { MaintenanceSection } from "@/components/maintenance-section"

export default function Dashboard() {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState("dashboard")
  const [isLive, setIsLive] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [isConnected, setIsConnected] = useState(true)
  const [inspections, setInspections] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [stats, setStats] = useState({
    totalInspections: 0,
    conformeCount: 0,
    nonConformeCount: 0,
    avgProcessingTime: 2.1,
    defectRate: 0,
    efficiency: 100,
    uptime: 98.5,
  })
  const [complaintsModal, setComplaintsModal] = useState({ isOpen: false, inspection: null })

  useEffect(() => {
    // Load user info from localStorage
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setCurrentUser(JSON.parse(userStr))
    }
  }, [])

  useEffect(() => {
    if (!isLive) return

    // Fetch initial data from Flask backend
    fetchStats()
    fetchInspections()

    // Connect to Flask Socket.IO for real-time updates
    const connectToFlask = async () => {
      try {
        const { io } = await import("socket.io-client")
        const socket = io("http://localhost:5000", {
          transports: ["websocket", "polling"]
        })

        socket.on("connect", () => {
          console.log("🔌 Connecté au backend Flask")
          setIsConnected(true)
        })

        socket.on("disconnect", () => {
          console.log("🔌 Déconnecté du backend Flask")
          setIsConnected(false)
        })

        socket.on("new-inspection", (data) => {
          console.log("📡 Nouvelle inspection reçue:", data.data)
          setInspections((prev) => [data.data, ...prev.slice(0, 49)])
          setLastUpdate(new Date())
        })

        socket.on("stats-update", (data) => {
          console.log("📊 Stats mises à jour:", data.data)
          
          // S'assurer que toutes les valeurs numériques sont bien des nombres
          const safeStats = {
            totalInspections: Number(data.data.totalInspections || 0),
            conformeCount: Number(data.data.conformeCount || 0),
            nonConformeCount: Number(data.data.nonConformeCount || 0),
            avgProcessingTime: Number(data.data.avgProcessingTime || 2.1),
            defectRate: Number(data.data.defectRate || 0),
            efficiency: Number(data.data.efficiency || 100),
            uptime: Number(data.data.uptime || 98.5),
          }
          
          setStats(safeStats)
        })

        return () => {
          socket.disconnect()
        }
      } catch (error) {
        console.error("Erreur connexion Socket.IO:", error)
        setIsConnected(false)
      }
    }

    const cleanup = connectToFlask()

    // Fallback polling every 10 seconds
    const pollInterval = setInterval(() => {
      if (!isConnected) {
        fetchStats()
        fetchInspections()
      }
    }, 10000)

    return () => {
      cleanup.then(cleanupFn => cleanupFn && cleanupFn())
      clearInterval(pollInterval)
    }
  }, [isLive, isConnected])

  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/stats")
      const data = await response.json()
      
      // S'assurer que toutes les valeurs numériques sont bien des nombres
      const safeStats = {
        totalInspections: Number(data.totalInspections || 0),
        conformeCount: Number(data.conformeCount || 0),
        nonConformeCount: Number(data.nonConformeCount || 0),
        avgProcessingTime: Number(data.avgProcessingTime || 2.1),
        defectRate: Number(data.defectRate || 0),
        efficiency: Number(data.efficiency || 100),
        uptime: Number(data.uptime || 98.5),
      }
      
      setStats(safeStats)
      setIsConnected(true)
    } catch (error) {
      console.error("Error fetching stats from Flask:", error)
      setIsConnected(false)
    }
  }

  const fetchInspections = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/inspections")
      const data = await response.json()
      setInspections(data.inspections || [])
      setIsConnected(true)
    } catch (error) {
      console.error("Error fetching inspections from Flask:", error)
      setIsConnected(false)
    }
  }

  const handleComplaintClick = (inspection: any) => {
    setComplaintsModal({ isOpen: true, inspection })
  }

  const handleLogout = () => {
    localStorage.removeItem("auth-token")
    localStorage.removeItem("user")
    router.push("/")
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="space-y-8">
            {/* Alert de connexion */}
            {!isConnected && (
              <Alert className="bg-red-500/10 border-red-500/20 text-red-300">
                <WifiOff className="h-4 w-4" />
                <AlertDescription>
                  Connexion au backend perdue. Les données ne sont pas mises à jour en temps réel.
                </AlertDescription>
              </Alert>
            )}

            {/* Header */}
            <DashboardHeader
              isLive={isLive && isConnected}
              setIsLive={setIsLive}
              lastUpdate={lastUpdate}
              uptime={stats.uptime}
              isConnected={isConnected}
              inspections={inspections}
            />

            {/* Métriques principales */}
            <MetricsCards dailyStats={stats} />

            {/* Graphiques des défauts */}
            <DefectCharts inspections={inspections} />

            {/* Table des inspections */}
            <InspectionsTable
              inspections={inspections}
              isLive={isLive && isConnected}
              onComplaintClick={handleComplaintClick}
            />
          </div>
        )

      case "assistant":
        return <AIAssistant />

      case "alertes":
        return <AlertsCenter />

      case "rapports":
        return <ReportsSection />

      case "maintenance":
        return <MaintenanceSection />

      case "reclamations":
        return (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">Gestion des Réclamations</h2>
            <p className="text-slate-300 mb-6">
              Système de réclamations par email intégré. Cliquez sur une inspection dans le tableau pour signaler un
              défaut.
            </p>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <p className="text-blue-300 text-sm">
                📧 Les réclamations sont automatiquement envoyées à: <strong>henirebhi00@gmail.com</strong>
              </p>
            </div>
          </div>
        )

      default:
        return (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
            </h2>
            <p className="text-slate-300">Cette section est en cours de développement.</p>
          </div>
        )
    }
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[url('/grid.jpg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />

      <div className="relative z-10 flex h-full flex-col">
        {/* Top Bar */}
        <div className="bg-slate-800/90 backdrop-blur-xl border-b border-slate-700/50 px-6 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-white">PCB Inspector Dashboard</h1>
            <div className="flex items-center gap-4">
              {currentUser && (
                <div className="flex items-center gap-3 px-3 py-2 bg-slate-700/50 rounded-lg">
                  <User className="w-4 h-4 text-blue-400" />
                  <span className="text-white text-sm">
                    {currentUser.username} ({currentUser.role})
                  </span>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="bg-red-500/20 border-red-500/30 text-red-300 hover:bg-red-500/30"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">{renderContent()}</div>
          </div>
        </div>
      </div>

      {/* Complaints Modal */}
      <ComplaintsModal
        isOpen={complaintsModal.isOpen}
        onClose={() => setComplaintsModal({ isOpen: false, inspection: null })}
        inspection={complaintsModal.inspection}
      />
    </div>
  )
}
