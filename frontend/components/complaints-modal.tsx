"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Mail, AlertTriangle, Send } from "lucide-react"

interface ComplaintsModalProps {
  isOpen: boolean
  onClose: () => void
  inspection?: any
}

export function ComplaintsModal({ isOpen, onClose, inspection }: ComplaintsModalProps) {
  const [formData, setFormData] = useState({
    description: "",
    priority: "medium",
    category: "defect",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pcbId: inspection?.id,
          defects: inspection?.defects,
          operator: inspection?.operator,
          station: inspection?.station,
          ...formData,
        }),
      })

      if (response.ok) {
        setSubmitted(true)
        setTimeout(() => {
          onClose()
          setSubmitted(false)
          setFormData({ description: "", priority: "medium", category: "defect" })
        }, 2000)
      }
    } catch (error) {
      console.error("Erreur envoi réclamation:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-green-600 mb-2">Réclamation envoyée !</h3>
            <p className="text-sm text-muted-foreground">Votre réclamation a été envoyée à henirebhi00@gmail.com</p>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Signaler un Défaut
          </DialogTitle>
        </DialogHeader>

        {inspection && (
          <div className="bg-muted/50 p-4 rounded-lg mb-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <strong>PCB ID:</strong> {inspection.id}
              </div>
              <div>
                <strong>Station:</strong> {inspection.station}
              </div>
              <div>
                <strong>Opérateur:</strong> {inspection.operator}
              </div>
              <div>
                <strong>Défauts:</strong>
                {(() => {
                  try {
                    const defects = typeof inspection.defects === 'string' 
                      ? JSON.parse(inspection.defects) 
                      : inspection.defects;
                    
                    const defectsText = Array.isArray(defects) && defects.length > 0
                      ? defects.map(defect => defect.type || defect).join(', ')
                      : 'Aucun';
                    
                    return (
                      <Badge variant={defectsText === "Aucun" ? "default" : "destructive"} className="ml-1">
                        {defectsText}
                      </Badge>
                    );
                  } catch (error) {
                    const defectsText = inspection.defects || 'Aucun';
                    return (
                      <Badge variant={defectsText === "Aucun" ? "default" : "destructive"} className="ml-1">
                        {defectsText}
                      </Badge>
                    );
                  }
                })()}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Priorité</label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🟢 Faible</SelectItem>
                  <SelectItem value="medium">🟡 Moyenne</SelectItem>
                  <SelectItem value="high">🔴 Élevée</SelectItem>
                  <SelectItem value="critical">🚨 Critique</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Catégorie</label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="defect">Défaut détection</SelectItem>
                  <SelectItem value="quality">Problème qualité</SelectItem>
                  <SelectItem value="equipment">Équipement</SelectItem>
                  <SelectItem value="process">Processus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Description détaillée</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Décrivez le problème rencontré, les circonstances, et les actions correctives suggérées..."
              rows={4}
              required
            />
          </div>

          <div className="bg-blue-50 p-3 rounded-lg text-sm">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <Mail className="w-4 h-4" />
              <strong>Destinataire:</strong>
            </div>
            <p className="text-blue-600">henirebhi00@gmail.com</p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Envoi...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
