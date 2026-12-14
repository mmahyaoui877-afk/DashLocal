# Especificación Técnica: DashLocal

## 1. Objetivo y Restricciones Legales
- Aplicación web *client-side* (página de inicio personalizable / custom startpage) 100% estática y portable, lista para desplegar en GitHub Pages.
- **Cero dependencias externas:** HTML5, CSS3 y JavaScript (ES6+) puro. Sin frameworks, sin CDNs y sin llamadas a APIs externas.
- **Propiedad intelectual y Licencia:** Publicada bajo licencia **CC BY-NC-SA 4.0** (uso gratuito, prohibida su venta o uso comercial). Todos los iconos deben ser SVG inline genéricos escritos por código o iniciales estilizadas. Prohibido usar logos de marcas registradas.
- **Idioma de la interfaz:** Castellano.

## 2. Arquitectura Visual (Layout)
- **Sidebar fija izquierda (260px):** Logo "DashLocal" + etiqueta "100% Local • Privado", reloj digital en tiempo real con fecha en castellano, menú de filtrado rápido por secciones, botones inferiores de `Importar (.json)`, `Exportar (.json)` y conmutador `Claro / Oscuro`.
- **Área principal (Grid Bento):**
  - **Fila superior:** Barra de búsqueda ancha con Google como motor por defecto y soporte de comandos (`!g` Google, `!yt` YouTube, `!gh` GitHub, `!w` Wikipedia, `!d` DuckDuckGo, `!ai` Gemini), acompañada de píldoras clicables de atajos debajo.
  - **Fila central (2 columnas asimétricas):**
    - Izquierda (65%): Bloque *Estudios y Proyectos* con tarjetas grandes (icono SVG, título, etiqueta de categoría y botón de eliminar al pasar el ratón) + botón `+ Nuevo enlace`.
    - Derecha (35%): Bloque *Plazos y Fechas Clave* con contador de días restantes, barra de progreso visual y botón `+ Nuevo recordatorio`.
  - **Fila inferior (2 columnas):**
    - Izquierda: Bloque *Herramientas y Utilidades* (enlaces compactos tipo píldora).
    - Derecha: Bloque *Bloc de Notas Rápidas* (`<textarea>` con autoguardado instantáneo).
  - **Pie de página:** Barra horizontal compacta *Entretenimiento y Acceso Rápido*.

## 3. Paleta de Colores Oficial
- Fondos modo oscuro: `--bg-main: #120e1c`, `--bg-sidebar: #181326`, `--bg-card: #1f1830`, `--bg-card-hover: #29203f`.
- Escala violeta obligatoria:
  `#dec9e9`, `#dac3e8`, `#d2b7e5`, `#c19ee0`, `#b185db`, `#a06cd5`, `#9163cb`, `#815ac0`, `#7251b5`, `#6247aa`.
- Modo claro (`[data-theme="light"]`): Invertir superficies usando `#dec9e9` y `#dac3e8` como fondos suaves y `#6247aa` / `#181326` para textos y bordes de alto contraste.

## 4. Esquema de Datos y Exportación Completa (`localStorage` key: `dashlocal_v1`)
La exportación e importación `.json` debe incluir absolutamente todo el objeto de estado (`appVersion`, `theme`, `links`, `deadlines`, `notes`):

```json
{
  "appVersion": "1.0.0",
  "theme": "dark",
  "links": [
    { "id": "1", "section": "estudios", "title": "Google Classroom", "url": "[https://classroom.google.com](https://classroom.google.com)", "tag": "Clases" },
    { "id": "2", "section": "estudios", "title": "IsardVDI", "url": "[https://isard.politecnicllevant.cat](https://isard.politecnicllevant.cat)", "tag": "Máquinas Virtuales" },
    { "id": "3", "section": "estudios", "title": "Gemini IA", "url": "[https://gemini.google.com](https://gemini.google.com)", "tag": "Asistente IA" },
    { "id": "4", "section": "herramientas", "title": "GitHub", "url": "[https://github.com](https://github.com)", "tag": "Repositorios" },
    { "id": "5", "section": "herramientas", "title": "DevDocs", "url": "[https://devdocs.io](https://devdocs.io)", "tag": "Documentación" },
    { "id": "6", "section": "ocio", "title": "YouTube", "url": "[https://youtube.com](https://youtube.com)", "tag": "Vídeo" }
  ],
  "deadlines": [
    { "id": "d1", "title": "Presentación Práctica UT3 IA", "startDate": "2026-12-01", "targetDate": "2026-12-20" }
  ],
  "notes": "• Repasar presentación UT3 IA\n• Verificar exportación completa en JSON"
}