import { NextResponse } from "next/server"
import { generatedReports } from "../../route"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const reportId = parseInt(params.id)
    const report = generatedReports.find(r => r.id === reportId)
    
    if (!report) {
      return NextResponse.json(
        { error: "Rapport non trouvé" },
        { status: 404 }
      )
    }
    
    // Générer le contenu du rapport selon le format
    let content: string
    let filename: string
    let contentType: string
    
    if (report.format === "PDF") {
      content = generatePDFContent(report)
      filename = `${report.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
      contentType = "application/pdf"
    } else if (report.format === "Excel") {
      content = generateExcelContent(report)
      filename = `${report.name.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`
      contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    } else {
      content = generateCSVContent(report)
      filename = `${report.name.replace(/[^a-zA-Z0-9]/g, '_')}.csv`
      contentType = "text/csv"
    }
    
    // Créer la réponse avec le fichier
    const response = new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': content.length.toString()
      }
    })
    
    return response
    
  } catch (error) {
    console.error("Error downloading report:", error)
    return NextResponse.json(
      { error: "Failed to download report" },
      { status: 500 }
    )
  }
}

function generatePDFContent(report: any): string {
  // Simuler un contenu PDF (en réalité, vous utiliseriez une bibliothèque comme jsPDF)
  const content = `
PCB INSPECTOR - ${report.name.toUpperCase()}
${'='.repeat(50)}

Rapport généré le: ${new Date(report.generatedAt).toLocaleString('fr-FR')}
Type: ${report.type}
Période: ${report.period}

RÉSUMÉ EXÉCUTIF:
${'-'.repeat(20)}
${report.data ? JSON.stringify(report.data, null, 2) : 'Données non disponibles'}

RECOMMANDATIONS:
${'-'.repeat(20)}
- Surveillance continue de la qualité
- Optimisation des processus défaillants
- Formation des opérateurs sur les bonnes pratiques

---
Généré automatiquement par PCB Inspector Dashboard v3.0.0
`
  
  return content
}

function generateExcelContent(report: any): string {
  // Simuler un contenu Excel CSV
  const content = `
"PCB Inspector","${report.name}"
"Date de génération","${new Date(report.generatedAt).toLocaleString('fr-FR')}"
"Type","${report.type}"
"Période","${report.period}"
""
"Données:"
"Métrique","Valeur"
${report.data ? Object.entries(report.data).map(([key, value]) => 
  `"${key}","${typeof value === 'object' ? JSON.stringify(value) : value}"`
).join('\n') : '"Aucune donnée","N/A"'}
`
  
  return content
}

function generateCSVContent(report: any): string {
  const content = `PCB Inspector - ${report.name}
Date de génération,${new Date(report.generatedAt).toLocaleString('fr-FR')}
Type,${report.type}
Période,${report.period}

Données du rapport:
${report.data ? Object.entries(report.data).map(([key, value]) => 
  `${key},${typeof value === 'object' ? JSON.stringify(value) : value}`
).join('\n') : 'Aucune donnée,N/A'}
`
  
  return content
}
