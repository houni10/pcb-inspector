import sys
import time
import os
import cv2
import requests
import numpy as np
import pandas as pd
from datetime import datetime
from ultralytics import YOLO
from PyQt6.QtWidgets import (QApplication, QLabel, QPushButton, QVBoxLayout, QHBoxLayout,
                             QWidget, QTableWidget, QTableWidgetItem, QTabWidget, 
                             QProgressBar, QMessageBox, QFileDialog, QFrame, QHeaderView,
                             QLineEdit, QCheckBox, QGroupBox, QSpinBox, QComboBox,
                             QSystemTrayIcon, QMenu)
from PyQt6.QtGui import QPixmap, QImage, QIcon, QFont, QColor, QPainter, QPen, QBrush, QPalette
from PyQt6.QtCore import QTimer, Qt, QSize, QThread, pyqtSignal, QPropertyAnimation, QEasingCurve
import json
import urllib.request
import urllib.error

# Importer la configuration de base de données
sys.path.append(os.path.join(os.path.dirname(__file__), 'database'))
from db_config import PCBDatabase, validate_operator

def apply_dark_theme(app):
    dark_palette = QPalette()
    dark_palette.setColor(QPalette.ColorRole.Window, QColor(30, 30, 30))
    dark_palette.setColor(QPalette.ColorRole.WindowText, Qt.GlobalColor.white)
    dark_palette.setColor(QPalette.ColorRole.Base, QColor(45, 45, 45))
    dark_palette.setColor(QPalette.ColorRole.AlternateBase, QColor(60, 60, 60))
    dark_palette.setColor(QPalette.ColorRole.ToolTipBase, Qt.GlobalColor.white)
    dark_palette.setColor(QPalette.ColorRole.ToolTipText, Qt.GlobalColor.white)
    dark_palette.setColor(QPalette.ColorRole.Text, Qt.GlobalColor.white)
    dark_palette.setColor(QPalette.ColorRole.Button, QColor(50, 50, 50))
    dark_palette.setColor(QPalette.ColorRole.ButtonText, Qt.GlobalColor.white)
    dark_palette.setColor(QPalette.ColorRole.BrightText, Qt.GlobalColor.red)
    dark_palette.setColor(QPalette.ColorRole.Highlight, QColor(100, 100, 255))
    dark_palette.setColor(QPalette.ColorRole.HighlightedText, Qt.GlobalColor.black)
    app.setPalette(dark_palette)
    app.setStyle("Fusion")

class LoginWindow(QWidget):
    def __init__(self, parent=None):
        super().__init__()
        self.parent = parent
        self.setWindowTitle("Connexion - PCB Inspector Flask")
        self.setFixedSize(400, 300)
        if self.parent and hasattr(self.parent, "get_app_stylesheet"):
            self.setStyleSheet(self.parent.get_app_stylesheet())
        else:
            self.setStyleSheet("background-color: white;")    
        self.init_ui()
        
    def init_ui(self):
        layout = QVBoxLayout()
        layout.setContentsMargins(30, 30, 30, 30)
        layout.setSpacing(20)
        
        # Logo et titre
        logo_layout = QHBoxLayout()
        try:
            logo_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/eleontech-removebg-preview-yqFcRwQNpQG7lDTrSg8t6Yc8GEdMSM.png"
            logo_path = "eleonetech_logo.png"
            if not os.path.exists(logo_path):
                urllib.request.urlretrieve(logo_url, logo_path)
            logo_pixmap = QPixmap(logo_path)
            logo_label = QLabel()
            logo_label.setPixmap(logo_pixmap.scaled(150, 50, Qt.AspectRatioMode.KeepAspectRatio, Qt.TransformationMode.SmoothTransformation))
            logo_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            logo_layout.addWidget(logo_label)
        except Exception as e:
            print(f"Erreur chargement logo: {e}")
            company_label = QLabel("ELEONETECH")
            company_label.setFont(QFont("Arial", 16, QFont.Weight.Bold))
            company_label.setStyleSheet("color: #004B87;")
            company_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            logo_layout.addWidget(company_label)

        # Indicateur Flask
        flask_label = QLabel("🌐 Version Flask Backend + Next.js Dashboard")
        flask_label.setFont(QFont("Arial", 10, QFont.Weight.Bold))
        flask_label.setStyleSheet("color: #4caf50; background-color: rgba(76, 175, 80, 0.1); padding: 5px; border-radius: 3px;")
        flask_label.setAlignment(Qt.AlignmentFlag.AlignCenter)

        # Formulaire de connexion
        form_layout = QVBoxLayout()
        form_layout.setSpacing(15)

        self.username_input = QLineEdit()
        self.username_input.setMinimumHeight(35)
        self.username_input.setPlaceholderText("Nom d'utilisateur")
        
        self.password_input = QLineEdit()
        self.password_input.setMinimumHeight(35)
        self.password_input.setPlaceholderText("Mot de passe")
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        
        login_button = StyledButton("Se connecter")
        login_button.clicked.connect(self.authenticate)
        
        # Informations de connexion par défaut
        info_label = QLabel("Comptes par défaut:\n• admin / admin123\n• henri / henri123\n• operator1 / pass123")
        info_label.setStyleSheet("color: #87cefa; font-size: 10px; background-color: rgba(135, 206, 250, 0.1); padding: 8px; border-radius: 3px;")
        info_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        form_layout.addWidget(self.username_input)
        form_layout.addWidget(self.password_input)
        form_layout.addWidget(login_button, alignment=Qt.AlignmentFlag.AlignCenter)
        form_layout.addWidget(info_label)
        
        layout.addLayout(logo_layout)
        layout.addWidget(flask_label)
        layout.addLayout(form_layout)
        layout.addStretch()
        
        self.setLayout(layout)

    def authenticate(self):
        username = self.username_input.text()
        password = self.password_input.text()
        
        if validate_operator(username, password):
            self.parent.logged_in = True
            self.parent.operator_name = username
            self.parent.update_login_ui()
            self.close()
            self.parent.show()
        else:
            QMessageBox.warning(self, "Erreur", "Identifiants incorrects ou base de données inaccessible.\n\nVérifiez que le serveur Flask est démarré.")
            self.password_input.clear()

class BackendConnection:
    def __init__(self, base_url="http://localhost:5000"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.timeout = 10
        self.connection_status = False
        
    def test_connection(self):
        try:
            response = self.session.get(f"{self.base_url}/api/database-status", timeout=3)
            self.connection_status = response.status_code == 200
            return self.connection_status
        except Exception as e:
            print(f"Erreur de connexion backend Flask: {e}")
            self.connection_status = False
            return False
    
    def send_inspection_result(self, inspection_data):
        """Envoyer les résultats d'inspection au backend Flask"""
        try:
            # Formater les données pour correspondre à l'API Flask
            flask_data = {
                "pcb_id": inspection_data.get("pcb_id", ""),
                "status": "passed" if inspection_data.get("status") == "✅ PASS" else "failed",
                "defects": self.parse_defects_for_flask(inspection_data.get("defects", "")),
                "operator": inspection_data.get("operator", "unknown"),
                "station": inspection_data.get("station", "Station Vision"),
                "components": inspection_data.get("components", ""),
                "microbe_count": inspection_data.get("microbe_count", 0),
                "image_path": inspection_data.get("image_path", ""),
                "confidence": inspection_data.get("confidence", 95.0),
                "processing_time": 2.1
            }
            
            endpoint = f"{self.base_url}/api/inspections"
            response = self.session.post(endpoint, json=flask_data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ Résultat envoyé au backend Flask: {flask_data['pcb_id']}")
                print(f"   Status: {flask_data['status']}, Défauts: {len(flask_data['defects']) if isinstance(flask_data['defects'], list) else 0}")
                return True, result
            else:
                print(f"❌ Erreur backend Flask {response.status_code}: {response.text}")
                return False, None
                
        except Exception as e:
            print(f"❌ Erreur envoi Flask: {e}")
            return False, None
    
    def parse_defects_for_flask(self, defects_str):
        """Parser les défauts pour le format JSON attendu par Flask"""
        if not defects_str or defects_str == "Aucun":
            return []
        
        # Si c'est déjà une liste, la retourner
        if isinstance(defects_str, list):
            return defects_str
        
        # Parser la chaîne de caractères
        defects_list = []
        for defect in defects_str.split(", "):
            if "(" in defect:
                # Format: "nom_defect (confidence)"
                name = defect.split(" (")[0]
                confidence = float(defect.split("(")[1].replace(")", ""))
                defects_list.append({
                    "type": name,
                    "severity": "Majeur" if confidence > 0.8 else "Mineur",
                    "confidence": confidence,
                    "position": {"x": 0, "y": 0}  # Position par défaut
                })
            else:
                # Format simple
                defects_list.append({
                    "type": defect,
                    "severity": "Mineur",
                    "confidence": 0.75,
                    "position": {"x": 0, "y": 0}
                })
        
        return defects_list

class AutoSendWorker(QThread):
    """Thread pour l'envoi automatique vers Flask"""
    send_completed = pyqtSignal(bool, str)
    
    def __init__(self, backend, inspection_data):
        super().__init__()
        self.backend = backend
        self.inspection_data = inspection_data
        
    def run(self):
        try:
            success, response = self.backend.send_inspection_result(self.inspection_data)
            if success:
                self.send_completed.emit(True, "✅ Enregistré dans Flask + Dashboard automatiquement")
            else:
                self.send_completed.emit(False, "❌ Échec enregistrement Flask")
        except Exception as e:
            self.send_completed.emit(False, f"❌ Erreur Flask: {str(e)}")

class NotificationLabel(QLabel):
    """Label avec animation pour les notifications"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setStyleSheet("""
            QLabel {
                background-color: rgba(76, 175, 80, 0.9);
                color: white;
                padding: 10px 20px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 12px;
            }
        """)
        self.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.hide()
        
    def show_notification(self, message, success=True):
        if success:
            self.setStyleSheet("""
                QLabel {
                    background-color: rgba(76, 175, 80, 0.9);
                    color: white;
                    padding: 10px 20px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 12px;
                }
            """)
        else:
            self.setStyleSheet("""
                QLabel {
                    background-color: rgba(244, 67, 54, 0.9);
                    color: white;
                    padding: 10px 20px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 12px;
                }
            """)
        
        self.setText(message)
        self.show()
        
        # Animation de fade out après 3 secondes
        QTimer.singleShot(3000, self.hide)

class StyledButton(QPushButton):
    def __init__(self, text, icon=None):
        super().__init__(text)
        self.setMinimumHeight(40)
        self.setFont(QFont("Arial", 10, QFont.Weight.Bold))

        if icon:
            self.setIcon(QIcon(icon))
            self.setIconSize(QSize(20, 20))

        self.setStyleSheet("""
            QPushButton {
                background-color: #004B87;
                color: white;
                border-radius: 5px;
                padding: 8px 16px;
                border: none;
            }
            QPushButton:hover {
                background-color: #003A6A;
            }
            QPushButton:pressed {
                background-color: #002D52;
            }
            QPushButton:disabled {
                background-color: #cccccc;
                color: #666666;
            }
        """)

class QRCodeInputWidget(QWidget):
    """Widget personnalisé pour l'entrée du code QR avec lecture automatique et saisie manuelle"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.init_ui()
        
    def init_ui(self):
        layout = QVBoxLayout()
        layout.setContentsMargins(0, 0, 0, 0)
        
        # Label
        title_label = QLabel("Code PCB / QR Code:")
        title_label.setStyleSheet("font-weight: bold; color: #87cefa;")
        
        # Champ de saisie avec bouton
        input_layout = QHBoxLayout()
        
        self.input_field = QLineEdit()
        self.input_field.setPlaceholderText("Scannez un QR code ou saisissez manuellement l'ID PCB...")
        self.input_field.setStyleSheet("""
            QLineEdit {
                background-color: #1e1e1e;
                color: #87cefa;
                padding: 8px;
                border-radius: 4px;
                border: 1px solid #3a3a3a;
            }
            QLineEdit:focus {
                border: 2px solid #004B87;
            }
        """)
        
        self.clear_button = QPushButton("✕")
        self.clear_button.setFixedSize(30, 30)
        self.clear_button.setStyleSheet("""
            QPushButton {
                background-color: #ff4757;
                color: white;
                border-radius: 4px;
                font-weight: bold;
            }
            QPushButton:hover {
                background-color: #ff6b81;
            }
        """)
        self.clear_button.clicked.connect(self.clear_input)
        self.clear_button.setToolTip("Effacer le contenu")
        
        input_layout.addWidget(self.input_field)
        input_layout.addWidget(self.clear_button)
        
        # Info label
        info_label = QLabel("Les résultats seront automatiquement envoyés au dashboard Next.js")
        info_label.setStyleSheet("color: #aaa; font-size: 10px;")
        
        layout.addWidget(title_label)
        layout.addLayout(input_layout)
        layout.addWidget(info_label)
        
        self.setLayout(layout)
    
    def clear_input(self):
        self.input_field.clear()
    
    def text(self):
        return self.input_field.text()
    
    def setText(self, text):
        self.input_field.setText(text)

class DefectDetectionApp(QWidget):
    def __init__(self):
        super().__init__()
        self.logged_in = False
        self.setWindowTitle("🔍 PCB Inspector - Flask Backend + Next.js Dashboard")
        self.setGeometry(100, 100, 1400, 900)
        
        # Initialisation de la base de données MySQL
        self.db = PCBDatabase()
        if not self.db.connect():
            QMessageBox.critical(None, "Erreur MySQL", 
                               "Impossible de se connecter à MySQL!\n\n"
                               "Vérifiez que XAMPP est démarré et que MySQL fonctionne.\n"
                               "Et que le serveur Flask est lancé sur localhost:5000")
            sys.exit(1)
        
        # Initialisation de la connexion backend Flask
        self.backend = BackendConnection("http://localhost:5000")
        
        # Configuration utilisateur
        self.operator_name = "Opérateur Desktop"
        self.station_name = "Station Vision Desktop"
        self.auto_send_enabled = True
        
        # Worker thread pour envoi automatique
        self.send_worker = None
        
        self.results = []
        self.capture_counter = 0
        self.image_dir = "captures"
        os.makedirs(self.image_dir, exist_ok=True)
        
        self.init_ui()
        self.load_models()
        self.update_login_ui()
        
        # Timer pour vérification périodique de la connexion Flask
        self.connection_timer = QTimer()
        self.connection_timer.timeout.connect(self.check_backend_connection)
        self.connection_timer.start(10000)
        
        # Test de connexion initial
        self.check_backend_connection()
        
        # Configuration du system tray
        self.setup_system_tray()

    def setup_system_tray(self):
        """Configuration du system tray pour les notifications"""
        if QSystemTrayIcon.isSystemTrayAvailable():
            self.tray_icon = QSystemTrayIcon(self)
            self.tray_icon.setIcon(self.get_app_icon())
            
            tray_menu = QMenu()
            show_action = tray_menu.addAction("Afficher")
            show_action.triggered.connect(self.show)
            quit_action = tray_menu.addAction("Quitter")
            quit_action.triggered.connect(QApplication.instance().quit)
            
            self.tray_icon.setContextMenu(tray_menu)
            self.tray_icon.show()

    def init_ui(self):
        """Initialiser l'interface utilisateur"""
        self.setWindowIcon(self.get_app_icon())
        self.setStyleSheet(self.get_app_stylesheet())
        
        self.layout = QVBoxLayout()
        self.layout.setContentsMargins(10, 10, 10, 10)
        self.layout.setSpacing(15)
        self.setLayout(self.layout)
        
        self.init_header()
        self.init_tabs()

    def load_models(self):
        """Charger les modèles YOLO"""
        try:
            # Modèle pour les défauts de PCB
            defect_model_path = "C:\\Users\\henir\\OneDrive\\Bureau\\pfe2025\\last\\best2.pt"
            self.defect_model = YOLO(defect_model_path)
            self.defect_class_names = self.defect_model.names
            self.required_components = ["resistance"]
            self.defect_classes = ["court circuit", "corps jaune", "vernis"]
            
            # Modèle pour les microbes
            microbe_model_path = "C:\\Users\\henir\\OneDrive\\Bureau\\pfe2025\\last\\best111.pt"
            self.microbe_model = YOLO(microbe_model_path)
            self.microbe_class_names = self.microbe_model.names
            
            print("✅ Modèles YOLO chargés avec succès")
            print(f"Classes défauts: {self.defect_class_names}")
            print(f"Classes microbes: {self.microbe_class_names}")
        except Exception as e:
            QMessageBox.critical(self, "Erreur", f"Impossible de charger les modèles YOLO: {e}")
            self.defect_model = None
            self.microbe_model = None

    def get_app_icon(self):
        try:
            logo_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/eleontech-removebg-preview-yqFcRwQNpQG7lDTrSg8t6Yc8GEdMSM.png"
            logo_path = "eleonetech_logo.png"
            if not os.path.exists(logo_path):
                urllib.request.urlretrieve(logo_url, logo_path)
            return QIcon(logo_path)
        except Exception as e:
            print(f"Erreur de chargement de l'icône: {e}")
            return QIcon()

    def get_app_stylesheet(self):
        return """
        QWidget {
            background-color: #121212;
            color: #ffffff;
        }
        QLabel {
            color: #ffffff;
        }
        QGroupBox {
            background-color: #1e1e1e;
            border: 1px solid #3a3a3a;
            border-radius: 6px;
            margin-top: 20px;
        }
        QGroupBox::title {
            subcontrol-origin: margin;
            subcontrol-position: top left;
            padding: 5px;
            color: #87cefa;
        }
        QLineEdit, QSpinBox, QComboBox {
            background-color: #2e2e2e;
            color: #ffffff;
            border: 1px solid #444444;
            padding: 4px;
            border-radius: 4px;
        }
        QPushButton {
            background-color: #005f87;
            color: white;
            border-radius: 6px;
            padding: 6px 12px;
        }
        QPushButton:hover {
            background-color: #007bb8;
        }
        QCheckBox {
            color: #ffffff;
        }
        QTabBar::tab {
            background: #2e2e2e;
            color: white;
            padding: 6px 12px;
            border: 1px solid #444444;
            border-top-left-radius: 6px;
            border-top-right-radius: 6px;
        }
        QTabBar::tab:selected {
            background: #444444;
            color: white;
        }
        QScrollBar:vertical {
            background: #222222;
        }
        QToolTip {
            background-color: #2a2a2a;
            color: white;
            border: 1px solid white;
        }
        """

    def init_header(self):
        header_widget = QWidget()
        header_layout = QVBoxLayout()
        header_widget.setLayout(header_layout)
        
        # Barre d'outils avec boutons de connexion
        self.toolbar_layout = QHBoxLayout()
        
        self.login_button = StyledButton("Se connecter")
        self.login_button.clicked.connect(self.show_login)
        self.logout_button = StyledButton("Se déconnecter")
        self.logout_button.clicked.connect(self.logout)
        
        self.user_label = QLabel("Non connecté")
        self.user_label.setStyleSheet("color: #e74c3c;")
        
        self.toolbar_layout.addWidget(self.login_button)
        self.toolbar_layout.addWidget(self.logout_button)
        self.toolbar_layout.addWidget(self.user_label)
        self.toolbar_layout.addStretch()
        
        # Logo
        logo_layout = QHBoxLayout()
        try:
            logo_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/eleontech-removebg-preview-yqFcRwQNpQG7lDTrSg8t6Yc8GEdMSM.png"
            logo_path = "eleonetech_logo.png"
            if not os.path.exists(logo_path):
                urllib.request.urlretrieve(logo_url, logo_path)
            logo_pixmap = QPixmap(logo_path)
            logo_label = QLabel()
            logo_label.setPixmap(logo_pixmap.scaled(200, 60, Qt.AspectRatioMode.KeepAspectRatio, Qt.TransformationMode.SmoothTransformation))
            logo_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            logo_layout.addStretch()
            logo_layout.addWidget(logo_label)
            logo_layout.addStretch()
        except Exception as e:
            print(f"Erreur chargement logo: {e}")
            company_label = QLabel("ELEONETECH")
            company_label.setFont(QFont("Arial", 16, QFont.Weight.Bold))
            company_label.setStyleSheet("color: #004B87;")
            company_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
            logo_layout.addWidget(company_label)
        
        # Titre principal avec indication Flask + Next.js
        header = QLabel("PCB Inspector Desktop ➜ Flask Backend ➜ Next.js Dashboard 🌐")
        header.setFont(QFont("Arial", 16, QFont.Weight.Bold))
        header.setStyleSheet("color: #004B87;")
        header.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        # Statut de connexion
        status_layout = QHBoxLayout()
        
        self.connection_status = QLabel("🔴 Vérification Flask...")
        self.connection_status.setFont(QFont("Arial", 10, QFont.Weight.Bold))
        self.connection_status.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.connection_status.setStyleSheet("color: #e74c3c; padding: 5px;")
        
        self.mysql_status = QLabel("🗄️ MySQL: Connecté")
        self.mysql_status.setFont(QFont("Arial", 10, QFont.Weight.Bold))
        self.mysql_status.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.mysql_status.setStyleSheet("color: #4caf50; padding: 5px; background-color: rgba(76, 175, 80, 0.1); border-radius: 10px;")
        
        self.dashboard_status = QLabel("📊 Dashboard Next.js: localhost:3000")
        self.dashboard_status.setFont(QFont("Arial", 10, QFont.Weight.Bold))
        self.dashboard_status.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.dashboard_status.setStyleSheet("color: #2196f3; padding: 5px; background-color: rgba(33, 150, 243, 0.1); border-radius: 10px;")
        
        status_layout.addWidget(self.connection_status)
        status_layout.addWidget(self.mysql_status)
        status_layout.addWidget(self.dashboard_status)
        
        # Widget QR Code personnalisé
        self.qr_widget = QRCodeInputWidget()
        
        # Notification label
        self.notification_label = NotificationLabel()
        
        header_layout.addLayout(self.toolbar_layout)
        header_layout.addLayout(logo_layout)
        header_layout.addWidget(header)
        header_layout.addLayout(status_layout)
        header_layout.addWidget(self.qr_widget)
        header_layout.addWidget(self.notification_label)
        
        self.layout.addWidget(header_widget)

    def show_login(self):
        self.login_window = LoginWindow(self)
        self.login_window.show()

    def logout(self):
        self.logged_in = False
        self.update_login_ui()
        QMessageBox.information(self, "Déconnexion", "Vous avez été déconnecté avec succès.")

    def update_login_ui(self):
        if self.logged_in:
            self.login_button.hide()
            self.logout_button.show()
            self.user_label.setText(f"Connecté: {self.operator_name}")
            self.user_label.setStyleSheet("color: #27ae60;")
            if hasattr(self, "operator_input"):
                self.operator_input.setText(self.operator_name)
            self.enable_application(True)
        else:
            self.login_button.show()
            self.logout_button.hide()
            self.user_label.setText("Non connecté")
            self.user_label.setStyleSheet("color: #e74c3c;")
            self.enable_application(False)

    def enable_application(self, enabled):
        """Active ou désactive les fonctionnalités de l'application"""
        if hasattr(self, 'tabs'):
            self.tabs.setEnabled(enabled)
        for widget in self.findChildren(QPushButton):
            if widget not in [self.login_button, self.logout_button]:
                widget.setEnabled(enabled)

    def init_tabs(self):
        self.tabs = QTabWidget()
        self.tabs.setFont(QFont("Arial", 10))
        self.layout.addWidget(self.tabs)
        
        self.init_config_tab()
        self.init_capture_tab()
        self.init_results_tab()

    def init_config_tab(self):
        self.config_tab = QWidget()
        self.tabs.addTab(self.config_tab, "⚙️ Configuration")
        config_layout = QVBoxLayout()
        config_layout.setContentsMargins(15, 15, 15, 15)
        config_layout.setSpacing(15)
        self.config_tab.setLayout(config_layout)

        # Groupe Backend Flask
        backend_group = QGroupBox("Configuration Backend Flask")
        backend_layout = QVBoxLayout()
        backend_group.setLayout(backend_layout)

        url_layout = QHBoxLayout()
        url_layout.addWidget(QLabel("URL Backend Flask:"))
        self.backend_url_input = QLineEdit(self.backend.base_url)
        self.backend_url_input.textChanged.connect(self.update_backend_url)
        url_layout.addWidget(self.backend_url_input)
        
        self.test_connection_btn = StyledButton("🔗 Tester Flask")
        self.test_connection_btn.clicked.connect(self.check_backend_connection)
        url_layout.addWidget(self.test_connection_btn)
        
        # Statut intégration
        integration_info = QLabel("🌐 Intégration: Desktop ➜ Flask ➜ Next.js Dashboard\n📊 Visualisation en temps réel sur localhost:3000")
        integration_info.setStyleSheet("color: #2196f3; background-color: rgba(33, 150, 243, 0.1); padding: 10px; border-radius: 5px;")
        integration_info.setWordWrap(True)
        
        backend_layout.addLayout(url_layout)
        backend_layout.addWidget(integration_info)

        # Groupe Opérateur
        operator_group = QGroupBox("Informations Opérateur")
        operator_layout = QVBoxLayout()
        operator_group.setLayout(operator_layout)

        operator_layout.addWidget(QLabel("Nom de l'opérateur:"))
        self.operator_input = QLineEdit(self.operator_name)
        self.operator_input.textChanged.connect(self.update_operator_name)
        operator_layout.addWidget(self.operator_input)

        operator_layout.addWidget(QLabel("Station de travail:"))
        self.station_input = QComboBox()
        self.station_input.addItems(["Station Vision Desktop", "Station Vision1", "Station Vision2", "Station Vision3"])
        self.station_input.setCurrentText(self.station_name)
        self.station_input.currentTextChanged.connect(self.update_station_name)
        operator_layout.addWidget(self.station_input)

        config_layout.addWidget(backend_group)
        config_layout.addWidget(operator_group)
        config_layout.addStretch()

    def init_capture_tab(self):
        self.capture_tab = QWidget()
        self.tabs.addTab(self.capture_tab, "📷 Capture & Envoi Auto")
        self.capture_layout = QVBoxLayout()
        self.capture_layout.setContentsMargins(15, 15, 15, 15)
        self.capture_layout.setSpacing(15)
        self.capture_tab.setLayout(self.capture_layout)

        # Indicateur intégration
        self.integration_indicator = QLabel("🌐 Envoi automatique: Desktop ➜ Flask ➜ Dashboard Next.js")
        self.integration_indicator.setStyleSheet("""
            QLabel {
                background-color: rgba(33, 150, 243, 0.1);
                color: #2196f3;
                padding: 10px;
                border-radius: 5px;
                font-weight: bold;
                border: 2px solid #2196f3;
            }
        """)
        self.integration_indicator.setAlignment(Qt.AlignmentFlag.AlignCenter)

        # Boutons d'action
        self.capture_button = StyledButton("📸 Capturer & Analyser", "camera_icon.png")
        self.capture_button.clicked.connect(self.capture_image)
        
        self.load_image_button = StyledButton("📂 Charger Image", "open_icon.png")
        self.load_image_button.clicked.connect(self.load_image_from_file)
        
        self.microbe_button = StyledButton("🦠 Test Microbie", "microbe_icon.png")
        self.microbe_button.clicked.connect(self.start_microbe_test)

        button_layout = QHBoxLayout()
        button_layout.setSpacing(15)
        button_layout.addWidget(self.capture_button)
        button_layout.addWidget(self.load_image_button)
        button_layout.addWidget(self.microbe_button)
        button_layout.addStretch()

        # Zone d'affichage de l'image
        self.image_frame = QFrame()
        self.image_frame.setFrameShape(QFrame.Shape.StyledPanel)
        self.image_frame.setStyleSheet("background-color: #f0f0f0; border-radius: 5px;")
        self.image_layout = QVBoxLayout()
        self.image_frame.setLayout(self.image_layout)

        self.image_label = QLabel()
        self.image_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.image_label.setStyleSheet("background-color: white; border: 1px solid #d4d4d4;")
        self.image_layout.addWidget(self.image_label)

        # Barre de progression
        self.progress_bar = QProgressBar()
        self.progress_bar.setStyleSheet("""
            QProgressBar {
                text-align: center;
                height: 25px;
                font-weight: bold;
            }
            QProgressBar::chunk {
                background-color: #2196f3;
                border-radius: 3px;
            }
        """)
        self.progress_bar.setFormat("Prêt - Envoi automatique vers Dashboard activé")
        self.progress_bar.setValue(0)

        self.capture_layout.addWidget(self.integration_indicator)
        self.capture_layout.addLayout(button_layout)
        self.capture_layout.addWidget(self.image_frame)
        self.capture_layout.addWidget(self.progress_bar)

    def init_results_tab(self):
        self.results_tab = QWidget()
        self.tabs.addTab(self.results_tab, "📊 Résultats & Dashboard")
        self.results_layout = QVBoxLayout()
        self.results_layout.setContentsMargins(15, 15, 15, 15)
        self.results_layout.setSpacing(15)
        self.results_tab.setLayout(self.results_layout)

        # Lien vers dashboard
        dashboard_info = QLabel("📊 Dashboard Next.js: http://localhost:3000\n🔄 Les résultats apparaissent en temps réel sur le dashboard web")
        dashboard_info.setStyleSheet("color: #2196f3; font-weight: bold; background-color: rgba(33, 150, 243, 0.1); padding: 10px; border-radius: 5px;")
        dashboard_info.setAlignment(Qt.AlignmentFlag.AlignCenter)

        # Tableau des résultats locaux
        self.results_table = QTableWidget()
        self.results_table.setColumnCount(7)
        self.results_table.setHorizontalHeaderLabels(["ID PCB", "Image", "Composants", "Défauts", "Statut", "Envoyé", "Date"])
        self.results_table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
        self.results_table.verticalHeader().setVisible(False)
        self.results_table.setSelectionBehavior(QTableWidget.SelectionBehavior.SelectRows)
        self.results_table.setEditTriggers(QTableWidget.EditTrigger.NoEditTriggers)
        self.results_table.setAlternatingRowColors(True)
        self.results_table.setStyleSheet("alternate-background-color: #f2f2f2;")

        # Boutons d'action
        button_layout = QHBoxLayout()
        
        self.export_button = StyledButton("💾 Exporter CSV", "export_icon.png")
        self.export_button.clicked.connect(self.save_results)
        
        self.open_dashboard_button = StyledButton("🌐 Ouvrir Dashboard", "web_icon.png")
        self.open_dashboard_button.clicked.connect(self.open_dashboard)
        
        # Statistiques
        self.stats_label = QLabel("📊 Inspections locales: 0 | Dashboard: http://localhost:3000")
        self.stats_label.setStyleSheet("color: #2196f3; font-weight: bold;")
        
        button_layout.addWidget(self.export_button)
        button_layout.addWidget(self.open_dashboard_button)
        button_layout.addStretch()
        button_layout.addWidget(self.stats_label)

        self.results_layout.addWidget(dashboard_info)
        self.results_layout.addWidget(self.results_table)
        self.results_layout.addLayout(button_layout)

    def update_backend_url(self, url):
        self.backend.base_url = url.strip()
        self.check_backend_connection()

    def update_operator_name(self, name):
        self.operator_name = name.strip()

    def update_station_name(self, name):
        self.station_name = name.strip()

    def check_backend_connection(self):
        """Vérifier la connexion avec le backend Flask"""
        if self.backend.test_connection():
            self.connection_status.setText("🟢 Flask Backend OK")
            self.connection_status.setStyleSheet("color: #27ae60; padding: 5px;")
        else:
            self.connection_status.setText("🔴 Flask Backend KO")
            self.connection_status.setStyleSheet("color: #e74c3c; padding: 5px;")

    def open_dashboard(self):
        """Ouvrir le dashboard Next.js dans le navigateur"""
        import webbrowser
        webbrowser.open("http://localhost:3000")

    def capture_image(self):
        """Capturer une image depuis la caméra"""
        if not self.logged_in:
            QMessageBox.warning(self, "Non connecté", "Veuillez vous connecter pour capturer des images.")
            return

        self.progress_bar.setFormat("Capture en cours...")
        self.progress_bar.setValue(20)

        try:
            cap = cv2.VideoCapture(0)
            if not cap.isOpened():
                QMessageBox.critical(self, "Erreur", "Impossible d'accéder à la caméra.")
                self.progress_bar.setFormat("Erreur caméra")
                self.progress_bar.setValue(0)
                return

            ret, frame = cap.read()
            cap.release()

            if ret:
                self.process_captured_image(frame)
            else:
                QMessageBox.critical(self, "Erreur", "Échec de la capture d'image.")
                self.progress_bar.setFormat("Échec capture")
                self.progress_bar.setValue(0)

        except Exception as e:
            QMessageBox.critical(self, "Erreur", f"Erreur lors de la capture: {str(e)}")
            self.progress_bar.setFormat("Erreur capture")
            self.progress_bar.setValue(0)

    def load_image_from_file(self):
        """Charger une image depuis un fichier"""
        if not self.logged_in:
            QMessageBox.warning(self, "Non connecté", "Veuillez vous connecter pour charger des images.")
            return

        file_path, _ = QFileDialog.getOpenFileName(
            self, "Sélectionner une image", "", 
            "Images (*.png *.jpg *.jpeg *.bmp *.tiff)"
        )

        if file_path:
            try:
                image = cv2.imread(file_path)
                if image is not None:
                    self.process_captured_image(image)
                else:
                    QMessageBox.critical(self, "Erreur", "Impossible de charger l'image.")
            except Exception as e:
                QMessageBox.critical(self, "Erreur", f"Erreur lors du chargement: {str(e)}")

    def process_captured_image(self, image):
        """Traiter l'image capturée et envoyer au backend Flask"""
        self.progress_bar.setFormat("Analyse IA en cours...")
        self.progress_bar.setValue(40)

        try:
            # Sauvegarder l'image originale
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"pcb_{timestamp}_{self.capture_counter}.jpg"
            filepath = os.path.join(self.image_dir, filename)
            cv2.imwrite(filepath, image)
            self.capture_counter += 1

            # Affichage de l'image
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            height, width, channel = rgb_image.shape
            bytes_per_line = 3 * width
            qt_image = QImage(rgb_image.data, width, height, bytes_per_line, QImage.Format.Format_RGB888)
            pixmap = QPixmap.fromImage(qt_image)
            self.image_label.setScaledContents(True)
            self.image_label.setPixmap(pixmap)

            self.progress_bar.setFormat("Détection des défauts...")
            self.progress_bar.setValue(60)

            # Détection avec YOLO
            defect_results = self.defect_model(image)
            microbe_results = self.microbe_model(image)

            # Analyse des résultats
            components = []
            defects = []
            microbe_count = 0

            # Analyser les défauts
            for result in defect_results:
                for box in result.boxes:
                    class_id = int(box.cls[0])
                    confidence = float(box.conf[0])
                    class_name = self.defect_class_names[class_id]

                    if class_name in self.required_components:
                        components.append(f"{class_name} ({confidence:.2f})")
                    elif class_name in self.defect_classes:
                        defects.append(f"{class_name} ({confidence:.2f})")

            # Analyser les microbes
            for result in microbe_results:
                for box in result.boxes:
                    microbe_count += 1

            # Déterminer le statut
            status = "✅ PASS" if not defects and microbe_count == 0 else "❌ FAIL"

            # Récupérer le PCB ID
            pcb_id = self.qr_widget.text().strip()
            if not pcb_id:
                pcb_id = f"PCB_{timestamp}"

            self.progress_bar.setFormat("Envoi vers Flask Backend...")
            self.progress_bar.setValue(80)

            # Préparer les données pour Flask
            inspection_data = {
                "pcb_id": pcb_id,
                "image_path": filepath,
                "components": ", ".join(components) if components else "Aucun",
                "defects": ", ".join(defects) if defects else "Aucun",
                "microbe_count": microbe_count,
                "status": status,
                "operator": self.operator_name,
                "station": self.station_name,
                "timestamp": datetime.now().isoformat(),
                "confidence": 95.0
            }

            # Ajouter aux résultats locaux
            self.results.append(inspection_data)
            self.add_result_to_table(inspection_data)

            # Envoyer automatiquement vers Flask
            self.send_to_flask(inspection_data)

            self.progress_bar.setFormat("✅ Terminé - Envoyé au Dashboard")
            self.progress_bar.setValue(100)

            # Notification
            self.notification_label.show_notification(
                f"Inspection {status} envoyée au Dashboard Next.js", 
                status == "✅ PASS"
            )

        except Exception as e:
            QMessageBox.critical(self, "Erreur", f"Erreur lors du traitement: {str(e)}")
            self.progress_bar.setFormat("Erreur traitement")
            self.progress_bar.setValue(0)

    def start_microbe_test(self):
        """Démarrer le test microbie"""
        if not self.logged_in:
            QMessageBox.warning(self, "Non connecté", "Veuillez vous connecter pour effectuer des tests.")
            return

        self.progress_bar.setFormat("Test microbie en cours...")
        self.progress_bar.setValue(30)

        try:
            cap = cv2.VideoCapture(0)
            if not cap.isOpened():
                QMessageBox.critical(self, "Erreur", "Impossible d'accéder à la caméra.")
                self.progress_bar.setFormat("Erreur caméra")
                self.progress_bar.setValue(0)
                return

            ret, frame = cap.read()
            cap.release()

            if ret:
                self.process_microbe_test(frame)
            else:
                QMessageBox.critical(self, "Erreur", "Échec de la capture d'image.")
                self.progress_bar.setFormat("Échec capture")
                self.progress_bar.setValue(0)

        except Exception as e:
            QMessageBox.critical(self, "Erreur", f"Erreur lors du test microbie: {str(e)}")
            self.progress_bar.setFormat("Erreur test")
            self.progress_bar.setValue(0)

    def process_microbe_test(self, image):
        """Traiter le test microbie"""
        self.progress_bar.setFormat("Analyse microbie...")
        self.progress_bar.setValue(50)

        try:
            # Sauvegarder l'image
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"microbe_{timestamp}.jpg"
            filepath = os.path.join(self.image_dir, filename)
            cv2.imwrite(filepath, image)

            # Affichage
            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            height, width, channel = rgb_image.shape
            bytes_per_line = 3 * width
            qt_image = QImage(rgb_image.data, width, height, bytes_per_line, QImage.Format.Format_RGB888)
            pixmap = QPixmap.fromImage(qt_image)
            self.image_label.setScaledContents(True)
            self.image_label.setPixmap(pixmap)

            # Détection des microbes
            self.progress_bar.setFormat("Détection microbes...")
            self.progress_bar.setValue(70)
            results = self.microbe_model(image)

            # Compter les microbes
            microbe_count = 0
            for result in results:
                for box in result.boxes:
                    microbe_count += 1

            status = "✅ PASS" if microbe_count == 0 else "❌ FAIL"
            pcb_id = self.qr_widget.text().strip()
            if not pcb_id:
                pcb_id = f"MICROBE_{timestamp}"

            # Préparer les données
            inspection_data = {
                "pcb_id": pcb_id,
                "image_path": filepath,
                "components": "Test Microbie",
                "defects": f"{microbe_count} microbes détectés" if microbe_count > 0 else "Aucun microbe",
                "microbe_count": microbe_count,
                "status": status,
                "operator": self.operator_name,
                "station": self.station_name,
                "timestamp": datetime.now().isoformat(),
                "confidence": 88.5
            }

            self.results.append(inspection_data)
            self.add_result_to_table(inspection_data)
            self.send_to_flask(inspection_data)

            self.progress_bar.setFormat(f"✅ Test microbie terminé - {microbe_count} microbes")
            self.progress_bar.setValue(100)

            self.notification_label.show_notification(
                f"Test microbie: {microbe_count} microbes - Dashboard mis à jour", 
                microbe_count == 0
            )

        except Exception as e:
            QMessageBox.critical(self, "Erreur", f"Erreur lors du test microbie: {str(e)}")
            self.progress_bar.setFormat("Erreur test microbie")
            self.progress_bar.setValue(0)

    def add_result_to_table(self, result):
        """Ajouter un résultat au tableau local"""
        row = self.results_table.rowCount()
        self.results_table.insertRow(row)

        self.results_table.setItem(row, 0, QTableWidgetItem(result["pcb_id"]))
        self.results_table.setItem(row, 1, QTableWidgetItem(os.path.basename(result["image_path"])))
        self.results_table.setItem(row, 2, QTableWidgetItem(result["components"]))
        self.results_table.setItem(row, 3, QTableWidgetItem(result["defects"]))

        # Statut
        status_item = QTableWidgetItem(result["status"])
        if result["status"] == "✅ PASS":
            status_item.setBackground(QColor(76, 175, 80))
        else:
            status_item.setBackground(QColor(244, 67, 54))
        status_item.setForeground(QColor(255, 255, 255))
        self.results_table.setItem(row, 4, status_item)

        # Envoyé
        sent_item = QTableWidgetItem("✅ Dashboard")
        sent_item.setBackground(QColor(33, 150, 243))
        sent_item.setForeground(QColor(255, 255, 255))
        self.results_table.setItem(row, 5, sent_item)

        self.results_table.setItem(row, 6, QTableWidgetItem(datetime.now().strftime("%Y-%m-%d %H:%M:%S")))

        # Mettre à jour stats
        self.stats_label.setText(f"📊 Inspections locales: {len(self.results)} | Dashboard: http://localhost:3000")

    def send_to_flask(self, inspection_data):
        """Envoyer les données d'inspection au backend Flask"""
        try:
            self.send_worker = AutoSendWorker(self.backend, inspection_data)
            self.send_worker.send_completed.connect(self.handle_send_result)
            self.send_worker.start()
        except Exception as e:
            print(f"❌ Erreur lors de l'envoi Flask: {e}")

    def handle_send_result(self, success, message):
        """Gérer le résultat de l'envoi"""
        if success:
            print(f"✅ {message}")
        else:
            print(f"❌ {message}")

    def save_results(self):
        """Sauvegarder les résultats en CSV"""
        if not self.results:
            QMessageBox.warning(self, "Aucun résultat", "Aucun résultat à exporter.")
            return

        file_path, _ = QFileDialog.getSaveFileName(
            self, "Sauvegarder les résultats", "", "CSV Files (*.csv)"
        )

        if file_path:
            try:
                df = pd.DataFrame(self.results)
                df.to_csv(file_path, index=False)
                QMessageBox.information(self, "Succès", f"Résultats exportés vers {file_path}")
            except Exception as e:
                QMessageBox.critical(self, "Erreur", f"Erreur lors de l'export: {str(e)}")

def main():
    app = QApplication(sys.argv)
    apply_dark_theme(app)
    
    # Afficher d'abord la fenêtre de connexion
    login_window = LoginWindow()
    login_window.show()
    
    # Créer l'application principale
    main_app = DefectDetectionApp()
    login_window.parent = main_app
    
    sys.exit(app.exec())

if __name__ == "__main__":
    main()
