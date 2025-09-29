"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts"
import { TrendingUp, AlertTriangle, Activity, Target } from "lucide-react"

interface DefectChartsProps {
  inspections: any[]
}

export default function DefectCharts({ inspections }: DefectChartsProps) {
  // Analyser les défauts par type
  const analyzeDefects = () => {
    const defectTypes: { [key: string]: number } = {}
    const defectsSeverity: { [key: string]: number } = { "Critique": 0, "Majeur": 0, "Mineur": 0 }
    const dailyDefects: { [key: string]: number } = {}
    
    inspections.forEach(inspection => {
      try {
        let defects = []
        if (typeof inspection.defects === 'string' && inspection.defects !== 'Aucun') {
          // Si c'est une chaîne JSON, la parser
          if (inspection.defects.startsWith('[')) {
            defects = JSON.parse(inspection.defects)
          } else {
            // Si c'est une chaîne simple avec des défauts séparés par virgule
            const defectList = inspection.defects.split(', ').filter(d => d && d !== 'Aucun')
            defects = defectList.map(d => ({ type: d.split(' (')[0], severity: "Mineur" }))
          }
        } else if (Array.isArray(inspection.defects)) {
          defects = inspection.defects
        }
        
        defects.forEach((defect: any) => {
          const type = defect.type || defect
          const severity = defect.severity || "Mineur"
          
          defectTypes[type] = (defectTypes[type] || 0) + 1
          defectsSeverity[severity] = (defectsSeverity[severity] || 0) + 1
        })
        
        // Analyser par jour
        const date = new Date(inspection.timestamp).toLocaleDateString('fr-FR')
        dailyDefects[date] = (dailyDefects[date] || 0) + defects.length
      } catch (error) {
        console.error("Erreur analyse défaut:", error)
      }
    })
    
    return { defectTypes, defectsSeverity, dailyDefects }
  }

  const { defectTypes, defectsSeverity, dailyDefects } = analyzeDefects()

  // Données pour graphique en secteurs (types de défauts)
  const pieData = Object.entries(defectTypes).map(([type, count]) => ({
    name: type,
    value: count,
    percentage: ((count / Object.values(defectTypes).reduce((a, b) => a + b, 0)) * 100).toFixed(1)
  }))

  // Données pour graphique en barres (sévérité)
  const severityData = Object.entries(defectsSeverity).map(([severity, count]) => ({
    severity,
    count,
    fill: severity === "Critique" ? "#ef4444" : severity === "Majeur" ? "#f59e0b" : "#10b981"
  }))

  // Données pour graphique linéaire (évolution)
  const evolutionData = Object.entries(dailyDefects)
    .sort(([a], [b]) => new Date(a.split('/').reverse().join('-')).getTime() - new Date(b.split('/').reverse().join('-')).getTime())
    .slice(-7) // 7 derniers jours
    .map(([date, count]) => ({
      date: date.split('/').slice(0, 2).join('/'), // Format DD/MM
      defects: count
    }))

  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

  return (
    <div className="space-y-6">
      {/* Titre de la section */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-red-500/20 rounded-lg">
          <AlertTriangle className="w-6 h-6 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Analyse des Défauts</h2>
          <p className="text-slate-300">Statistiques détaillées par type et sévérité</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique en secteurs - Types de défauts */}
        <Card className="bg-slate-800/90 backdrop-blur-xl border-slate-700/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-400" />
              Répartition par Type
            </CardTitle>
            <div className="text-sm text-slate-400">
              {Object.values(defectTypes).reduce((a, b) => a + b, 0)} défauts total
            </div>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                      color: '#f8fafc'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun défaut détecté</p>
                  <p className="text-sm">Les données apparaîtront ici</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Graphique en barres - Sévérité */}
        <Card className="bg-slate-800/90 backdrop-blur-xl border-slate-700/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Sévérité des Défauts
            </CardTitle>
            <div className="text-sm text-slate-400">
              Classification par niveau
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis 
                  dataKey="severity" 
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[4, 4, 0, 0]}
                  fill="#3b82f6"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Graphique linéaire - Évolution temporelle */}
      <Card className="bg-slate-800/90 backdrop-blur-xl border-slate-700/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            Évolution des Défauts (7 derniers jours)
          </CardTitle>
          <div className="text-sm text-slate-400">
            Tendance quotidienne
          </div>
        </CardHeader>
        <CardContent>
          {evolutionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={evolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis 
                  dataKey="date" 
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="defects" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, fill: '#60a5fa' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Données d'évolution non disponibles</p>
                <p className="text-sm">L'historique apparaîtra avec plus de données</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Résumé statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-red-500/20 to-red-600/20 border-red-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm font-medium">Types de Défauts</p>
                <p className="text-2xl font-bold text-red-200">
                  {Object.keys(defectTypes).length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-300 text-sm font-medium">Défauts Critiques</p>
                <p className="text-2xl font-bold text-yellow-200">
                  {defectsSeverity["Critique"] || 0}
                </p>
              </div>
              <Target className="w-8 h-8 text-yellow-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-500/20 to-blue-600/20 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-medium">Total Défauts</p>
                <p className="text-2xl font-bold text-blue-200">
                  {Object.values(defectTypes).reduce((a, b) => a + b, 0)}
                </p>
              </div>
              <Activity className="w-8 h-8 text-blue-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500/20 to-green-600/20 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Taux Qualité</p>
                <p className="text-2xl font-bold text-green-200">
                  {inspections.length > 0 ? 
                    ((inspections.filter(i => i.status === 'passed').length / inspections.length) * 100).toFixed(1) 
                    : '100'
                  }%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
