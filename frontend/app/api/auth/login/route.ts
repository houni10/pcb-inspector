import { NextResponse } from "next/server"
import { SignJWT } from "jose"

// Sample users (replace with MySQL later)
const users = [
  {
    id: 1,
    username: "admin",
    password: "admin123", // In production, use hashed passwords
    email: "admin@pcb-inspector.com",
    role: "administrator",
    permissions: ["read", "write", "admin"]
  },
  {
    id: 2,
    username: "operator1",
    password: "op123",
    email: "operator1@pcb-inspector.com", 
    role: "operator",
    permissions: ["read", "write"]
  },
  {
    id: 3,
    username: "inspector",
    password: "inspect123",
    email: "inspector@pcb-inspector.com",
    role: "inspector", 
    permissions: ["read"]
  },
  {
    id: 4,
    username: "maintenance",
    password: "maint123",
    email: "maintenance@pcb-inspector.com",
    role: "maintenance",
    permissions: ["read", "write", "maintenance"]
  }
]

const JWT_SECRET = new TextEncoder().encode("pcb-inspector-secret-key-2024")

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { 
          success: false,
          error: "Nom d'utilisateur et mot de passe requis" 
        },
        { status: 400 }
      )
    }

    // Find user
    const user = users.find(u => u.username === username && u.password === password)

    if (!user) {
      return NextResponse.json(
        { 
          success: false,
          error: "Identifiants invalides" 
        },
        { status: 401 }
      )
    }

    // Create JWT token
    const token = await new SignJWT({
      userId: user.id,
      username: user.username,
      role: user.role,
      permissions: user.permissions
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('24h')
      .setIssuedAt()
      .sign(JWT_SECRET)

    // Remove password from response
    const { password: _, ...userInfo } = user

    const response = NextResponse.json({
      success: true,
      message: "Connexion réussie",
      user: userInfo,
      token,
      expiresIn: "24h"
    })

    // Set HTTP-only cookie for additional security
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    })

    return response

  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { 
        success: false,
        error: "Erreur lors de la connexion" 
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "PCB Inspector Login API",
    endpoints: {
      login: "POST /api/auth/login",
      logout: "POST /api/auth/logout",
      verify: "GET /api/auth/verify"
    },
    sampleUsers: users.map(u => ({
      username: u.username,
      role: u.role,
      // Don't expose passwords
      note: "Contact admin for password"
    }))
  })
}
