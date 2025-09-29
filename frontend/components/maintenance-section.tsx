"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Wrench, Calendar, AlertTriangle, CheckCircle, Clock, Settings } from "lucide-react"

export function MaintenanceSection() {
  const [selectedStation, setSelectedStation] = useState("all")

  const maintenanceTasks = [
    {
      id: 1,
      title: "Calibration Vision1",
      station: "Vision1",
      type: "preventive",
      priority: "medium",
      status: "scheduled",
      dueDate: "2024-01-20",
      progress: 0,
      estimatedTime: "2h",
      description: "Calibration des caméras et vérification de l'éclairage",
    },
    {
      id: 2,
      title: "Nettoyage optique Microscope",
      station: "Microscope",
      type: "preventive",
      priority: "high",
      status: "in_progress",
      dueDate: "2024-01-16",
      progress: 65,
      estimatedTime: "1h30",
      description: "Nettoyage des lentilles et vérification de la mise au point",
    },
    {
      id: 3,
      title: "Mise à jour firmware Vision2",
      station: "Vision2",
      type: "corrective",
      priority: "low",
      status: "completed",
      dueDate: "2024-01-15",
      progress: 100,
      estimatedTime: "30min",
      description: "Installation de la dernière version du firmware",
    },
    {
      id: 4,
      title: "Remplacement capteur Vision3",
      station: "Vision3",
      type: "corrective",
      priority: "high",
      status: "pending",
      dueDate: "2024-01-18",
      progress: 0,
      estimatedTime: "3h",
      description: "Remplacement du capteur défaillant détecté lors des tests",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Terminé
          </Badge>
        )
      case "in_progress":
        return (
          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
            <Clock className="w-3 h-3 mr-1" />
            En cours
          </Badge>
        )
      case "scheduled":
        return (
          <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30">
            <Calendar className="w-3 h-3 mr-1" />
            Programmé
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
            <AlertTriangle className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        )
      default:
        return <Badge className="bg-slate-500/20 text-slate-300 border-slate-500/30">Inconnu</Badge>
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-400"
      case "medium":
        return "text-orange-400"
      case "low":
        return "text-green-400"
      default:
        return "text-slate-400"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "preventive":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30"
      case "corrective":
        return "bg-orange-500/20 text-orange-300 border-orange-500/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  const filteredTasks =
    selectedStation === "all" ? maintenanceTasks : maintenanceTasks.filter((task) => task.station === selectedStation)

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <Wrench className="w-5 h-5" />
              Maintenance Préventive et Corrective
            </CardTitle>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Settings className="w-4 h-4 mr-2" />
              Nouvelle Tâche
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {["all", "Vision1", "Vision2", "Vision3", "Microscope"].map((station) => (
              <Button
                key={station}
                variant={selectedStation === station ? "default" : "outline"}
                onClick={() => setSelectedStation(station)}
                className={
                  selectedStation === station
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-white/5 border-white/20 text-white hover:bg-white/10"
                }
              >
                {station === "all" ? "Toutes les stations" : station}
              </Button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <Card key={task.id} className="bg-white/5 border-white/10">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white mb-1">{task.title}</h3>
                      <p className="text-sm text-slate-300 mb-2">{task.description}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <Badge className={getTypeColor(task.type)}>
                          {task.type === "preventive" ? "Préventive" : "Corrective"}
                        </Badge>
                        <span className={`font-medium ${getPriorityColor(task.priority)}`}>
                          Priorité{" "}
                          {task.priority === "high" ? "Haute" : task.priority === "medium" ? "Moyenne" : "Faible"}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-400">{task.estimatedTime}</span>
                      </div>
                    </div>
                    {getStatusBadge(task.status)}
                  </div>

                  {task.status === "in_progress" && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-slate-300">Progression</span>
                        <span className="text-white font-medium">{task.progress}%</span>
                      </div>
                      <Progress value={task.progress} className="h-2" />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span>Station: {task.station}</span>
                      <span>Échéance: {new Date(task.dueDate).toLocaleDateString("fr-FR")}</span>
                    </div>

                    <div className="flex gap-2">
                      {task.status === "pending" && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          Démarrer
                        </Button>
                      )}
                      {task.status === "in_progress" && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          Mettre à jour
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                      >
                        Détails
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredTasks.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucune tâche de maintenance pour cette station</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Maintenance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">12</div>
            <div className="text-sm text-slate-300">Tâches terminées</div>
            <div className="text-xs text-slate-400">ce mois</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-400 mb-1">3</div>
            <div className="text-sm text-slate-300">En cours</div>
            <div className="text-xs text-slate-400">actuellement</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-400 mb-1">5</div>
            <div className="text-sm text-slate-300">Programmées</div>
            <div className="text-xs text-slate-400">cette semaine</div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-400 mb-1">96.8%</div>
            <div className="text-sm text-slate-300">Uptime moyen</div>
            <div className="text-xs text-slate-400">30 derniers jours</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
