// Developer guide - Epochs and browser detection.
// Sources: develop_docs/reference/epochs.md, rendering.md (Epochs, Character encoding), detect_epoch.c

docPage({ link: "docs-epochs", blocks: [

    p(
        "An epoch is a level of web technology. Every dynamic page exists in five versions, one per epoch, and each request gets the newest one its browser can fully handle - not the newest one it can partly parse. A Netscape 4 understands some CSS, but misapplies box properties badly enough that it gets an HTML 4.01 table layout instead.",
        "Una época es un nivel de tecnología web. Cada página dinámica existe en cinco versiones, una por época, y cada petición recibe la más nueva que su navegador puede manejar por completo, no la más nueva que puede interpretar a medias. Un Netscape 4 entiende algo de CSS, pero aplica tan mal las propiedades de caja que recibe una maquetación con tablas en HTML 4.01."),

    h2("The five epochs", "Las cinco épocas"),
    table([
        ["Epoch", "Constant", "Technology", "Full fidelity from", "Example browsers"],
        ["-1 WAP", "EPOCH_WML", "WML 1.1, Latin-1 or WBXML, 860-byte pages", "Any WAP 1.1 browser", "Nokia 7110, UP.Browser 4-7"],
        ["0 Text", "EPOCH_PRESTANDARD", "HTTP/0.9 and up, HTML 2.0 subset, no images", "Lynx 2, Cello 1.0", "Line Mode Browser, Lynx, w3m"],
        ["1 Early", "EPOCH_EARLY", "HTML 3.2 tables and font, Latin-1, GIF only", "Netscape 3, MSIE 3", "NCSA Mosaic, Netscape 2"],
        ["2 Middle", "EPOCH_MIDDLE", "HTML 4.01 Transitional, inline CSS1, JavaScript 1.0", "MSIE 5-7", "Netscape 4, IE 5, Chrome 86"],
        ["3 Modern", "EPOCH_MODERN", "HTML5, CSS grid and flex gap, ES2015", "Chrome 87, Firefox 66, Safari 14.1", "Every current browser"],
    ], [
        ["Época", "Constante", "Tecnología", "Fidelidad completa desde", "Navegadores de ejemplo"],
        ["-1 WAP", "EPOCH_WML", "WML 1.1, Latin-1 o WBXML, páginas de 860 bytes", "Cualquier navegador WAP 1.1", "Nokia 7110, UP.Browser 4-7"],
        ["0 Text", "EPOCH_PRESTANDARD", "HTTP/0.9 en adelante, subconjunto de HTML 2.0, sin imágenes", "Lynx 2, Cello 1.0", "Line Mode Browser, Lynx, w3m"],
        ["1 Early", "EPOCH_EARLY", "Tablas y font de HTML 3.2, Latin-1, solo GIF", "Netscape 3, MSIE 3", "NCSA Mosaic, Netscape 2"],
        ["2 Middle", "EPOCH_MIDDLE", "HTML 4.01 Transitional, CSS1 en línea, JavaScript 1.0", "MSIE 5-7", "Netscape 4, IE 5, Chrome 86"],
        ["3 Modern", "EPOCH_MODERN", "HTML5, CSS grid y flex gap, ES2015", "Chrome 87, Firefox 66, Safari 14.1", "Todo navegador actual"],
    ]),
    p(
        "Epoch 3's floor comes from its stylesheet, not from the browser's age: <code>gap</code> on flex containers and <code>inset</code> reached all three engines in Chrome 87, Firefox 66 and Safari 14.1. Below that the modern page breaks rather than degrades, so a Chrome 86 gets epoch 2. The dashboard sets a higher floor of its own - <code>:has()</code> and <code>color-mix()</code>: Chrome 111, Firefox 121, Safari 16.2.",
        "El piso de la época 3 lo pone su hoja de estilos, no la edad del navegador: <code>gap</code> en contenedores flex e <code>inset</code> llegaron a los tres motores en Chrome 87, Firefox 66 y Safari 14.1. Por debajo, la página moderna se rompe en lugar de degradarse, así que un Chrome 86 recibe la época 2. El panel tiene un piso propio más alto, <code>:has()</code> y <code>color-mix()</code>: Chrome 111, Firefox 121, Safari 16.2."),
    shot("guide-epoch-1",
        "The same home page, epoch 1: HTML 3.2 tables, font tags and GIF pictures, as NCSA Mosaic shows it.",
        "La misma portada, época 1: tablas de HTML 3.2, etiquetas font e imágenes GIF, como la muestra NCSA Mosaic.", 50),

    h2("How a browser is classified", "Cómo se clasifica un navegador"),
    p(
        "<code>detect_epoch()</code> (<code>src/utils/detect_epoch.c</code>) walks an ordered list of rules. Each rule names tokens the User-Agent must contain and must not contain, optionally the token a version number follows, and version tiers - each tier an epoch plus whether that browser may use the dashboard. The first rule that matches decides; if none does, the fallback epoch (1) applies.",
        "<code>detect_epoch()</code> (<code>src/utils/detect_epoch.c</code>) recorre una lista ordenada de reglas. Cada regla indica los tokens que el User-Agent debe contener y no debe contener, opcionalmente el token tras el que viene el número de versión, y niveles de versión: cada nivel es una época más si ese navegador puede usar el panel. Decide la primera regla que coincide; si ninguna coincide, se usa la época de respaldo (1)."),
    code(
        "resolve_epoch(req)                         http_router.c\n" +
        "  force_epoch (config), if -1..3\n" +
        "  ?preview_epoch=N, if -1..3              any route; what the dashboard preview uses\n" +
        "  HTTP/0.9 request                        -> 0, there is no User-Agent\n" +
        "  detect_epoch(User-Agent)                the rules, held in memory\n" +
        "\n" +
        "dashboard_allowed(req, epoch)             /login and /dashboard*\n" +
        "  epoch == 3 AND the rule's dashboard flag for the REAL User-Agent", ""),
    ul([
        "Data, not code: the rules are stored in the browser_detection collection and edited at Site > Browser detection. Until an admin saves rules of their own, the factory rules compiled into detect_epoch.c apply.",
        "In memory: loaded at startup and after each save - detection never reads the database.",
        "Order matters: most User-Agents carry several engines' tokens. MSIE, Trident/ and EdgeHTML's Edge/ are tested before Chrome/; iOS before anything WebKit, because every iOS browser is the system WebKit and only the iOS version means anything.",
        "WAP: Nokia, UP.Browser, Obigo, SIE-, SEC-, MOT-, LG- and friends, and only without AppleWebKit - several of those brands sell Android phones today. Tokens are matched in both cases: a real Nokia 6233 sends nokia6233/ in lower case.",
        "A preview cannot open the dashboard: dashboard_allowed() reads the real User-Agent, so ?preview_epoch=3 does not let an old browser in.",
    ], [
        "Datos, no código: las reglas se guardan en la colección browser_detection y se editan en Site > Browser detection. Hasta que un administrador guarde reglas propias, se usan las reglas de fábrica compiladas en detect_epoch.c.",
        "En memoria: se cargan al arrancar y después de cada guardado; la detección nunca lee la base.",
        "El orden importa: la mayoría de los User-Agent llevan tokens de varios motores. MSIE, Trident/ y el Edge/ de EdgeHTML se prueban antes que Chrome/; iOS antes que cualquier WebKit, porque todo navegador de iOS es el WebKit del sistema y solo la versión de iOS significa algo.",
        "WAP: Nokia, UP.Browser, Obigo, SIE-, SEC-, MOT-, LG- y similares, y solo sin AppleWebKit: varias de esas marcas venden hoy teléfonos Android. Los tokens se comparan en mayúsculas y minúsculas: un Nokia 6233 real envía nokia6233/ en minúsculas.",
        "Una vista previa no abre el panel: dashboard_allowed() lee el User-Agent real, así que ?preview_epoch=3 no deja entrar a un navegador antiguo.",
    ]),
    terminal(
        "curl -s -A 'NCSA_Mosaic/2.0 (Windows 3.1)' http://localhost:8080/ | head -5\n" +
        "curl -s -A 'Nokia7110/1.0 (05.00)' http://localhost:8080/ | head -3\n" +
        "ctest --test-dir build/debug -R detect_epoch"),
    p(
        "<code>tests/detect_epoch_test.c</code> runs about fifty real User-Agents - one per browser family and version boundary - against the factory rules. The same cases are the Browser detection page's starting test cases.",
        "<code>tests/detect_epoch_test.c</code> prueba unos cincuenta User-Agent reales (uno por familia de navegador y límite de versión) contra las reglas de fábrica. Esos mismos casos son los casos de prueba iniciales de la página Browser detection."),

    h2("Degrading instead of disappearing", "Degradarse en lugar de desaparecer"),
    p(
        "Content is written once, as typed blocks; each block has a template per epoch that says what it becomes there. Nothing is simply dropped - when a browser cannot show something, it gets the nearest thing it can use:",
        "El contenido se escribe una vez, como bloques tipados; cada bloque tiene una plantilla por época que dice en qué se convierte ahí. Nada se descarta sin más: cuando un navegador no puede mostrar algo, recibe lo más parecido que puede usar:"),
    table([
        ["Content", "Epoch 3", "Epochs 1-2", "Epoch 0", "WAP"],
        ["Picture", "JPEG, lightbox", "GIF or JPEG sized with HTML attributes; links to the _half copy", "[Image: caption] and a link to a QR code of the full picture", "The same as epoch 0"],
        ["YouTube video", "Embedded player", "A QR code GIF and the link", "A link to a page with the QR drawn in text", "A WBMP QR code"],
        ["Gallery", "Grid and lightbox", "Up to 3 pictures, then a paged viewer: picture, prev/next, thumbnails", "[View gallery], whose page is a text QR", "[View gallery], whose page is a WBMP QR"],
        ["Code", "Highlighted spans, CSS colors", "font color from the theme palette, line numbers", "Numbered plain text", "Plain lines"],
        ["Table", "HTML table", "HTML table", "HTML table", "Built in C as lines"],
        ["Language and theme", "Cookies", "Cookies, plus ?lang= and ?theme= on every link", "?lang= on every link", "?lang= on every link"],
    ], [
        ["Contenido", "Época 3", "Épocas 1-2", "Época 0", "WAP"],
        ["Imagen", "JPEG, lightbox", "GIF o JPEG con tamaño por atributos HTML; enlaza a la copia _half", "[Image: leyenda] y un enlace a un código QR de la imagen completa", "Igual que la época 0"],
        ["Video de YouTube", "Reproductor embebido", "Un código QR en GIF y el enlace", "Un enlace a una página con el QR dibujado en texto", "Un código QR en WBMP"],
        ["Galería", "Cuadrícula y lightbox", "Hasta 3 imágenes, después un visor paginado: imagen, anterior/siguiente, miniaturas", "[View gallery], cuya página es un QR de texto", "[View gallery], cuya página es un QR en WBMP"],
        ["Código", "Spans resaltados, colores por CSS", "font color de la paleta del tema, números de línea", "Texto plano numerado", "Líneas simples"],
        ["Tabla", "Tabla HTML", "Tabla HTML", "Tabla HTML", "Armada en C como líneas"],
        ["Idioma y tema", "Cookies", "Cookies, más ?lang= y ?theme= en cada enlace", "?lang= en cada enlace", "?lang= en cada enlace"],
    ]),

    h2("Character sets", "Juegos de caracteres"),
    p(
        "Everything is stored as UTF-8, but Mosaic, Cello and WAP phones predate it and read Latin-1. For epoch 1 and WAP - and for epoch 0 when the real browser is Cello, the Line Mode Browser or an HTTP/0.9 client - <code>utf8_to_latin1()</code> transcodes the whole response: Latin-1 characters (accented Western letters) survive as their single byte; anything outside Latin-1 does not. Write docs and templates with ASCII punctuation - an en dash or a typographic quote has no Latin-1 byte.",
        "Todo se guarda en UTF-8, pero Mosaic, Cello y los teléfonos WAP son anteriores y leen Latin-1. Para la época 1 y WAP (y para la época 0 cuando el navegador real es Cello, el Line Mode Browser o un cliente HTTP/0.9), <code>utf8_to_latin1()</code> transcodifica toda la respuesta: los caracteres Latin-1 (las letras acentuadas occidentales) sobreviven como su único byte; lo que está fuera de Latin-1, no. Escribe documentación y plantillas con puntuación ASCII: una raya o unas comillas tipográficas no tienen byte en Latin-1."),
    p(
        "That flag follows the real browser, never <code>force_epoch</code> or <code>?preview_epoch=</code>: those choose the templates, not what the visiting browser can decode.",
        "Esa marca sigue al navegador real, nunca a <code>force_epoch</code> ni a <code>?preview_epoch=</code>: esos eligen las plantillas, no lo que el navegador visitante puede decodificar."),

    h2("Keeping each epoch honest", "Mantener honesta cada época"),
    table([
        ["Guard", "Catches"],
        ["tests/css_compat_test.c", "A shipped epoch 3 stylesheet using CSS that a browser still sent to epoch 3 lacks"],
        ["Stylesheet check (Browser detection page, CSS editor)", "The same, live, against the rules being edited"],
        ["tests/detect_epoch_test.c", "A factory rule change that moves a known browser"],
        ["Review against develop_docs/reference/epochs.md", "A tag, attribute or script above its epoch's level - not checked automatically"],
    ], [
        ["Control", "Detecta"],
        ["tests/css_compat_test.c", "Una hoja de estilos de época 3 incluida que usa CSS que le falta a algún navegador que todavía recibe la época 3"],
        ["Stylesheet check (página Browser detection, editor de CSS)", "Lo mismo, en vivo, contra las reglas que se están editando"],
        ["tests/detect_epoch_test.c", "Un cambio en las reglas de fábrica que mueve a un navegador conocido"],
        ["Revisión contra develop_docs/reference/epochs.md", "Una etiqueta, atributo o script por encima del nivel de su época: no se comprueba automáticamente"],
    ]),
    p(
        "Raising an epoch's level on purpose means changing, in order: the templates or stylesheet, the factory rules and test cases in <code>detect_epoch.c</code> (and <code>css_compat.c</code> for a new CSS feature), then <code>epochs.md</code>.",
        "Subir a propósito el nivel de una época implica cambiar, en orden: las plantillas o la hoja de estilos, las reglas de fábrica y los casos de prueba en <code>detect_epoch.c</code> (y <code>css_compat.c</code> si hay una función CSS nueva), y después <code>epochs.md</code>."),
]});
