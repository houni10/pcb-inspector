import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    message: "PCB Inspector Backend API (Next.js)",
    version: "3.0.0",
    status: "running",
    database: "in-memory", // Change to "pcb_inspector" when using MySQL
    endpoints: {
      // Authentication
      login: "/api/auth/login",
      logout: "/api/auth/logout",
      verify: "/api/auth/verify",
      users: "/api/users",
      
      // Core API
      stats: "/api/stats",
      inspections: "/api/inspections", 
      "inspection-result": "/api/inspection-result",
      alerts: "/api/alerts",
      "ai-chat": "/api/ai-chat",
      complaints: "/api/complaints",
      operators: "/api/operators",
      stations: "/api/stations",
      stream: "/api/stream",
      "database-status": "/api/database-status"
    }
  })
}
