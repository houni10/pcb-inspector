import { NextResponse } from "next/server"

// Store inspection results in memory
let inspectionResults: any[] = []

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const result = {
      id: `RESULT-${Date.now()}`,
      pcbId: body.pcbId,
      timestamp: new Date().toISOString(),
      status: body.status || "En cours",
      operator: body.operator,
      station: body.station,
      processingTime: body.processingTime,
      confidence: body.confidence,
      defects: body.defects || [],
      images: body.images || [],
      metadata: {
        temperature: body.temperature,
        humidity: body.humidity,
        version: "v2.1.0",
        algorithm: "CNN-DeepInspect"
      }
    }
    
    inspectionResults.unshift(result)
    
    // Keep only last 500 results
    if (inspectionResults.length > 500) {
      inspectionResults = inspectionResults.slice(0, 500)
    }
    
    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    console.error("Error saving inspection result:", error)
    return NextResponse.json(
      { error: "Failed to save inspection result" },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const pcbId = url.searchParams.get('pcbId')
    const status = url.searchParams.get('status')
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    let filteredResults = [...inspectionResults]
    
    if (pcbId) {
      filteredResults = filteredResults.filter(result => result.pcbId === pcbId)
    }
    
    if (status) {
      filteredResults = filteredResults.filter(result => result.status === status)
    }
    
    const paginatedResults = filteredResults.slice(offset, offset + limit)
    
    return NextResponse.json({
      results: paginatedResults,
      total: filteredResults.length,
      limit,
      offset
    })
  } catch (error) {
    console.error("Error fetching inspection results:", error)
    return NextResponse.json(
      { error: "Failed to fetch inspection results" },
      { status: 500 }
    )
  }
}

export async function GET_BY_ID(request: Request, { params }: { params: { id: string } }) {
  try {
    const result = inspectionResults.find(r => r.id === params.id)
    
    if (!result) {
      return NextResponse.json(
        { error: "Inspection result not found" },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    console.error("Error fetching inspection result:", error)
    return NextResponse.json(
      { error: "Failed to fetch inspection result" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, status, notes, reviewedBy } = body
    
    const resultIndex = inspectionResults.findIndex(result => result.id === id)
    
    if (resultIndex === -1) {
      return NextResponse.json(
        { error: "Inspection result not found" },
        { status: 404 }
      )
    }
    
    // Update result
    if (status) inspectionResults[resultIndex].status = status
    if (notes) inspectionResults[resultIndex].notes = notes
    if (reviewedBy) inspectionResults[resultIndex].reviewedBy = reviewedBy
    
    inspectionResults[resultIndex].updatedAt = new Date().toISOString()
    
    return NextResponse.json({
      success: true,
      result: inspectionResults[resultIndex]
    })
  } catch (error) {
    console.error("Error updating inspection result:", error)
    return NextResponse.json(
      { error: "Failed to update inspection result" },
      { status: 500 }
    )
  }
}
