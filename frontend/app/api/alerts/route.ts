import { NextResponse } from "next/server"

// Sample alerts data
const alertTypes = ["warning", "error", "info", "success"] as const
const alertSources = ["Station A", "Station B", "Station C", "Station D", "Système", "Maintenance"]
const alertMessages = [
  "Température élevée détectée",
  "Humidité hors des limites acceptables", 
  "Taux de défauts en augmentation",
  "Maintenance programmée dans 2 heures",
  "Calibrage requis pour la caméra",
  "Nouvelle version logicielle disponible",
  "Niveau de consommables bas",
  "Performance de la station dégradée",
  "Connectivité réseau instable",
  "Inspection manuelle requise"
]

// Generate sample alerts matching Flask MySQL schema
function generateAlert(id: number) {
  const level = alertTypes[Math.floor(Math.random() * alertTypes.length)]
  const message = alertMessages[Math.floor(Math.random() * alertMessages.length)]
  
  return {
    id: id,
    message,
    level, // info, warning, error, success
    ack: Math.random() < 0.3, // acknowledged (Boolean in MySQL)
    created_at: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
    // Additional fields for compatibility
    source: alertSources[Math.floor(Math.random() * alertSources.length)],
    severity: level === "error" ? "high" : level === "warning" ? "medium" : "low"
  }
}

// Store alerts in memory
let alerts: any[] = []

// Initialize with sample alerts
if (alerts.length === 0) {
  for (let i = 1; i <= 20; i++) {
    alerts.push(generateAlert(i))
  }
  alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const type = url.searchParams.get('type')
    const acknowledged = url.searchParams.get('acknowledged')
    const limit = parseInt(url.searchParams.get('limit') || '50')
    
    let filteredAlerts = [...alerts]
    
    if (type) {
      filteredAlerts = filteredAlerts.filter(alert => alert.type === type)
    }
    
    if (acknowledged !== null) {
      const isAcknowledged = acknowledged === 'true'
      filteredAlerts = filteredAlerts.filter(alert => alert.acknowledged === isAcknowledged)
    }
    
    return NextResponse.json({
      alerts: filteredAlerts.slice(0, limit),
      total: filteredAlerts.length,
      unacknowledged: alerts.filter(a => !a.acknowledged).length
    })
  } catch (error) {
    console.error("Error fetching alerts:", error)
    return NextResponse.json(
      { error: "Failed to fetch alerts" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Match Flask backend structure
    const newAlert = {
      id: alerts.length + 1,
      message: body.message || "Alerte",
      level: body.level || "info",
      ack: false,
      created_at: new Date().toISOString()
    }
    
    alerts.unshift(newAlert)
    
    return NextResponse.json({
      success: true,
      alert: newAlert
    })
  } catch (error) {
    console.error("Error creating alert:", error)
    return NextResponse.json(
      { error: "Failed to create alert" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { alertId, acknowledged, resolvedAt } = body
    
    const alertIndex = alerts.findIndex(alert => alert.id === alertId)
    
    if (alertIndex === -1) {
      return NextResponse.json(
        { error: "Alert not found" },
        { status: 404 }
      )
    }
    
    if (acknowledged !== undefined) {
      alerts[alertIndex].acknowledged = acknowledged
    }
    
    if (resolvedAt !== undefined) {
      alerts[alertIndex].resolvedAt = resolvedAt
    }
    
    return NextResponse.json({
      success: true,
      alert: alerts[alertIndex]
    })
  } catch (error) {
    console.error("Error updating alert:", error)
    return NextResponse.json(
      { error: "Failed to update alert" },
      { status: 500 }
    )
  }
}
