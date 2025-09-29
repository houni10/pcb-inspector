"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle } from "lucide-react"

interface Inspection {
  id: number
  pcb_id: string
  status: string
  defects: string | any[] // Can be JSON string or parsed array
  operator: string
  station: string
  timestamp: string
}

interface InspectionsTableProps {
  inspections: Inspection[]
  isLive: boolean
  onComplaintClick: (inspection: Inspection) => void
}

export default function InspectionsTable({ inspections, isLive, onComplaintClick }: InspectionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredInspections = inspections.filter((inspection) => {
    const defectsText = (() => {
      try {
        const defects = typeof inspection.defects === 'string' 
          ? JSON.parse(inspection.defects) 
          : inspection.defects;
        
        if (Array.isArray(defects) && defects.length > 0) {
          return defects.map(defect => defect.type || defect).join(', ');
        }
        return '';
      } catch (error) {
        return String(inspection.defects || '');
      }
    })();

    const matchesSearch =
      String(inspection.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inspection.operator || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      defectsText.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>📋 Dernières inspections</CardTitle>
        <Input
          placeholder="Rechercher par ID, opérateur ou défaut..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mt-2"
        />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>PCB ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Défauts</TableHead>
              <TableHead>Opérateur</TableHead>
              <TableHead>Station</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInspections.length > 0 ? (
              filteredInspections.map((inspection) => (
                <TableRow key={inspection.id}>
                  <TableCell>{inspection.id}</TableCell>
                  <TableCell>{inspection.pcb_id}</TableCell>
                  <TableCell
                    className={
                      inspection.status === "passed"
                        ? "text-green-600 font-bold"
                        : "text-red-600 font-bold"
                    }
                  >
                    {inspection.status}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      try {
                        const defects = typeof inspection.defects === 'string' 
                          ? JSON.parse(inspection.defects) 
                          : inspection.defects;
                        
                        if (Array.isArray(defects) && defects.length > 0) {
                          return defects.map(defect => defect.type || defect).join(', ');
                        }
                        return 'Aucun';
                      } catch (error) {
                        return inspection.defects || 'Aucun';
                      }
                    })()}
                  </TableCell>
                  <TableCell>{inspection.operator}</TableCell>
                  <TableCell>{inspection.station}</TableCell>
                  <TableCell>
                    {new Date(inspection.timestamp).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onComplaintClick(inspection)}
                      className="text-orange-600 border-orange-300 hover:bg-orange-50"
                    >
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Réclamation
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  ❌ Aucune inspection trouvée
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
