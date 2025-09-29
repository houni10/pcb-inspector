import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Déconnexion réussie"
    })

    // Clear the auth cookie
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0 // Expire immediately
    })

    return response

  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json(
      { 
        success: false,
        error: "Erreur lors de la déconnexion" 
      },
      { status: 500 }
    )
  }
}
