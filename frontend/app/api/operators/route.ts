import { NextResponse } from "next/server"

// Store operators in memory (replace with MySQL later)
let operators = [
  { id: 1, name: "Jean D.", shift: "matin" },
  { id: 2, name: "Marie L.", shift: "après-midi" },
  { id: 3, name: "Pierre M.", shift: "nuit" },
  { id: 4, name: "Sophie R.", shift: "matin" },
  { id: 5, name: "Lucas B.", shift: "après-midi" }
]

export async function GET() {
  try {
    return NextResponse.json(operators)
  } catch (error) {
    console.error("Error fetching operators:", error)
    return NextResponse.json(
      { error: "Failed to fetch operators" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { name, shift } = await request.json()
    
    if (!name || !shift) {
      return NextResponse.json(
        { error: "Name and shift are required" },
        { status: 400 }
      )
    }
    
    const newOperator = {
      id: operators.length + 1,
      name,
      shift
    }
    
    operators.push(newOperator)
    
    return NextResponse.json({
      success: true,
      operator: newOperator
    })
  } catch (error) {
    console.error("Error creating operator:", error)
    return NextResponse.json(
      { error: "Failed to create operator" },
      { status: 500 }
    )
  }
}
