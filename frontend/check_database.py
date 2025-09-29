#!/usr/bin/env python3
"""
Script pour vérifier l'état de la base de données PCB Inspector
"""

import pymysql
import logging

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

def check_database():
    """Vérifie l'état de la base de données"""
    logger.info("🔍 Vérification de la base de données PCB Inspector...")
    
    try:
        # Connexion à MySQL
        conn = pymysql.connect(
            host=DB_CONFIG["host"],
            user=DB_CONFIG["user"],
            password=DB_CONFIG["password"],
            port=DB_CONFIG["port"],
            cursorclass=pymysql.cursors.DictCursor
        )
        
        with conn.cursor() as cursor:
            # Vérifier si la base de données existe
            cursor.execute("SHOW DATABASES LIKE 'pcb_inspector'")
            db_exists = cursor.fetchone()
            
            if not db_exists:
                logger.error("❌ La base de données 'pcb_inspector' n'existe pas!")
                return False
            
            logger.info("✅ Base de données 'pcb_inspector' trouvée")
            
            # Se connecter à la base de données
            cursor.execute("USE pcb_inspector")
            
            # Vérifier les tables
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            table_names = [table[f'Tables_in_{DB_CONFIG["database"]}'] for table in tables]
            
            logger.info(f"📋 Tables trouvées: {table_names}")
            
            # Vérifier la structure de la table inspections
            if 'inspections' in table_names:
                cursor.execute("DESCRIBE inspections")
                columns = cursor.fetchall()
                column_names = [col['Field'] for col in columns]
                
                logger.info(f"🔍 Colonnes de la table inspections: {column_names}")
                
                # Vérifier les colonnes requises
                required_columns = ['pcb_id', 'status', 'defects', 'operator', 'station', 
                                  'components', 'microbe_count', 'image_path', 'confidence', 'processing_time']
                
                missing_columns = [col for col in required_columns if col not in column_names]
                
                if missing_columns:
                    logger.error(f"❌ Colonnes manquantes: {missing_columns}")
                    return False
                else:
                    logger.info("✅ Toutes les colonnes requises sont présentes")
                
                # Compter les inspections
                cursor.execute("SELECT COUNT(*) as count FROM inspections")
                count = cursor.fetchone()
                logger.info(f"📊 Nombre d'inspections: {count['count']}")
                
            else:
                logger.error("❌ Table 'inspections' non trouvée!")
                return False
            
            # Vérifier les autres tables
            for table_name in ['alerts', 'operators', 'stations']:
                if table_name in table_names:
                    cursor.execute(f"SELECT COUNT(*) as count FROM {table_name}")
                    count = cursor.fetchone()
                    logger.info(f"📊 Nombre d'enregistrements dans {table_name}: {count['count']}")
                else:
                    logger.warning(f"⚠️ Table '{table_name}' non trouvée")
        
        conn.close()
        logger.info("✅ Vérification terminée - Base de données OK!")
        return True
        
    except pymysql.err.OperationalError as e:
        if e.args[0] == 1049:  # Database doesn't exist
            logger.error("❌ Base de données 'pcb_inspector' n'existe pas!")
        else:
            logger.error(f"❌ Erreur de connexion MySQL: {e}")
        return False
    except Exception as e:
        logger.error(f"❌ Erreur lors de la vérification: {e}")
        return False

if __name__ == "__main__":
    success = check_database()
    
    if not success:
        print("\n🔧 Solutions possibles:")
        print("1. Exécuter: python reset_database.py")
        print("2. Vérifier que XAMPP/MySQL est démarré")
        print("3. Vérifier la configuration dans DB_CONFIG")
    else:
        print("\n🎉 Base de données prête à l'emploi!")
