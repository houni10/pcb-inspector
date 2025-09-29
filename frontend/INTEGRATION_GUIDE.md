# 🔗 Guide d'Intégration PCB Inspector

## Architecture Complète

```
Desktop App (PyQt6) ➜ Flask Backend ➜ Next.js Dashboard
     🖥️                    🌐              📊
```

## 🚀 Démarrage Rapide

### 1. **Démarrer XAMPP/MySQL**
```bash
# Démarrer XAMPP
# - Apache: ON
# - MySQL: ON
# Vérifier: http://localhost/phpmyadmin
```

### 2. **Démarrer le Backend Flask**
```bash
cd "c:/Users/henir/Downloads/pcb-inspector-dashboard (1)"
python flask_backend_fixed.py
```
✅ **Vérification:** http://localhost:5000 - doit afficher l'API info

### 3. **Démarrer le Dashboard Next.js**
```bash
cd "c:/Users/henir/Downloads/pcb-inspector-dashboard (1)"
npm run dev
```
✅ **Vérification:** http://localhost:3000 - doit afficher le dashboard

### 4. **Lancer l'App Desktop**
```bash
python pcba_autosend_fixed.py
```

## 🔄 Flux de Données

### 1. **App Desktop → Flask**
```python
# L'app desktop envoie les résultats d'inspection
{
    "pcb_id": "PCB_20241219_143022",
    "status": "passed" | "failed", 
    "defects": [{"type": "Soudure froide", "severity": "Majeur"}],
    "operator": "Opérateur Desktop",
    "station": "Station Vision Desktop",
    "components": "resistance (0.95)",
    "microbe_count": 0,
    "confidence": 95.5,
    "processing_time": 2.1
}
```

### 2. **Flask → MySQL**
```sql
-- Sauvegarde en base avec tous les champs
INSERT INTO inspections (pcb_id, status, defects, operator, station, ...)
```

### 3. **Flask → Dashboard (Socket.IO)**
```javascript
// Diffusion temps réel vers le dashboard
socket.emit("new-inspection", {data: inspection})
socket.emit("stats-update", {data: stats})
```

## 📊 Dashboard Next.js

### **Fonctionnalités Connectées:**
- ✅ **Tableau des inspections** - Données en temps réel depuis Flask
- ✅ **Statistiques** - Calculées depuis MySQL  
- ✅ **Export CSV** - Export des données Flask
- ✅ **Réclamations** - Envoi d'emails
- ✅ **Connexion Socket.IO** - Mises à jour temps réel

### **URLs importantes:**
- **Dashboard:** http://localhost:3000
- **API Flask:** http://localhost:5000
- **PhpMyAdmin:** http://localhost/phpmyadmin

## 🖥️ Application Desktop

### **Nouvelles fonctionnalités:**
- ✅ **Connexion Flask** automatique
- ✅ **Format de données** compatible
- ✅ **Envoi automatique** vers dashboard
- ✅ **Statuts visuels** de connexion
- ✅ **Logs détaillés** des envois

### **Comptes de test:**
- **admin** / admin123
- **henri** / henri123
- **operator1** / pass123

## 🛠️ Configuration

### **Backend Flask (flask_backend_fixed.py)**
```python
# Configuration MySQL
DB_CONFIG = {
    "host": "localhost",
    "user": "root", 
    "password": "",
    "database": "pcb_inspector",
    "port": 3306
}

# Port Flask
port = 5000
```

### **App Desktop (pcba_autosend_fixed.py)**
```python
# URL Backend Flask
self.backend = BackendConnection("http://localhost:5000")

# Chemins des modèles YOLO (à adapter)
defect_model_path = "C:\\...\\best2.pt"
microbe_model_path = "C:\\...\\best111.pt"
```

### **Dashboard Next.js**
```javascript
// Connexion Socket.IO à Flask
const socket = io("http://localhost:5000")

// API Calls vers Flask
fetch("http://localhost:5000/api/inspections")
```

## 📋 Base de Données MySQL

### **Tables créées automatiquement:**
```sql
-- Inspections avec tous les champs
inspections: id, pcb_id, status, defects, operator, station, 
            components, microbe_count, image_path, confidence, 
            processing_time, timestamp

-- Alertes
alerts: id, message, level, ack, created_at

-- Opérateurs  
operators: id, name, shift, created_at

-- Stations
stations: id, name, line, created_at
```

## 🔍 Test de l'Intégration

### **1. Test Desktop → Flask**
1. Lancer l'app desktop
2. Capturer une image ou charger un fichier
3. Vérifier les logs Flask: `✅ New inspection saved`

### **2. Test Flask → Dashboard**  
1. Ouvrir http://localhost:3000
2. Faire une inspection sur desktop
3. Voir l'inspection apparaître en temps réel

### **3. Test Base de Données**
1. Aller sur http://localhost/phpmyadmin
2. Ouvrir la base `pcb_inspector`
3. Vérifier la table `inspections`

## 📈 Surveillance

### **Logs Flask:**
```
✅ New inspection saved: PCB_20241219_143022 - Status: passed
📊 Stats broadcasted: 15 total inspections  
📡 New inspection broadcasted: PCB_20241219_143022
🔌 Client connecté: dashboard-client-123
```

### **Logs Desktop:**
```
✅ Résultat envoyé au backend Flask: PCB_20241219_143022
   Status: passed, Défauts: 0
✅ Enregistré dans Flask + Dashboard automatiquement
```

### **Console Dashboard:**
```
🔌 Connecté au backend Flask
📡 Nouvelle inspection reçue: {pcb_id: "PCB_...", status: "passed"}
📊 Stats mises à jour: {total: 15, passed: 14, failed: 1}
```

## 🚨 Dépannage

### **Problème:** Desktop ne se connecte pas à Flask
**Solution:** Vérifier que Flask est lancé sur localhost:5000

### **Problème:** Dashboard ne reçoit pas les données
**Solution:** Vérifier la connexion Socket.IO dans la console F12

### **Problème:** Données manquantes en base
**Solution:** Vérifier les logs Flask et la connection MySQL

### **Problème:** Erreur des modèles YOLO
**Solution:** Adapter les chemins dans `pcba_autosend_fixed.py`

## 📞 Support

En cas de problème:
1. Vérifier les logs de chaque composant
2. Tester chaque connexion individuellement  
3. S'assurer que tous les ports sont libres (3000, 5000, 3306)

---
**🎯 Objectif atteint:** Desktop App ➜ Flask ➜ Dashboard ➜ Temps réel ! 🚀
