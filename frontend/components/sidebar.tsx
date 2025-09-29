"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Home,
  Bot,
  Bell,
  AlertTriangle,
  FileText,
  Wrench,
  Users,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

interface SidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "assistant", label: "Assistant IA", icon: Bot },
  { id: "alertes", label: "Alertes", icon: Bell, badge: 3 },
  { id: "reclamations", label: "Réclamations", icon: AlertTriangle, badge: 2 },
  { id: "rapports", label: "Rapports", icon: FileText },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "utilisateurs", label: "Utilisateurs", icon: Users },
  { id: "parametres", label: "Paramètres", icon: Settings },
]

export default function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div
      className={cn(
        "relative h-screen bg-slate-900/95 backdrop-blur-xl border-r border-slate-700/50 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="sm"
        className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full bg-slate-800 border border-slate-600 hover:bg-slate-700"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </Button>

      {/* Logo and Branding */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-white truncate">PCB Inspector</h1>
              <p className="text-sm text-slate-400 truncate">Eleonetech</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="p-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id

          return (
            <Button
              key={item.id}
              variant={isActive ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start text-left h-11 transition-all duration-200",
                isActive
                  ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/50",
                isCollapsed && "justify-center px-2",
              )}
              onClick={() => onSectionChange(item.id)}
            >
              <Icon className={cn("h-5 w-5 flex-shrink-0", !isCollapsed && "mr-3")} />
              {!isCollapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <Badge className="ml-auto bg-red-600 text-white border-red-500 text-xs font-medium">
                      {item.badge}
                    </Badge>
                  )}
                </>
              )}
            </Button>
          )
        })}
      </nav>

      {/* Status Indicator */}
      {!isCollapsed && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-300">Système actif</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">Dernière sync: il y a 2s</div>
          </div>
        </div>
      )}
    </div>
  )
}
