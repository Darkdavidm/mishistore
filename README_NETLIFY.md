# Despliegue en Netlify con control de **AGOTADO** en vivo

Esta carpeta (`netlify_site/`) habilita el cambio en tiempo real de productos **AGOTADO / DISPONIBLE** desde tu celular usando el **triple toque en el logo**, sin tener que volver a exportar ni redesplegar en Netlify cada vez que un producto se termina.

## Configuración única (solo la primera vez)

1. **Exporta tu catálogo web:**
   - Abre el Panel Admin (`app.py`) y haz clic en **Exportar Web**.
   - Guarda (o reemplaza) el archivo descargado como:
     `netlify_site/public/index.html`

2. **Sube `netlify_site` a Netlify:**
   - **Opción Git (recomendada):** Sube el contenido de `netlify_site/` a tu repositorio conectado en Netlify (con `netlify.toml`, `package.json`, `netlify/functions/stock.mts` y `public/index.html`). Netlify instalará `@netlify/blobs` y `@netlify/functions` automáticamente.
   - **Opción Netlify CLI:** Desde la carpeta `netlify_site/`, ejecuta `npm install` y luego `netlify deploy --prod`.

   > Nota: Si solo arrastras `public/index.html` a Netlify Drop sin las funciones, el sello rojo funcionará únicamente como vista previa local en tu celular.

3. **Configura tu PIN secreto de administrador:**
   - En el panel de Netlify ve a **Site configuration → Environment variables**.
   - Crea la variable:
     - **Key:** `STOCK_ADMIN_PIN`
     - **Value:** tu PIN secreto (por ejemplo `2468`)
     - **Scope:** incluye **Functions**
   - Haz **redeploy** una única vez para que la función tome la variable.

## Uso diario desde tu celular

1. Abre tu catálogo publicado en Netlify.
2. Entra a cualquier producto y haz **triple toque rápido en el logo de la tienda**.
3. En la tarjeta **📦 Estado de Disponibilidad (En vivo)**, toca **`🔴 Marcar como AGOTADO (sello rojo)`** (o **`🟢 Quitar sello y poner DISPONIBLE`**).
4. La primera vez te pedirá tu `STOCK_ADMIN_PIN` y lo recordará en ese celular.
5. Listo: todos los clientes verán inmediatamente el sello rojo notarial **AGOTADO** (y si lo actualizas en un futuro deploy de `index.html`, los agotados guardados en Netlify Blobs **se conservan**).
