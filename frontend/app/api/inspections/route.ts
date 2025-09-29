import { NextResponse } from "next/server"

// Sample defect types for realistic data
const defectTypes = [
  "Soudure froide",
  "Composant manquant", 
  "Piste cassée",
  "Court-circuit",
  "Composant mal aligné",
  "Via bouché",
  "Résidu de flux",
  "Tombstone",
  "Bridge de soudure"
]

const stations = ["Station A", "Station B", "Station C", "Station D"]
const operators = ["Jean D.", "Marie L.", "Pierre M.", "Sophie R.", "Lucas B."]

// Generate realistic inspection data matching MySQL schema
function generateInspection(id: number) {
  const isDefective = Math.random() < 0.05 // 5% defect rate
  const processingTime = 1.5 + Math.random() * 2 // 1.5-3.5 seconds
  
  return {
    id: id,
    pcb_id: `PCB-${String(id).padStart(6, '0')}`,
    timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
    status: isDefective ? "failed" : "passed", // Match Flask status values
    processing_time: Math.round(processingTime * 10) / 10,
    station: stations[Math.floor(Math.random() * stations.length)],
    operator: operators[Math.floor(Math.random() * operators.length)],
    defects: JSON.stringify(isDefective ? [
      {
        type: defectTypes[Math.floor(Math.random() * defectTypes.length)],
        severity: Math.random() < 0.3 ? "Critique" : Math.random() < 0.6 ? "Majeur" : "Mineur",
        position: {
          x: Math.floor(Math.random() * 100),
          y: Math.floor(Math.random() * 100)
        }
      }
    ] : []), // Store as JSON string like MySQL
    confidence: 85 + Math.random() * 15, // 85-100%
    temperature: 23 + Math.random() * 4, // 23-27°C
    humidity: 45 + Math.random() * 10 // 45-55%
  }
}

// Store inspections in memory (in production, use a database)
let inspections: any[] = []

// Initialize with some sample data
if (inspections.length === 0) {
  for (let i = 1; i <= 50; i++) {
    inspections.push(generateInspection(i))
  }
  inspections.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    const paginatedInspections = inspections.slice(offset, offset + limit)
    
    return NextResponse.json({
      inspections: paginatedInspections,
      total: inspections.length,
      limit,
      offset
    })
  } catch (error) {
    console.error("Error fetching inspections:", error)
    return NextResponse.json(
      { error: "Failed to fetch inspections" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Generate new inspection matching Flask structure
    const newInspection = {
      id: inspections.length + 1,
      pcb_id: body.pcb_id || `PCB-${Date.now()}`,
      status: body.status || "failed",
      defects: JSON.stringify(body.defects || []),
      operator: body.operator || "unknown",
      station: body.station || "line-1",
      timestamp: new Date().toISOString()
    }
    
    // Add to beginning of array
    inspections.unshift(newInspection)
    
    // Keep only last 1000 inspections
    if (inspections.length > 1000) {
      inspections = inspections.slice(0, 1000)
    }
    
    return NextResponse.json({
      success: true,
      inspection: newInspection
    })
  } catch (error) {
    console.error("Error creating inspection:", error)
    return NextResponse.json(
      { error: "Failed to create inspection" },
      { status: 500 }
    )
  }
}

// Export inspections for use by stream endpoint
export { inspections, generateInspection }
