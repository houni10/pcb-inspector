import { NextResponse } from "next/server"

// Simulated AI responses based on common PCB inspection queries
const aiResponses = {
  defect_analysis: [
    "D'après les données récentes, les défauts de soudure froide représentent 35% des non-conformités. Je recommande d'ajuster la température de soudage de +5°C sur la Station B.",
    "L'analyse montre une corrélation entre l'humidité élevée (>55%) et l'augmentation des défauts de flux. Vérifiez le système de déshumidification.",
    "Les composants mal alignés sont principalement détectés en fin de shift. Cela suggère une fatigue de l'équipement ou de l'opérateur."
  ],
  performance: [
    "Le taux de rendement global est de 94.8% cette semaine, soit +2.1% par rapport au mois dernier. Excellent travail !",
    "La Station C montre des temps de traitement 15% plus longs. Une maintenance préventive pourrait améliorer les performances.",
    "Pic de productivité observé entre 10h-12h et 14h-16h. Optimisez la planification autour de ces créneaux."
  ],
  maintenance: [
    "Maintenance préventive recommandée pour la Station A : nettoyage caméra et calibrage dans 48h.",
    "Les capteurs de température montrent une dérive. Recalibrage nécessaire avant la fin de semaine.",
    "Remplacement des filtres d'air recommandé - niveau de particules en augmentation."
  ],
  quality: [
    "Tendance positive : -12% de défauts ce mois-ci. Les ajustements des paramètres optiques portent leurs fruits.",
    "Zone critique détectée : quadrant NE des PCB avec 3x plus de défauts. Vérifiez le positionnement.",
    "Conformité ISO 9001 maintenue à 99.2%. Quelques ajustements mineurs sur les seuils de tolérance."
  ]
}

async function getAIResponse(message: string): Promise<string> {
  const lowerMessage = message.toLowerCase()
  
  try {
    // Récupérer les données réelles depuis Flask
    const [statsResponse, inspectionsResponse] = await Promise.all([
      fetch("http://localhost:5000/api/stats"),
      fetch("http://localhost:5000/api/inspections")
    ])
    
    let stats = null
    let inspections = []
    
    if (statsResponse.ok) {
      stats = await statsResponse.json()
    }
    
    if (inspectionsResponse.ok) {
      const inspectionsData = await inspectionsResponse.json()
      inspections = inspectionsData.inspections || []
    }

    // Analyser les questions spécifiques avec vraies données
    if (lowerMessage.includes('plus') && (lowerMessage.includes('défaut') || lowerMessage.includes('problème'))) {
      return analyzeMostCommonDefect(inspections)
    }
    
    if (lowerMessage.includes('statistiques') || lowerMessage.includes('stats') || lowerMessage.includes('chiffres')) {
      return generateStatsResponse(stats, inspections)
    }
    
    if (lowerMessage.includes('défaut') || lowerMessage.includes('defect') || lowerMessage.includes('problème')) {
      return analyzeDefects(inspections, stats)
    }
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('rendement') || lowerMessage.includes('efficacité')) {
      return analyzePerformance(stats, inspections)
    }
    
    if (lowerMessage.includes('station') || lowerMessage.includes('opérateur')) {
      return analyzeStationsOperators(inspections)
    }
    
    if (lowerMessage.includes('qualité') || lowerMessage.includes('conformité')) {
      return analyzeQuality(stats)
    }
    
    // Réponses par défaut avec données réelles
    if (stats) {
      return `Je suis votre assistant IA PCB Inspector. Actuellement: ${stats.total || 0} inspections total, ${stats.defect_rate || 0}% de défauts. Que voulez-vous analyser ?`
    }
    
    return "Je suis votre assistant IA pour l'inspection PCB. Posez-moi des questions spécifiques sur vos données d'inspection !"
    
  } catch (error) {
    console.error("Erreur récupération données pour IA:", error)
    // Fallback vers réponses statiques
    return getStaticResponse(lowerMessage)
  }
}

function analyzeMostCommonDefect(inspections: any[]): string {
  const defectCounts: { [key: string]: number } = {}
  
  inspections.forEach(inspection => {
    try {
      let defects = []
      if (typeof inspection.defects === 'string' && inspection.defects !== 'Aucun') {
        if (inspection.defects.startsWith('[')) {
          defects = JSON.parse(inspection.defects)
        } else {
          defects = inspection.defects.split(', ').filter((d: string) => d && d !== 'Aucun')
            .map((d: string) => ({ type: d.split(' (')[0] }))
        }
      } else if (Array.isArray(inspection.defects)) {
        defects = inspection.defects
      }
      
      defects.forEach((defect: any) => {
        const type = defect.type || defect
        defectCounts[type] = (defectCounts[type] || 0) + 1
      })
    } catch (error) {
      // Ignorer les erreurs de parsing
    }
  })
  
  if (Object.keys(defectCounts).length === 0) {
    return "🎉 Excellente nouvelle ! Aucun défaut majeur détecté dans les inspections récentes. La qualité de production est optimale."
  }
  
  const sortedDefects = Object.entries(defectCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
  
  const mostCommon = sortedDefects[0]
  const total = Object.values(defectCounts).reduce((a, b) => a + b, 0)
  
  let response = `📊 **Analyse des défauts les plus fréquents :**\n\n`
  response += `🔴 **Défaut #1**: ${mostCommon[0]} (${mostCommon[1]} occurrences - ${((mostCommon[1]/total)*100).toFixed(1)}%)\n`
  
  if (sortedDefects[1]) {
    response += `🟡 **Défaut #2**: ${sortedDefects[1][0]} (${sortedDefects[1][1]} occurrences - ${((sortedDefects[1][1]/total)*100).toFixed(1)}%)\n`
  }
  
  if (sortedDefects[2]) {
    response += `🟢 **Défaut #3**: ${sortedDefects[2][0]} (${sortedDefects[2][1]} occurrences - ${((sortedDefects[2][1]/total)*100).toFixed(1)}%)\n`
  }
  
  response += `\n💡 **Recommandation**: Concentrez-vous sur la résolution de "${mostCommon[0]}" pour améliorer la qualité globale.`
  
  return response
}

function generateStatsResponse(stats: any, inspections: any[]): string {
  if (!stats) {
    return "❌ Impossible d'accéder aux statistiques actuellement. Vérifiez la connexion au backend."
  }
  
  const response = `📈 **Statistiques PCB Inspector :**

🔢 **Production :**
   • Total inspections: ${stats.total || 0}
   • Conformes: ${stats.passed || 0} (${stats.total ? ((stats.passed/stats.total)*100).toFixed(1) : 0}%)
   • Non conformes: ${stats.failed || 0} (${stats.defect_rate?.toFixed(1) || 0}%)

⚡ **Performance :**
   • Temps moyen: ${stats.avgProcessingTime?.toFixed(1) || 'N/A'}s
   • Efficacité: ${stats.efficiency?.toFixed(1) || 'N/A'}%
   • Uptime: ${stats.uptime?.toFixed(1) || 'N/A'}%

📊 **Tendance :** ${stats.defect_rate < 5 ? '🟢 Excellent' : stats.defect_rate < 10 ? '🟡 Correct' : '🔴 À améliorer'}
`
  
  return response
}

function analyzeDefects(inspections: any[], stats: any): string {
  const defectCount = stats?.failed || 0
  const total = stats?.total || 0
  const rate = stats?.defect_rate || 0
  
  if (rate < 2) {
    return `🎉 Excellente qualité ! Taux de défauts très bas (${rate.toFixed(1)}%). La production fonctionne de manière optimale.`
  } else if (rate < 5) {
    return `✅ Qualité correcte avec ${rate.toFixed(1)}% de défauts sur ${total} inspections. Surveillez les tendances.`
  } else if (rate < 10) {
    return `⚠️ Taux de défauts modéré (${rate.toFixed(1)}%). ${defectCount} PCB non conformes sur ${total}. Recommande une analyse approfondie des causes.`
  } else {
    return `🚨 Taux de défauts élevé (${rate.toFixed(1)}%) ! ${defectCount} échecs sur ${total} inspections. Action corrective urgente requise.`
  }
}

function analyzePerformance(stats: any, inspections: any[]): string {
  if (!stats) return "Données de performance non disponibles."
  
  const efficiency = stats.efficiency || 0
  const uptime = stats.uptime || 0
  const avgTime = stats.avgProcessingTime || 0
  
  return `⚡ **Performance du système :**

🎯 **Efficacité globale**: ${efficiency.toFixed(1)}% ${efficiency > 95 ? '🟢 Excellent' : efficiency > 90 ? '🟡 Bon' : '🔴 À améliorer'}
⏱️ **Temps moyen de traitement**: ${avgTime.toFixed(1)}s ${avgTime < 2 ? '🟢 Rapide' : avgTime < 3 ? '🟡 Normal' : '🔴 Lent'}
🔧 **Uptime système**: ${uptime.toFixed(1)}% ${uptime > 98 ? '🟢 Excellent' : uptime > 95 ? '🟡 Bon' : '🔴 Problématique'}

${efficiency > 95 ? '✨ Performance excellente ! Continuez sur cette lancée.' : '💡 Des améliorations sont possibles pour optimiser la performance.'}`
}

function analyzeStationsOperators(inspections: any[]): string {
  const stationStats: { [key: string]: { total: number, failed: number } } = {}
  const operatorStats: { [key: string]: { total: number, failed: number } } = {}
  
  inspections.forEach(inspection => {
    const station = inspection.station || 'Inconnue'
    const operator = inspection.operator || 'Inconnu'
    const failed = inspection.status === 'failed'
    
    if (!stationStats[station]) stationStats[station] = { total: 0, failed: 0 }
    if (!operatorStats[operator]) operatorStats[operator] = { total: 0, failed: 0 }
    
    stationStats[station].total++
    operatorStats[operator].total++
    
    if (failed) {
      stationStats[station].failed++
      operatorStats[operator].failed++
    }
  })
  
  const bestStation = Object.entries(stationStats)
    .sort(([,a], [,b]) => (a.failed/a.total) - (b.failed/b.total))[0]
  
  const worstStation = Object.entries(stationStats)
    .sort(([,a], [,b]) => (b.failed/b.total) - (a.failed/a.total))[0]
  
  if (!bestStation) {
    return "Aucune donnée de station disponible pour l'analyse."
  }
  
  return `🏭 **Analyse des Stations :**

🟢 **Meilleure station**: ${bestStation[0]} 
   • ${bestStation[1].total} inspections
   • ${((bestStation[1].failed/bestStation[1].total)*100).toFixed(1)}% de défauts

${worstStation && worstStation[0] !== bestStation[0] ? 
`🔴 **Station à surveiller**: ${worstStation[0]}
   • ${worstStation[1].total} inspections  
   • ${((worstStation[1].failed/worstStation[1].total)*100).toFixed(1)}% de défauts` : ''}

👥 **Opérateurs actifs**: ${Object.keys(operatorStats).length}
📊 **Total stations**: ${Object.keys(stationStats).length}`
}

function analyzeQuality(stats: any): string {
  if (!stats) return "Données de qualité non disponibles."
  
  const quality = 100 - (stats.defect_rate || 0)
  
  return `🎯 **Analyse Qualité :**

📊 **Taux de conformité**: ${quality.toFixed(1)}%
🔍 **Inspections réalisées**: ${stats.total || 0}
❌ **Défauts détectés**: ${stats.failed || 0}

${quality > 98 ? '🏆 Qualité exceptionnelle ! Félicitations à l\'équipe.' :
  quality > 95 ? '✅ Très bonne qualité. Maintenez ce niveau.' :
  quality > 90 ? '⚠️ Qualité acceptable mais améliorable.' :
  '🚨 Qualité insuffisante. Action corrective nécessaire.'}`
}

function getStaticResponse(lowerMessage: string): string {
  if (lowerMessage.includes('défaut') || lowerMessage.includes('problème')) {
    return aiResponses.defect_analysis[Math.floor(Math.random() * aiResponses.defect_analysis.length)]
  }
  
  if (lowerMessage.includes('performance')) {
    return aiResponses.performance[Math.floor(Math.random() * aiResponses.performance.length)]
  }
  
  if (lowerMessage.includes('maintenance')) {
    return aiResponses.maintenance[Math.floor(Math.random() * aiResponses.maintenance.length)]
  }
  
  if (lowerMessage.includes('qualité')) {
    return aiResponses.quality[Math.floor(Math.random() * aiResponses.quality.length)]
  }
  
  return "Je suis votre assistant IA pour l'inspection PCB. Posez-moi des questions sur les défauts, la performance, la maintenance ou la qualité."
}

export async function POST(request: Request) {
  try {
    const { message, conversationId } = await request.json()
    
    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      )
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000))
    
    const response = await getAIResponse(message)
    
    return NextResponse.json({
      success: true,
      response: response, // Return string directly, not object
      suggestions: [
        "Analyser les défauts récents",
        "Voir les tendances de qualité",
        "Recommandations maintenance"
      ],
      metadata: {
        confidence: 0.85 + Math.random() * 0.15,
        processingTime: Math.round((1000 + Math.random() * 2000) * 100) / 100,
        model: "PCB-Inspector-AI-v2.1"
      }
    })
  } catch (error) {
    console.error("Error in AI chat:", error)
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Return chat history or available commands
    return NextResponse.json({
      available_topics: [
        "Analyse des défauts",
        "Performance et rendement", 
        "Maintenance préventive",
        "Contrôle qualité",
        "Statistiques de production",
        "Optimisation des processus"
      ],
      capabilities: [
        "Analyse des tendances de défauts",
        "Recommandations de maintenance",
        "Optimisation des paramètres",
        "Prédiction des pannes",
        "Analyse de performance",
        "Conformité aux normes"
      ]
    })
  } catch (error) {
    console.error("Error fetching AI capabilities:", error)
    return NextResponse.json(
      { error: "Failed to fetch AI capabilities" },
      { status: 500 }
    )
  }
}
