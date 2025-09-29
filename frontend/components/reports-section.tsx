"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Download, Calendar, TrendingUp, BarChart3, PieChart } from "lucide-react"

export function ReportsSection() {
  const [selectedPeriod, setSelectedPeriod] = useState("today")
  const [selectedType, setSelectedType] = useState("quality")

  const reports = [
    {
      id: 1,
      title: "Rapport Qualité Journalier",
      description: "Analyse des défauts et conformité",
      type: "quality",
      period: "today",
      status: "ready",
      size: "2.3 MB",
      lastGenerated: "Il y a 15 min",
    },
    {
      id: 2,
      title: "Performance des Stations",
      description: "Efficacité et temps de traitement",
      type: "performance",
      period: "week",
      status: "generating",
      size: "1.8 MB",
      lastGenerated: "En cours...",
    },
    {
      id: 3,
      title: "Tendances des Défauts",
      description: "Évolution des types de défauts",
      type: "trends",
      period: "month",
      status: "ready",
      size: "4.1 MB",
      lastGenerated: "Il y a 2h",
    },
    {
      id: 4,
      title: "Rapport Opérateurs",
      description: "Performance par opérateur",
      type: "operators",
      period: "week",
      status: "ready",
      size: "1.2 MB",
      lastGenerated: "Il y a 1h",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready":
        return <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Prêt</Badge>
      case "generating":
        return <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">En cours</Badge>
      case "error":
        return <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Erreur</Badge>
      default:
        return <Badge className="bg-slate-500/20 text-slate-300 border-slate-500/30">Inconnu</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "quality":
        return <BarChart3 className="w-4 h-4" />
      case "performance":
        return <TrendingUp className="w-4 h-4" />
      case "trends":
        return <PieChart className="w-4 h-4" />
      case "operators":
        return <FileText className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const filteredReports = reports.filter((report) => {
    const matchesPeriod = selectedPeriod === "all" || report.period === selectedPeriod
    const matchesType = selectedType === "all" || report.type === selectedType
    return matchesPeriod && matchesType
  })

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5" />
            Génération de Rapports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les périodes</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Type de rapport" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="quality">Qualité</SelectItem>
                <SelectItem value="performance">Performance</SelectItem>
                <SelectItem value="trends">Tendances</SelectItem>
                <SelectItem value="operators">Opérateurs</SelectItem>
              </SelectContent>
            </Select>

            <Button className="bg-blue-600 hover:bg-blue-700">
              <FileText className="w-4 h-4 mr-2" />
              Nouveau Rapport
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReports.map((report) => (
              <Card key={report.id} className="bg-white/5 border-white/10">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(report.type)}
                      <h3 className="font-semibold text-white">{report.title}</h3>
                    </div>
                    {getStatusBadge(report.status)}
                  </div>

                  <p className="text-sm text-slate-300 mb-3">{report.description}</p>

                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span>Taille: {report.size}</span>
                    <span>{report.lastGenerated}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={report.status !== "ready"}
                      className="flex-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Télécharger
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                    >
                      <Calendar className="w-3 h-3 mr-1" />
                      Programmer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredReports.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucun rapport trouvé avec les filtres actuels</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">24</div>
            <div className="text-sm text-slate-300">Rapports générés</div>
            <div className="text-xs text-slate-400">ce mois</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-400 mb-1">3</div>
            <div className="text-sm text-slate-300">Rapports programmés</div>
            <div className="text-xs text-slate-400">cette semaine</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-400 mb-1">12.4</div>
            <div className="text-sm text-slate-300">MB téléchargés</div>
            <div className="text-xs text-slate-400">aujourd'hui</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-400 mb-1">98.2%</div>
            <div className="text-sm text-slate-300">Taux de succès</div>
            <div className="text-xs text-slate-400">génération</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
