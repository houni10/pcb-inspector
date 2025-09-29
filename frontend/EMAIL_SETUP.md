# 📧 Configuration Email - PCB Inspector

## Configuration Gmail (Recommandé)

### 1. Prérequis Gmail
- Compte Gmail actif
- Authentification à 2 facteurs activée

### 2. Générer un mot de passe d'application
1. Allez dans votre [compte Google](https://myaccount.google.com/)
2. Sécurité → Authentification en 2 étapes
3. Mots de passe des applications
4. Sélectionnez "Mail" et générez un mot de passe
5. Copiez le mot de passe généré (16 caractères)

### 3. Configurer les variables d'environnement
Éditez le fichier `.env.local` :

```env
EMAIL_USER=votre-email@gmail.com
EMAIL_PASS=abcd-efgh-ijkl-mnop
```

## Configuration SMTP Alternative

Pour un autre provider email, modifiez `app/api/complaints/route.ts` :

```javascript
const emailConfig = {
  host: "smtp.votre-provider.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}
```

## Test de l'envoi

1. Lancez le serveur : `npm run dev`
2. Allez sur le dashboard
3. Cliquez sur une inspection dans le tableau
4. Créez une réclamation via le modal
5. Vérifiez la réception à henirebhi00@gmail.com

## Format de l'email

Les réclamations sont envoyées avec :
- **Destinataire :** henirebhi00@gmail.com
- **Format :** HTML stylé + version texte
- **Contenu :** 
  - PCB ID, Station, Opérateur
  - Priorité avec emoji (🟢🟡🔴🚨)
  - Catégorie (Défaut/Qualité/Équipement/Processus)
  - Description complète
  - Horodatage français

## Dépannage

### Erreur d'authentification
- Vérifiez que l'auth 2FA est active
- Utilisez le mot de passe d'application, pas votre mot de passe Gmail
- Le nom d'utilisateur doit être votre email complet

### Emails non reçus
- Vérifiez les spams
- Testez avec `node -e "console.log(process.env.EMAIL_USER)"` pour vérifier les variables
- Regardez les logs du serveur Next.js

### Autres providers
- **Outlook :** `smtp-mail.outlook.com:587`
- **Yahoo :** `smtp.mail.yahoo.com:587`  
- **Custom SMTP :** Contactez votre provider

## Sécurité

⚠️ **Important :**
- Ne committez jamais `.env.local` 
- Le fichier est déjà dans `.gitignore`
- Utilisez des mots de passe d'application, pas vos mots de passe principaux
