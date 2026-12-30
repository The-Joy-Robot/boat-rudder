// Developer guide - Map of the source tree.
// Source: develop_docs/reference/architecture.md (Directory Structure), README.md (Project Layout)

docPage({ link: "docs-source-map", blocks: [

    p(
        "Where things live, and the rule behind each folder. When you are looking for something, the question is usually which layer owns it: sockets in <code>web_server/</code>, markup in <code>html/</code>, MongoDB in <code>db/</code>, one visual component per folder in <code>modules/</code>.",
        "Dónde está cada cosa, y la regla detrás de cada carpeta. Cuando buscas algo, la pregunta suele ser qué capa es su dueña: sockets en <code>web_server/</code>, marcado en <code>html/</code>, MongoDB en <code>db/</code>, un componente visual por carpeta en <code>modules/</code>."),

    h2("The repository", "El repositorio"),
    code(
        "boat-rudder/\n" +
        "  src/                    the server, in C17\n" +
        "  html/                   the web root: templates, themes, assets, uploaded content\n" +
        "  configs/                settings.conf and any <name>.conf for rundebug@<name>\n" +
        "  scripts/                build, run, install, update, backup, image optimizer\n" +
        "  sdk/                    brext.h / brext.c, compiled into every extension\n" +
        "  extensions/<name>/      installed extensions (not in git)\n" +
        "  tests/                  unit tests, run with ctest\n" +
        "  data/                   GeoLite2-Country.mmdb (optional)\n" +
        "  ssl/                    certificate and key\n" +
        "  develop_docs/           reference docs, plans, PlantUML diagrams, these pages' sources\n" +
        "  boat_rudder_builder.sh  the entry point for every script\n" +
        "  CMakeLists.txt, VERSION, CHANGELOG.md", ""),

    h2("src/", "src/"),
    table([
        ["Folder", "Owns", "Key files"],
        ["main.c", "Startup order, signals, shutdown", "-"],
        ["web_server/", "Sockets, accept and cleanup threads, anti-DDoS, TLS, PROXY protocol, HTTP parsing, the router, static files", "server_listener.c, connection_thread.c, http_router.c, http_request_parser.c, tls_context.c, utils/static_file_server.c"],
        ["html_builder/", "Assembling whole pages per epoch", "orchestrator.c (buildHomeWebSite, buildEntryWebSiteAtUrl...), page_layout.c (page_layout_wrap)"],
        ["modules/", "One renderer per visual component, public and dashboard", "menu/, blog_list/, entry_page/, entry_editor/, media_admin/, site_settings_admin/, analytics_view/, comments/, error/..."],
        ["db/", "Every MongoDB read and write", "mongodb_manager.c, auth.c, session_manager.c, cms_entries.c, cms_themes.c, short_links.c..."],
        ["utils/", "Shared helpers with no layer of their own", "config_loader.c, log.h, detect_epoch.c, template_utils.c, generate_url_theme.c, build_epoch_response.c, request_*.c, code_highlight.c, qr_generator/, mailer.c"],
        ["wap_gateway/", "The UDP WAP gateway and WBXML compiler", "wap_gateway.c, wbxml.c"],
        ["extensions/", "Finding, supervising and forwarding to extensions", "extensions.c"],
        ["third_party/", "Vendored code, unmodified", "stb_image.h"],
    ], [
        ["Carpeta", "Es dueña de", "Archivos clave"],
        ["main.c", "Orden de arranque, señales, apagado", "-"],
        ["web_server/", "Sockets, hilos de accept y limpieza, anti-DDoS, TLS, protocolo PROXY, análisis HTTP, el router, archivos estáticos", "server_listener.c, connection_thread.c, http_router.c, http_request_parser.c, tls_context.c, utils/static_file_server.c"],
        ["html_builder/", "Armar páginas completas por época", "orchestrator.c (buildHomeWebSite, buildEntryWebSiteAtUrl...), page_layout.c (page_layout_wrap)"],
        ["modules/", "Un renderizador por componente visual, público y del panel", "menu/, blog_list/, entry_page/, entry_editor/, media_admin/, site_settings_admin/, analytics_view/, comments/, error/..."],
        ["db/", "Toda lectura y escritura en MongoDB", "mongodb_manager.c, auth.c, session_manager.c, cms_entries.c, cms_themes.c, short_links.c..."],
        ["utils/", "Ayudantes compartidos sin capa propia", "config_loader.c, log.h, detect_epoch.c, template_utils.c, generate_url_theme.c, build_epoch_response.c, request_*.c, code_highlight.c, qr_generator/, mailer.c"],
        ["wap_gateway/", "El gateway WAP por UDP y el compilador WBXML", "wap_gateway.c, wbxml.c"],
        ["extensions/", "Encontrar, supervisar y reenviar a extensiones", "extensions.c"],
        ["third_party/", "Código incluido de terceros, sin modificar", "stb_image.h"],
    ]),

    h3("Where to look for...", "Dónde buscar..."),
    table([
        ["You want to change", "Start in"],
        ["How a URL is handled", "src/web_server/http_router.c - then the docs' Route reference"],
        ["Which browser gets which epoch", "src/utils/detect_epoch.c (factory rules), or the dashboard"],
        ["How a content block looks", "html/templates/elements/<type>/, then render_block() in modules/entry_page/entry_page.c"],
        ["The page frame, navbar or footer", "html/themes/<key>/layout/ and menu/"],
        ["Link rewriting, Latin-1, WML paging", "src/utils/build_epoch_response.c"],
        ["A dashboard screen", "src/modules/<name>_admin/ and html/templates/dashboard/"],
        ["The entry editor", "src/modules/entry_editor/, html/templates/dashboard/entries/editor/, html/assets/js/"],
        ["The image editor", "html/assets/js/image-editor.js, html/templates/dashboard/media/image-editor_epoch3.html, media_edit() in http_router.c"],
        ["A setting", "src/utils/config_loader.h and .c"],
        ["A collection", "src/db/cms_<name>.c"],
    ], [
        ["Quieres cambiar", "Empieza en"],
        ["Cómo se atiende una URL", "src/web_server/http_router.c; después la Referencia de rutas de esta documentación"],
        ["Qué navegador recibe qué época", "src/utils/detect_epoch.c (reglas de fábrica), o el panel"],
        ["Cómo se ve un bloque de contenido", "html/templates/elements/<tipo>/, después render_block() en modules/entry_page/entry_page.c"],
        ["El marco de la página, la barra o el pie", "html/themes/<clave>/layout/ y menu/"],
        ["Reescritura de enlaces, Latin-1, paginación WML", "src/utils/build_epoch_response.c"],
        ["Una pantalla del panel", "src/modules/<nombre>_admin/ y html/templates/dashboard/"],
        ["El editor de entradas", "src/modules/entry_editor/, html/templates/dashboard/entries/editor/, html/assets/js/"],
        ["El editor de imágenes", "html/assets/js/image-editor.js, html/templates/dashboard/media/image-editor_epoch3.html, media_edit() en http_router.c"],
        ["Un ajuste", "src/utils/config_loader.h y .c"],
        ["Una colección", "src/db/cms_<nombre>.c"],
    ]),

    h2("html/", "html/"),
    table([
        ["Folder", "Holds", "Who writes it"],
        ["templates/", "Shared templates: content blocks, page shells, login, errors, the dashboard", "Developers"],
        ["themes/<key>/", "Per-theme templates, assets/, styles_epoch3.css, styles_admin_epoch3.css", "Developers"],
        ["assets/", "Site-wide fonts and the dashboard's JavaScript", "Developers; uploaded fonts land in assets/fonts/"],
        ["content/posts/<user>/<folder>/", "Uploaded pictures in five sizes", "The site, at run time"],
        ["content/themes/<key>/", "Logo, banner and background uploads from the customizer", "The site, at run time"],
        ["content/qr/", "Cached QR images (not in git)", "The site, at run time"],
    ], [
        ["Carpeta", "Contiene", "Quién la escribe"],
        ["templates/", "Plantillas compartidas: bloques de contenido, estructuras de página, login, errores, el panel", "Desarrolladores"],
        ["themes/<clave>/", "Plantillas por tema, assets/, styles_epoch3.css, styles_admin_epoch3.css", "Desarrolladores"],
        ["assets/", "Fuentes de todo el sitio y el JavaScript del panel", "Desarrolladores; las fuentes subidas van a assets/fonts/"],
        ["content/posts/<usuario>/<carpeta>/", "Imágenes subidas en cinco tamaños", "El sitio, en ejecución"],
        ["content/themes/<clave>/", "Subidas del personalizador: logo, banner y fondos", "El sitio, en ejecución"],
        ["content/qr/", "Imágenes QR en caché (fuera de git)", "El sitio, en ejecución"],
    ]),
    p(
        "<code>html/content/</code> belongs to the site, not to the software: an install seeds it once and never touches it again, and an update never replaces it. Anything a developer ships goes under <code>templates/</code>, <code>themes/</code> or <code>assets/</code>.",
        "<code>html/content/</code> pertenece al sitio, no al software: una instalación lo siembra una vez y no lo vuelve a tocar, y una actualización nunca lo reemplaza. Todo lo que entrega un desarrollador va en <code>templates/</code>, <code>themes/</code> o <code>assets/</code>."),

    h2("scripts/", "scripts/"),
    table([
        ["Script", "Run by"],
        ["compile_debug.sh, compile_prod.sh, run_debug.sh, clean.sh, create_local_cert.sh", "boat_rudder_builder.sh"],
        ["install.sh, uninstall.sh, boat-rudder.service, boat-rudder.logrotate", "boat_rudder_builder.sh install / uninstall"],
        ["image-optimizer.sh", "The server, on every upload and every edited picture"],
        ["boat-rudder-update, manifest.sh, minisign.pub", "The updater on an installed host; the dashboard's Updates page drives it"],
        ["release.sh", "The maintainer, to tag, package and sign a release"],
        ["mongodb_start.sh, mongodb_dump.sh, mongodb_restore.sh", "You"],
        ["migrations/", "You, with mongosh, when a release says so"],
        ["check_css_bem.py", "You, before committing CSS or templates"],
    ], [
        ["Script", "Lo ejecuta"],
        ["compile_debug.sh, compile_prod.sh, run_debug.sh, clean.sh, create_local_cert.sh", "boat_rudder_builder.sh"],
        ["install.sh, uninstall.sh, boat-rudder.service, boat-rudder.logrotate", "boat_rudder_builder.sh install / uninstall"],
        ["image-optimizer.sh", "El servidor, en cada subida y cada imagen editada"],
        ["boat-rudder-update, manifest.sh, minisign.pub", "El actualizador en un servidor instalado; lo maneja la página Updates del panel"],
        ["release.sh", "El mantenedor, para etiquetar, empaquetar y firmar una versión"],
        ["mongodb_start.sh, mongodb_dump.sh, mongodb_restore.sh", "Tú"],
        ["migrations/", "Tú, con mongosh, cuando una versión lo indica"],
        ["check_css_bem.py", "Tú, antes de hacer commit de CSS o plantillas"],
    ]),

    h2("Tests and documents", "Pruebas y documentos"),
    terminal(
        "./boat_rudder_builder.sh compiledebug\n" +
        "ctest --test-dir build/debug --output-on-failure"),
    p(
        "<code>tests/</code> holds unit tests for the pieces that are easy to get subtly wrong: epoch detection, CSS compatibility, code highlighting, the captcha. <code>develop_docs/reference/</code> is the detailed reference these pages summarize - one document per subsystem; <code>develop_docs/plans/</code> keeps the plans and decision records features were built from.",
        "<code>tests/</code> tiene pruebas unitarias de las piezas fáciles de romper sin notarlo: detección de época, compatibilidad CSS, resaltado de código, el captcha. <code>develop_docs/reference/</code> es la referencia detallada que estas páginas resumen, un documento por subsistema; <code>develop_docs/plans/</code> guarda los planes y registros de decisiones a partir de los cuales se construyeron las funciones."),
]});
