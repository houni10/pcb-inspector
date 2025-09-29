import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

// Import the reports array to add uploaded files
let { generatedReports } = require("../route")

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const name = formData.get("name") as string
    
    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      )
    }

    // Vérifier le type de fichier
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Type de fichier non supporté. Formats acceptés: PDF, Word, Excel" },
        { status: 400 }
      )
    }

    // Créer le dossier uploads s'il n'existe pas
    const uploadsDir = path.join(process.cwd(), 'uploads', 'reports')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Générer un nom de fichier unique
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const extension = path.extname(file.name)
    const filename = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filepath = path.join(uploadsDir, filename)

    // Sauvegarder le fichier
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Déterminer le type de rapport
    let reportType = "imported"
    const fileName = file.name.toLowerCase()
    if (fileName.includes("qualit") || fileName.includes("quality")) {
      reportType = "qualite"
    } else if (fileName.includes("défaut") || fileName.includes("defect")) {
      reportType = "defauts"
    } else if (fileName.includes("performance") || fileName.includes("station")) {
      reportType = "performance"
    }

    // Déterminer le format
    const format = extension.toUpperCase().replace('.', '')

    // Ajouter à la liste des rapports
    const newReport = {
      id: Date.now(), // ID unique basé sur timestamp
      name: name || file.name,
      type: reportType,
      period: "personnalisé",
      generatedAt: new Date().toISOString(),
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      format: format,
      status: "ready",
      downloadUrl: `/api/reports/download-file/${filename}`,
      isImported: true,
      originalName: file.name,
      filePath: filepath
    }

    // Ajouter en tête de liste
    if (!Array.isArray(generatedReports)) {
      generatedReports = []
    }
    generatedReports.unshift(newReport)

    return NextResponse.json({
      success: true,
      message: "Fichier importé avec succès",
      report: newReport
    })

  } catch (error) {
    console.error("Error uploading file:", error)
    return NextResponse.json(
      { 
        error: "Erreur lors de l'upload du fichier",
        details: error instanceof Error ? error.message : "Erreur inconnue"
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "API d'upload de rapports",
    supportedFormats: [
      "PDF (.pdf)",
      "Word (.doc, .docx)", 
      "Excel (.xls, .xlsx)"
    ],
    maxSize: "10 MB",
    usage: "POST /api/reports/upload avec FormData contenant le fichier"
  })
}
