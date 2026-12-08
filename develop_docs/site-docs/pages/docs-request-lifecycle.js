// Developer guide - The life of a request.
// Source: develop_docs/reference/data-flow.md (sections 2-5), architecture.md

docPage({ link: "docs-request-lifecycle", blocks: [

    p(
        "Follow one request - a Netscape 4 asking for the home page - from the moment its connection arrives to the last byte written. Every dynamic page takes the same path; only the module in step 5 changes.",
        "Sigue una petición (un Netscape 4 que pide la portada) desde que llega su conexión hasta el último byte escrito. Toda página dinámica recorre el mismo camino; solo cambia el módulo del paso 5."),

    h2("1. Accept", "1. Aceptar"),
    p("<code>server_listener.c</code>, on the accept thread:", "<code>server_listener.c</code>, en el hilo accept:"),
    code(
        "select([http_fd, https_fd], 1 s)\n" +
        "accept() -> client_socket\n" +
        "too_many_connections(ip)?   -> 429 (HTTP) or close (HTTPS)\n" +
        "try_register_connection()?  -> same, when the global cap is reached\n" +
        "SSL_new() for HTTPS\n" +
        "pthread_create(connection_thread, 2 MiB stack); pthread_detach()", ""),
    p(
        "The per-IP limiter counts connections inside <code>ddos_rate_window_secs</code>; past <code>ddos_rate_limit</code> the IP is banned for twice the window. The 429 is for plain HTTP only - completing a TLS handshake just to refuse would spend the CPU the refusal is meant to save.",
        "El limitador por IP cuenta conexiones dentro de <code>ddos_rate_window_secs</code>; por encima de <code>ddos_rate_limit</code> la IP queda bloqueada el doble de la ventana. El 429 es solo para HTTP plano: completar un handshake TLS solo para rechazar gastaría la CPU que el rechazo intenta ahorrar."),

    h2("2. The connection thread", "2. El hilo de conexión"),
    code(
        "SO_RCVTIMEO = SO_SNDTIMEO = connection_io_timeout_secs\n" +
        "[proxy_protocol=1]  read the PROXY header (before TLS)\n" +
        "[HTTPS]             SSL_accept()\n" +
        "read_func = ssl_read or plain_read\n" +
        "http_route(read_func, ctx, root)\n" +
        "cleanup: SSL_shutdown, close, unregister_connection()", ""),
    p(
        "Everything below takes a <code>read_func_t</code>, so the router never knows whether it is reading TLS or plain TCP.",
        "Todo lo que sigue recibe un <code>read_func_t</code>, así el router nunca sabe si lee TLS o TCP plano."),

    h2("3. The router reads and parses", "3. El router lee y analiza"),
    ul([
        "Headers: into a 32 KiB buffer until a blank line. A request line with no version is HTTP/0.9 and complete at once; its response goes out with no status line and no headers.",
        "A missing terminator: a versioned request with no blank line gets one 400 ms window for more data - real Cello 1.x sends requests like that.",
        "Body: read to Content-Length, refused with 413 above 10 MiB.",
        "Client IP: the PROXY header's address, else X-Real-IP / X-Forwarded-For from a trusted proxy, else the socket.",
    ], [
        "Encabezados: en un búfer de 32 KiB hasta una línea en blanco. Una línea de petición sin versión es HTTP/0.9 y está completa enseguida; su respuesta sale sin línea de estado ni encabezados.",
        "Un terminador faltante: una petición con versión y sin línea en blanco tiene una ventana de 400 ms para más datos; un Cello 1.x real envía peticiones así.",
        "Cuerpo: se lee hasta Content-Length, y se rechaza con 413 por encima de 10 MiB.",
        "IP del cliente: la dirección del encabezado PROXY; si no, X-Real-IP / X-Forwarded-For de un proxy de confianza; si no, la del socket.",
    ]),

    h2("4. Per-request state and the epoch", "4. Estado por petición y la época"),
    p(
        "Before any route runs, the router sets the request's state once, in thread-local variables every module can read:",
        "Antes de que corra cualquier ruta, el router define una vez el estado de la petición, en variables locales al hilo que cualquier módulo puede leer:"),
    table([
        ["Setter", "From"],
        ["request_lang_set()", "?lang=, then the lang cookie, then the default language"],
        ["request_theme_set()", "?theme=, then the cookie, then site_settings.active_theme, then the config's theme"],
        ["request_user_set()", "The session cookie - the signed-in user's name for the navbar"],
        ["request_charset_set()", "The real User-Agent: Cello, Line Mode and HTTP/0.9 need Latin-1"],
        ["request_path_set(), request_code_lines_set(), request_wml_set()", "The path, ?code_lines=off, ?wml_pages="],
    ], [
        ["Setter", "De dónde"],
        ["request_lang_set()", "?lang=, después la cookie lang, después el idioma por defecto"],
        ["request_theme_set()", "?theme=, después la cookie, después site_settings.active_theme, después el theme de la configuración"],
        ["request_user_set()", "La cookie de sesión: el nombre del usuario conectado para la barra de navegación"],
        ["request_charset_set()", "El User-Agent real: Cello, Line Mode y HTTP/0.9 necesitan Latin-1"],
        ["request_path_set(), request_code_lines_set(), request_wml_set()", "La ruta, ?code_lines=off, ?wml_pages="],
    ]),
    code(
        "resolve_epoch(req):\n" +
        "  force_epoch from the config, if -1..3\n" +
        "  else ?preview_epoch=N, if -1..3\n" +
        "  else 0 for a genuine HTTP/0.9 request (no User-Agent to read)\n" +
        "  else detect_epoch(User-Agent)          -> Mozilla/4.08 gives 2", ""),
    p(
        "<code>analytics_track_visit()</code> runs here too, for every request; it filters itself (GET only, no bots, no static files, nothing under /dashboard).",
        "<code>analytics_track_visit()</code> también corre aquí, para cada petición; se filtra sola (solo GET, sin bots, sin archivos estáticos, nada bajo /dashboard)."),

    h2("5. Dispatch and render", "5. Despacho y renderizado"),
    p(
        "The first matching route wins (the full table is in " + a("/page/docs-routes", "Route reference") + "). Anything that matches no route is a static file. For <code>/</code>:",
        "Gana la primera ruta que coincide (la tabla completa está en " + a("/page/docs-routes", "Referencia de rutas") + "). Lo que no coincide con ninguna ruta es un archivo estático. Para <code>/</code>:"),
    code(
        "buildHomeWebSite(epoch=2, lang)                 html_builder/orchestrator.c\n" +
        "  page/page-home_epoch2.html                    the container\n" +
        "  menu(\"/\", 2)                                  db.menu, menu-item_epoch2.html...\n" +
        "  mainbanner(2)                                 themes.banner_html.epoch2 or the file\n" +
        "  home_content(2, lang)                         the \"/\" entry's blocks\n" +
        "  home_blog(2, lang)                            latest blog posts, home-blog-item_epoch2.html\n" +
        "  page_layout_wrap()                            layout_epoch2.html, footer, colors, site name", ""),
    p(
        "Every template path goes through <code>generate_url_theme()</code>: the active theme's copy in <code>html/themes/&lt;theme&gt;/</code> if it has one, the shared one in <code>html/templates/</code> otherwise. More in " + a("/page/docs-templates", "Templates and themes") + ".",
        "Cada ruta de plantilla pasa por <code>generate_url_theme()</code>: la copia del tema activo en <code>html/themes/&lt;tema&gt;/</code> si la tiene, y la compartida en <code>html/templates/</code> si no. Más en " + a("/page/docs-templates", "Plantillas y temas") + "."),

    h2("6. Fitting the response to the browser", "6. Ajustar la respuesta al navegador"),
    p("<code>build_epoch_response()</code> turns the body into what this epoch can read:", "<code>build_epoch_response()</code> convierte el cuerpo en lo que esta época puede leer:"),
    table([
        ["Epoch", "Rewrites", "Content-Type"],
        ["-1 WAP", "?lang= on links; pages of 860 compiled bytes with Prev/Next; lists flattened; UTF-8 to Latin-1", "text/vnd.wap.wml"],
        ["0 Text", "?lang= on links; Latin-1 for Cello, Line Mode, HTTP/0.9", "text/html; charset=UTF-8 (bare for those three)"],
        ["1 Early", "?lang= and ?theme= on links; UTF-8 to Latin-1", "text/html - no charset, Mosaic matches it literally"],
        ["2 Middle", "?theme= on links", "text/html; charset=UTF-8"],
        ["3 Modern", "-", "text/html; charset=UTF-8"],
    ], [
        ["Época", "Reescrituras", "Content-Type"],
        ["-1 WAP", "?lang= en los enlaces; páginas de 860 bytes compilados con Prev/Next; listas aplanadas; UTF-8 a Latin-1", "text/vnd.wap.wml"],
        ["0 Text", "?lang= en los enlaces; Latin-1 para Cello, Line Mode, HTTP/0.9", "text/html; charset=UTF-8 (sin charset para esos tres)"],
        ["1 Early", "?lang= y ?theme= en los enlaces; UTF-8 a Latin-1", "text/html: sin charset, Mosaic lo compara literalmente"],
        ["2 Middle", "?theme= en los enlaces", "text/html; charset=UTF-8"],
        ["3 Modern", "-", "text/html; charset=UTF-8"],
    ]),
    p(
        "Why the links are rewritten: browsers before cookies (or with cookies off) would forget the language and theme on the next click, so the choice travels in the URL instead.",
        "Por qué se reescriben los enlaces: los navegadores anteriores a las cookies (o con las cookies desactivadas) olvidarían el idioma y el tema en el siguiente clic, así que la elección viaja en la URL."),
    p(
        "Every response carries <code>X-Content-Type-Options: nosniff</code> and <code>X-Frame-Options: SAMEORIGIN</code>. A HEAD request is cut after the headers. Then <code>connection_write()</code>, the thread closes the socket, and it ends.",
        "Toda respuesta lleva <code>X-Content-Type-Options: nosniff</code> y <code>X-Frame-Options: SAMEORIGIN</code>. Una petición HEAD se corta después de los encabezados. Después viene <code>connection_write()</code>, el hilo cierra el socket y termina."),

    h2("When something fails", "Cuando algo falla"),
    p(
        "Every error - 400, 403, 404, 405, 413, 431, 500, 503 - goes through one function, <code>send_error_response(ctx, status, line, epoch)</code>, so a Mosaic gets its 404 in HTML 3.2 and a phone gets it in WML. If even the error template fails, a hard-coded minimal page is sent. A module that returns NULL becomes a 500 through <code>send_or_error()</code>.",
        "Todo error (400, 403, 404, 405, 413, 431, 500, 503) pasa por una función, <code>send_error_response(ctx, estado, línea, época)</code>, así un Mosaic recibe su 404 en HTML 3.2 y un teléfono lo recibe en WML. Si hasta la plantilla de error falla, se envía una página mínima escrita en el código. Un módulo que devuelve NULL se convierte en un 500 a través de <code>send_or_error()</code>."),
    p(
        "A static file keeps its own path: <code>serve_static_file()</code> returns 0 when it already answered (200, 304) or a status code with nothing written, and the router renders that status through the same epoch-aware page.",
        "Un archivo estático sigue su propio camino: <code>serve_static_file()</code> devuelve 0 cuando ya respondió (200, 304) o un código de estado sin haber escrito nada, y el router renderiza ese estado con la misma página según la época."),
]});
