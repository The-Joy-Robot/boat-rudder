// Developer guide - Architecture.
// Sources: develop_docs/reference/architecture.md, data-flow.md, security.md

docPage({ link: "docs-architecture", blocks: [

    p(
        "Boat Rudder is a web server and a CMS in one C17 process. There is no application server behind it and no web server in front: the same binary accepts the TCP connection, decides which epoch the browser belongs to, reads MongoDB, fills templates and writes the response.",
        "Boat Rudder es un servidor web y un CMS en un solo proceso C17. No hay servidor de aplicaciones detrás ni servidor web delante: el mismo binario acepta la conexión TCP, decide a qué época pertenece el navegador, lee MongoDB, completa plantillas y escribe la respuesta."),

    h2("Layers", "Capas"),
    code(
        "+--------------------------------------------------------+\n" +
        "|                       main.c                           |  config, signals, lifecycle\n" +
        "+-----------------------------------+--------------------+\n" +
        "|   web_server/server_listener      |   wap_gateway/     |  accept + cleanup threads | UDP thread\n" +
        "+--------------+--------------------+  (loopback HTTP -->|  into the HTTP listener)\n" +
        "| connection.c |   tls_context.c    |                    |  plain/TLS I/O | TLS context\n" +
        "+--------------+--------------------+--------------------+\n" +
        "|              connection_thread.c                       |  one thread per connection\n" +
        "+--------------------------------------------------------+\n" +
        "|              http_router.c                             |  parse, per-request state,\n" +
        "|                                                        |  analytics, dispatch\n" +
        "+--------------------------+-----------------------------+\n" +
        "| modules/ + html_builder/ |  static_file_server         |  rendering | files\n" +
        "+--------------------------+-----------------------------+\n" +
        "|  db/ (MongoDB)           |  utils/ (templates, log...) |  data | shared helpers\n" +
        "+--------------------------+-----------------------------+", ""),
    table([
        ["Layer", "Knows about", "Never touches"],
        ["web_server/", "Sockets, TLS, HTTP framing, routes", "Templates (static_file_server depends only on connection and utils)"],
        ["html_builder/", "Assembling a page per epoch: layout, footer, theme colors", "MongoDB directly"],
        ["modules/", "One visual component each: menu, blog list, entry, editor, settings...", "Sockets"],
        ["db/", "Every MongoDB collection", "HTML"],
        ["utils/", "Config, logging, epoch detection, templating, QR, highlighting", "-"],
    ], [
        ["Capa", "Conoce", "Nunca toca"],
        ["web_server/", "Sockets, TLS, formato HTTP, rutas", "Plantillas (static_file_server depende solo de connection y utils)"],
        ["html_builder/", "Armar una página por época: layout, pie, colores del tema", "MongoDB directamente"],
        ["modules/", "Un componente visual cada uno: menú, lista del blog, entrada, editor, ajustes...", "Sockets"],
        ["db/", "Todas las colecciones de MongoDB", "HTML"],
        ["utils/", "Configuración, registro, detección de época, plantillas, QR, resaltado", "-"],
    ]),

    h2("Threads", "Hilos"),
    table([
        ["Thread", "Started by", "Job"],
        ["main", "-", "Starts everything, then sleeps until SIGINT or SIGTERM, then shuts down in order"],
        ["accept", "server_start()", "select() over the HTTP and HTTPS sockets with a 1 s timeout, anti-DDoS checks, one connection thread per accept"],
        ["IP-table cleanup", "server_start()", "Lifts expired bans and frees idle IPs"],
        ["connection", "accept thread", "Detached, 2 MiB stack: PROXY header, TLS handshake, http_route(), close"],
        ["WAP gateway", "wap_gateway_start()", "poll() over UDP sockets, one datagram at a time"],
        ["extension supervisor", "extensions_start()", "Starts, restarts and stops extension programs"],
        ["mailer", "mailer_start()", "Sends the mail queue through libcurl; idle without mail_smtp_url"],
        ["category ranking", "category_ranking_start()", "Every 3 hours, works out which categories /blog shows first"],
    ], [
        ["Hilo", "Lo inicia", "Tarea"],
        ["main", "-", "Inicia todo, duerme hasta SIGINT o SIGTERM y apaga en orden"],
        ["accept", "server_start()", "select() sobre los sockets HTTP y HTTPS con 1 s de espera, controles anti-DDoS, un hilo de conexión por accept"],
        ["limpieza de la tabla de IP", "server_start()", "Levanta bloqueos vencidos y libera IP inactivas"],
        ["conexión", "hilo accept", "Desacoplado, pila de 2 MiB: encabezado PROXY, handshake TLS, http_route(), cierre"],
        ["gateway WAP", "wap_gateway_start()", "poll() sobre sockets UDP, un datagrama por vez"],
        ["supervisor de extensiones", "extensions_start()", "Inicia, reinicia y detiene los programas de las extensiones"],
        ["mailer", "mailer_start()", "Envía la cola de correo con libcurl; inactivo sin mail_smtp_url"],
        ["ranking de categorías", "category_ranking_start()", "Cada 3 horas calcula qué categorías muestra primero /blog"],
    ]),
    ul([
        "One request per thread: a connection serves exactly one request (no keep-alive), so thread-local means request-local. Language, theme, path, user, charset and WML target live in __thread variables set once by the router - anything that renders must run on the request's own thread.",
        "MongoDB: one client per thread, taken from a pool; a mongoc_client_t is not thread-safe.",
        "Shared state: the connection counter and the per-IP table, each behind its own mutex. The WAP gateway's rate table belongs to the gateway thread alone.",
        "No thread pool: threads are created and destroyed per request.",
    ], [
        "Una petición por hilo: una conexión atiende exactamente una petición (sin keep-alive), así que local al hilo equivale a local a la petición. Idioma, tema, ruta, usuario, juego de caracteres y destino WML viven en variables __thread que el router define una vez; todo lo que renderiza debe correr en el hilo de su petición.",
        "MongoDB: un cliente por hilo, tomado de un pool; un mongoc_client_t no es seguro entre hilos.",
        "Estado compartido: el contador de conexiones y la tabla por IP, cada uno con su mutex. La tabla de frecuencia del gateway WAP pertenece solo al hilo del gateway.",
        "Sin pool de hilos: los hilos se crean y se destruyen por petición.",
    ]),

    h2("Startup and shutdown", "Arranque y apagado"),
    code(
        "load_config()\n" +
        "mongodb_manager_init()      failure is logged; the server goes on without the CMS\n" +
        "  default language, indexes, usernames, browser detection rules\n" +
        "geoip_init()                no-op without libmaxminddb\n" +
        "translator_init()           libcurl's global setup, before any request thread\n" +
        "signal handlers             SIGINT/SIGTERM -> running = 0, SIGPIPE ignored\n" +
        "server_start()              listeners up, accept thread running\n" +
        "wap_gateway_start()         after the listener: it fetches pages from it\n" +
        "extensions_start()          after the listener: an extension may call back\n" +
        "mailer_start(), category_ranking_start()\n" +
        "while (running) sleep(1)\n" +
        "\n" +
        "extensions_stop_begin() -> category_ranking_stop() -> mailer_stop()\n" +
        "  -> extensions_stop() -> wap_gateway_stop()\n" +
        "  -> server_stop() -> geoip_cleanup() -> translator_cleanup()", ""),
    p(
        "<code>server_stop()</code> waits up to 3 seconds for TLS connections still in flight. If one is still open after that, the process ends without freeing the memory it uses. All the waits of a shutdown together, the extensions' included, take 8 seconds at most, under the 10 that systemd allows.",
        "<code>server_stop()</code> espera hasta 3 segundos a las conexiones TLS en curso. Si alguna sigue abierta después, el proceso termina sin liberar la memoria que esa conexión usa. Todas las esperas del cierre, incluida la de las extensiones, suman 8 segundos como máximo, por debajo de los 10 que permite systemd."),

    h2("Security, by design", "Seguridad, por diseño"),
    ul([
        "At accept(): a global connection cap and a per-IP rate limit with temporary bans. Plain HTTP gets a 429; HTTPS is closed before any handshake is spent on it.",
        "Slow clients: a per-call socket timeout drops a client that stalls.",
        "Bounded input: 32 KiB of headers (431), 10 MiB of body (413).",
        "Paths: realpath() keeps every static file inside the root; theme keys are charset-checked before touching the disk; return addresses must be site-relative.",
        "Passwords: Argon2id through libsodium. A failed sign-in never says whether the email or the password was wrong.",
        "Sessions: 32 random bytes, stored server-side, cookie HttpOnly, SameSite=Lax, Secure under HTTPS. Every dashboard write is CSRF-checked.",
        "The dashboard: epoch 3 only, enforced on the server; roles are checked in one place, require_dashboard_session().",
        "Privacy: analytics store no IP addresses.",
    ], [
        "En accept(): un tope global de conexiones y un límite de frecuencia por IP con bloqueos temporales. HTTP plano recibe un 429; HTTPS se cierra antes de gastar un handshake.",
        "Clientes lentos: un tiempo de espera por llamada en el socket descarta a un cliente que se traba.",
        "Entrada acotada: 32 KiB de encabezados (431), 10 MiB de cuerpo (413).",
        "Rutas: realpath() mantiene todo archivo estático dentro de la raíz; las claves de tema se validan antes de tocar el disco; las direcciones de retorno deben ser relativas al sitio.",
        "Contraseñas: Argon2id con libsodium. Un inicio de sesión fallido nunca dice si falló el correo o la contraseña.",
        "Sesiones: 32 bytes aleatorios, guardadas en el servidor, cookie HttpOnly, SameSite=Lax, Secure bajo HTTPS. Toda escritura del panel se verifica contra CSRF.",
        "El panel: solo época 3, impuesto en el servidor; los roles se verifican en un único lugar, require_dashboard_session().",
        "Privacidad: las analíticas no guardan direcciones IP.",
    ]),

    h2("Known limits", "Límites conocidos"),
    table([
        ["Limit", "Cost", "Way out"],
        ["select() instead of epoll/kqueue", "FD_SETSIZE cap, O(n) scan", "epoll on Linux, kqueue on macOS"],
        ["A thread per connection", "About 400 MB at 200 connections", "A bounded pool with a work queue"],
        ["No keep-alive", "One TCP handshake per file", "A request loop per connection"],
        ["Synchronous analytics", "Two MongoDB writes per counted view", "A batched writer"],
        ["One-thread WAP gateway", "One slow fetch delays every phone", "A worker per datagram"],
        ["No Range, no compression", "No resumed downloads, full-size transfers", "206 responses, gzip"],
    ], [
        ["Límite", "Costo", "Salida"],
        ["select() en lugar de epoll/kqueue", "Tope de FD_SETSIZE, recorrido O(n)", "epoll en Linux, kqueue en macOS"],
        ["Un hilo por conexión", "Unos 400 MB con 200 conexiones", "Un pool acotado con cola de trabajo"],
        ["Sin keep-alive", "Un handshake TCP por archivo", "Un bucle de peticiones por conexión"],
        ["Analíticas síncronas", "Dos escrituras en MongoDB por vista contada", "Un escritor por lotes"],
        ["Gateway WAP de un hilo", "Una petición lenta demora a todos los teléfonos", "Un trabajador por datagrama"],
        ["Sin Range ni compresión", "Sin descargas reanudables, transferencias completas", "Respuestas 206, gzip"],
    ]),
    p(
        "Next: " + a("/page/docs-request-lifecycle", "The life of a request") + " follows one request through these layers, and " + a("/page/docs-source-map", "Map of the source tree") + " lists every folder.",
        "Siguiente: " + a("/page/docs-request-lifecycle", "La vida de una petición") + " sigue una petición a través de estas capas, y " + a("/page/docs-source-map", "Mapa del código fuente") + " lista cada carpeta."),
]});
