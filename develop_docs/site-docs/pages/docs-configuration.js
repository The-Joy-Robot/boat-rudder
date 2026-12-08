// Developer guide - Configuration.
// Source of truth: develop_docs/reference/configuration.md (keys declared in src/utils/config_loader.h)

docPage({ link: "docs-configuration", blocks: [

    p(
        "<code>configs/settings.conf</code> is the only configuration file: <code>key=value</code> lines, <code>#</code> comments, blank lines ignored. A key you leave out keeps its built-in default, so a real configuration is usually a dozen lines.",
        "<code>configs/settings.conf</code> es el único archivo de configuración: líneas <code>clave=valor</code>, comentarios con <code>#</code>, líneas en blanco ignoradas. Una clave que omites conserva su valor por defecto, así que una configuración real suele tener una docena de líneas."),
    terminal("bin/boat-rudder -c ./configs/settings.conf ./html"),
    ul([
        "Read once: at startup. Edit and restart - no recompile.",
        "Paths: relative to the working directory, not to the file. Run the server from the repository (or install) root.",
        "The repository's copy: holds a development host's values, not the defaults. The tables below are the reference.",
        "An installed site: reads /usr/local/bin/boat-rudder/configs/settings.conf, which a reinstall never overwrites.",
    ], [
        "Se lee una vez: al arrancar. Edita y reinicia; no hace falta recompilar.",
        "Rutas: relativas al directorio de trabajo, no al archivo. Ejecuta el servidor desde la raíz del repositorio (o de la instalación).",
        "La copia del repositorio: tiene los valores de una máquina de desarrollo, no los valores por defecto. Las tablas de abajo son la referencia.",
        "Un sitio instalado: lee /usr/local/bin/boat-rudder/configs/settings.conf, que una reinstalación nunca sobrescribe.",
    ]),

    h2("Server and logging", "Servidor y registro"),
    table([
        ["Key", "Default", "What it does"],
        ["verbose_level", "3", "0 none, 1 error, 2 warn, 3 info, 4 debug"],
        ["http_port", "8080", "HTTP port. Below 1024 needs root on Linux; rundebug re-runs itself with sudo"],
        ["https_port", "8443", "HTTPS port, used only with ssl_enabled=1"],
        ["ssl_enabled", "0", "1 opens the HTTPS listener and marks the session cookie Secure"],
        ["ssl_cert / ssl_key", "(empty)", "PEM certificate chain and private key. Required with ssl_enabled=1; the shipped settings.conf uses ./ssl/cert.pem and ./ssl/key.pem"],
        ["trusted_proxies", "(empty)", "Comma-separated IPs whose X-Real-IP / X-Forwarded-For are believed"],
        ["listen_address", "(empty = all)", "IPv4 address both listeners bind to; 127.0.0.1 behind a front"],
        ["proxy_protocol", "0", "1: read a PROXY v1/v2 header first, from trusted_proxies only"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["verbose_level", "3", "0 nada, 1 error, 2 advertencia, 3 info, 4 depuración"],
        ["http_port", "8080", "Puerto HTTP. Menor a 1024 requiere root en Linux; rundebug se vuelve a ejecutar con sudo"],
        ["https_port", "8443", "Puerto HTTPS, usado solo con ssl_enabled=1"],
        ["ssl_enabled", "0", "1 abre el listener HTTPS y marca Secure la cookie de sesión"],
        ["ssl_cert / ssl_key", "(vacío)", "Cadena de certificados PEM y clave privada. Obligatorias con ssl_enabled=1; el settings.conf incluido usa ./ssl/cert.pem y ./ssl/key.pem"],
        ["trusted_proxies", "(vacío)", "IPs separadas por comas cuyos X-Real-IP / X-Forwarded-For se creen"],
        ["listen_address", "(vacío = todas)", "Dirección IPv4 en la que escuchan ambos listeners; 127.0.0.1 detrás de un front"],
        ["proxy_protocol", "0", "1: leer primero un encabezado PROXY v1/v2, solo de trusted_proxies"],
    ]),

    h2("Site and rendering", "Sitio y renderizado"),
    table([
        ["Key", "Default", "What it does"],
        ["theme", "dark", "Last-resort theme. Per request: ?theme= then the cookie, then the dashboard's active theme, then this"],
        ["lang", "Eng", "Language fallback when MongoDB is down or no language is the default"],
        ["public_url", "(empty)", "Absolute base for URLs inside QR codes, e.g. https://example.org. Empty: the request's Host"],
        ["force_epoch", "(unset)", "-1 to 3 forces that epoch for every request. Anything but 3 locks you out of the dashboard"],
        ["site_key", "(empty)", "Behind a multi-site front: the ?site= key added for browsers that send no Host"],
        ["site_directory", "(empty)", "Behind a multi-site front: key|Title;key|Title list shown to Host-less browsers at /"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["theme", "dark", "Tema de último recurso. Por petición: ?theme=, después la cookie, después el tema activo del panel, después este"],
        ["lang", "Eng", "Idioma de respaldo cuando MongoDB no responde o ningún idioma es el predeterminado"],
        ["public_url", "(vacío)", "Base absoluta de las URL dentro de los códigos QR, p. ej. https://example.org. Vacío: el Host de la petición"],
        ["force_epoch", "(sin definir)", "De -1 a 3 fuerza esa época para todas las peticiones. Cualquier valor distinto de 3 te deja fuera del panel"],
        ["site_key", "(vacío)", "Detrás de un front multisitio: la clave ?site= que se agrega para navegadores que no envían Host"],
        ["site_directory", "(vacío)", "Detrás de un front multisitio: lista clave|Título;clave|Título que ven en / los navegadores sin Host"],
    ]),

    h2("Database and sessions", "Base de datos y sesiones"),
    table([
        ["Key", "Default", "What it does"],
        ["mongodb_uri", "mongodb://localhost:27017", "Connection string, opened once into a client pool"],
        ["mongodb_db", "boat_rudder", "This site's database. The backup scripts read it too"],
        ["session_ttl_seconds", "86400", "How long a sign-in lasts. It is not renewed by activity"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["mongodb_uri", "mongodb://localhost:27017", "Cadena de conexión, abierta una vez en un pool de clientes"],
        ["mongodb_db", "boat_rudder", "La base de este sitio. También la leen los scripts de respaldo"],
        ["session_ttl_seconds", "86400", "Cuánto dura un inicio de sesión. La actividad no lo renueva"],
    ]),
    p(
        "MongoDB is optional at startup, not at run time: without it the server still serves static files and the epoch shell; /login and the dashboard answer 503, entries 404, and listings show their empty state.",
        "MongoDB es opcional al arrancar, no durante el funcionamiento: sin él, el servidor sigue sirviendo archivos estáticos y la estructura de cada época; /login y el panel responden 503, las entradas 404 y los listados muestran su estado vacío."),

    h2("Anti-DDoS and timeouts", "Anti-DDoS y tiempos de espera"),
    table([
        ["Key", "Default", "What it does"],
        ["ddos_max_connections", "200", "Open connections at once, all IPs. Over it: 429 on HTTP, a close on HTTPS"],
        ["ddos_rate_window_secs", "5", "The per-IP window. A banned IP stays banned for twice this"],
        ["ddos_rate_limit", "500", "Connections per IP inside the window before the ban"],
        ["ddos_max_ips", "1024", "Size of the per-IP table; the least recently seen is evicted"],
        ["ddos_cleanup_interval_secs", "60", "How often bans are lifted and idle IPs freed"],
        ["ddos_ip_stale_secs", "300", "Idle time after which an IP leaves the table"],
        ["connection_io_timeout_secs", "5", "Per read or write call - the slow-loris defense. A slow but steady upload is fine"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["ddos_max_connections", "200", "Conexiones abiertas a la vez, de todas las IP. Por encima: 429 en HTTP, cierre en HTTPS"],
        ["ddos_rate_window_secs", "5", "La ventana por IP. Una IP bloqueada queda bloqueada el doble de este tiempo"],
        ["ddos_rate_limit", "500", "Conexiones por IP dentro de la ventana antes del bloqueo"],
        ["ddos_max_ips", "1024", "Tamaño de la tabla por IP; se expulsa la vista hace más tiempo"],
        ["ddos_cleanup_interval_secs", "60", "Cada cuánto se levantan bloqueos y se liberan IP inactivas"],
        ["ddos_ip_stale_secs", "300", "Inactividad tras la cual una IP sale de la tabla"],
        ["connection_io_timeout_secs", "5", "Por llamada de lectura o escritura: la defensa contra slow-loris. Una subida lenta pero constante no se corta"],
    ]),
    note(
        "A page with many small pictures opens one connection per picture (there is no keep-alive). If real visitors get 429s, raise ddos_rate_limit before anything else.",
        "Una página con muchas imágenes chicas abre una conexión por imagen (no hay keep-alive). Si visitantes reales reciben 429, sube ddos_rate_limit antes que cualquier otra cosa."),

    h2("WAP gateway", "Gateway WAP"),
    table([
        ["Key", "Default", "What it does"],
        ["wap_gateway_enabled", "0", "1 starts the UDP gateway for real WAP phones"],
        ["wap_gateway_ips", "(empty = all)", "Local addresses to bind, comma-separated"],
        ["wap_gateway_rover_port", "49300", "Palm Neomar/Rover WTP framing; 0 turns it off"],
        ["wap_gateway_wsp_port", "9200", "Connectionless WSP; 0 turns it off. Untested on real phones"],
        ["wap_gateway_rate_limit", "60", "Requests per minute per IP; replies are about 20 times the request, so keep a limit"],
        ["wap_upstream", "(empty)", "IPv4:port to fetch pages from instead of this server - a front serving several sites"],
        ["wap_upstream_proxy_protocol", "0", "1: send the phone's address in a PROXY v1 header to wap_upstream"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["wap_gateway_enabled", "0", "1 inicia el gateway UDP para teléfonos WAP reales"],
        ["wap_gateway_ips", "(vacío = todas)", "Direcciones locales donde escuchar, separadas por comas"],
        ["wap_gateway_rover_port", "49300", "Formato WTP de Palm Neomar/Rover; 0 lo desactiva"],
        ["wap_gateway_wsp_port", "9200", "WSP sin conexión; 0 lo desactiva. Sin probar en teléfonos reales"],
        ["wap_gateway_rate_limit", "60", "Peticiones por minuto por IP; las respuestas son unas 20 veces la petición, así que mantén un límite"],
        ["wap_upstream", "(vacío)", "IPv4:puerto del que traer las páginas en lugar de este servidor: un front que sirve varios sitios"],
        ["wap_upstream_proxy_protocol", "0", "1: enviar la dirección del teléfono en un encabezado PROXY v1 a wap_upstream"],
    ]),

    h2("Updates, mail and translation", "Actualizaciones, correo y traducción"),
    table([
        ["Key", "Default", "What it does"],
        ["update_repo", "jpablotoledom/boat-rudder", "GitHub owner/name whose signed releases the updater offers"],
        ["mail_smtp_url", "(empty)", "smtps://host:465, or smtp://host:587 with STARTTLS (required except to localhost)"],
        ["mail_smtp_user / mail_smtp_password", "(empty)", "SMTP login; empty means no authentication"],
        ["mail_from / mail_from_name", "(empty) / site name", "Sender. Without mail_smtp_url and mail_from, comments cannot be turned on"],
        ["translate_azure_url", "(empty)", "Replaces Azure Translator's address (a proxy, a test server). Provider and key are set in the dashboard"],
    ], [
        ["Clave", "Por defecto", "Qué hace"],
        ["update_repo", "jpablotoledom/boat-rudder", "owner/name de GitHub cuyas versiones firmadas ofrece el actualizador"],
        ["mail_smtp_url", "(vacío)", "smtps://host:465, o smtp://host:587 con STARTTLS (obligatorio salvo hacia localhost)"],
        ["mail_smtp_user / mail_smtp_password", "(vacío)", "Usuario SMTP; vacío significa sin autenticación"],
        ["mail_from / mail_from_name", "(vacío) / nombre del sitio", "Remitente. Sin mail_smtp_url y mail_from no se pueden activar los comentarios"],
        ["translate_azure_url", "(vacío)", "Reemplaza la dirección de Azure Translator (un proxy, un servidor de pruebas). El proveedor y la clave se configuran en el panel"],
    ]),
    note(
        "With mail_smtp_password set the file holds a secret: make it readable by the server's user only.",
        "Con mail_smtp_password definido el archivo contiene un secreto: hazlo legible solo para el usuario del servidor."),

    h2("Fixed at compile time", "Fijos al compilar"),
    table([
        ["Value", "Where", "Limit"],
        ["GeoLite2 path", "geoip.h", "./data/GeoLite2-Country.mmdb"],
        ["Request headers", "RAW_REQUEST_SIZE, http_constants.h", "32 KiB, then 431"],
        ["Request body", "MAX_BODY_SIZE, http_constants.h", "10 MiB, then 413"],
        ["Theme banner, footer, CSS field", "THEME_ASSET_HTML_MAX", "128 KiB"],
        ["WML page", "WAP_PAGE_BYTES, wbxml.h", "860 compiled bytes"],
    ], [
        ["Valor", "Dónde", "Límite"],
        ["Ruta de GeoLite2", "geoip.h", "./data/GeoLite2-Country.mmdb"],
        ["Encabezados de la petición", "RAW_REQUEST_SIZE, http_constants.h", "32 KiB, después 431"],
        ["Cuerpo de la petición", "MAX_BODY_SIZE, http_constants.h", "10 MiB, después 413"],
        ["Campo de banner, pie y CSS del tema", "THEME_ASSET_HTML_MAX", "128 KiB"],
        ["Página WML", "WAP_PAGE_BYTES, wbxml.h", "860 bytes compilados"],
    ]),
    p(
        "Adding a key: declare it with a comment in <code>src/utils/config_loader.h</code>, give it its default and parse it in <code>config_loader.c</code>, and add it to <code>develop_docs/reference/configuration.md</code> - the one place every key is listed.",
        "Agregar una clave: declárala con un comentario en <code>src/utils/config_loader.h</code>, dale su valor por defecto y léela en <code>config_loader.c</code>, y súmala a <code>develop_docs/reference/configuration.md</code>, el único lugar donde se listan todas las claves."),
]});
