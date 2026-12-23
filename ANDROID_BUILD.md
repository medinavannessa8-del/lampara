# Compilar el archivo `.apk` de Lámpara con Capacitor

Este proyecto ya incluye el proyecto nativo de Android en la carpeta `android/` configurado con Capacitor (`app.lampara.estudios`).

## Requisitos en tu computadora
1. **Node.js 20+**
2. **Android Studio** (incluye Android SDK y JDK 17+)

## Pasos para generar el `.apk`

1. Descarga o clona este proyecto e instala dependencias:
   ```bash
   npm install
   ```

2. (Opcional) Si publicaste la app en otra URL distinta, crea un archivo `.env` antes de compilar:
   ```env
   VITE_API_BASE_URL="https://ais-pre-wbwok6c7k3k6dwdirmi3iq-935913207997.us-east1.run.app"
   ```

3. Compila la web y sincroniza los archivos hacia Android:
   ```bash
   npm run android:sync
   ```

4. Genera el `.apk`:
   - **Desde Android Studio (recomendado):**
     ```bash
     npm run android:open
     ```
     Luego en Android Studio ve a **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - **Desde la terminal (sin abrir el IDE):**
     - En Linux/macOS:
       ```bash
       cd android && ./gradlew assembleDebug
       ```
     - En Windows:
       ```bat
       cd android && gradlew.bat assembleDebug
       ```

El archivo instalable se generará en:
`android/app/build/outputs/apk/debug/app-debug.apk`
