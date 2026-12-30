// The shape of the site documentation: the hub, the two guides, their sections
// and every page's title and summary. The indexes, breadcrumbs and
// previous / next links are all built from here, so a page is added by listing
// it in a section below and writing pages/<link>.js.
//
// Links keep the docs-* slugs the first index published, so no link that was
// ever shared breaks.

var MANIFEST = {
    labels: {
        index: T("Index", "Índice"),
        soon: T("coming soon", "próximamente"),
        other: T("Looking for the other side?", "¿Buscas la otra mitad?"),
    },

    hub: {
        title: T("Documentation", "Documentación"),
        summary: T(
            "Boat Rudder's documentation, in two guides: one for the people who write and run a site, one for the people who install it and change its code.",
            "La documentación de Boat Rudder, en dos guías: una para quienes escriben y administran un sitio y otra para quienes lo instalan y modifican su código."),
        blocks: function () {
            return [
                h1("Documentation", "Documentación"),
                lead(
                    "Boat Rudder is a web server and content manager that shows the same site to every browser ever made, from 1991 text browsers and WAP phones to today's. Its documentation comes in two guides; pick the one that matches what you came to do.",
                    "Boat Rudder es un servidor web y gestor de contenidos que muestra el mismo sitio a todos los navegadores jamás hechos, desde los de texto de 1991 y los teléfonos WAP hasta los actuales. Su documentación viene en dos guías; elige la que corresponde a lo que viniste a hacer."),
                sep(),
                h2("User guide", "Guía de usuario"),
                imageRaw("icon-hub-user-guide", 30, "float-right"),
                p(
                    "<strong>For editors and administrators.</strong> You write pages, blog posts and news, upload pictures, moderate comments or look after the site's appearance, users and statistics - all from the dashboard, in the browser, without touching code.",
                    "<strong>Para editores y administradores.</strong> Escribes páginas, posts y noticias, subes imágenes, moderas comentarios o cuidas la apariencia, los usuarios y las estadísticas del sitio, todo desde el panel, en el navegador y sin tocar código."),
                ul([
                    "Sign in and find your way around the dashboard",
                    "Write, translate and publish entries with the block editor",
                    "Customize themes, the home page and the menu",
                    "Read the analytics and keep the site up to date",
                ], [
                    "Entrar y orientarte en el panel",
                    "Escribir, traducir y publicar entradas con el editor de bloques",
                    "Personalizar temas, la portada y el menú",
                    "Leer las analíticas y mantener el sitio actualizado",
                ]),
                p("&gt;&gt; " + a("/page/docs-guide", "<strong>Open the user guide</strong>"),
                  "&gt;&gt; " + a("/page/docs-guide", "<strong>Abrir la guía de usuario</strong>")),
                sep(),
                h2("Developer guide", "Guía de desarrollador"),
                imageRaw("icon-hub-dev-guide", 30, "float-right"),
                p(
                    "<strong>For whoever installs, runs or changes Boat Rudder.</strong> You build it from source, configure the server and the database, deploy it behind HTTPS, or add a block type, a route or an extension in C.",
                    "<strong>Para quien instala, opera o modifica Boat Rudder.</strong> Lo compilas desde el código, configuras el servidor y la base de datos, lo despliegas con HTTPS o agregas un tipo de bloque, una ruta o una extensión en C."),
                ul([
                    "Requirements, build, install as a service and update",
                    "Configuration, HTTPS, proxies and MongoDB backups",
                    "Architecture, epochs, templates and the content model",
                    "Recipes for changing the code, and reference tables",
                ], [
                    "Requisitos, compilación, instalación como servicio y actualización",
                    "Configuración, HTTPS, proxies y respaldos de MongoDB",
                    "Arquitectura, épocas, plantillas y modelo de contenido",
                    "Recetas para modificar el código y tablas de referencia",
                ]),
                p("&gt;&gt; " + a("/page/docs-dev", "<strong>Open the developer guide</strong>"),
                  "&gt;&gt; " + a("/page/docs-dev", "<strong>Abrir la guía de desarrollador</strong>")),
                sep(),
                note(
                    "These pages are ordinary entries of this site, written with the same editor they describe. That is also why they read the same on a WAP phone or in Lynx as in a modern browser.",
                    "Estas páginas son entradas comunes de este sitio, escritas con el mismo editor que describen. Por eso también se leen igual en un teléfono WAP o en Lynx que en un navegador moderno."),
            ];
        },
    },

    guides: {
        guide: {
            link: "docs-guide",
            other: "dev",
            title: T("User guide", "Guía de usuario"),
            summary: T(
                "Everything an editor or administrator does from the dashboard: writing and publishing, media, comments, appearance, users and analytics.",
                "Todo lo que un editor o administrador hace desde el panel: escribir y publicar, medios, comentarios, apariencia, usuarios y analíticas."),
            lead: T(
                "How to write, publish and run a Boat Rudder site from the dashboard. No code, no terminal: everything here happens in the browser.",
                "Cómo escribir, publicar y administrar un sitio Boat Rudder desde el panel. Sin código ni terminal: todo lo de esta guía se hace en el navegador."),
            audience: T(
                "Read it in order the first time; afterwards, jump straight to the page you need. Some screens are only for Administrators - each page says so.",
                "La primera vez léela en orden; después, ve directo a la página que necesites. Algunas pantallas son solo para Administradores, y cada página lo indica."),
            sections: [
                { title: T("Get to know it", "Conocerlo"), pages: ["docs-what-is", "docs-visitors"] },
                { title: T("Write and publish", "Escribir y publicar"), pages: [
                    "docs-dashboard", "docs-entries", "docs-entry-editor", "docs-block-types",
                    "docs-translation", "docs-media", "docs-maintainers", "docs-comments"] },
                { title: T("Run the site", "Administrar el sitio"), pages: [
                    "docs-customize", "docs-epoch-preview", "docs-users", "docs-analytics",
                    "docs-updates", "docs-faq"] },
            ],
        },
        dev: {
            link: "docs-dev",
            other: "guide",
            title: T("Developer guide", "Guía de desarrollador"),
            summary: T(
                "Installing, configuring, deploying and changing Boat Rudder: build, settings, HTTPS, MongoDB, architecture, recipes and reference.",
                "Instalar, configurar, desplegar y modificar Boat Rudder: compilación, ajustes, HTTPS, MongoDB, arquitectura, recetas y referencia."),
            lead: T(
                "How to build, run, deploy and change Boat Rudder. It assumes a Linux shell and, for the last sections, reading C.",
                "Cómo compilar, ejecutar, desplegar y modificar Boat Rudder. Supone una terminal Linux y, para las últimas secciones, saber leer C."),
            audience: T(
                "The source tree carries the full technical reference in develop_docs/; these pages are the guided path through it.",
                "El repositorio trae la referencia técnica completa en develop_docs/; estas páginas son el recorrido guiado por ella."),
            sections: [
                { title: T("Set up", "Poner en marcha"), pages: [
                    "docs-requirements", "docs-quick-start", "docs-build-run",
                    "docs-configuration", "docs-tls", "docs-mongodb"] },
                { title: T("Understand", "Entender"), pages: [
                    "docs-architecture", "docs-request-lifecycle", "docs-epochs",
                    "docs-content-model", "docs-templates", "docs-wap-gateway", "docs-retro-features"] },
                { title: T("Modify", "Modificar"), pages: [
                    "docs-source-map", "docs-style-guide", "docs-add-block-type",
                    "docs-add-route", "docs-theming", "docs-extensions"] },
                { title: T("Reference", "Referencia"), pages: [
                    "docs-routes", "docs-collections", "docs-roadmap"] },
            ],
        },
    },

    // guide: which guide the page belongs to. title and summary: the page's
    // header, its index line and its neighbors' previous / next links.
    pages: {},

    // Pages whose icon is another picture of the media library.
    coverImages: {
        "docs-what-is": "/content/posts/thejoyrobot/Docs/icon-docs-boat-rudder-logo.jpg",
    },

    // Pages with an icon (header.image_url): the picture beside them in the
    // guide indexes, /content and search results. Drawn in covers/icons.py,
    // rendered into the Docs media folder by covers/render.py as
    // icon-<link>.jpg (iconUrl() in lib.js).
    covers: [
        "documentation", "docs-guide", "docs-dev", "docs-what-is", "docs-visitors",
        "docs-dashboard", "docs-entries", "docs-entry-editor", "docs-block-types",
        "docs-translation", "docs-media", "docs-maintainers", "docs-comments", "docs-customize",
        "docs-epoch-preview", "docs-users", "docs-analytics", "docs-updates", "docs-faq",
        "docs-requirements", "docs-quick-start", "docs-build-run", "docs-configuration", "docs-tls",
        "docs-mongodb", "docs-architecture", "docs-request-lifecycle", "docs-epochs",
        "docs-content-model", "docs-templates", "docs-wap-gateway", "docs-retro-features",
        "docs-source-map", "docs-style-guide", "docs-add-block-type", "docs-add-route",
        "docs-theming", "docs-extensions", "docs-routes", "docs-collections", "docs-roadmap",
    ],
};

function M(link, guide, title, summary) {
    MANIFEST.pages[link] = { guide: guide, title: title, summary: summary };
}

// ---- user guide
M("docs-what-is", "guide",
  T("What is Boat Rudder", "Qué es Boat Rudder"),
  T("One site for every browser: what the five epochs are, and what your readers see on each.",
    "Un sitio para todos los navegadores: qué son las cinco épocas y qué ven tus lectores en cada una."));
M("docs-visitors", "guide",
  T("The site, as a visitor sees it", "El sitio visto por un visitante"),
  T("Language and theme selectors, search, the blog and news sections, and leaving a comment.",
    "Selectores de idioma y tema, búsqueda, las secciones de blog y noticias, y cómo dejar un comentario."));
M("docs-dashboard", "guide",
  T("Signing in and the dashboard", "Entrar al panel"),
  T("Signing in, the roles and what each may do, and a tour of the dashboard's menu.",
    "El inicio de sesión, los roles y qué puede hacer cada uno, y un recorrido por el menú del panel."));
M("docs-entries", "guide",
  T("Pages, blog posts and news", "Páginas, posts y noticias"),
  T("The three kinds of entry, the entries list, drafts, and how news reaches the home page.",
    "Los tres tipos de entrada, la lista de entradas, los borradores y cómo llegan las noticias a la portada."));
M("docs-entry-editor", "guide",
  T("The entry editor", "El editor de entradas"),
  T("Writing an entry block by block: the top bar, the context bar, the settings panel, saving and publishing.",
    "Escribir una entrada bloque a bloque: la barra superior, la barra de contexto, el panel de ajustes, guardar y publicar."));
M("docs-block-types", "guide",
  T("The sixteen block types", "Los dieciséis tipos de bloque"),
  T("Every content block, shown live: what it is for and what it looks like on each epoch.",
    "Todos los bloques de contenido, en vivo: para qué sirve cada uno y cómo se ve en cada época."));
M("docs-translation", "guide",
  T("Languages and translation", "Idiomas y traducción"),
  T("Adding a language, writing an entry in several, and filling them with the automatic translator.",
    "Agregar un idioma, escribir una entrada en varios y completarlos con el traductor automático."));
M("docs-media", "guide",
  T("Media library and galleries", "Biblioteca de medios y galerías"),
  T("Uploading pictures, folders, the sizes made for old browsers, and photo galleries.",
    "Subir imágenes, carpetas, los tamaños que se generan para navegadores antiguos y las galerías de fotos."));
M("docs-maintainers", "guide",
  T("Categories and the menu", "Categorías y menú"),
  T("Organizing posts in categories and choosing what the site's top menu shows.",
    "Organizar los posts en categorías y elegir qué muestra el menú superior del sitio."));
M("docs-comments", "guide",
  T("Comments and moderation", "Comentarios y moderación"),
  T("How readers comment, approving and rejecting, blocking an address, and the comment settings.",
    "Cómo comentan los lectores, aprobar y rechazar, bloquear una dirección y los ajustes de comentarios."));
M("docs-customize", "guide",
  T("Customizing the site", "Personalizar el sitio"),
  T("Themes, the per-epoch customizer, the home page layout, fonts, favicon and extra CSS.",
    "Temas, el personalizador por época, el diseño de la portada, fuentes, favicon y CSS adicional."));
M("docs-epoch-preview", "guide",
  T("Epoch preview and browser rules", "Vista previa por época y reglas de navegadores"),
  T("Seeing the site as a 1995 browser would, and deciding which browser gets which epoch.",
    "Ver el sitio como lo vería un navegador de 1995 y decidir qué época recibe cada navegador."));
M("docs-users", "guide",
  T("Users and roles", "Usuarios y roles"),
  T("Creating accounts, the five roles and commenters.",
    "Crear cuentas, los cinco roles y comentaristas."));
M("docs-analytics", "guide",
  T("Analytics", "Analíticas"),
  T("Visits by day, epoch, browser, country and page - counted without cookies or IP addresses.",
    "Visitas por día, época, navegador, país y página, contadas sin cookies ni direcciones IP."));
M("docs-updates", "guide",
  T("Updates, maintenance and extensions", "Actualizaciones, mantenimiento y extensiones"),
  T("Installing a new version from the dashboard, the under-construction mode and turning extensions on.",
    "Instalar una versión nueva desde el panel, el modo en construcción y activar extensiones."));
M("docs-faq", "guide",
  T("Questions and common problems", "Preguntas y problemas comunes"),
  T("Short answers to what editors ask most, and what to do when something does not look right.",
    "Respuestas cortas a lo que más preguntan los editores, y qué hacer cuando algo no se ve bien."));

// ---- developer guide
M("docs-requirements", "dev",
  T("Requirements and dependencies", "Requisitos y dependencias"),
  T("The compiler, libraries and tools Boat Rudder needs, and the platforms it builds on.",
    "El compilador, las bibliotecas y las herramientas que necesita Boat Rudder, y en qué plataformas compila."));
M("docs-quick-start", "dev",
  T("Quick start", "Inicio rápido"),
  T("From a fresh clone to the site answering on your machine, in a few commands.",
    "De un clon recién hecho al sitio respondiendo en tu máquina, en pocos comandos."));
M("docs-build-run", "dev",
  T("Build, run and deploy", "Compilar, ejecutar y desplegar"),
  T("The builder script, debug and production builds, the systemd service, updates and releases.",
    "El script de construcción, compilaciones de depuración y producción, el servicio systemd, actualizaciones y releases."));
M("docs-configuration", "dev",
  T("Configuration", "Configuración"),
  T("Every key in configs/settings.conf, what it does and its default.",
    "Cada clave de configs/settings.conf, qué hace y su valor por defecto."));
M("docs-tls", "dev",
  T("HTTPS, proxies and several sites", "HTTPS, proxies y varios sitios"),
  T("Certificates, running behind HAProxy with the PROXY protocol, and several sites on one machine.",
    "Certificados, operar detrás de HAProxy con el protocolo PROXY y varios sitios en una máquina."));
M("docs-mongodb", "dev",
  T("MongoDB: setup, backups and migrations", "MongoDB: instalación, respaldos y migraciones"),
  T("Starting the database, dumping and restoring it, and running the bundled migrations.",
    "Iniciar la base, respaldarla y restaurarla, y ejecutar las migraciones incluidas."));
M("docs-architecture", "dev",
  T("Architecture", "Arquitectura"),
  T("The layers, the thread model, the directory tree and the security decisions behind them.",
    "Las capas, el modelo de hilos, el árbol de directorios y las decisiones de seguridad detrás."));
M("docs-request-lifecycle", "dev",
  T("The life of a request", "La vida de una petición"),
  T("From accept() to the last byte: listener, connection thread, router and renderer.",
    "De accept() al último byte: listener, hilo de conexión, router y renderizador."));
M("docs-epochs", "dev",
  T("Epochs and browser detection", "Épocas y detección de navegadores"),
  T("The five epochs, how a User-Agent is classified, and how content degrades instead of disappearing.",
    "Las cinco épocas, cómo se clasifica un User-Agent y cómo el contenido se degrada en vez de desaparecer."));
M("docs-content-model", "dev",
  T("The content model", "El modelo de contenido"),
  T("Entries, typed blocks, categories, menu, languages and media, and how they fit together.",
    "Entradas, bloques tipados, categorías, menú, idiomas y medios, y cómo encajan."));
M("docs-templates", "dev",
  T("Templates and themes", "Plantillas y temas"),
  T("The per-epoch template convention, theme overrides, page_layout markers and the CSS namespace.",
    "La convención de plantillas por época, los reemplazos por tema, los marcadores de page_layout y el espacio de nombres CSS."));
M("docs-wap-gateway", "dev",
  T("The WAP gateway", "El gateway WAP"),
  T("Serving the site as WBXML over UDP to real WAP phones.",
    "Servir el sitio como WBXML sobre UDP a teléfonos WAP reales."));
M("docs-retro-features", "dev",
  T("QR codes, short links and code highlighting", "Códigos QR, enlaces cortos y resaltado de código"),
  T("What old browsers get instead of a video or a gallery, and server-side syntax highlighting.",
    "Qué reciben los navegadores antiguos en lugar de un video o una galería, y el resaltado de sintaxis en el servidor."));
M("docs-source-map", "dev",
  T("Map of the source tree", "Mapa del código fuente"),
  T("What lives in each folder under src/, html/ and scripts/, and why.",
    "Qué hay en cada carpeta de src/, html/ y scripts/, y por qué."));
M("docs-style-guide", "dev",
  T("C style guide and security rules", "Guía de estilo C y reglas de seguridad"),
  T("Naming, memory, strings, integers and the CERT checklist every change is reviewed against.",
    "Nombres, memoria, cadenas, enteros y la lista CERT con la que se revisa cada cambio."));
M("docs-add-block-type", "dev",
  T("Adding a block type", "Agregar un tipo de bloque"),
  T("The public renderer, the editor form and one template per epoch, step by step.",
    "El renderizador público, el formulario del editor y una plantilla por época, paso a paso."));
M("docs-add-route", "dev",
  T("Adding a route or a module", "Agregar una ruta o un módulo"),
  T("Registering in the router, guarding with a session role and answering epoch-aware errors.",
    "Registrarla en el router, protegerla con un rol de sesión y responder errores según la época."));
M("docs-theming", "dev",
  T("Working on epoch templates", "Trabajar con plantillas por época"),
  T("Editing markup and CSS without breaking the retro epochs that have neither.",
    "Editar marcado y CSS sin romper las épocas retro que no tienen ninguno de los dos."));
M("docs-extensions", "dev",
  T("Writing an extension", "Escribir una extensión"),
  T("The extension lifecycle, extension.conf and the brext SDK, with ARK as an example.",
    "El ciclo de vida de una extensión, extension.conf y el SDK brext, con ARK como ejemplo."));
M("docs-routes", "dev",
  T("Route reference", "Referencia de rutas"),
  T("Every public and dashboard route, its method and the guard in front of it.",
    "Todas las rutas públicas y del panel, su método y la protección que tiene delante."));
M("docs-collections", "dev",
  T("Database collections", "Colecciones de la base de datos"),
  T("The shape of every MongoDB collection Boat Rudder reads and writes.",
    "La forma de cada colección de MongoDB que Boat Rudder lee y escribe."));
M("docs-roadmap", "dev",
  T("Changelog and roadmap", "Cambios y hoja de ruta"),
  T("What changed in each release, and what is still ahead.",
    "Qué cambió en cada versión y qué falta por hacer."));
