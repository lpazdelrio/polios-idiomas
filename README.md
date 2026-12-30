# PoliOS — Plan Dual y Trilingüe

Tu aplicación personal de idiomas **100% offline** (sin servidores externos, sin suscripciones y sin depender de internet tras la primera carga) para:

- **Inglés (Reactivación Rápida):** Sprint de B1 → B1+/B2 y mantenimiento.
- **Italiano (Carril Principal):** de cero (A0) a B1 con guía fonética clicable y Escudo Anti-Itañol.
- **Francés (Fase 3):** congelado automáticamente hasta acreditar Italiano B1 para evitar mezclas (con opción manual de desbloqueo bajo aviso).

---

## 1. Cómo abrir PoliOS en tu Ordenador (PC / PWA)

Una vez subido este proyecto a tu repositorio de GitHub:

1. Entra en tu repositorio en GitHub y haz clic en la pestaña **Settings** (Configuración).
2. En el menú izquierdo, haz clic en **Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Cada vez que subas cambios a la rama `main`, se ejecutará el flujo automático **Deploy Web PWA & Build Android APK**.
5. En la pestaña **Actions**, entra en la última ejecución en verde y haz clic en el enlace que aparece bajo **Desplegar PWA en GitHub Pages** (tendrá la forma `https://tu-usuario.github.io/nombre-del-repo/`).
6. **Para instalarla en tu PC como aplicación offline:** abre ese enlace en Chrome o Edge y pulsa el icono de **Instalar** en la barra de direcciones.

---

## 2. Cómo descargar e instalar el APK en tu Móvil Android

No necesitas instalar Android Studio ni programas técnicos en tu ordenador: GitHub compila el `.apk` por ti en la nube.

1. Entra en tu repositorio de GitHub y haz clic en la pestaña **Actions** (arriba).
2. Haz clic en la última ejecución del flujo **Deploy Web PWA & Build Android APK** (cuando tenga el check verde ✓).
3. Baja hasta la sección **Artifacts** (Artefactos) al final de la página.
4. Haz clic en **`PoliOS-Android-APK`** para descargar un archivo `.zip`.
5. Descomprime el `.zip` y pasa el archivo `app-debug.apk` a tu móvil Android (o descárgalo directamente desde el navegador de tu móvil).
6. Tócalo para instalarlo (si Android pregunta, permite instalar aplicaciones desde tu navegador o gestor de archivos).

> **Consejo para audio offline en Android:** dentro de PoliOS entra en **Ajustes → Probar voces offline**. Si falta algún idioma, abre en tu móvil **Ajustes de Android → Sistema → Idiomas → Salida de texto a voz → Motor de Google → Instalar datos de voz** y descarga Inglés, Italiano y Francés.

---

## 3. Cómo sincronizar tu progreso entre PC y Android (opcional)

Tus datos siempre se guardan en local. Si quieres sincronizar PC ↔ Android en 1 clic:

1. Puedes usar **Exportar JSON / Importar JSON** desde la pantalla **Ajustes**.
2. O activar la sincronización con un **GitHub Gist privado**:
   - En GitHub, ve a **Settings → Developer settings → Personal access tokens → Tokens (classic)** y genera un token marcando **solo el permiso `gist`**.
   - Pega ese token en **PoliOS → Ajustes → Sincronización PC ↔ Android** y pulsa **Sincronizar ahora (1 clic)**.
   - Copia el **Gist ID** que se genera automáticamente y pégalo junto con tu token en tu otro dispositivo.
   - El token se guarda únicamente en tu dispositivo y **nunca** se exporta en tus copias JSON.
