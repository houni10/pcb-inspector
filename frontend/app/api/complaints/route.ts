import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

// Configuration email - Remplacez par vos vraies informations SMTP
const emailConfig = {
  service: "gmail", // ou votre service SMTP
  auth: {
    user: process.env.EMAIL_USER || "henirebhi00@gmail.com", // Votre email
    pass: process.env.EMAIL_PASS || "rfsd wbws vhaq nqfq" // Mot de passe d'application Gmail
  }
}

const transporter = nodemailer.createTransport(emailConfig)

export async function POST(request: Request) {
  try {
    const { pcbId, defects, operator, station, description, priority, category } = await request.json()

    const complaintData = {
      pcbId,
      defects,
      operator,
      station,
      description,
      priority,
      category,
      timestamp: new Date().toISOString(),
    }

    console.log(`📧 Réclamation envoyée pour PCB ${pcbId}:`, complaintData)

    // Préparer l'email
    const priorityEmoji = {
      low: "🟢",
      medium: "🟡", 
      high: "🔴",
      critical: "🚨"
    }

    const categoryLabel = {
      defect: "Défaut détection",
      quality: "Problème qualité",
      equipment: "Équipement",
      process: "Processus"
    }

    const emailSubject = `[PCB Inspector] Réclamation ${priorityEmoji[priority as keyof typeof priorityEmoji]} - PCB ${pcbId}`
    
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: linear-gradient(135deg, #1e3a8a, #3b82f6); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { padding: 20px; background: #f8fafc; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
          .info-item { background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; }
          .priority-high { border-left-color: #ef4444; }
          .priority-critical { border-left-color: #dc2626; background: #fef2f2; }
          .priority-medium { border-left-color: #f59e0b; }
          .priority-low { border-left-color: #10b981; }
          .description { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { background: #e2e8f0; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
          .label { font-weight: bold; color: #475569; }
          .value { color: #1e293b; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🔍 Réclamation PCB Inspector</h1>
          <p>Nouvelle réclamation signalée dans le système</p>
        </div>
        
        <div class="content">
          <div class="info-grid">
            <div class="info-item priority-${priority}">
              <div class="label">PCB ID</div>
              <div class="value">${pcbId}</div>
            </div>
            <div class="info-item">
              <div class="label">Station</div>
              <div class="value">${station}</div>
            </div>
            <div class="info-item">
              <div class="label">Opérateur</div>
              <div class="value">${operator}</div>
            </div>
            <div class="info-item">
              <div class="label">Priorité</div>
              <div class="value">${priorityEmoji[priority as keyof typeof priorityEmoji]} ${priority.toUpperCase()}</div>
            </div>
            <div class="info-item">
              <div class="label">Catégorie</div>
              <div class="value">${categoryLabel[category as keyof typeof categoryLabel] || category}</div>
            </div>
            <div class="info-item">
              <div class="label">Défauts détectés</div>
              <div class="value">${defects || 'Aucun'}</div>
            </div>
          </div>

          <div class="description">
            <div class="label">Description détaillée:</div>
            <div class="value" style="margin-top: 10px; white-space: pre-wrap;">${description}</div>
          </div>

          <div class="info-item">
            <div class="label">Horodatage</div>
            <div class="value">${new Date(complaintData.timestamp).toLocaleString('fr-FR')}</div>
          </div>
        </div>

        <div class="footer">
          <p>📧 Email généré automatiquement par PCB Inspector Dashboard v3.0.0</p>
          <p>⚡ Système de monitoring de qualité PCB en temps réel</p>
        </div>
      </body>
      </html>
    `

    const emailText = `
PCB INSPECTOR - RÉCLAMATION

PCB ID: ${pcbId}
Station: ${station}
Opérateur: ${operator}
Priorité: ${priority.toUpperCase()}
Catégorie: ${categoryLabel[category as keyof typeof categoryLabel] || category}
Défauts: ${defects || 'Aucun'}

Description:
${description}

Horodatage: ${new Date(complaintData.timestamp).toLocaleString('fr-FR')}

---
Email généré automatiquement par PCB Inspector Dashboard
    `

    // Tenter d'envoyer l'email
    try {
      await transporter.sendMail({
        from: `"PCB Inspector" <${emailConfig.auth.user}>`,
        to: "henirebhi00@gmail.com",
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      })

      console.log("✅ Email envoyé avec succès à henirebhi00@gmail.com")
      
      return NextResponse.json({
        success: true,
        message: "Réclamation envoyée avec succès à henirebhi00@gmail.com",
      })

    } catch (emailError) {
      console.error("❌ Erreur envoi email:", emailError)
      
      // Même si l'email échoue, on peut sauvegarder la réclamation
      return NextResponse.json({
        success: true,
        message: "Réclamation enregistrée (email non configuré)",
        warning: "Configuration email requise pour l'envoi automatique"
      })
    }

  } catch (error) {
    console.error("Erreur traitement réclamation:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Erreur lors du traitement de la réclamation",
      },
      { status: 500 },
    )
  }
}
