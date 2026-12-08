// User guide - Questions and common problems.

docPage({ link: "docs-faq", blocks: [

    h2("Writing", "Escribir"),
    h3("I published an entry and it does not show on the home page", "Publiqué una entrada y no aparece en la portada"),
    ul([
        "Check its type: pages never appear in listings - only blog posts and news do.",
        "Check the switch: it must say Published, and the entry must have been saved after switching.",
        "Check the date: listings are sorted by date, so an old date puts the entry far down.",
        "Check Site > General > Home page: the blog or news list may be hidden.",
    ], [
        "Revisa su tipo: las páginas nunca aparecen en los listados; solo los posts y las noticias.",
        "Revisa el interruptor: tiene que decir Published, y la entrada tiene que haberse guardado después de cambiarlo.",
        "Revisa la fecha: los listados se ordenan por fecha, así que una fecha vieja deja la entrada muy abajo.",
        "Revisa Site > General > Home page: puede estar oculta la lista del blog o de noticias.",
    ]),
    h3("My text shows in English for Spanish readers", "Mi texto aparece en inglés para los lectores en español"),
    p(
        "That text has no Spanish version, so the English one is shown. Open the entry, switch to the Spanish tab and fill in the empty blocks and the header - or use Translate. See " + a("/page/docs-translation", "Languages and translation") + ".",
        "Ese texto no tiene versión en español, así que se muestra la inglesa. Abre la entrada, pasa a la pestaña Spanish y completa los bloques vacíos y la cabecera, o usa Translate. Ver " + a("/page/docs-translation", "Idiomas y traducción") + "."),
    h3("I cannot choose Page or News as the type", "No puedo elegir Page o News como tipo"),
    p("Only Administrators can. Authors always write blog posts.",
      "Solo pueden los Administradores. Los Autores siempre escriben posts."),
    h3("The editor says \"Signed out - not saved\"", "El editor dice \"Signed out - not saved\""),
    p(
        "Your session ended. Do not reload or close the tab: press Sign in in a new tab, sign in there, come back and press Save again. Your text is still there.",
        "Se cerró tu sesión. No recargues ni cierres la pestaña: presiona Sign in in a new tab, inicia sesión ahí, vuelve y presiona Save again. Tu texto sigue ahí."),
    h3("I deleted a block by mistake", "Borré un bloque por error"),
    p(
        "There is no undo for deleting a block. If you have not saved since, reload the editor without saving - the browser asks before leaving - and the last saved version comes back.",
        "No se puede deshacer el borrado de un bloque. Si no guardaste desde entonces, recarga el editor sin guardar (el navegador pregunta antes de salir) y vuelve la última versión guardada."),

    h2("Pictures", "Imágenes"),
    h3("An upload fails", "Falla una subida"),
    ul([
        "Format: only JPEG, PNG, GIF and WebP are accepted. A photo from a phone may be HEIC: export it as JPEG first.",
        "Server tools: if every upload fails, the server is missing its image tools - tell whoever installed the site.",
    ], [
        "Formato: solo se aceptan JPEG, PNG, GIF y WebP. Una foto de un teléfono puede ser HEIC: expórtala como JPEG primero.",
        "Herramientas del servidor: si fallan todas las subidas, al servidor le faltan sus herramientas de imagen; avísale a quien instaló el sitio.",
    ]),
    h3("A picture looks blurry", "Una imagen se ve borrosa"),
    p(
        "It is shown larger than it is. Upload a bigger original, or pick a smaller size (50 or 30 percent) in the image block.",
        "Se muestra más grande de lo que es. Sube un original más grande, o elige un tamaño menor (50 o 30 por ciento) en el bloque de imagen."),

    h2("The dashboard", "El panel"),
    h3("\"The dashboard needs a more recent browser\"", "\"The dashboard needs a more recent browser\""),
    p(
        "The dashboard needs Chrome or Edge 111, Firefox 121, Safari 16.2 or newer. Update your browser, or use another one.",
        "El panel necesita Chrome o Edge 111, Firefox 121, Safari 16.2 o posteriores. Actualizá tu navegador, o usa otro."),
    h3("A screen in the menu is missing for me", "Me falta una pantalla en el menú"),
    p(
        "Each role sees only its own screens - see " + a("/page/docs-dashboard", "Signing in and the dashboard") + ". Ask an Administrator if you need more.",
        "Cada rol ve solo sus pantallas; ver " + a("/page/docs-dashboard", "Entrar al panel") + ". Pídele a un Administrador si necesitas más."),
    h3("Comments cannot be turned on", "No se pueden activar los comentarios"),
    p(
        "The site cannot send email yet. Outgoing mail is set up in the server's configuration, by whoever installed it.",
        "El sitio todavía no puede enviar correo. El correo saliente se configura en el servidor, y lo hace quien lo instaló."),

    h2("Old browsers", "Navegadores antiguos"),
    h3("How do I know what an old browser shows?", "¿Cómo sé qué muestra un navegador antiguo?"),
    p(
        "Use Site > Epoch preview, or open the site from a real one. See " + a("/page/docs-epoch-preview", "Epoch preview and browser rules") + ".",
        "Usa Site > Epoch preview, o abre el sitio desde uno real. Ver " + a("/page/docs-epoch-preview", "Vista previa por época y reglas de navegadores") + "."),
    h3("A browser gets the wrong version of the site", "Un navegador recibe la versión equivocada del sitio"),
    p(
        "Its User-Agent matches the wrong rule. Paste it in Site > Browser detection > Try a User-Agent to see which rule decides, and adjust the rules.",
        "Su User-Agent coincide con la regla equivocada. Pégalo en Site > Browser detection > Try a User-Agent para ver qué regla decide, y ajusta las reglas."),
]});
