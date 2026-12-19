// Developer guide - Build, run and deploy.
// Source of truth: develop_docs/reference/scripts.md

docPage({ link: "docs-build-run", blocks: [

    p(
        "Everything - building, running, certificates, installing - goes through one script at the root of the repository, <code>boat_rudder_builder.sh</code>. It takes one or more actions and runs them left to right, stopping at the first one that fails.",
        "Todo (compilar, ejecutar, certificados, instalar) pasa por un único script en la raíz del repositorio, <code>boat_rudder_builder.sh</code>. Recibe una o más acciones y las ejecuta de izquierda a derecha, deteniéndose en la primera que falle."),
    terminal(
        "./boat_rudder_builder.sh compiledebug rundebug\n" +
        "./boat_rudder_builder.sh createcert compiledebug rundebug\n" +
        "./boat_rudder_builder.sh compileprod install"),

    table([
        ["Action", "What it does", "sudo"],
        ["compiledebug", "Debug build with AddressSanitizer, into bin/", "No"],
        ["compileprod", "Optimized, stripped build, into bin/", "No"],
        ["rundebug", "Runs bin/boat-rudder from the repository, under GDB or LLDB when available", "Only for ports below 1024"],
        ["rundebug@name", "The same with configs/name.conf", "Only for ports below 1024"],
        ["createcert", "A self-signed certificate for local HTTPS", "No"],
        ["install", "Production build, installed as the boat-rudder systemd service", "Yes"],
        ["uninstall", "Stops and removes the service and the installed files", "Yes"],
        ["clean", "Deletes build/ and bin/", "No"],
    ], [
        ["Acción", "Qué hace", "sudo"],
        ["compiledebug", "Compilación de depuración con AddressSanitizer, en bin/", "No"],
        ["compileprod", "Compilación optimizada y sin símbolos, en bin/", "No"],
        ["rundebug", "Ejecuta bin/boat-rudder desde el repositorio, con GDB o LLDB si están", "Solo con puertos menores a 1024"],
        ["rundebug@nombre", "Lo mismo con configs/nombre.conf", "Solo con puertos menores a 1024"],
        ["createcert", "Un certificado autofirmado para HTTPS local", "No"],
        ["install", "Compilación de producción, instalada como el servicio systemd boat-rudder", "Sí"],
        ["uninstall", "Detiene y quita el servicio y los archivos instalados", "Sí"],
        ["clean", "Borra build/ y bin/", "No"],
    ]),

    h2("Developing: compiledebug and rundebug", "Desarrollo: compiledebug y rundebug"),
    p(
        "<code>compiledebug</code> builds with debug symbols and AddressSanitizer, so a memory error stops the server with a report instead of corrupting something silently. The build is incremental: <code>build/debug/</code> and <code>build/release/</code> are kept between runs, and editing one <code>.c</code> file recompiles only that file, in under a second.",
        "<code>compiledebug</code> compila con símbolos de depuración y AddressSanitizer, así un error de memoria detiene el servidor con un informe en vez de corromper algo en silencio. La compilación es incremental: <code>build/debug/</code> y <code>build/release/</code> se conservan entre ejecuciones, y al editar un <code>.c</code> se recompila solo ese archivo, en menos de un segundo."),
    p(
        "<code>bin/</code> holds the binary and nothing else. The server runs from the repository root and reads <code>configs/</code>, <code>html/</code> and <code>ssl/</code> in place, so a template, a stylesheet or a setting you change takes effect on the next run, with no recompile.",
        "<code>bin/</code> contiene el binario y nada más. El servidor se ejecuta desde la raíz del repositorio y lee <code>configs/</code>, <code>html/</code> y <code>ssl/</code> en su lugar, así que una plantilla, una hoja de estilos o un ajuste que cambies se aplica desde la siguiente ejecución, sin recompilar."),
    p("<code>rundebug</code>, step by step:", "<code>rundebug</code>, paso a paso:"),
    ol([
        "Stops a boat-rudder already running on the same configuration. One started from another configuration keeps running, so several sites can run side by side on their own ports.",
        "Reads http_port, https_port and ssl_enabled from the configuration, and re-runs itself with sudo if a port is below 1024.",
        "Starts <code>bin/boat-rudder -c ./configs/settings.conf ./html</code> under GDB (Linux) or LLDB (macOS) when one is installed, or directly otherwise.",
    ], [
        "Detiene un boat-rudder que ya esté corriendo con la misma configuración. Uno iniciado con otra configuración sigue corriendo, así varios sitios funcionan a la vez en sus propios puertos.",
        "Lee http_port, https_port y ssl_enabled de la configuración, y se vuelve a ejecutar con sudo si algún puerto es menor a 1024.",
        "Inicia <code>bin/boat-rudder -c ./configs/settings.conf ./html</code> con GDB (Linux) o LLDB (macOS) si hay alguno instalado, o directamente si no.",
    ]),
    p(
        "For HTTPS on your machine, <code>createcert</code> writes <code>ssl/cert.pem</code> and <code>ssl/key.pem</code> (RSA 4096, valid for two years, for localhost); then set <code>ssl_enabled=1</code>. More in " + a("/page/docs-tls", "HTTPS, proxies and several sites") + ".",
        "Para HTTPS en tu máquina, <code>createcert</code> escribe <code>ssl/cert.pem</code> y <code>ssl/key.pem</code> (RSA 4096, válido por dos años, para localhost); después pon <code>ssl_enabled=1</code>. Más en " + a("/page/docs-tls", "HTTPS, proxies y varios sitios") + "."),
    shot("dev-site-running",
        "What you should see at https://localhost once rundebug is up: the site's home page, here with the dark theme.",
        "Lo que tendrías que ver en https://localhost cuando rundebug arranca: la portada del sitio, aquí con el tema oscuro."),

    h2("Production: compileprod and install", "Producción: compileprod e install"),
    p(
        "<code>install</code> (Linux only) builds for production and installs the server as a systemd service. Unlike rundebug, the installed service runs from its own copy in <code>/usr/local/bin/boat-rudder/</code>, independent of your checkout.",
        "<code>install</code> (solo Linux) compila para producción e instala el servidor como servicio systemd. A diferencia de rundebug, el servicio instalado corre desde su propia copia en <code>/usr/local/bin/boat-rudder/</code>, independiente de tu repositorio."),
    terminal("./boat_rudder_builder.sh compileprod install\nsystemctl status boat-rudder\ntail -f /var/log/boat-rudder.log"),
    p("What it copies, and what it leaves alone on a reinstall:", "Qué copia, y qué no toca al reinstalar:"),
    table([
        ["Item", "First install", "Reinstall"],
        ["boat-rudder binary, image optimizer, updater", "Copied", "Replaced"],
        ["configs/settings.conf", "Copied", "Kept; the new one is written as settings.conf.dist and missing keys are listed"],
        ["html/ (templates, themes, assets)", "Copied", "Merged over the installed copy"],
        ["html/content/ (uploads, the site's own files)", "Seeded with the samples", "Never touched"],
        ["ssl/", "Seeded", "Never touched"],
        ["data/GeoLite2-Country.mmdb", "Copied if present", "Copied if present"],
    ], [
        ["Elemento", "Primera instalación", "Reinstalación"],
        ["Binario boat-rudder, optimizador de imágenes, actualizador", "Se copian", "Se reemplazan"],
        ["configs/settings.conf", "Se copia", "Se conserva; el nuevo se escribe como settings.conf.dist y se listan las claves que faltan"],
        ["html/ (plantillas, temas, recursos)", "Se copia", "Se fusiona sobre la copia instalada"],
        ["html/content/ (subidas, archivos propios del sitio)", "Se siembra con los ejemplos", "No se toca nunca"],
        ["ssl/", "Se siembra", "No se toca nunca"],
        ["data/GeoLite2-Country.mmdb", "Se copia si existe", "Se copia si existe"],
    ]),
    ul([
        "Service: <code>boat-rudder.service</code> runs as root so it can bind ports 80 and 443, restarts on failure after 5 seconds, and appends its output to /var/log/boat-rudder.log.",
        "Logs: rotated weekly or past 20 MB, eight copies kept (/etc/logrotate.d/boat-rudder).",
        "Image tools: uploads need magick, jpegoptim and gifsicle on the host; the installer warns when one is missing, because without them every upload fails.",
        "Another directory: <code>sudo ./scripts/install.sh --dir /srv/site-a</code> installs the files only, with no systemd unit. It is how the separate multi-br project runs several sites on one machine.",
    ], [
        "Servicio: <code>boat-rudder.service</code> corre como root para poder usar los puertos 80 y 443, se reinicia a los 5 segundos si falla y agrega su salida a /var/log/boat-rudder.log.",
        "Logs: se rotan cada semana o al pasar 20 MB, y se guardan ocho copias (/etc/logrotate.d/boat-rudder).",
        "Herramientas de imagen: las subidas necesitan magick, jpegoptim y gifsicle en el servidor; el instalador avisa si falta alguna, porque sin ellas todas las subidas fallan.",
        "Otro directorio: <code>sudo ./scripts/install.sh --dir /srv/sitio-a</code> instala solo los archivos, sin unidad systemd. Así es como el proyecto aparte multi-br corre varios sitios en una máquina.",
    ]),
    note(
        "uninstall deletes /usr/local/bin/boat-rudder/ entirely - including settings.conf, ssl/ and every uploaded file under html/content/. Back them up first. It leaves the logs and the database.",
        "uninstall borra /usr/local/bin/boat-rudder/ por completo, incluidos settings.conf, ssl/ y todos los archivos subidos en html/content/. Respáldalos antes. No toca los logs ni la base de datos."),

    h2("Updating an installed site", "Actualizar un sitio instalado"),
    p(
        "An installed site updates itself from signed releases, either from the dashboard or with the <code>boat-rudder-update</code> command. Only releases whose source package carries a valid minisign signature are offered.",
        "Un sitio instalado se actualiza solo a partir de versiones firmadas, desde el panel o con el comando <code>boat-rudder-update</code>. Solo se ofrecen las versiones cuyo paquete de código tiene una firma minisign válida."),
    shot("dev-updates-page",
        "Settings > Updates in the dashboard: the installed version, Check now, and the changelog of every release.",
        "Settings > Updates en el panel: la versión instalada, Check now y la lista de cambios de cada versión."),
    terminal(
        "sudo boat-rudder-update status\n" +
        "sudo boat-rudder-update check\n" +
        "sudo boat-rudder-update install latest\n" +
        "sudo boat-rudder-update rollback\n" +
        "sudo boat-rudder-update history"),
    p("An install never touches the live site until everything that can fail has passed:",
      "Una instalación no toca el sitio en producción hasta que pasa todo lo que puede fallar:"),
    ol([
        "Package: the signature is checked against the key already installed, never one inside the package.",
        "Build: the release is compiled in a staging copy; a failed build stops here and the service keeps running.",
        "Plan: the installed and new manifests give the files to replace, add and delete. Files a site added itself are kept.",
        "Backup: the files about to change and a mongodump of the database; the last five backups are kept.",
        "Apply: the service stops, the files are swapped in place, the service starts.",
        "Health check: /, /login and the theme's stylesheet must answer within 30 seconds, or the update is rolled back automatically.",
    ], [
        "Paquete: la firma se verifica con la clave ya instalada, nunca con una que venga dentro del paquete.",
        "Compilación: la versión se compila en una copia aparte; si falla, se detiene aquí y el servicio sigue funcionando.",
        "Plan: los manifiestos instalado y nuevo dan los archivos a reemplazar, agregar y borrar. Los archivos que agregó el propio sitio se conservan.",
        "Respaldo: los archivos que van a cambiar y un mongodump de la base; se guardan los últimos cinco respaldos.",
        "Aplicación: el servicio se detiene, los archivos se reemplazan en su lugar y el servicio arranca.",
        "Verificación: /, /login y la hoja de estilos del tema tienen que responder en 30 segundos, o la actualización se revierte sola.",
    ]),
    p(
        "<code>rollback</code> restores the files of the last update; it restores the database only with <code>--restore-db</code>, so entries written since the update are kept by default.",
        "<code>rollback</code> restaura los archivos de la última actualización; la base de datos solo con <code>--restore-db</code>, así que por defecto se conservan las entradas escritas después de actualizar."),

    h2("Publishing a release", "Publicar una versión"),
    p(
        "Releases are made by the maintainer with <code>scripts/release.sh</code>, on their own machine: it checks that VERSION matches and the tree is clean, archives HEAD, signs the package with the minisign secret key, tags v&lt;version&gt;, and with <code>--publish</code> creates the GitHub release with the package, its signature and the version's CHANGELOG.md section as notes.",
        "Las versiones las publica quien mantiene el proyecto con <code>scripts/release.sh</code>, en su propia máquina: verifica que VERSION coincida y que el árbol esté limpio, archiva HEAD, firma el paquete con la clave secreta de minisign, crea la etiqueta v&lt;versión&gt; y, con <code>--publish</code>, crea la release en GitHub con el paquete, su firma y la sección de CHANGELOG.md de esa versión como notas."),
    terminal("./scripts/release.sh 0.0.9 --publish"),
    note(
        "The secret key never enters the repository and should never be on a server; only scripts/minisign.pub is committed.",
        "La clave secreta nunca entra al repositorio y no debería estar en ningún servidor; solo se versiona scripts/minisign.pub."),
]});
