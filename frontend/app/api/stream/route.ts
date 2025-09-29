import { NextRequest } from "next/server"

// This would normally import from the inspections route, but we'll recreate the logic here
const defectTypes = [
  "Soudure froide", "Composant manquant", "Piste cassée", "Court-circuit",
  "Composant mal aligné", "Via bouché", "Résidu de flux", "Tombstone", "Bridge de soudure"
]

const stations = ["Station A", "Station B", "Station C", "Station D"]
const operators = ["Jean D.", "Marie L.", "Pierre M.", "Sophie R.", "Lucas B."]

function generateInspection(id: string) {
  const isDefective = Math.random() < 0.05
  const processingTime = 1.5 + Math.random() * 2
  
  return {
    id,
    timestamp: new Date().toISOString(),
    status: isDefective ? "Non conforme" : "Conforme",
    processingTime: Math.round(processingTime * 10) / 10,
    station: stations[Math.floor(Math.random() * stations.length)],
    operator: operators[Math.floor(Math.random() * operators.length)],
    defects: isDefective ? [
      {
        type: defectTypes[Math.floor(Math.random() * defectTypes.length)],
        severity: Math.random() < 0.3 ? "Critique" : Math.random() < 0.6 ? "Majeur" : "Mineur",
        position: { x: Math.floor(Math.random() * 100), y: Math.floor(Math.random() * 100) }
      }
    ] : [],
    confidence: 85 + Math.random() * 15,
    temperature: 23 + Math.random() * 4,
    humidity: 45 + Math.random() * 10
  }
}

function generateStats() {
  const variation = () => Math.random() * 0.1 - 0.05
  const totalInspections = 2847 + Math.floor(Math.random() * 10)
  const conformeCount = Math.floor(totalInspections * (0.95 + variation()))
  
  return {
    totalInspections,
    conformeCount,
    nonConformeCount: totalInspections - conformeCount,
    avgProcessingTime: Math.max(1, 2.3 + (Math.random() * 0.4 - 0.2)),
    defectRate: Math.max(0, Math.min(100, 5.2 + (Math.random() * 2 - 1))),
    efficiency: Math.max(80, Math.min(100, 94.8 + (Math.random() * 2 - 1))),
    uptime: Math.max(90, Math.min(100, 98.7 + (Math.random() * 1 - 0.5))),
  }
}

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder()
  let counter = 1

  const stream = new ReadableStream({
    start(controller) {
      const sendData = () => {
        try {
          // Send new inspection every 3-8 seconds
          if (Math.random() < 0.3) {
            const inspection = generateInspection(`PCB-${String(Date.now()).slice(-6)}`)
            const inspectionEvent = `data: ${JSON.stringify({
              type: "new-inspection",
              data: inspection
            })}\n\n`
            controller.enqueue(encoder.encode(inspectionEvent))
          }

          // Send stats update every 5-10 seconds
          if (Math.random() < 0.2) {
            const stats = generateStats()
            const statsEvent = `data: ${JSON.stringify({
              type: "stats-update", 
              data: stats
            })}\n\n`
            controller.enqueue(encoder.encode(statsEvent))
          }

          // Send heartbeat
          const heartbeat = `data: ${JSON.stringify({
            type: "heartbeat",
            timestamp: new Date().toISOString(),
            counter: counter++
          })}\n\n`
          controller.enqueue(encoder.encode(heartbeat))

        } catch (error) {
          console.error("Stream error:", error)
          controller.error(error)
        }
      }

      // Send initial connection message
      const initMessage = `data: ${JSON.stringify({
        type: "connected",
        message: "Stream connected successfully"
      })}\n\n`
      controller.enqueue(encoder.encode(initMessage))

      // Set up interval
      const interval = setInterval(sendData, 2000)

      // Cleanup function
      request.signal.addEventListener('abort', () => {
        clearInterval(interval)
        controller.close()
      })
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    },
  })
}
