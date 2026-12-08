// Developer guide - Adding a route or a module.
// Sources: develop_docs/reference/routes.md, dashboard.md; verified against
// src/web_server/http_router.c (dashboard_allowed, require_*_session, send_or_error,
// match_id_route) and src/modules/languages_admin/.

docPage({ link: "docs-add-route", blocks: [

    p(
        "A new screen is two pieces: a module that renders HTML from templates, and a branch in the router that decides who may see it. The module never reads the request and the router never builds markup.",
        "Una pantalla nueva son dos piezas: un módulo que genera HTML a partir de plantillas, y una rama en el router que decide quién puede verla. El módulo nunca lee la petición y el router nunca arma marcado."),

    h2("1. The module", "1. El módulo"),
    p(
        "One folder per component under <code>src/modules/</code>, with a header that exposes one function. It takes the epoch, loads its templates through <code>generate_url_theme()</code>, fills them with <code>render_template()</code> and returns a malloc'd fragment - or NULL, which the router turns into an epoch-aware 500. The Languages screen is a good model:",
        "Una carpeta por componente en <code>src/modules/</code>, con una cabecera que expone una función. Recibe la época, carga sus plantillas con <code>generate_url_theme()</code>, las completa con <code>render_template()</code> y devuelve un fragmento reservado con malloc, o NULL, que el router convierte en un 500 según la época. La pantalla de idiomas es un buen modelo:"),
    code(
        "/* src/modules/notes_admin/notes_admin.h */\n" +
        "char *notes_admin(int epoch, const char *error_message);\n" +
        "\n" +
        "/* src/modules/notes_admin/notes_admin.c */\n" +
        "static char *load_template(const char *subpath_fmt, int epoch) {\n" +
        "    char *path = generate_url_theme(subpath_fmt, epoch);\n" +
        "    char *tpl  = path ? read_file_to_string(path) : NULL;\n" +
        "    free(path);\n" +
        "    return tpl;\n" +
        "}\n" +
        "\n" +
        "char *notes_admin(int epoch, const char *error_message) {\n" +
        "    char *page_tpl = load_template(\"dashboard/notes/page_epoch%d.html\", epoch);\n" +
        "    char *result   = NULL;\n" +
        "    if (!page_tpl) goto cleanup;\n" +
        "\n" +
        "    result = render_template(page_tpl, error_message ? error_message : \"\");\n" +
        "\n" +
        "cleanup:\n" +
        "    free(page_tpl);\n" +
        "    return result;\n" +
        "}", "c"),
    ul([
        "Templates: html/templates/dashboard/notes/page_epoch3.html. A dashboard screen needs epoch 3 only; a public page needs one per epoch, -1 to 3.",
        "No markup in C: every tag, class and asset path lives in a template. A variation is another template, not an if around a string.",
        "Escape what a user typed: html_encode(dst, src, size) into a buffer before it reaches a %s.",
        "Build: add the .c file to the source list in CMakeLists.txt, next to the other modules.",
    ], [
        "Plantillas: html/templates/dashboard/notes/page_epoch3.html. Una pantalla del panel solo necesita la época 3; una página pública necesita una por época, de -1 a 3.",
        "Nada de marcado en C: cada etiqueta, clase y ruta de recurso vive en una plantilla. Una variante es otra plantilla, no un if alrededor de una cadena.",
        "Escapá lo que escribió un usuario: html_encode(dst, src, tamaño) en un búfer antes de que llegue a un %s.",
        "Compilación: agrega el archivo .c a la lista de fuentes en CMakeLists.txt, junto a los otros módulos.",
    ]),

    h2("2. The route", "2. La ruta"),
    p(
        "Routing is one ordered <code>if / else if</code> chain in <code>http_route()</code> (<code>src/web_server/http_router.c</code>), matched on the URL-decoded path without its query string. The first match wins, so put a specific path before any prefix that would swallow it. A dashboard page follows the same four steps every time:",
        "El ruteo es una sola cadena ordenada de <code>if / else if</code> en <code>http_route()</code> (<code>src/web_server/http_router.c</code>), comparada contra la ruta decodificada y sin query string. Gana la primera coincidencia, así que pon una ruta específica antes de cualquier prefijo que se la trague. Una página del panel sigue siempre los mismos cuatro pasos:"),
    code(
        "} else if (strcmp(decoded_url, \"/dashboard/notes\") == 0) {\n" +
        "    int epoch = resolve_epoch(&req);                          /* 1 */\n" +
        "\n" +
        "    if (!dashboard_allowed(&req, epoch)) {                    /* 2 */\n" +
        "        char *response = build_redirect_response(\"/dashboard\", \"\", epoch);\n" +
        "        send_or_error(ctx, response, req.method, epoch);\n" +
        "    } else {\n" +
        "        char user_id[USER_ID_HEX_BUF_SIZE];\n" +
        "        if (require_admin_session(ctx, &req, epoch, user_id)) {  /* 3 */\n" +
        "            char *content  = notes_admin(epoch, NULL);            /* 4 */\n" +
        "            char *body     = buildPageWebSite(epoch, \"{{SITE_NAME}} - Dashboard\", content);\n" +
        "            char *response = body ? build_epoch_response(body, \"\", epoch) : NULL;\n" +
        "            free(body);\n" +
        "            send_or_error(ctx, response, req.method, epoch);\n" +
        "        }\n" +
        "    }\n" +
        "}", "c"),
    ol([
        "resolve_epoch(): force_epoch, then ?preview_epoch, then HTTP/0.9, then the browser detection rules.",
        "dashboard_allowed(): epoch 3 and a browser the rules grant the dashboard. It reads the real User-Agent, so ?preview_epoch=3 cannot lift an old browser in.",
        "A guard. When it returns 0 it has already answered (redirect, 401, 403 or 503) - just stop.",
        "Render, wrap in the page shell, send. send_or_error() trims the body for HEAD and turns a NULL into a 500 page in the visitor's epoch.",
    ], [
        "resolve_epoch(): force_epoch, después ?preview_epoch, después HTTP/0.9, después las reglas de detección de navegadores.",
        "dashboard_allowed(): época 3 y un navegador al que las reglas le dan el panel. Lee el User-Agent real, así que ?preview_epoch=3 no deja entrar a un navegador antiguo.",
        "Una protección. Si devuelve 0 ya respondió (redirección, 401, 403 o 503): solo hay que cortar.",
        "Renderizar, envolver en la estructura de página, enviar. send_or_error() recorta el cuerpo en HEAD y convierte un NULL en una página 500 en la época del visitante.",
    ]),

    h3("Choosing a guard", "Elegir una protección"),
    table([
        ["Guard", "Lets in", "Use for"],
        ["require_dashboard_session()", "Any signed-in role the URL allows", "Screens every role uses, like the media library"],
        ["require_dashboard_session_role()", "The same, and hands you the role", "Screens that show different things per role"],
        ["require_admin_session()", "Administrador, and Observador (read only)", "Settings, users, menu, languages"],
        ["require_category_creator_session()", "Administrador, Observador, Autor", "Creating categories"],
        ["can_edit_entry()", "Administrador, or the Autor of that blog entry", "Anything that changes an entry, after a session guard"],
    ], [
        ["Protección", "Deja pasar a", "Úsala para"],
        ["require_dashboard_session()", "Cualquier rol con sesión que la URL permita", "Pantallas que usan todos los roles, como la biblioteca de medios"],
        ["require_dashboard_session_role()", "Lo mismo, y te entrega el rol", "Pantallas que muestran cosas distintas según el rol"],
        ["require_admin_session()", "Administrador, y Observador (solo lectura)", "Ajustes, usuarios, menú, idiomas"],
        ["require_category_creator_session()", "Administrador, Observador, Autor", "Crear categorías"],
        ["can_edit_entry()", "Administrador, o el Autor de esa entrada de blog", "Todo lo que cambia una entrada, después de una protección de sesión"],
    ]),
    p(
        "All of them start with the same check, and it does more than look at the cookie: MongoDB must be up (503 otherwise), the user must still exist, a Moderador only reaches <code>/dashboard</code> and <code>/dashboard/comments</code>, and a Comentarista reaches nothing. Under <code>/dashboard/api/</code> a missing session is <code>401</code> JSON instead of a redirect, because a <code>fetch()</code> would otherwise receive the login page.",
        "Todas empiezan con la misma comprobación, y hace más que mirar la cookie: MongoDB tiene que estar disponible (si no, 503), el usuario tiene que seguir existiendo, un Moderador solo llega a <code>/dashboard</code> y <code>/dashboard/comments</code>, y un Comentarista no llega a nada. Bajo <code>/dashboard/api/</code> una sesión ausente es un <code>401</code> en JSON en lugar de una redirección, porque si no un <code>fetch()</code> recibiría la página de login."),

    h2("3. Writes: POST, CSRF and the read-only role", "3. Escrituras: POST, CSRF y el rol de solo lectura"),
    p(
        "Every change goes through a <code>POST</code>; a <code>GET</code> only reads. The session guard checks the CSRF token on every POST - from the <code>X-CSRF-Token</code> header or a <code>csrf_token</code> field - and refuses an Observador's POST, so a new write route is covered without a line of its own. Read the fields with <code>parse_urlencoded_field()</code> into a fixed buffer, and answer with a redirect so a reload does not post twice:",
        "Todo cambio pasa por un <code>POST</code>; un <code>GET</code> solo lee. La protección de sesión comprueba el token CSRF en cada POST (desde la cabecera <code>X-CSRF-Token</code> o un campo <code>csrf_token</code>) y rechaza el POST de un Observador, así que una ruta de escritura nueva queda cubierta sin una línea propia. Lee los campos con <code>parse_urlencoded_field()</code> en un búfer fijo, y responde con una redirección para que recargar no envíe dos veces:"),
    code(
        "} else if (strcmp(req.method, \"POST\") == 0 &&\n" +
        "           match_id_route(decoded_url, \"/dashboard/notes\", \"/delete\", id, sizeof(id))) {\n" +
        "    int epoch = resolve_epoch(&req);\n" +
        "    if (!dashboard_allowed(&req, epoch)) {\n" +
        "        char *response = build_redirect_response(\"/dashboard\", \"\", epoch);\n" +
        "        send_or_error(ctx, response, req.method, epoch);\n" +
        "    } else {\n" +
        "        char user_id[USER_ID_HEX_BUF_SIZE];\n" +
        "        if (require_admin_session(ctx, &req, epoch, user_id)) {\n" +
        "            char reason[64];\n" +
        "            parse_urlencoded_field(req.body, req.body_length, \"reason\", reason, sizeof(reason));\n" +
        "            if (cms_delete_note(id, reason) == 0) {\n" +
        "                char *response = build_redirect_response(\"/dashboard/notes\", \"\", epoch);\n" +
        "                send_or_error(ctx, response, req.method, epoch);\n" +
        "            } else {\n" +
        "                /* render notes_admin(epoch, \"Why it failed.\") as above */\n" +
        "            }\n" +
        "        }\n" +
        "    }\n" +
        "}", "c"),
    ul([
        "match_id_route(): matches prefix/<id>suffix with a single path segment as the id, and refuses one that does not fit the buffer.",
        "Forms and fetch(): nothing to add. Every epoch 3 dashboard page carries the token in a meta tag, and html/assets/js/csrf.js adds it to each same-origin POST - a hidden csrf_token field on a form, the X-CSRF-Token header on fetch() and XMLHttpRequest.",
        "A POST that only computes something, like a preview, can be added to is_read_only_post() so an Observador may use it. Nothing that stores data belongs there.",
    ], [
        "match_id_route(): compara prefijo/<id>sufijo con un único segmento de ruta como id, y rechaza uno que no entra en el búfer.",
        "Formularios y fetch(): no hay que agregar nada. Toda página del panel en época 3 lleva el token en una etiqueta meta, y html/assets/js/csrf.js lo agrega a cada POST al mismo origen: un campo oculto csrf_token en un formulario, la cabecera X-CSRF-Token en fetch() y XMLHttpRequest.",
        "Un POST que solo calcula algo, como una vista previa, puede agregarse a is_read_only_post() para que un Observador lo use. Nada que guarde datos va ahí.",
    ]),

    h2("4. Errors and JSON", "4. Errores y JSON"),
    table([
        ["You need", "Call"],
        ["An error page in the visitor's epoch", "send_error_response(ctx, 404, \"404 Not Found\", epoch)"],
        ["A redirect with a tiny body old browsers can follow", "build_redirect_response(path, \"\", epoch)"],
        ["JSON for the editor or an AJAX call", "build_json_response() / build_json_response_status()"],
        ["A plain-text answer, last resort", "send_simple()"],
    ], [
        ["Necesitas", "Llamá a"],
        ["Una página de error en la época del visitante", "send_error_response(ctx, 404, \"404 Not Found\", epoch)"],
        ["Una redirección con un cuerpo mínimo que los navegadores antiguos puedan seguir", "build_redirect_response(ruta, \"\", epoch)"],
        ["JSON para el editor o una llamada AJAX", "build_json_response() / build_json_response_status()"],
        ["Una respuesta en texto plano, último recurso", "send_simple()"],
    ]),
    p(
        "<code>build_epoch_response()</code> does the rest for every HTML or WML page: the epoch's Content-Type and security headers, link re-tagging for <code>lang</code> and <code>theme</code>, Latin-1 for epochs 0 and 1, and WML paging.",
        "<code>build_epoch_response()</code> hace el resto en cada página HTML o WML: el Content-Type y las cabeceras de seguridad de la época, el re-etiquetado de enlaces para <code>lang</code> y <code>theme</code>, Latin-1 para las épocas 0 y 1, y la paginación WML."),

    h2("5. Make it reachable", "5. Hacerla accesible"),
    ul([
        "Menu: add a link to nav-admin_epoch3.html (or nav-author / nav-moderator) in html/templates/dashboard/.",
        "Docs: a row in develop_docs/reference/routes.md and in the " + a("/page/docs-routes", "Route reference") + ".",
        "Check it: signed out (302 /login), as each role, with an old User-Agent (302 /dashboard), and a POST without the token (403).",
    ], [
        "Menú: agrega un enlace en nav-admin_epoch3.html (o nav-author / nav-moderator) en html/templates/dashboard/.",
        "Documentación: una fila en develop_docs/reference/routes.md y en la " + a("/page/docs-routes", "Referencia de rutas") + ".",
        "Pruébala: sin sesión (302 /login), con cada rol, con un User-Agent antiguo (302 /dashboard) y con un POST sin el token (403).",
    ]),
    terminal(
        "curl -si http://localhost:8080/dashboard/notes | head -1\n" +
        "curl -si -A 'Mozilla/4.0 (compatible; MSIE 5.0; Windows 98)' http://localhost:8080/dashboard/notes | head -1"),
    note(
        "A whole feature that lives outside the server - its own process, language and data - is usually better as an " + a("/page/docs-extensions", "extension") + " than as a route.",
        "Una función completa que vive fuera del servidor, con su propio proceso, lenguaje y datos, suele quedar mejor como " + a("/page/docs-extensions", "extensión") + " que como ruta."),
]});
