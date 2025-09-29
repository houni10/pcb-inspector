import { NextResponse } from "next/server"

// Import inspections to calculate real stats (simulating MySQL queries)
let inspections: any[] = []

// Initialize with sample data
if (inspections.length === 0) {
  for (let i = 1; i <= 100; i++) {
    const isDefective = Math.random() < 0.05
    inspections.push({
      id: i,
      pcb_id: `PCB-${String(i).padStart(6, '0')}`,
      status: isDefective ? "failed" : "passed",
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      defects: JSON.stringify(isDefective ? [{ type: "test defect" }] : [])
    })
  }
}

// Calculate stats like Flask backend
function getStats() {
  const total = inspections.length
  const passed = inspections.filter(i => i.status === 'passed').length
  const failed = inspections.filter(i => i.status === 'failed').length
  const defect_rate = total > 0 ? (failed / total * 100) : 0
  
  return {
    total,
    passed,
    failed,
    defect_rate: Math.round(defect_rate * 100) / 100,
    // Additional metrics for frontend compatibility
    totalInspections: total,
    conformeCount: passed,
    nonConformeCount: failed,
    avgProcessingTime: 2.1 + Math.random() * 0.4,
    efficiency: Math.max(85, 100 - defect_rate),
    uptime: 95 + Math.random() * 5
  }
}

export async function GET() {
  try {
    // Add some variation to simulate real-time changes
    if (Math.random() < 0.1) {
      const isDefective = Math.random() < 0.05
      inspections.push({
        id: inspections.length + 1,
        pcb_id: `PCB-${Date.now()}`,
        status: isDefective ? "failed" : "passed", 
        timestamp: new Date().toISOString(),
        defects: JSON.stringify(isDefective ? [{ type: "new defect" }] : [])
      })
      
      // Keep only last 1000 inspections
      if (inspections.length > 1000) {
        inspections = inspections.slice(-1000)
      }
    }

    return NextResponse.json(getStats())
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    )
  }
}

// Export inspections for other modules
export { inspections }
