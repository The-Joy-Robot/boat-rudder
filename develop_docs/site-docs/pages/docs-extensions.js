// Developer guide - Writing an extension.
// Sources: develop_docs/reference/extensions.md, creating-an-extension.md;
// extensions/ark manifest and README.

docPage({ link: "docs-extensions", blocks: [

    p(
        "An extension is a program of its own that runs beside a site and adds pages to its dashboard. Boat Rudder does not know what it does: it finds it, lets an administrator turn it on, keeps it running, and hands it the requests for its pages together with the user it has already verified. Your program never sees a password, a cookie or a CSRF token.",
        "Una extensión es un programa propio que corre al lado de un sitio y agrega páginas a su panel. Boat Rudder no sabe qué hace: la encuentra, deja que un administrador la active, la mantiene corriendo y le pasa las peticiones de sus páginas junto con el usuario que ya verificó. Tu programa nunca ve una contraseña, una cookie ni un token CSRF."),
    code(
        "browser -> Boat Rudder -> session, CSRF, role, epoch 3 checked\n" +
        "                       -> Unix socket run/extensions/<name>.sock\n" +
        "                       -> your program: brext_serve() -> handle()\n" +
        "                       -> MongoDB: ext_<name>_* collections", ""),

    h2("What Boat Rudder does for it", "Qué hace Boat Rudder por ella"),
    table([
        ["Step", "What happens"],
        ["Finds it", "Every directory under extensions/ that holds an extension.conf. Re-read each time the admin page loads, so installing needs no restart"],
        ["Enables it", "Settings, Extensions. A new extension starts disabled; the choice is stored in the extensions collection"],
        ["Runs it", "Starts the program, restarts it if it exits (1 s, 2 s... apart); 5 exits within 60 s mark it Failed. Disabling sends SIGTERM, then SIGKILL after 3 s"],
        ["Mounts it", "Its pages live at /dashboard/ext/<name>/..."],
        ["Guards it", "Like any dashboard page: epoch 3, a session, CSRF on POST, an Observador's POST refused - all before the request reaches it"],
        ["Frames it", "An HTML answer is wrapped in the site's layout, theme and dashboard stylesheet"],
        ["Lists it", "A nav= entry adds a link to the dashboard menu's Extensions group"],
    ], [
        ["Paso", "Qué pasa"],
        ["La encuentra", "Cada directorio dentro de extensions/ que tiene un extension.conf. Se relee cada vez que carga la página de administración, así que instalar no requiere reiniciar"],
        ["La activa", "Ajustes, Extensiones. Una extensión nueva empieza desactivada; la elección se guarda en la colección extensions"],
        ["La ejecuta", "Inicia el programa y lo reinicia si termina (con 1 s, 2 s... de separación); 5 salidas en 60 s la marcan como Failed. Desactivarla envía SIGTERM, y SIGKILL a los 3 s"],
        ["La monta", "Sus páginas viven en /dashboard/ext/<nombre>/..."],
        ["La protege", "Como cualquier página del panel: época 3, una sesión, CSRF en POST, el POST de un Observador rechazado; todo antes de que la petición le llegue"],
        ["La enmarca", "Una respuesta HTML se envuelve en el diseño del sitio, su tema y la hoja de estilos del panel"],
        ["La lista", "Una entrada nav= agrega un enlace en el grupo Extensions del menú del panel"],
    ]),
    shot("guide-extensions",
        "Settings, Extensions: each installed extension, its available version, the one running, and its buttons.",
        "Ajustes, Extensiones: cada extensión instalada, su versión disponible, la que se está ejecutando y sus botones."),

    h2("The manifest", "El manifiesto"),
    code(
        "# extensions/notes/extension.conf\n" +
        "name=notes\n" +
        "title=Notes\n" +
        "description=Your own notes.\n" +
        "version=0.1.0\n" +
        "protocol=1\n" +
        "exec=bin/notes\n" +
        "nav=Notes|/", "ini"),
    ul([
        "name: required, equal to the directory name; a-z, 0-9, dash and underscore, up to 31 characters. It is also the URL and the prefix of its collections.",
        "title, version: required, shown in the admin list. The title is the default page title.",
        "protocol: required; this Boat Rudder speaks 1.",
        "exec: required, a path inside the directory, executable.",
        "nav: optional, label|path below the mount.",
    ], [
        "name: obligatorio, igual al nombre del directorio; a-z, 0-9, guion y guion bajo, hasta 31 caracteres. También es la URL y el prefijo de sus colecciones.",
        "title, version: obligatorios, se muestran en la lista de administración. El título es el título por defecto de la página.",
        "protocol: obligatorio; este Boat Rudder habla el 1.",
        "exec: obligatorio, una ruta dentro del directorio, ejecutable.",
        "nav: opcional, etiqueta|ruta debajo del montaje.",
    ]),
    p(
        "A manifest that fails a check is listed as <em>Can't be used</em>, with the reason on the same row, and cannot be enabled. Boat Rudder's updater never touches <code>extensions/</code>.",
        "Un manifiesto que falla una comprobación aparece como <em>Can't be used</em>, con el motivo en la misma fila, y no se puede activar. El actualizador de Boat Rudder nunca toca <code>extensions/</code>."),

    h2("The process", "El proceso"),
    p(
        "The program runs as the server's user, in its own directory, and dies with the server. Its standard output and error go to the server log, prefixed with its name. It gets these variables:",
        "El programa corre con el usuario del servidor, en su propio directorio, y muere con el servidor. Su salida estándar y de error van al log del servidor, con su nombre como prefijo. Recibe estas variables:"),
    table([
        ["Variable", "Value"],
        ["BR_EXTENSION, BR_EXTENSION_DIR", "Its name and the absolute path of its directory"],
        ["BR_SOCKET", "The Unix socket to listen on, mode 0600"],
        ["BR_MONGODB_URI, BR_MONGODB_DB", "The site's database"],
        ["BR_LOG_LEVEL", "The site's verbose_level, 0 to 4"],
        ["BR_PUBLIC_URL", "The site's public_url, for links that leave the browser (emails, QR codes)"],
    ], [
        ["Variable", "Valor"],
        ["BR_EXTENSION, BR_EXTENSION_DIR", "Su nombre y la ruta absoluta de su directorio"],
        ["BR_SOCKET", "El socket Unix en el que escuchar, modo 0600"],
        ["BR_MONGODB_URI, BR_MONGODB_DB", "La base de datos del sitio"],
        ["BR_LOG_LEVEL", "El verbose_level del sitio, de 0 a 4"],
        ["BR_PUBLIC_URL", "El public_url del sitio, para enlaces que salen del navegador (correos, códigos QR)"],
    ]),

    h2("Protocol 1", "Protocolo 1"),
    p(
        "HTTP/1.1 over the socket, one request per connection. The request carries the browser's method, the path below the mount with its query string, and the body - plus these headers, which can be trusted because only Boat Rudder can open the socket:",
        "HTTP/1.1 sobre el socket, una petición por conexión. La petición lleva el método del navegador, la ruta debajo del montaje con su query string, y el cuerpo, más estas cabeceras, que son confiables porque solo Boat Rudder puede abrir el socket:"),
    table([
        ["Header", "Value"],
        ["X-BR-Mount", "/dashboard/ext/<name> - start every link and form action with it"],
        ["X-BR-User-Id, X-BR-User-Name", "The signed-in user: 24 hex characters, never empty; display name"],
        ["X-BR-Role", "admin, author or viewer"],
        ["X-BR-Lang, X-BR-Theme, X-BR-Epoch", "Content language, theme key, and 3"],
        ["X-BR-Protocol, X-BR-Request-Id", "1, and an id to correlate logs"],
    ], [
        ["Cabecera", "Valor"],
        ["X-BR-Mount", "/dashboard/ext/<nombre>; empieza cada enlace y acción de formulario con él"],
        ["X-BR-User-Id, X-BR-User-Name", "El usuario con sesión: 24 caracteres hexadecimales, nunca vacío; nombre visible"],
        ["X-BR-Role", "admin, author o viewer"],
        ["X-BR-Lang, X-BR-Theme, X-BR-Epoch", "Idioma del contenido, clave del tema, y 3"],
        ["X-BR-Protocol, X-BR-Request-Id", "1, y un id para correlacionar logs"],
    ]),
    table([
        ["The answer", "Boat Rudder"],
        ["text/html", "Wraps the fragment in the site's page. X-BR-Title sets the title"],
        ["application/json", "Passes it through, for the page's own scripts"],
        ["image/jpeg, png, gif or webp", "Passes it through, cached privately for a day. SVG is refused"],
        ["3xx with Location: /path", "Redirects to <mount>/path. An absolute URL is refused"],
        ["Anything else, or over 4 MiB, or after 15 s", "502; not running or no answer: 503. The rest of the site is unaffected"],
    ], [
        ["La respuesta", "Boat Rudder"],
        ["text/html", "Envuelve el fragmento en la página del sitio. X-BR-Title define el título"],
        ["application/json", "La pasa tal cual, para los scripts de la propia página"],
        ["image/jpeg, png, gif o webp", "La pasa tal cual, en caché privada por un día. SVG se rechaza"],
        ["3xx con Location: /ruta", "Redirige a <montaje>/ruta. Una URL absoluta se rechaza"],
        ["Cualquier otra cosa, o más de 4 MiB, o después de 15 s", "502; si no corre o no responde: 503. El resto del sitio no se ve afectado"],
    ]),

    h2("The brext SDK", "El SDK brext"),
    p(
        "<code>sdk/brext.h</code> and <code>sdk/brext.c</code> are compiled straight into your program, so an installed extension never depends on the Boat Rudder beside it. They do the socket, the threads and the protocol; you write one handler:",
        "<code>sdk/brext.h</code> y <code>sdk/brext.c</code> se compilan directo dentro de tu programa, así que una extensión instalada nunca depende del Boat Rudder que tiene al lado. Se encargan del socket, los hilos y el protocolo; tú escribes un solo manejador:"),
    code(
        "#include \"brext.h\"\n" +
        "\n" +
        "static void handle(const BrextRequest *req, BrextResponse *res, void *data) {\n" +
        "    char id[64];\n" +
        "    (void)data;\n" +
        "    if (brext_route(req, \"GET\", \"/\", NULL, 0)) {\n" +
        "        brext_html(res, \"Notes\");\n" +
        "        brext_append(res, \"<section class=\\\"boat-rudder-dashboard\\\"><h1>Hello, \");\n" +
        "        brext_append_escaped(res, brext_user_name(req));\n" +
        "        brext_append(res, \"</h1></section>\");\n" +
        "    } else if (brext_route(req, \"POST\", \"/notes/*/delete\", id, sizeof(id))) {\n" +
        "        /* delete note `id` - only if its owner_id is brext_user_id(req) */\n" +
        "        brext_redirect(res, \"/\");\n" +
        "    } else {\n" +
        "        brext_not_found(res);\n" +
        "    }\n" +
        "}\n" +
        "\n" +
        "int main(void) { return brext_serve(handle, NULL); }", "c"),
    table([
        ["Function", "Does"],
        ["brext_serve(handler, data)", "Listens on BR_SOCKET, one thread per request, returns on SIGTERM. The handler must be thread-safe"],
        ["brext_route(req, method, pattern, seg, size)", "Method and path match; one * is one segment, decoded into seg. GET also matches HEAD"],
        ["brext_form(), brext_query()", "A decoded form or query field; 1 if present"],
        ["brext_user_id(), _name(), brext_role(), brext_lang(), brext_mount()", "Who and where, from the headers above"],
        ["brext_html(res, title), brext_json(res), brext_bytes()", "The type of the answer"],
        ["brext_append(), _appendf(), _append_escaped()", "Build the body"],
        ["brext_status(), brext_redirect(), brext_not_found()", "Status, a 302 below the mount, a 404"],
        ["brext_mongodb_uri(), _db(), brext_public_url(), brext_log()", "Environment, and logging to the server log"],
    ], [
        ["Función", "Hace"],
        ["brext_serve(manejador, datos)", "Escucha en BR_SOCKET, un hilo por petición, vuelve con SIGTERM. El manejador debe ser seguro entre hilos"],
        ["brext_route(req, método, patrón, seg, tamaño)", "Coincidencia de método y ruta; un * es un segmento, decodificado en seg. GET también coincide con HEAD"],
        ["brext_form(), brext_query()", "Un campo decodificado del formulario o de la query; 1 si está"],
        ["brext_user_id(), _name(), brext_role(), brext_lang(), brext_mount()", "Quién y dónde, a partir de las cabeceras de arriba"],
        ["brext_html(res, título), brext_json(res), brext_bytes()", "El tipo de la respuesta"],
        ["brext_append(), _appendf(), _append_escaped()", "Armar el cuerpo"],
        ["brext_status(), brext_redirect(), brext_not_found()", "Estado, un 302 debajo del montaje, un 404"],
        ["brext_mongodb_uri(), _db(), brext_public_url(), brext_log()", "Entorno, y log hacia el log del servidor"],
    ]),

    h3("Build, try, install", "Compilar, probar, instalar"),
    code(
        "BOAT_RUDDER ?= ../boat-rudder\n" +
        "SDK     := $(BOAT_RUDDER)/sdk\n" +
        "CFLAGS  += -std=gnu17 -Wall -Wextra -I$(SDK) $(shell pkg-config --cflags libmongoc-1.0)\n" +
        "LDLIBS  += $(shell pkg-config --libs libmongoc-1.0) -lpthread\n" +
        "\n" +
        "bin/notes: src/main.c $(SDK)/brext.c $(SDK)/brext.h\n" +
        "\t@mkdir -p bin\n" +
        "\t$(CC) $(CFLAGS) -o $@ src/main.c $(SDK)/brext.c $(LDLIBS)", ""),
    p(
        "<code>-std=gnu17</code>, not <code>c17</code>: libmongoc's headers need the POSIX declarations GNU mode brings. You can try the program without Boat Rudder, talking to its socket with curl:",
        "<code>-std=gnu17</code>, no <code>c17</code>: las cabeceras de libmongoc necesitan las declaraciones POSIX que trae el modo GNU. Puedes probar el programa sin Boat Rudder, hablándole a su socket con curl:"),
    terminal(
        "make\n" +
        "BR_SOCKET=/tmp/notes.sock ./bin/notes &\n" +
        "curl --unix-socket /tmp/notes.sock -H 'X-BR-User-Id: 0123456789abcdef01234567' -H 'X-BR-User-Name: Ada' -H 'X-BR-Mount: /dashboard/ext/notes' http://x/\n" +
        "kill %1\n" +
        "make install DEST=/path/to/boat-rudder/extensions/notes"),
    p(
        "Then press <em>Enable</em> in Settings, Extensions: within a second or two it shows <em>Running</em> and its link appears in the menu. To update, install over it, reload the page and press <em>Update to x.y.z</em> (<em>Restart</em> if the version did not change). To remove it, disable it and delete its directory; its collections stay until you drop them.",
        "Después presiona <em>Enable</em> en Ajustes, Extensiones: en uno o dos segundos aparece <em>Running</em> y su enlace aparece en el menú. Para actualizarla, instala encima, recarga la página y presiona <em>Update to x.y.z</em> (<em>Restart</em> si la versión no cambió). Para quitarla, desactívala y borra su directorio; sus colecciones quedan hasta que las elimines."),

    h2("Rules that keep it safe", "Reglas que la mantienen segura"),
    ul([
        "Threads: the handler runs on several at once. Use a mongoc_client_pool_t, never one shared client.",
        "Data: the site's database, collections named ext_<name>_<what> - they go into the site's backups and never collide with the core's.",
        "Ownership: filter every query by brext_user_id(req) - find, update and delete. An id in a URL can be guessed, so not yours must answer exactly like does not exist: 404.",
        "Escaping: brext_append_escaped() for anything a user typed, inside value=\"...\" too.",
        "Forms: nothing to add for CSRF. After a successful POST redirect; on a validation error answer the form again with 422.",
        "Look: use the dashboard's classes - boat-rudder-dashboard, boat-rudder-card, boat-rudder-input, boat-rudder-btn--primary, boat-rudder-dashboard__table.",
    ], [
        "Hilos: el manejador corre en varios a la vez. Usa un mongoc_client_pool_t, nunca un único cliente compartido.",
        "Datos: la base del sitio, colecciones llamadas ext_<nombre>_<qué>; entran en los respaldos del sitio y nunca chocan con las del núcleo.",
        "Pertenencia: filtra cada consulta por brext_user_id(req): find, update y delete. Un id en una URL se puede adivinar, así que no es tuyo debe responder igual que no existe: 404.",
        "Escape: brext_append_escaped() para todo lo que escribió un usuario, también dentro de value=\"...\".",
        "Formularios: no hay que agregar nada para CSRF. Después de un POST exitoso, redirige; ante un error de validación, devuelve el formulario con 422.",
        "Aspecto: usa las clases del panel: boat-rudder-dashboard, boat-rudder-card, boat-rudder-input, boat-rudder-btn--primary, boat-rudder-dashboard__table.",
    ]),

    h2("A real extension: ARK", "Una extensión real: ARK"),
    p(
        "ARK keeps the inventory of a retro collection as a tree - warehouse, section, shelf, container, equipment, piece - with up to 12 photos per item, each item with a code such as W1-S2-SH3-C12. It shows the patterns most extensions need: per-user data filtered by brext_user_id(), multipart photo uploads, and pictures answered as private image responses.",
        "ARK lleva el inventario de una colección retro como un árbol (depósito, sección, estante, contenedor, equipo, pieza) con hasta 12 fotos por elemento, cada uno con un código como W1-S2-SH3-C12. Muestra los patrones que necesitan la mayoría de las extensiones: datos por usuario filtrados con brext_user_id(), subidas de fotos multipart e imágenes servidas como respuestas privadas."),

    h3("Not in protocol 1 yet", "Todavía no en el protocolo 1"),
    p(
        "Public pages without a session, content blocks rendered for the retro epochs, static assets served from the extension's directory, a member role for users who only use extensions, and packaging.",
        "Páginas públicas sin sesión, bloques de contenido renderizados para las épocas retro, recursos estáticos servidos desde el directorio de la extensión, un rol member para usuarios que solo usan extensiones, y empaquetado."),
]});
