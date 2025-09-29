#!/usr/bin/env python3
"""
Script pour réinitialiser complètement la base de données PCB Inspector
"""

import pymysql
import logging
import json
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration MySQL
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "pcb_inspector",
    "port": 3306
}

def reset_database():
    """Supprime et recrée complètement la base de données"""
    logger.info("🔄 Réinitialisation de la base de données PCB Inspector...")
    
    # Connexion sans spécifier la base de données
    conn = pymysql.connect(
        host=DB_CONFIG["host"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        port=DB_CONFIG["port"],
        cursorclass=pymysql.cursors.DictCursor
    )
    
    try:
        with conn.cursor() as cursor:
            # Supprimer la base de données si elle existe
            logger.info("🗑️ Suppression de l'ancienne base de données...")
            cursor.execute("DROP DATABASE IF EXISTS pcb_inspector")
            
            # Créer une nouvelle base de données
            logger.info("📅 Création de la nouvelle base de données...")
            cursor.execute("CREATE DATABASE pcb_inspector")
            cursor.execute("USE pcb_inspector")
            
            # Créer la table inspections avec le bon schéma
            logger.info("🏗️ Création de la table inspections...")
            cursor.execute("""
                CREATE TABLE inspections (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    pcb_id VARCHAR(50),
                    status ENUM('passed','failed') NOT NULL,
                    defects JSON,
                    operator VARCHAR(100),
                    station VARCHAR(100),
                    components TEXT,
                    microbe_count INT DEFAULT 0,
                    image_path VARCHAR(255),
                    confidence FLOAT DEFAULT 0.0,
                    processing_time FLOAT DEFAULT 0.0,
                    timestamp DATETIME,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            """)
            
            # Créer la table alerts
            logger.info("🏗️ Création de la table alerts...")
            cursor.execute("""
                CREATE TABLE alerts (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    message TEXT,
                    level VARCHAR(20),
                    ack BOOLEAN DEFAULT FALSE,
                    created_at DATETIME
                )
            """)
            
            # Créer la table operators
            logger.info("🏗️ Création de la table operators...")
            cursor.execute("""
                CREATE TABLE operators (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    shift VARCHAR(50) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Créer la table stations
            logger.info("🏗️ Création de la table stations...")
            cursor.execute("""
                CREATE TABLE stations (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    line VARCHAR(50) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Insérer les données par défaut
            logger.info("📊 Insertion des données par défaut...")
            
            # Opérateurs par défaut
            cursor.execute("""
                INSERT INTO operators (name, shift) VALUES 
                ('admin', 'jour'),
                ('henri', 'jour'),
                ('operator1', 'matin'),
                ('operator2', 'après-midi'),
                ('Opérateur Desktop', 'jour')
            """)
            
            # Stations par défaut
            cursor.execute("""
                INSERT INTO stations (name, line) VALUES 
                ('Station Vision Desktop', 'line-desktop'),
                ('Station Vision1', 'line-1'),
                ('Station Vision2', 'line-2'),
                ('Station Vision3', 'line-3')
            """)
            
            # Quelques inspections de test
            logger.info("🧪 Insertion d'inspections de test...")
            test_inspections = [
                {
                    "pcb_id": "PCB-TEST-001",
                    "status": "passed",
                    "defects": json.dumps([]),
                    "operator": "admin",
                    "station": "Station Vision Desktop",
                    "components": "resistance (0.95)",
                    "microbe_count": 0,
                    "confidence": 95.5,
                    "processing_time": 2.1,
                    "timestamp": datetime.now()
                },
                {
                    "pcb_id": "PCB-TEST-002", 
                    "status": "failed",
                    "defects": json.dumps([{"type": "court circuit", "severity": "Majeur", "confidence": 0.87}]),
                    "operator": "henri",
                    "station": "Station Vision1",
                    "components": "resistance (0.92)",
                    "microbe_count": 0,
                    "confidence": 87.0,
                    "processing_time": 2.3,
                    "timestamp": datetime.now()
                }
            ]
            
            for inspection in test_inspections:
                cursor.execute("""
                    INSERT INTO inspections 
                    (pcb_id, status, defects, operator, station, components, 
                     microbe_count, confidence, processing_time, timestamp)
                    VALUES (%(pcb_id)s, %(status)s, %(defects)s, %(operator)s, 
                            %(station)s, %(components)s, %(microbe_count)s, 
                            %(confidence)s, %(processing_time)s, %(timestamp)s)
                """, inspection)
            
            conn.commit()
            logger.info("✅ Base de données réinitialisée avec succès!")
            
            # Vérification
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            logger.info(f"📋 Tables créées: {[table['Tables_in_pcb_inspector'] for table in tables]}")
            
            cursor.execute("DESCRIBE inspections")
            columns = cursor.fetchall()
            logger.info(f"🔍 Colonnes de la table inspections: {[col['Field'] for col in columns]}")
            
            cursor.execute("SELECT COUNT(*) as count FROM inspections")
            count = cursor.fetchone()
            logger.info(f"📊 Inspections de test insérées: {count['count']}")
            
    except Exception as e:
        logger.error(f"❌ Erreur lors de la réinitialisation: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    print("🚨 ATTENTION: Ce script va supprimer TOUTES les données existantes!")
    response = input("Êtes-vous sûr de vouloir continuer? (oui/non): ")
    
    if response.lower() in ['oui', 'yes', 'y', 'o']:
        reset_database()
        print("\n🎉 Réinitialisation terminée!")
        print("📝 Vous pouvez maintenant relancer le serveur Flask:")
        print("   python flask_backend_fixed.py")
    else:
        print("❌ Opération annulée")
