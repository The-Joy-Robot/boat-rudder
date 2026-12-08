// Developer guide - Quick start.
// Verified 2026-12-08 against a fresh, empty database: build, start, first admin, sign in.

docPage({ link: "docs-quick-start", blocks: [

    p(
        "Five steps, checked against an empty database. It assumes Linux or macOS with the packages from " + a("/page/docs-requirements", "Requirements and dependencies") + " installed.",
        "Cinco pasos, comprobados contra una base vacía. Se asume Linux o macOS con los paquetes de " + a("/page/docs-requirements", "Requisitos y dependencias") + " instalados."),

    h2("1. Start MongoDB", "1. Iniciar MongoDB"),
    terminal("./scripts/mongodb_start.sh"),
    p(
        "It starts the mongod (or mongodb) service through systemd, or SysV init when there is no systemd. Any MongoDB you can reach works: the address is a setting.",
        "Inicia el servicio mongod (o mongodb) con systemd, o con SysV init si no hay systemd. Sirve cualquier MongoDB al que puedas llegar: la dirección es un ajuste."),

    h2("2. Give it a configuration of your own", "2. Darle una configuración propia"),
    p(
        "<code>configs/settings.conf</code> in the repository carries a development host's values - port 80, HTTPS on, the WAP gateway on. Leave it alone and write your own next to it; any key you leave out keeps its default.",
        "<code>configs/settings.conf</code> en el repositorio trae los valores de una máquina de desarrollo: puerto 80, HTTPS activado, gateway WAP activado. No lo toques y escribe el tuyo al lado; cualquier clave que omitas conserva su valor por defecto."),
    code(
        "# configs/local.conf\n" +
        "http_port=8080\n" +
        "ssl_enabled=0\n" +
        "mongodb_uri=mongodb://localhost:27017\n" +
        "mongodb_db=my_site\n" +
        "verbose_level=4", "ini"),
    p(
        "One database per site: <code>mongodb_db</code> names yours, and it does not have to exist yet. Every key is in " + a("/page/docs-configuration", "Configuration") + ".",
        "Una base de datos por sitio: <code>mongodb_db</code> le da nombre a la tuya, y no hace falta que exista todavía. Todas las claves están en " + a("/page/docs-configuration", "Configuración") + "."),

    h2("3. Build and run", "3. Compilar y ejecutar"),
    terminal("./boat_rudder_builder.sh compiledebug rundebug@local"),
    p(
        "<code>rundebug@local</code> runs with <code>configs/local.conf</code>. The first build takes a minute; after that only the files you touch are recompiled. When the log says <em>HTTP listening on 0.0.0.0:8080</em>, open <code>http://localhost:8080/</code>.",
        "<code>rundebug@local</code> ejecuta con <code>configs/local.conf</code>. La primera compilación tarda un minuto; después solo se recompilan los archivos que tocas. Cuando el log dice <em>HTTP listening on 0.0.0.0:8080</em>, abre <code>http://localhost:8080/</code>."),
    code(
        "INFO:  Boat Rudder 0.0.9 starting\n" +
        "INFO:  Config         : ./configs/local.conf\n" +
        "INFO:  HTTP port      : 8080\n" +
        "INFO:  MongoDB client pool initialized (db=my_site)\n" +
        "INFO:  HTTP listening on 0.0.0.0:8080", ""),
    p(
        "On an empty database the home page is already there - the default theme, English as the only language, and empty listings. The server creates what it needs at startup: the default language and its indexes.",
        "Con una base vacía la portada ya está: el tema por defecto, inglés como único idioma y listados vacíos. El servidor crea lo que necesita al arrancar: el idioma por defecto y sus índices."),

    h2("4. Create the first administrator", "4. Crear el primer administrador"),
    p(
        "There is no sign-up page and no setup wizard: accounts are created by an administrator, so the first one goes straight into the database. Its password is a libsodium Argon2id hash. This short program, built against the libsodium you already installed, makes one:",
        "No hay página de registro ni asistente de instalación: las cuentas las crea un administrador, así que la primera va directo a la base. Su contraseña es un hash Argon2id de libsodium. Este programa corto, compilado contra la libsodium que ya instalaste, genera uno:"),
    code(
        "/* hash.c - print a Boat Rudder password hash */\n" +
        "#include <sodium.h>\n" +
        "#include <stdio.h>\n" +
        "#include <string.h>\n" +
        "\n" +
        "int main(int argc, char **argv) {\n" +
        "    char out[crypto_pwhash_STRBYTES];\n" +
        "    if (argc != 2 || sodium_init() < 0) return 1;\n" +
        "    if (crypto_pwhash_str(out, argv[1], strlen(argv[1]),\n" +
        "            crypto_pwhash_OPSLIMIT_MODERATE,\n" +
        "            crypto_pwhash_MEMLIMIT_MODERATE) != 0) return 1;\n" +
        "    puts(out);\n" +
        "    return 0;\n" +
        "}", "c"),
    terminal(
        "cc hash.c -o hash $(pkg-config --cflags --libs libsodium)\n" +
        "HASH=$(./hash 'choose-a-long-password')\n" +
        "mongosh mongodb://localhost:27017/my_site --eval \"db.users.insertOne({name: 'Admin', username: 'admin', email: 'you@example.org', password: '$HASH', role: 'admin', created_at: new Date()})\""),
    ul([
        "username: permanent - it names your folder in the media library. 3 to 32 of a-z, 0-9, dot, dash, underscore.",
        "email: what you sign in with.",
        "role: admin. Every later account is created from the dashboard.",
    ], [
        "username: permanente; da nombre a tu carpeta en la biblioteca de medios. De 3 a 32 caracteres entre a-z, 0-9, punto, guion y guion bajo.",
        "email: con lo que inicias sesión.",
        "role: admin. Todas las cuentas siguientes se crean desde el panel.",
    ]),
    note(
        "The single quotes around the password keep the shell from reading it; do not leave it in your shell history on a shared machine.",
        "Las comillas simples alrededor de la contraseña evitan que el shell la interprete; no la dejes en el historial del shell en una máquina compartida."),

    h2("5. Sign in", "5. Iniciar sesión"),
    p(
        "Open <code>http://localhost:8080/login</code> in a current browser (Chrome or Edge 111, Firefox 121, Safari 16.2 or newer) and sign in with that email and password. From there the " + a("/page/docs-guide", "user guide") + " takes over: create a media folder, write a page, add it to the menu.",
        "Abre <code>http://localhost:8080/login</code> en un navegador actual (Chrome o Edge 111, Firefox 121, Safari 16.2 o posteriores) e inicia sesión con ese correo y contraseña. Desde ahí sigue la " + a("/page/docs-guide", "guía de usuario") + ": crear una carpeta de medios, escribir una página, agregarla al menú."),
    shot("dev-site-running",
        "A site running locally, here with content and the dark theme.",
        "Un sitio corriendo en local, aquí con contenido y el tema oscuro."),

    h2("Seeing the other epochs", "Ver las otras épocas"),
    p(
        "You do not need old hardware to check your work. Send another browser's User-Agent, or force an epoch with <code>?preview_epoch=</code>:",
        "No hace falta hardware antiguo para revisar tu trabajo. Envía el User-Agent de otro navegador, o fuerza una época con <code>?preview_epoch=</code>:"),
    terminal(
        "curl -A 'Lynx/2.8.9rel.1 libwww-FM/2.14' http://localhost:8080/\n" +
        "curl 'http://localhost:8080/?preview_epoch=1'\n" +
        "lynx http://localhost:8080/"),
    p(
        "Next: " + a("/page/docs-build-run", "Build, run and deploy") + " for everything the builder script does, and " + a("/page/docs-architecture", "Architecture") + " for how the server is put together.",
        "Siguiente: " + a("/page/docs-build-run", "Compilar, ejecutar y desplegar") + " para todo lo que hace el script de construcción, y " + a("/page/docs-architecture", "Arquitectura") + " para cómo está armado el servidor."),
]});
