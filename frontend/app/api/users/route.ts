import { NextResponse } from "next/server"

// Sample users for management (replace with MySQL later)
let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@pcb-inspector.com",
    role: "administrator",
    permissions: ["read", "write", "admin"],
    createdAt: new Date('2024-01-01').toISOString(),
    lastLogin: new Date().toISOString(),
    active: true
  },
  {
    id: 2,
    username: "operator1", 
    email: "operator1@pcb-inspector.com",
    role: "operator",
    permissions: ["read", "write"],
    createdAt: new Date('2024-01-15').toISOString(),
    lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
    active: true
  },
  {
    id: 3,
    username: "inspector",
    email: "inspector@pcb-inspector.com", 
    role: "inspector",
    permissions: ["read"],
    createdAt: new Date('2024-02-01').toISOString(),
    lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    active: true
  },
  {
    id: 4,
    username: "maintenance",
    email: "maintenance@pcb-inspector.com",
    role: "maintenance", 
    permissions: ["read", "write", "maintenance"],
    createdAt: new Date('2024-02-15').toISOString(),
    lastLogin: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6h ago
    active: true
  }
]

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const role = url.searchParams.get('role')
    const active = url.searchParams.get('active')
    
    let filteredUsers = [...users]
    
    if (role) {
      filteredUsers = filteredUsers.filter(user => user.role === role)
    }
    
    if (active !== null) {
      const isActive = active === 'true'
      filteredUsers = filteredUsers.filter(user => user.active === isActive)
    }

    // Remove sensitive data
    const safeUsers = filteredUsers.map(({ ...user }) => user)

    return NextResponse.json({
      users: safeUsers,
      total: filteredUsers.length,
      roles: ["administrator", "operator", "inspector", "maintenance"]
    })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, email, role, permissions, password } = body

    if (!username || !email || !role || !password) {
      return NextResponse.json(
        { error: "Username, email, role and password are required" },
        { status: 400 }
      )
    }

    // Check if username already exists
    if (users.find(u => u.username === username)) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      )
    }

    const newUser = {
      id: Math.max(...users.map(u => u.id)) + 1,
      username,
      email,
      role,
      permissions: permissions || ["read"],
      createdAt: new Date().toISOString(),
      lastLogin: null,
      active: true
    }

    users.push(newUser)

    return NextResponse.json({
      success: true,
      user: newUser
    })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, username, email, role, permissions, active } = body

    const userIndex = users.findIndex(u => u.id === id)
    
    if (userIndex === -1) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Update user fields
    if (username) users[userIndex].username = username
    if (email) users[userIndex].email = email  
    if (role) users[userIndex].role = role
    if (permissions) users[userIndex].permissions = permissions
    if (active !== undefined) users[userIndex].active = active

    return NextResponse.json({
      success: true,
      user: users[userIndex]
    })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url)
    const userId = parseInt(url.searchParams.get('id') || '0')

    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const deletedUser = users.splice(userIndex, 1)[0]

    return NextResponse.json({
      success: true,
      message: `User ${deletedUser.username} deleted`
    })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    )
  }
}
