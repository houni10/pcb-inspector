import { NextResponse } from "next/server"

// Store stations in memory (replace with MySQL later)
let stations = [
  { id: 1, name: "Station A", line: "line-1" },
  { id: 2, name: "Station B", line: "line-1" },
  { id: 3, name: "Station C", line: "line-2" },
  { id: 4, name: "Station D", line: "line-2" }
]

export async function GET() {
  try {
    return NextResponse.json(stations)
  } catch (error) {
    console.error("Error fetching stations:", error)
    return NextResponse.json(
      { error: "Failed to fetch stations" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { name, line } = await request.json()
    
    if (!name || !line) {
      return NextResponse.json(
        { error: "Name and line are required" },
        { status: 400 }
      )
    }
    
    const newStation = {
      id: stations.length + 1,
      name,
      line
    }
    
    stations.push(newStation)
    
    return NextResponse.json({
      success: true,
      station: newStation
    })
  } catch (error) {
    console.error("Error creating station:", error)
    return NextResponse.json(
      { error: "Failed to create station" },
      { status: 500 }
    )
  }
}
