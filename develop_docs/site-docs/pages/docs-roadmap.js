// Developer guide - Changelog and roadmap.
// Sources: CHANGELOG.md (v0.0.2 to v1.0.0), develop_docs/boat-rudder.md section 9,
// develop_docs/reference/security.md (Known gaps). Open items checked against the code 2026-12-29.

docPage({ link: "docs-roadmap", blocks: [

    p(
        "Each release's notes live in <code>CHANGELOG.md</code>, newest first. <code>scripts/release.sh</code> publishes a release's section as its notes on GitHub, and the dashboard's Updates page shows them before you install - see " + a("/page/docs-updates", "Updates") + ".",
        "Las notas de cada versión están en <code>CHANGELOG.md</code>, de la más nueva a la más vieja. <code>scripts/release.sh</code> publica la sección de una versión como sus notas en GitHub, y la página Updates del panel las muestra antes de instalar; ver " + a("/page/docs-updates", "Actualizaciones") + "."),

    h2("Releases", "Versiones"),
    table([
        ["Version", "Highlights"],
        ["1.0.0", "An image editor and a search box in the media library, extensions updated and restarted with one click, changing an entry's author, entries by Authors that can't carry scripts, a shutdown that never hangs"],
        ["0.0.9", "A news section beside the blog, a Featured news home layout, /content, an Edition line on news, Website in the social block"],
        ["0.0.8", "Article index and related articles blocks, terminal block, more code languages, entry translation, extensions that answer private images, authors editing during maintenance, working while signed out in another tab"],
        ["0.0.7", "Blog comments from every epoch, site search, extensions, absolute-form requests, rich text WAP can read, several sites on one address"],
        ["0.0.6", "The read-only Observador role, permanent usernames, maintenance mode, running behind a front, full certificate chains"],
        ["0.0.5", "Updates from the dashboard"],
        ["0.0.4", "Versions, manifests, signed releases and the updater"],
        ["0.0.3", "Gallery block editing"],
        ["0.0.2", "Browser detection from the dashboard, the theme customizer, favicons, per-theme stylesheets, BEM class names, the WAP gateway, code highlighting and QR short links"],
    ], [
        ["Versión", "Lo principal"],
        ["1.0.0", "Un editor de imágenes y un buscador en la biblioteca de medios, extensiones que se actualizan y reinician con un clic, cambio del autor de una entrada, entradas de Autores que no pueden llevar scripts, un cierre del servidor que nunca queda esperando"],
        ["0.0.9", "Una sección de noticias junto al blog, el diseño de portada Noticia destacada, /content, una línea de Edición en las noticias, Website en el bloque social"],
        ["0.0.8", "Bloques de índice de artículos y artículos relacionados, bloque terminal, más lenguajes de código, traducción de entradas, extensiones que responden imágenes privadas, autores que editan durante el mantenimiento, seguir trabajando tras cerrar sesión en otra pestaña"],
        ["0.0.7", "Comentarios en el blog desde todas las épocas, búsqueda en el sitio, extensiones, peticiones en forma absoluta, texto enriquecido legible en WAP, varios sitios en una misma dirección"],
        ["0.0.6", "El rol de solo lectura Observador, nombres de usuario permanentes, modo mantenimiento, funcionamiento detrás de un front, cadenas de certificados completas"],
        ["0.0.5", "Actualizaciones desde el panel"],
        ["0.0.4", "Versiones, manifiestos, versiones firmadas y el actualizador"],
        ["0.0.3", "Edición del bloque galería"],
        ["0.0.2", "Detección de navegadores desde el panel, el personalizador de temas, favicons, hojas de estilo por tema, nombres de clase BEM, el gateway WAP, resaltado de código y enlaces cortos para QR"],
    ]),
    p(
        "Each entry in the file is grouped by feature, with <strong>Added</strong>, <strong>Changed</strong> and <strong>Fixed</strong> lists. A change that needs a step from you - a migration script to run with mongosh, a setting to add - says so in its entry.",
        "Cada entrada del archivo está agrupada por función, con listas <strong>Added</strong>, <strong>Changed</strong> y <strong>Fixed</strong>. Un cambio que requiere un paso tuyo (un script de migración para correr con mongosh, un ajuste que agregar) lo dice en su entrada."),

    h3("Writing an entry", "Escribir una entrada"),
    ul([
        "Under ## Unreleased, in a ### section named after the feature, not the file.",
        "Written for the person running the site - what they will see or must do, not which function changed.",
        "Before tagging, rename ## Unreleased to the new version, because release.sh publishes that section as the release notes.",
    ], [
        "Debajo de ## Unreleased, en una sección ### con el nombre de la función, no del archivo.",
        "Escrita para quien administra el sitio, con lo que va a ver o tiene que hacer, no qué función cambió.",
        "Antes de etiquetar, renombra ## Unreleased con la versión nueva, porque release.sh publica esa sección como notas de la versión.",
    ]),

    h2("Coming in the next versions", "Lo que viene en las próximas versiones"),
    p(
        "In order of priority, the first one first:",
        "En orden de prioridad, primero lo primero:"),
    table([
        ["#", "Feature", "What it brings"],
        ["1", "RSS and JSON feeds", "Follow new news and blog entries from a feed reader, as notifications"],
        ["2", "News and blog API", "Read the news and the blog from a client application"],
        ["3", "RealPlayer video server", "Video streamed to RealPlayer, the player of the era"],
        ["4", "Micro-BBS", "Content and comments through a small bulletin board system"],
        ["5", "IRC chat", "Chat with the site's community over IRC"],
    ], [
        ["#", "Función", "Qué aporta"],
        ["1", "Feeds RSS y JSON", "Seguir las nuevas noticias y entradas del blog desde un lector de feeds, como notificaciones"],
        ["2", "API de noticias y blog", "Leer las noticias y el blog desde una aplicación cliente"],
        ["3", "Servidor de video RealPlayer", "Video transmitido a RealPlayer, el reproductor de la época"],
        ["4", "Micro-BBS", "Contenido y comentarios mediante un pequeño sistema BBS"],
        ["5", "Chat por IRC", "Chatear con la comunidad del sitio por IRC"],
    ]),

    h3("Also pending", "También pendiente"),
    table([
        ["Area", "Pending"],
        ["Search engines", "Open Graph and JSON-LD metadata for epoch 3"],
        ["Home page", "A dashboard editor for the home content; today it is the / entry's blocks, or a built-in list"],
        ["Galleries", "Readable addresses, /gallery/<slug> instead of the id"],
        ["WAP", "Connection-oriented WSP on port 9201, more testing on real phones, a page size per device"],
        ["Extensions", "Public pages, blocks for the retro epochs, static assets, a member role, packaging"],
        ["Security", "Running the service as its own user instead of root, a CSRF check on the login form, slowing down repeated failed sign-ins, repository clean-up"],
        ["Performance", "Analytics written in batches instead of on every request"],
    ], [
        ["Área", "Pendiente"],
        ["Buscadores", "Metadatos Open Graph y JSON-LD para la época 3"],
        ["Portada", "Un editor en el panel para el contenido de la portada; hoy son los bloques de la entrada /, o una lista incorporada"],
        ["Galerías", "Direcciones legibles, /gallery/<slug> en lugar del id"],
        ["WAP", "WSP orientado a conexión en el puerto 9201, más pruebas en teléfonos reales, un tamaño de página por dispositivo"],
        ["Extensiones", "Páginas públicas, bloques para las épocas retro, recursos estáticos, un rol member, empaquetado"],
        ["Seguridad", "Ejecutar el servicio con su propio usuario en lugar de root, una comprobación CSRF en el formulario de login, frenar los intentos fallidos repetidos de inicio de sesión, limpieza del repositorio"],
        ["Rendimiento", "Analíticas escritas en lotes en lugar de en cada petición"],
    ]),
    note(
        "Until the service runs as its own user, keep the server behind the anti-DDoS settings, use long passwords, and give the Administrador role only to people who need it.",
        "Hasta que el servicio corra con su propio usuario, mantén el servidor con los ajustes anti-DDoS, usa contraseñas largas y dale el rol Administrador solo a quien lo necesite."),

    h2("Known limits", "Límites conocidos"),
    ul([
        "One database per site: several sites on one machine are several processes, each with its own configuration.",
        "The dashboard needs a current browser; old browsers read the site but cannot edit it.",
        "Uploads: 10 MiB per request.",
        "Templates are read from disk on every request - simple to edit live, but a slow disk slows every page.",
    ], [
        "Una base de datos por sitio: varios sitios en una máquina son varios procesos, cada uno con su configuración.",
        "El panel necesita un navegador actual; los navegadores antiguos leen el sitio pero no pueden editarlo.",
        "Subidas: 10 MiB por petición.",
        "Las plantillas se leen del disco en cada petición: fácil de editar en vivo, pero un disco lento hace lenta cada página.",
    ]),
]});
