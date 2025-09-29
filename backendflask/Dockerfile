# Utilise l’image officielle Python
FROM python:3.11

# Crée un dossier de travail
WORKDIR /app

# Copie les dépendances
COPY backend/requirements.txt .

# Installe les dépendances
RUN pip install --no-cache-dir -r requirements.txt

# Copie le code source backend
COPY backend/ .

# Expose le port Flask
EXPOSE 5000

# Lance l’application
CMD ["python", "app.py"]
