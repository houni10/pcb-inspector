import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Simulate database connection check
    // In a real implementation, you would test your MySQL connection here
    const isConnected = Math.random() > 0.05 // 95% uptime simulation
    
    if (isConnected) {
      return NextResponse.json({
        status: "ok",
        message: "Database connection active",
        timestamp: new Date().toISOString(),
        database: "pcb_inspector",
        tables: ["inspections", "alerts", "operators", "stations"]
      })
    } else {
      return NextResponse.json({
        status: "error",
        message: "Database connection failed",
        timestamp: new Date().toISOString()
      }, { status: 503 })
    }
  } catch (error) {
    return NextResponse.json({
      status: "error", 
      message: String(error),
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
