"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Plus, 
  Clock,
  Settings,
  Filter,
  Search,
  Eye,
  Share2,
  Archive,
  Mail,
  Users,
  Play,
  Pause
} from "lucide-react"

export function ReportsSection() {
  const [selectedPeriod, setSelectedPeriod] = useState("semaine")
  const [searchTerm, setSearchTerm] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const reportTypes = [
    {
      title: "Rapport Qualité",
      description: "Analyse complète de la qualité de production",
      icon: TrendingUp,
      color: "text-green-400",
      bgColor: "bg-green-500/20",
      borderColor: "border-green-500/30",
      template: "qualite"
    },
    {
      title: "Rapport Défauts",
      description: "Détail des défauts par type et fréquence",
      icon: PieChart,
      color: "text-red-400",
      bgColor: "bg-red-500/20",
      borderColor: "border-red-500/30",
      template: "defauts"
    },
    {
      title: "Rapport Performance",
      description: "Métriques de performance des stations",
      icon: BarChart3,
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
      borderColor: "border-blue-500/30",
      template: "performance"
    },
  ]

  const scheduledReports = [
    {
      id: 1,
      name: "Rapport Qualité Hebdomadaire",
      type: "Qualité",
      schedule: "Tous les lundis à 08:00",
      nextRun: "Lundi 02/12/2024",
      status: "active",
      recipients: ["quality@company.com", "manager@company.com"]
    },
    {
      id: 2,
      name: "Analyse Défauts Mensuelle",
      type: "Défauts",
      schedule: "1er de chaque mois à 09:00",
      nextRun: "Vendredi 01/12/2024",
      status: "active",
      recipients: ["engineering@company.com"]
    },
    {
      id: 3,
      name: "Performance Stations",
      type: "Performance",
      schedule: "Tous les jours à 18:00",
      nextRun: "Aujourd'hui à 18:00",
      status: "paused",
      recipients: ["operations@company.com"]
    }
  ]

  const recentReports = [
    {
      id: 1,
      name: "Rapport Qualité - Semaine 47",
      type: "Qualité",
      generatedAt: "25/11/2024 à 14:30",
      size: "2.4 MB",
      format: "PDF",
      icon: TrendingUp,
      color: "text-green-400",
      bgColor: "bg-green-500/20"
    },
    {
      id: 2,
      name: "Analyse Défauts - Novembre",
      type: "Défauts", 
      generatedAt: "24/11/2024 à 09:15",
      size: "1.8 MB",
      format: "Excel",
      icon: PieChart,
      color: "text-red-400",
      bgColor: "bg-red-500/20"
    },
    {
      id: 3,
      name: "Performance Stations - 23/11",
      type: "Performance",
      generatedAt: "23/11/2024 à 18:00",
      size: "3.1 MB", 
      format: "PDF",
      icon: BarChart3,
      color: "text-blue-400",
      bgColor: "bg-blue-500/20"
    }
  ]

  const handleDownloadReport = async (reportId: number) => {
    try {
      const response = await fetch(`/api/reports/download/${reportId}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        
        // Extraire le nom de fichier de l'en-tête Content-Disposition
        const contentDisposition = response.headers.get('Content-Disposition')
        const filename = contentDisposition?.split('filename=')[1]?.replace(/"/g, '') || `rapport_${reportId}.pdf`
        
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        
        console.log(`✅ Rapport ${reportId} téléchargé: ${filename}`)
      } else {
        console.error('Erreur téléchargement:', response.statusText)
        alert('Erreur lors du téléchargement du rapport')
      }
    } catch (error) {
      console.error('Erreur téléchargement:', error)
      alert('Erreur lors du téléchargement du rapport')
    }
  }

  const handleScheduleReport = (template: string) => {
    // Pour l'instant, afficher une alerte
    alert(`Programmation du rapport ${template} - Fonctionnalité à venir`)
    console.log(`Programmation du rapport ${template}`)
  }

  const handleCreateReport = async (template: string) => {
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: template,
          period: selectedPeriod,
          format: 'PDF',
          name: `Rapport ${template} - ${new Date().toLocaleDateString('fr-FR')}`
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        alert(`✅ Rapport créé avec succès: ${data.report.name}`)
        console.log('Nouveau rapport créé:', data.report)
        
        // Optionnellement, télécharger automatiquement
        const shouldDownload = confirm('Voulez-vous télécharger le rapport maintenant ?')
        if (shouldDownload) {
          handleDownloadReport(data.report.id)
        }
      } else {
        alert('Erreur lors de la création du rapport')
      }
    } catch (error) {
      console.error('Erreur création rapport:', error)
      alert('Erreur lors de la création du rapport')
    }
  }

  const handleImportFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Vérifier le type de fichier
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ]

    if (!allowedTypes.includes(file.type)) {
      alert('Type de fichier non supporté. Veuillez sélectionner un fichier PDF, Word ou Excel.')
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('name', file.name)
      formData.append('type', 'imported')

      const response = await fetch('/api/reports/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (data.success) {
        alert(`✅ Fichier importé avec succès: ${file.name}`)
        console.log('Fichier importé:', data.report)
      } else {
        alert(`❌ Erreur lors de l'import: ${data.error || 'Erreur inconnue'}`)
      }
    } catch (error) {
      console.error('Erreur import fichier:', error)
      alert('❌ Erreur lors de l\'import du fichier')
    } finally {
      setIsUploading(false)
      // Reset le input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleViewReport = (reportId: number) => {
    console.log(`Visualisation du rapport ${reportId}`)
    alert(`Visualisation du rapport ${reportId} - Fonctionnalité à venir`)
  }

  const handleShareReport = (reportId: number) => {
    console.log(`Partage du rapport ${reportId}`)
    alert(`Partage du rapport ${reportId} - Fonctionnalité à venir`)
  }

  const handleFilterReports = () => {
    console.log('Ouverture des filtres avancés')
    alert('Filtres avancés - Fonctionnalité à venir')
  }

  const handleViewAllReports = () => {
    console.log('Affichage de tous les rapports')
    alert('Affichage de tous les rapports - Fonctionnalité à venir')
  }

  const handleNewSchedule = () => {
    console.log('Création nouvelle programmation')
    alert('Nouvelle programmation - Fonctionnalité à venir')
  }

  const toggleScheduledReport = (reportId: number, currentStatus: string) => {
    console.log(`Toggle rapport programmé ${reportId} de ${currentStatus}`)
    // Logique de pause/reprise
  }

  return (
    <div className="space-y-6">
      {/* Header avec actions principales */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Centre de Rapports</h2>
          <p className="text-slate-300">Génération, programmation et gestion des rapports d'inspection</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={handleImportFile}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Import...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Importer Fichier
                </>
              )}
            </Button>
            <div className="absolute -bottom-6 left-0 text-xs text-slate-400">
              PDF, Word, Excel
            </div>
          </div>
          <Button 
            variant="outline" 
            className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            onClick={handleNewSchedule}
          >
            <Clock className="h-4 w-4 mr-2" />
            Programmer
          </Button>
          <Button 
            variant="outline" 
            className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            onClick={() => handleDownloadReport(1)}
          >
            <Download className="h-4 w-4 mr-2" />
            Télécharger
          </Button>
        </div>
        
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          style={{ display: 'none' }}
          onChange={handleFileSelected}
        />
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Rechercher un rapport..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800 border-slate-600 text-white"
            />
          </div>
        </div>
        <Button 
          variant="outline" 
          className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
          onClick={handleFilterReports}
        >
          <Filter className="h-4 w-4 mr-2" />
          Filtrer
        </Button>
      </div>

      {/* Templates de rapports avec boutons d'action */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportTypes.map((report, index) => {
          const Icon = report.icon
          
          return (
            <Card
              key={index}
              className={`bg-slate-800/90 backdrop-blur-xl border ${report.borderColor} hover:bg-slate-700/90 transition-all duration-300 group`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${report.bgColor} group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className={`h-6 w-6 ${report.color}`} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white group-hover:text-slate-200 transition-colors">
                      {report.title}
                    </CardTitle>
                    <p className="text-sm text-slate-400 mt-1">{report.description}</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0 space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <select 
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="bg-slate-700 text-white text-sm rounded px-2 py-1 border border-slate-600 flex-1"
                  >
                    <option value="jour">Aujourd'hui</option>
                    <option value="semaine">Cette semaine</option>
                    <option value="mois">Ce mois</option>
                    <option value="trimestre">Ce trimestre</option>
                  </select>
                </div>
                
                {/* Boutons principaux */}
                <div className="flex gap-2">
                  <Button 
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => handleDownloadReport(index)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger
                  </Button>
                  <Button 
                    variant="outline"
                    className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
                    onClick={() => handleScheduleReport(report.template)}
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    Programmer
                  </Button>
                </div>
                
                <Button 
                  variant="outline"
                  className="w-full bg-green-500/20 border-green-500/30 text-green-300 hover:bg-green-500/30"
                  onClick={() => handleCreateReport(report.template)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau Rapport
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Rapports programmés */}
      <Card className="bg-slate-800/90 backdrop-blur-xl border-slate-700/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-purple-400" />
            Rapports Programmés
          </CardTitle>
          <Button 
            size="sm" 
            className="bg-purple-600 hover:bg-purple-700 text-white"
            onClick={handleNewSchedule}
          >
            <Plus className="h-4 w-4 mr-1" />
            Nouvelle Programmation
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {scheduledReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${report.status === 'active' ? 'bg-green-400' : 'bg-yellow-400'}`} />
                  <div>
                    <h4 className="text-white font-medium">{report.name}</h4>
                    <p className="text-sm text-slate-400">{report.schedule}</p>
                    <p className="text-xs text-slate-500">Prochaine: {report.nextRun}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Mail className="h-3 w-3 text-slate-500" />
                      <span className="text-xs text-slate-500">{report.recipients.length} destinataires</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-slate-600 text-slate-200">
                    {report.type}
                  </Badge>
                  <Badge variant={report.status === 'active' ? 'default' : 'secondary'} 
                         className={report.status === 'active' ? 'bg-green-500 text-white' : 'bg-yellow-500 text-black'}>
                    {report.status === 'active' ? 'Actif' : 'Suspendu'}
                  </Badge>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-transparent border-slate-600 text-slate-300"
                    onClick={() => toggleScheduledReport(report.id, report.status)}
                  >
                    {report.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" variant="outline" className="bg-transparent border-slate-600 text-slate-300">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rapports récents */}
      <Card className="bg-slate-800/90 backdrop-blur-xl border-slate-700/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-400" />
            Rapports Récents
          </CardTitle>
          <Button 
            size="sm" 
            variant="outline" 
            className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            onClick={handleViewAllReports}
          >
            <Archive className="h-4 w-4 mr-1" />
            Voir tous
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentReports.map((report) => {
              const Icon = report.icon
              return (
                <div key={report.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700/70 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 ${report.bgColor} rounded`}>
                      <Icon className={`h-4 w-4 ${report.color}`} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{report.name}</p>
                      <p className="text-sm text-slate-400">Généré le {report.generatedAt}</p>
                      <p className="text-xs text-slate-500">{report.size} • {report.format}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="bg-transparent border-slate-600 text-slate-300"
                      onClick={() => handleViewReport(report.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="bg-blue-500/20 border-blue-500/30 text-blue-300 hover:bg-blue-500/30"
                      onClick={() => handleDownloadReport(report.id)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Télécharger
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="bg-transparent border-slate-600 text-slate-300"
                      onClick={() => handleShareReport(report.id)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Statistiques des rapports */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-green-500/20 to-green-600/20 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Rapports Générés</p>
                <p className="text-2xl font-bold text-green-200">24</p>
                <p className="text-xs text-green-400">ce mois</p>
              </div>
              <FileText className="w-8 h-8 text-green-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500/20 to-purple-600/20 border-purple-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Programmés</p>
                <p className="text-2xl font-bold text-purple-200">3</p>
                <p className="text-xs text-purple-400">actifs</p>
              </div>
              <Clock className="w-8 h-8 text-purple-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-500/20 to-blue-600/20 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-medium">Téléchargements</p>
                <p className="text-2xl font-bold text-blue-200">12.4 MB</p>
                <p className="text-xs text-blue-400">aujourd'hui</p>
              </div>
              <Download className="w-8 h-8 text-blue-400 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-300 text-sm font-medium">Taux de Succès</p>
                <p className="text-2xl font-bold text-yellow-200">98.2%</p>
                <p className="text-xs text-yellow-400">génération</p>
              </div>
              <TrendingUp className="w-8 h-8 text-yellow-400 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
