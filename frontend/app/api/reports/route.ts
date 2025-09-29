import { NextResponse } from "next/server"

// Types de rapports disponibles
const reportTemplates = {
  qualite: {
    name: "Rapport Qualité",
    description: "Analyse complète de la qualité de production",
    fields: ["taux_conformité", "défauts_par_type", "tendances", "recommandations"]
  },
  defauts: {
    name: "Rapport Défauts", 
    description: "Détail des défauts par type et fréquence",
    fields: ["types_défauts", "sévérité", "fréquence", "localisation"]
  },
  performance: {
    name: "Rapport Performance",
    description: "Métriques de performance des stations",
    fields: ["temps_traitement", "efficacité_stations", "uptime", "opérateurs"]
  }
}

// Stocker les rapports générés
let generatedReports: any[] = [
  {
    id: 1,
    name: "Rapport Qualité - Semaine 47",
    type: "qualite",
    period: "semaine",
    generatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    size: "2.4 MB",
    format: "PDF",
    status: "ready",
    downloadUrl: "/api/reports/download/1"
  },
  {
    id: 2,
    name: "Analyse Défauts - Novembre",
    type: "defauts",
    period: "mois", 
    generatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    size: "1.8 MB",
    format: "Excel",
    status: "ready",
    downloadUrl: "/api/reports/download/2"
  }
]

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const type = url.searchParams.get('type')
    const period = url.searchParams.get('period')
    const limit = parseInt(url.searchParams.get('limit') || '20')
    
    let filteredReports = [...generatedReports]
    
    if (type && type !== 'all') {
      filteredReports = filteredReports.filter(report => report.type === type)
    }
    
    if (period && period !== 'all') {
      filteredReports = filteredReports.filter(report => report.period === period)
    }
    
    // Trier par date de génération (plus récent en premier)
    filteredReports.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime())
    
    return NextResponse.json({
      reports: filteredReports.slice(0, limit),
      total: filteredReports.length,
      templates: reportTemplates
    })
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, period, format = "PDF", name } = body
    
    if (!type || !period) {
      return NextResponse.json(
        { error: "Type and period are required" },
        { status: 400 }
      )
    }
    
    if (!reportTemplates[type as keyof typeof reportTemplates]) {
      return NextResponse.json(
        { error: "Invalid report type" },
        { status: 400 }
      )
    }
    
    // Récupérer les données d'inspection pour générer le rapport
    try {
      const inspectionsResponse = await fetch("http://localhost:5000/api/inspections")
      const statsResponse = await fetch("http://localhost:5000/api/stats")
      
      let inspections = []
      let stats = null
      
      if (inspectionsResponse.ok) {
        const data = await inspectionsResponse.json()
        inspections = data.inspections || []
      }
      
      if (statsResponse.ok) {
        stats = await statsResponse.json()
      }
      
      // Générer le rapport
      const reportData = generateReportData(type, period, inspections, stats)
      
      const newReport = {
        id: generatedReports.length + 1,
        name: name || `${reportTemplates[type as keyof typeof reportTemplates].name} - ${period}`,
        type,
        period,
        generatedAt: new Date().toISOString(),
        size: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
        format: format.toUpperCase(),
        status: "ready",
        downloadUrl: `/api/reports/download/${generatedReports.length + 1}`,
        data: reportData
      }
      
      generatedReports.unshift(newReport)
      
      return NextResponse.json({
        success: true,
        message: "Rapport généré avec succès",
        report: newReport
      })
      
    } catch (dataError) {
      console.error("Error fetching data for report:", dataError)
      
      // Générer un rapport avec données simulées
      const newReport = {
        id: generatedReports.length + 1,
        name: name || `${reportTemplates[type as keyof typeof reportTemplates].name} - ${period}`,
        type,
        period,
        generatedAt: new Date().toISOString(),
        size: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
        format: format.toUpperCase(),
        status: "ready",
        downloadUrl: `/api/reports/download/${generatedReports.length + 1}`,
        data: { message: "Rapport généré avec données simulées" }
      }
      
      generatedReports.unshift(newReport)
      
      return NextResponse.json({
        success: true,
        message: "Rapport généré avec succès (données simulées)",
        report: newReport
      })
    }
    
  } catch (error) {
    console.error("Error creating report:", error)
    return NextResponse.json(
      { error: "Failed to create report" },
      { status: 500 }
    )
  }
}

function generateReportData(type: string, period: string, inspections: any[], stats: any) {
  const now = new Date()
  let filterDate = new Date()
  
  switch (period) {
    case 'jour':
      filterDate.setDate(now.getDate() - 1)
      break
    case 'semaine':
      filterDate.setDate(now.getDate() - 7)
      break
    case 'mois':
      filterDate.setMonth(now.getMonth() - 1)
      break
    case 'trimestre':
      filterDate.setMonth(now.getMonth() - 3)
      break
  }
  
  // Filtrer les inspections selon la période
  const filteredInspections = inspections.filter(inspection => 
    new Date(inspection.timestamp) >= filterDate
  )
  
  const reportData = {
    period,
    generatedAt: now.toISOString(),
    inspections: filteredInspections,
    totalInspections: filteredInspections.length,
    passedInspections: filteredInspections.filter(i => i.status === 'passed').length,
    failedInspections: filteredInspections.filter(i => i.status === 'failed').length,
    defectRate: filteredInspections.length > 0 
      ? (filteredInspections.filter(i => i.status === 'failed').length / filteredInspections.length * 100).toFixed(2)
      : 0,
    stats: stats || {}
  }
  
  switch (type) {
    case 'qualite':
      return {
        ...reportData,
        qualityMetrics: {
          conformityRate: 100 - parseFloat(reportData.defectRate as string),
          averageProcessingTime: stats?.avgProcessingTime || 0,
          efficiency: stats?.efficiency || 0
        }
      }
      
    case 'defauts':
      const defectAnalysis = analyzeDefectsForReport(filteredInspections)
      return {
        ...reportData,
        defectAnalysis
      }
      
    case 'performance':
      return {
        ...reportData,
        performanceMetrics: {
          averageTime: stats?.avgProcessingTime || 0,
          uptime: stats?.uptime || 0,
          efficiency: stats?.efficiency || 0,
          stationsPerformance: analyzeStationsPerformance(filteredInspections)
        }
      }
      
    default:
      return reportData
  }
}

function analyzeDefectsForReport(inspections: any[]) {
  const defectCounts: { [key: string]: number } = {}
  
  inspections.forEach(inspection => {
    try {
      let defects = []
      if (typeof inspection.defects === 'string' && inspection.defects !== 'Aucun') {
        if (inspection.defects.startsWith('[')) {
          defects = JSON.parse(inspection.defects)
        } else {
          defects = inspection.defects.split(', ').filter((d: string) => d && d !== 'Aucun')
            .map((d: string) => ({ type: d.split(' (')[0] }))
        }
      } else if (Array.isArray(inspection.defects)) {
        defects = inspection.defects
      }
      
      defects.forEach((defect: any) => {
        const type = defect.type || defect
        defectCounts[type] = (defectCounts[type] || 0) + 1
      })
    } catch (error) {
      // Ignorer les erreurs
    }
  })
  
  return {
    totalDefects: Object.values(defectCounts).reduce((a, b) => a + b, 0),
    defectsByType: defectCounts,
    mostCommonDefect: Object.entries(defectCounts).sort(([,a], [,b]) => b - a)[0]
  }
}

function analyzeStationsPerformance(inspections: any[]) {
  const stationStats: { [key: string]: { total: number, failed: number } } = {}
  
  inspections.forEach(inspection => {
    const station = inspection.station || 'Inconnue'
    const failed = inspection.status === 'failed'
    
    if (!stationStats[station]) stationStats[station] = { total: 0, failed: 0 }
    stationStats[station].total++
    
    if (failed) {
      stationStats[station].failed++
    }
  })
  
  return Object.entries(stationStats).map(([station, stats]) => ({
    station,
    total: stats.total,
    failed: stats.failed,
    successRate: ((stats.total - stats.failed) / stats.total * 100).toFixed(1)
  }))
}

// Export reports for use by other modules
export { generatedReports }
