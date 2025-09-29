import { NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

export async function GET(request: Request, { params }: { params: { filename: string } }) {
  try {
    const filename = params.filename
    const filepath = path.join(process.cwd(), 'uploads', 'reports', filename)
    
    if (!existsSync(filepath)) {
      return NextResponse.json(
        { error: "Fichier non trouvé" },
        { status: 404 }
      )
    }
    
    // Lire le fichier
    const fileBuffer = await readFile(filepath)
    
    // Déterminer le type de contenu
    const extension = path.extname(filename).toLowerCase()
    let contentType = "application/octet-stream"
    
    switch (extension) {
      case '.pdf':
        contentType = "application/pdf"
        break
      case '.doc':
        contentType = "application/msword"
        break
      case '.docx':
        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        break
      case '.xls':
        contentType = "application/vnd.ms-excel"
        break
      case '.xlsx':
        contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        break
    }
    
    // Extraire le nom original du fichier (après le timestamp)
    const originalName = filename.split('_').slice(1).join('_')
    
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${originalName}"`,
        'Content-Length': fileBuffer.length.toString()
      }
    })
    
  } catch (error) {
    console.error("Error downloading file:", error)
    return NextResponse.json(
      { error: "Erreur lors du téléchargement du fichier" },
      { status: 500 }
    )
  }
}
