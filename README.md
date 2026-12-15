# DashLocal

> **🌐 Web:** [Abrir DashLocal](https://mmahyaoui877-afk.github.io/DashLocal/)

DashLocal es una página de inicio personal, estática y adaptable que reúne enlaces, fechas clave, notas rápidas y búsquedas web en un único panel. Está hecha con HTML, CSS y JavaScript sin dependencias externas ni servicios de backend. Tus enlaces, notas y tema se guardan en el almacenamiento local del navegador (`localStorage`, clave `dashlocal_v1`). Si permites el acceso a tu ubicación, la ciudad y la temperatura actual aparecen junto al reloj; las coordenadas se envían a Open-Meteo para consultar el tiempo y a BigDataCloud para identificar la ciudad. No se guarda la ubicación.

## Funciones

- Organiza accesos en Estudios y proyectos, Herramientas y utilidades, y Entretenimiento.
- Añade y elimina enlaces y recordatorios; consulta los días restantes y el progreso hacia cada fecha.
- Guarda automáticamente las notas y el tema claro u oscuro.
- Detecta la ubicación con el permiso del navegador y consulta la temperatura actual con Open-Meteo y la ciudad con BigDataCloud, sin claves API. Si no concedes el permiso o falla una consulta, el bloque del tiempo permanece oculto.
- Importa y exporta el estado completo en JSON para crear copias de seguridad o trasladar tus datos.

## Búsqueda y atajos

Escribe un término y pulsa **Enter** o **Buscar**. Si no indicas un comando, se usa Google. También puedes anteponer uno de estos comandos:

| Comando | Buscador |
| --- | --- |
| `!g` | Google |
| `!yt` | YouTube |
| `!gh` | GitHub |
| `!w` | Wikipedia |
| `!d` | DuckDuckGo |
| `!ai` | Gemini |

Por ejemplo, `!gh diseño web` busca “diseño web” en GitHub. Si ya escribiste un término, pulsa una de las píldoras para buscarlo con ese servicio; si el campo está vacío, la píldora selecciona el comando para que escribas después.

## Empezar

Mantén `index.html`, `css/style.css` y `js/app.js` juntos en la estructura del proyecto. Puedes abrir `index.html` directamente en un navegador o servir la carpeta localmente:

```bash
python3 -m http.server 8000
```

Después visita `http://localhost:8000`. Para solicitar la ubicación, el navegador requiere un contexto seguro: `localhost` y GitHub Pages lo permiten; abrir el archivo directamente puede no hacerlo. Los datos se guardan por navegador y origen: una copia abierta como archivo, una dirección `localhost` y una publicación de GitHub Pages tienen almacenamientos separados. La geolocalización solo se solicita al cargar la página; si la autorizas, sus coordenadas se comparten con Open-Meteo y BigDataCloud para mostrar el tiempo y la ciudad, pero no se guardan en DashLocal. Si la rechazas o los servicios no están disponibles, el reloj sigue funcionando sin mostrar el bloque del tiempo. Usa **Exportar (.json)** e **Importar (.json)** para mover o respaldar tus enlaces, fechas, notas y tema.

## Configurar DashLocal como página de inicio

El nombre y la ubicación de estas opciones dependen del navegador y de su versión. Primero abre DashLocal y copia su dirección: puede ser la dirección local de `index.html`, `http://localhost:8000` o la URL publicada en GitHub Pages. Para usarlo en distintos dispositivos, normalmente conviene la URL de Pages.

- **Chrome:** abre Configuración → Al iniciar → Abrir una página específica o un conjunto de páginas y añade la dirección. Esto configura el inicio del navegador; la página de nueva pestaña puede tener un ajuste independiente.
- **Firefox:** abre Ajustes → Inicio → Página de inicio y ventanas nuevas, selecciona una URL personalizada y pégala.
- **Microsoft Edge:** abre Configuración → Inicio, página principal y nuevas pestañas; configura las páginas que se abrirán al iniciar y, si quieres, activa el botón de inicio con esa dirección.
- **Safari:** en Ajustes/Preferencias → General, establece la página de inicio; las opciones para ventanas y pestañas nuevas son independientes.

Si tu navegador no permite establecer una URL local como inicio, publica DashLocal en GitHub Pages o guarda la dirección como marcador y usa el ajuste que permita abrir ese marcador al iniciar.

## Publicar en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub. `index.html` debe estar en la raíz y las carpetas `css/` y `js/` deben conservarse junto a él.
2. En el repositorio, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama que contiene el proyecto (por ejemplo, `main`) y la carpeta `/(root)`; pulsa **Save**.
5. Cuando termine la publicación, abre la URL que muestra GitHub Pages. En un repositorio de proyecto suele tener la forma `https://<usuario>.github.io/<repositorio>/`.

No se necesita un proceso de compilación. Los datos no se suben al repositorio: permanecen en el almacenamiento local del navegador que uses para abrir la página.

## Licencia

Consulta [`LICENSE`](LICENSE) para identificar la licencia del proyecto y acceder a sus términos oficiales. El archivo contiene una referencia breve, no el texto jurídico íntegro.
