import { NextResponse } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode("pcb-inspector-secret-key-2024")

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                 request.headers.get('Cookie')?.split('auth-token=')[1]?.split(';')[0]

    if (!token) {
      return NextResponse.json(
        { 
          success: false,
          error: "Token manquant" 
        },
        { status: 401 }
      )
    }

    // Verify JWT token
    const { payload } = await jwtVerify(token, JWT_SECRET)

    return NextResponse.json({
      success: true,
      valid: true,
      user: {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        permissions: payload.permissions
      },
      expiresAt: new Date(payload.exp! * 1000).toISOString()
    })

  } catch (error) {
    console.error("Token verification error:", error)
    return NextResponse.json(
      { 
        success: false,
        valid: false,
        error: "Token invalide ou expiré" 
      },
      { status: 401 }
    )
  }
}

export async function POST(request: Request) {
  // Same as GET but for POST requests
  return GET(request)
}
