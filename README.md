# 🧊 Rubik's Cube 3D

Un Rubik's Cube 3D interactif fait avec **Babylon.js**, optimisé pour le mobile.
L'APK Android est compilé **automatiquement** par GitHub Actions (aucun ordinateur puissant nécessaire).

## ✨ Fonctionnalités
- Cube 3D manipulable au doigt (rotation / zoom).
- Boutons pour tourner chaque face (U, D, L, R, F, B).
- Bascule sens horaire / anti-horaire.
- Mélange aléatoire et réinitialisation.
- Interface plein écran adaptée au téléphone.

## 📁 Arborescence
```
rubiks-cube-3d/
├── config.xml                     # Config Cordova (nom, orientation…)
├── package.json
├── .gitignore
├── .github/
│   └── workflows/
│       └── build-apk.yml          # Compile l'APK automatiquement
└── www/                           # L'application web
    ├── index.html
    ├── style.css
    └── script.js
```

## 📱 Tester tout de suite (sans APK)
Ouvre simplement `www/index.html` dans un navigateur.

## 🤖 Obtenir l'APK
1. Crée un dépôt GitHub et envoie ces fichiers (voir commandes Termux plus bas).
2. Va dans l'onglet **Actions** de ton dépôt GitHub.
3. Le workflow *Build APK* se lance tout seul à chaque push.
4. Une fois terminé (✅ vert), ouvre le job → section **Artifacts** → télécharge `rubiks-cube-3d-apk`.
5. Décompresse le `.zip` : à l'intérieur se trouve ton `.apk` à installer sur le téléphone.

> ⚠️ L'APK est en mode *debug*. Pour l'installer, autorise les « sources inconnues » sur ton Android.

## 🧪 Compiler en local (facultatif)
```bash
npm install -g cordova
cordova platform add android
cordova build android --debug
```

## 📜 Licence
MIT
