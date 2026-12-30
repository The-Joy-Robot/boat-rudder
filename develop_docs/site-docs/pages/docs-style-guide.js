// Developer guide - C style guide and security rules.
// Source: develop_docs/reference/style-guide.md (Google style adapted to C + SEI CERT C)

docPage({ link: "docs-style-guide", blocks: [

    p(
        "Boat Rudder parses raw bytes from the network in C, so its style guide is mostly a security guide. It takes naming and layout from the Google style guide and the rules that matter for a network server from the SEI CERT C standard. Where they disagree, CERT wins: <code>goto cleanup</code> is how this code base frees resources.",
        "Boat Rudder analiza bytes crudos de la red en C, así que su guía de estilo es sobre todo una guía de seguridad. Toma los nombres y el formato de la guía de estilo de Google, y del estándar SEI CERT C las reglas que importan en un servidor de red. Donde se contradicen, gana CERT: <code>goto cleanup</code> es la forma de liberar recursos en este código."),

    h2("Naming and layout", "Nombres y formato"),
    table([
        ["Element", "Convention", "Example"],
        ["Functions, variables", "snake_case", "serve_static_file, ip_table"],
        ["Macros, constants", "UPPER_SNAKE_CASE", "MAX_BODY_SIZE, WAP_PAGE_BYTES"],
        ["New struct types", "snake_case_t", "connection_ctx_t, ip_entry_t"],
        ["Public functions of a module", "The module's prefix", "tls_*, url_*, server_*"],
        ["Predicates", "Read as a question", "is_trusted_proxy(), too_many_connections()"],
    ], [
        ["Elemento", "Convención", "Ejemplo"],
        ["Funciones, variables", "snake_case", "serve_static_file, ip_table"],
        ["Macros, constantes", "UPPER_SNAKE_CASE", "MAX_BODY_SIZE, WAP_PAGE_BYTES"],
        ["Tipos struct nuevos", "snake_case_t", "connection_ctx_t, ip_entry_t"],
        ["Funciones públicas de un módulo", "El prefijo del módulo", "tls_*, url_*, server_*"],
        ["Predicados", "Se leen como una pregunta", "is_trusted_proxy(), too_many_connections()"],
    ]),
    ul([
        "Formatting: 4 spaces, no tabs; K&R braces; about 100 columns; char *p, not char* p; one declaration per line, close to first use.",
        "Comments: // only. Headers state the contract - what goes in, who frees what comes out, what the return codes mean. In code, comment why, not what.",
        "Modules: one .c/.h pair each; private helpers are static.",
        "Old names: HttpRequest, HttpHeader and QueryParam predate the guide - leave them, but add no new PascalCase types.",
    ], [
        "Formato: 4 espacios, sin tabulaciones; llaves K&R; unas 100 columnas; char *p, no char* p; una declaración por línea, cerca de su primer uso.",
        "Comentarios: solo //. Los encabezados dicen el contrato: qué entra, quién libera lo que sale, qué significan los códigos de retorno. En el código, comenta el porqué, no el qué.",
        "Módulos: un par .c/.h cada uno; los ayudantes privados son static.",
        "Nombres viejos: HttpRequest, HttpHeader y QueryParam son anteriores a la guía; déjalos, pero no agregues tipos nuevos en PascalCase.",
    ]),
    code(
        "// Returns a malloc'd page body, or NULL. The caller frees it.\n" +
        "char *build_example(int epoch) {\n" +
        "    char *tpl = NULL;\n" +
        "    char *out = NULL;\n" +
        "\n" +
        "    char *path = generate_url_theme(\"example/example_epoch%d.html\", epoch);\n" +
        "    if (!path) goto cleanup;\n" +
        "    tpl = read_file_to_string(path);\n" +
        "    if (!tpl) {\n" +
        "        LOG_ERROR(\"build_example: cannot read %s\", path);\n" +
        "        goto cleanup;\n" +
        "    }\n" +
        "    out = render_template(tpl, \"value\");\n" +
        "\n" +
        "cleanup:\n" +
        "    free(path);\n" +
        "    free(tpl);\n" +
        "    return out;\n" +
        "}", "c"),

    h2("The security rules", "Las reglas de seguridad"),
    table([
        ["Area", "Rule"],
        ["Memory (MEM)", "Check every malloc, calloc and realloc. Free exactly once; set a pointer to NULL after freeing it if another path might free it again. Say in the header who owns what a function returns."],
        ["Strings (STR)", "No strcpy, strcat, sprintf or gets. snprintf, or memcpy with a checked length. Size with sizeof(buf), never a repeated number. After strncpy, terminate by hand."],
        ["Integers (INT)", "size_t for sizes and indices. Check for overflow before arithmetic that sizes a buffer. Check client sizes against http_constants.h before allocating - and answer 413 or 431, never truncate silently."],
        ["Bounds (ARR, EXP)", "A path built from a URL must resolve inside the root before open(). Check every pointer that can be NULL - header values, malloc, fopen, getenv: value && value[0]."],
        ["Errors (ERR)", "Check every return value. 0 is success, -1 is error. Log before failing, with the function name and the value."],
        ["Threads (CON)", "Shared state has a mutex and a comment saying what it guards. Per-request state is thread-local. Keep critical sections small; no I/O under a lock."],
        ["Resources (FIO)", "Every descriptor, socket and SSL handle is closed on every path - that is what cleanup: is for. Every blocking wait a shutdown depends on has a timeout."],
    ], [
        ["Área", "Regla"],
        ["Memoria (MEM)", "Comprueba cada malloc, calloc y realloc. Libera exactamente una vez; pon un puntero en NULL después de liberarlo si otro camino podría liberarlo de nuevo. Indica en el encabezado quién es dueño de lo que devuelve una función."],
        ["Cadenas (STR)", "Nada de strcpy, strcat, sprintf ni gets. snprintf, o memcpy con una longitud verificada. Mide con sizeof(buf), nunca con un número repetido. Después de strncpy, termina la cadena a mano."],
        ["Enteros (INT)", "size_t para tamaños e índices. Comprueba desbordamientos antes de la aritmética que dimensiona un búfer. Comprueba los tamaños del cliente contra http_constants.h antes de reservar memoria, y responde 413 o 431; nunca trunques en silencio."],
        ["Límites (ARR, EXP)", "Una ruta armada a partir de una URL debe resolverse dentro de la raíz antes de open(). Comprueba todo puntero que pueda ser NULL (valores de encabezados, malloc, fopen, getenv): value && value[0]."],
        ["Errores (ERR)", "Comprueba cada valor de retorno. 0 es éxito, -1 es error. Registra antes de fallar, con el nombre de la función y el valor."],
        ["Hilos (CON)", "El estado compartido tiene un mutex y un comentario que dice qué protege. El estado por petición es local al hilo. Secciones críticas chicas; nada de E/S con un lock tomado."],
        ["Recursos (FIO)", "Todo descriptor, socket y handle SSL se cierra en todos los caminos: para eso está cleanup:. Toda espera bloqueante de la que dependa un apagado tiene un tiempo límite."],
    ]),

    h2("Everything from the client is untrusted", "Todo lo que viene del cliente es no confiable"),
    ul([
        "The request line: method, URL, protocol.",
        "Headers: User-Agent, Cookie, Content-Type, Content-Length, X-Real-IP, X-Forwarded-For, If-Modified-Since.",
        "The body, multipart file names and fields, form fields - including names the dashboard's own JavaScript sends.",
        "Cookie values (lang, theme, session) and query parameters.",
        "UDP datagrams on the WAP gateway.",
    ], [
        "La línea de petición: método, URL, protocolo.",
        "Encabezados: User-Agent, Cookie, Content-Type, Content-Length, X-Real-IP, X-Forwarded-For, If-Modified-Since.",
        "El cuerpo, los nombres y campos de archivos multipart, los campos de formularios, incluidos los nombres que envía el propio JavaScript del panel.",
        "Valores de cookies (lang, theme, session) y parámetros de consulta.",
        "Datagramas UDP en el gateway WAP.",
    ]),
    p(
        "Validate a name against a whitelist before it reaches the filesystem (<code>theme_key_is_valid()</code>, <code>sanitize_asset_filename()</code>). Proxy headers are believed only from <code>trusted_proxies</code> - never add a new trust this header path without the same check. Redirect targets taken from a request must be site-relative.",
        "Valida un nombre contra una lista blanca antes de que llegue al sistema de archivos (<code>theme_key_is_valid()</code>, <code>sanitize_asset_filename()</code>). Los encabezados de proxy se creen solo desde <code>trusted_proxies</code>; nunca agregues otro camino de confiar en este encabezado sin la misma comprobación. Los destinos de redirección tomados de una petición deben ser relativos al sitio."),

    h2("Project rules", "Reglas del proyecto"),
    ul([
        "No markup in C: every tag lives in a template. See " + a("/page/docs-templates", "Templates and themes") + ".",
        "Site-neutral: nothing in src/, html/templates/ or the shipped themes names a particular site - use {{SITE_NAME}}, and build absolute URLs from public_url or the request's Host.",
        "Vendored code: unmodified under src/third_party/, configured with macros at one inclusion point, listed with its version and license in develop_docs/reference/third-party.md.",
        "Ported code: adapted to this guide on arrival, with a header comment naming where it came from.",
        "Aggregations: through mongodb_manager_aggregate() only.",
    ], [
        "Nada de marcado en C: toda etiqueta vive en una plantilla. Ver " + a("/page/docs-templates", "Plantillas y temas") + ".",
        "Neutral respecto del sitio: nada en src/, html/templates/ ni en los temas incluidos nombra un sitio en particular; usa {{SITE_NAME}} y arma las URL absolutas a partir de public_url o del Host de la petición.",
        "Código incluido de terceros: sin modificar en src/third_party/, configurado con macros en un único punto de inclusión, listado con su versión y licencia en develop_docs/reference/third-party.md.",
        "Código portado: se adapta a esta guía al llegar, con un comentario de cabecera que diga de dónde viene.",
        "Agregaciones: solo a través de mongodb_manager_aggregate().",
    ]),

    h2("Tools", "Herramientas"),
    terminal(
        "./boat_rudder_builder.sh compiledebug rundebug\n" +
        "ctest --test-dir build/debug\n" +
        "cppcheck --enable=all src/\n" +
        "./scripts/check_css_bem.py"),
    ul([
        "Warnings: every build uses -Wall -Wextra -Wpedantic. Fix warnings; do not silence them.",
        "AddressSanitizer: compiledebug links it, so run your change under rundebug - especially parsing and memory code.",
        "Static analysis: cppcheck or clang-tidy with cert-*, bugprone-* and clang-analyzer-* for periodic audits.",
    ], [
        "Advertencias: toda compilación usa -Wall -Wextra -Wpedantic. Corrige las advertencias; no las silencies.",
        "AddressSanitizer: compiledebug lo enlaza, así que prueba tu cambio con rundebug, sobre todo el código de análisis y de memoria.",
        "Análisis estático: cppcheck o clang-tidy con cert-*, bugprone-* y clang-analyzer-* en auditorías periódicas.",
    ]),

    h2("Review checklist", "Lista de revisión"),
    ol([
        "Header guard matches the file name; includes grouped and ordered.",
        "Names follow snake_case, UPPER_SNAKE_CASE, snake_case_t.",
        "Every allocation checked; ownership of returned pointers documented.",
        "No unbounded string functions; buffers sized with sizeof; strncpy results terminated.",
        "Sizes are size_t; client-supplied lengths are overflow-checked against http_constants.h.",
        "Paths from URLs stay inside the root.",
        "Every error path goes through cleanup: and releases everything.",
        "New shared state has a mutex and a comment.",
        "No markup in C, nothing site-specific.",
        "Builds clean, runs clean under AddressSanitizer, ctest passes, check_css_bem.py passes.",
    ], [
        "El header guard coincide con el nombre del archivo; los includes están agrupados y ordenados.",
        "Los nombres siguen snake_case, UPPER_SNAKE_CASE, snake_case_t.",
        "Toda reserva de memoria comprobada; la propiedad de los punteros devueltos documentada.",
        "Sin funciones de cadena sin límite; búferes medidos con sizeof; resultados de strncpy terminados.",
        "Los tamaños son size_t; las longitudes del cliente se comprueban contra desbordamiento y contra http_constants.h.",
        "Las rutas armadas desde URLs quedan dentro de la raíz.",
        "Todo camino de error pasa por cleanup: y libera todo.",
        "El estado compartido nuevo tiene un mutex y un comentario.",
        "Nada de marcado en C, nada específico de un sitio.",
        "Compila limpio, corre limpio con AddressSanitizer, ctest pasa, check_css_bem.py pasa.",
    ]),
]});
