// Developer guide - Requirements and dependencies.
// Sources: develop_docs/reference/scripts.md (Prerequisites), third-party.md, architecture.md (C17, platforms)

docPage({ link: "docs-requirements", blocks: [

    p(
        "Boat Rudder is one C17 program built with CMake. It links a handful of system libraries, talks to MongoDB, and calls three image tools when someone uploads a picture. Nothing else: no interpreter, no package manager, no web server in front of it.",
        "Boat Rudder es un único programa en C17 que se compila con CMake. Enlaza unas pocas bibliotecas del sistema, habla con MongoDB y llama a tres herramientas de imagen cuando alguien sube una foto. Nada más: ni intérprete, ni gestor de paquetes, ni un servidor web delante."),

    h2("Platforms", "Plataformas"),
    table([
        ["Platform", "Compiler", "Status"],
        ["Linux (Debian, Ubuntu, Fedora, Arch)", "GCC 8 or newer", "Primary; the only one install supports"],
        ["macOS 12 or newer", "Apple Clang (Xcode 14 or newer)", "Primary for development"],
        ["FreeBSD", "Clang 6 or newer", "Compatible, not tested regularly"],
    ], [
        ["Plataforma", "Compilador", "Estado"],
        ["Linux (Debian, Ubuntu, Fedora, Arch)", "GCC 8 o posterior", "Principal; la única que admite install"],
        ["macOS 12 o posterior", "Apple Clang (Xcode 14 o posterior)", "Principal para desarrollo"],
        ["FreeBSD", "Clang 6 o posterior", "Compatible, sin pruebas habituales"],
    ]),

    h2("Libraries", "Bibliotecas"),
    table([
        ["Library", "Required", "Used for"],
        ["OpenSSL (libssl, libcrypto)", "Yes", "HTTPS"],
        ["POSIX threads", "Yes", "One thread per connection, plus the accept, cleanup and gateway threads"],
        ["libmongoc 1.x and libbson", "Yes", "Every read and write of content"],
        ["libsodium", "Yes", "Argon2id password hashes, session tokens"],
        ["libqrencode", "Yes", "QR codes that replace videos and galleries on old browsers"],
        ["libcurl", "Yes", "Outgoing mail (comment confirmation) over SMTP, Azure translation, background removal in the image editor"],
        ["libm", "Yes", "Image scaling"],
        ["libmaxminddb", "No", "Country of each visit in analytics; without it every country is Unknown"],
    ], [
        ["Biblioteca", "Obligatoria", "Para qué"],
        ["OpenSSL (libssl, libcrypto)", "Sí", "HTTPS"],
        ["POSIX threads", "Sí", "Un hilo por conexión, más los hilos de accept, limpieza y gateway"],
        ["libmongoc 1.x y libbson", "Sí", "Toda lectura y escritura de contenido"],
        ["libsodium", "Sí", "Hashes Argon2id de contraseñas, tokens de sesión"],
        ["libqrencode", "Sí", "Códigos QR que reemplazan videos y galerías en navegadores antiguos"],
        ["libcurl", "Sí", "Correo saliente (confirmación de comentarios) por SMTP, traducción con Azure, quitar el fondo en el editor de imágenes"],
        ["libm", "Sí", "Escalado de imágenes"],
        ["libmaxminddb", "No", "País de cada visita en las analíticas; sin ella todos los países son Unknown"],
    ]),
    p(
        "<code>stb_image.h</code> (PNG and JPEG decoding, for the WAP logo converter) is vendored in <code>src/third_party/</code>, so it needs no package. libqrencode ships no pkg-config file: CMake finds the library itself, and the runtime package is enough.",
        "<code>stb_image.h</code> (decodificación de PNG y JPEG, para el conversor del logo WAP) viene incluido en <code>src/third_party/</code>, así que no necesita paquete. libqrencode no trae archivo de pkg-config: CMake encuentra la biblioteca por su cuenta, y alcanza con el paquete de ejecución."),

    h3("Debian and Ubuntu", "Debian y Ubuntu"),
    terminal(
        "sudo apt install cmake gcc pkg-config libssl-dev libmongoc-dev libsodium-dev libqrencode-dev libcurl4-openssl-dev\n" +
        "sudo apt install libmaxminddb-dev"),
    h3("Fedora and RHEL", "Fedora y RHEL"),
    terminal(
        "sudo dnf install cmake gcc pkgconf openssl-devel mongo-c-driver-devel libsodium-devel qrencode-devel libcurl-devel\n" +
        "sudo dnf install libmaxminddb-devel"),
    h3("Arch and Manjaro", "Arch y Manjaro"),
    terminal(
        "sudo pacman -S cmake gcc pkgconf openssl mongo-c-driver libsodium qrencode\n" +
        "sudo pacman -S libmaxminddb"),
    h3("macOS (Homebrew)", "macOS (Homebrew)"),
    terminal(
        "brew install cmake pkg-config openssl mongo-c-driver libsodium qrencode curl\n" +
        "brew install libmaxminddb\n" +
        "xcode-select --install"),
    note(
        "The second line of each list is optional (GeoIP). CMake says whether it found libmaxminddb; the build succeeds either way.",
        "La segunda línea de cada lista es opcional (GeoIP). CMake avisa si encontró libmaxminddb; la compilación funciona igual en los dos casos."),

    h2("At run time", "En ejecución"),
    table([
        ["What", "Why", "Without it"],
        ["MongoDB", "All content, users, settings", "Static files still served; /login and the dashboard answer 503, entries 404"],
        ["ImageMagick, jpegoptim, gifsicle", "scripts/image-optimizer.sh makes the five sizes of every upload", "Every upload fails"],
        ["data/GeoLite2-Country.mmdb", "Country lookup (MaxMind, free account)", "Country is Unknown"],
        ["GDB or LLDB", "rundebug starts the server under a debugger", "rundebug starts it directly"],
    ], [
        ["Qué", "Por qué", "Sin eso"],
        ["MongoDB", "Todo el contenido, usuarios y ajustes", "Se siguen sirviendo archivos estáticos; /login y el panel responden 503, las entradas 404"],
        ["ImageMagick, jpegoptim, gifsicle", "scripts/image-optimizer.sh genera los cinco tamaños de cada subida", "Fallan todas las subidas"],
        ["data/GeoLite2-Country.mmdb", "Búsqueda del país (MaxMind, cuenta gratuita)", "El país es Unknown"],
        ["GDB o LLDB", "rundebug inicia el servidor dentro de un depurador", "rundebug lo inicia directamente"],
    ]),
    terminal("sudo apt install mongodb-org imagemagick jpegoptim gifsicle gdb"),
    note(
        "Debian's libmongoc 1.30.4-1+deb13u3 breaks mongoc_collection_aggregate(). Boat Rudder works around it - see " + a("/page/docs-mongodb", "MongoDB: setup, backups and migrations") + ".",
        "libmongoc 1.30.4-1+deb13u3 de Debian rompe mongoc_collection_aggregate(). Boat Rudder lo esquiva; ver " + a("/page/docs-mongodb", "MongoDB: instalación, respaldos y migraciones") + "."),

    h2("Why C17", "Por qué C17"),
    ul([
        "_Atomic: the shutdown flag shared by the signal handler and the main thread is an _Atomic int, not volatile.",
        "_Static_assert: buffer sizes in http_constants.h are checked at compile time.",
        "C17 rather than C11: the same language with its defects fixed, and the best compiler support on every target.",
    ], [
        "_Atomic: la bandera de apagado que comparten el manejador de señales y el hilo principal es un _Atomic int, no volatile.",
        "_Static_assert: los tamaños de búfer de http_constants.h se comprueban al compilar.",
        "C17 en lugar de C11: el mismo lenguaje con sus defectos corregidos, y el mejor soporte de compiladores en todas las plataformas.",
    ]),
]});
