// Developer guide - MongoDB: setup, backups and migrations.
// Sources: develop_docs/reference/scripts.md (MongoDB helpers), data-model.md, scripts/migrations/,
//          src/main.c and src/db/*_ensure_indexes (checked 2026-12-08)

docPage({ link: "docs-mongodb", blocks: [

    p(
        "Everything a site owns - entries, users, settings, themes, analytics - lives in one MongoDB database, named by <code>mongodb_db</code>. Uploaded files are the exception: they live on disk under <code>html/content/</code>, and the database stores their paths.",
        "Todo lo que pertenece a un sitio (entradas, usuarios, ajustes, temas, analíticas) vive en una base de MongoDB, la que indica <code>mongodb_db</code>. La excepción son los archivos subidos: viven en disco bajo <code>html/content/</code>, y la base guarda sus rutas."),

    h2("Starting it", "Iniciarlo"),
    terminal("./scripts/mongodb_start.sh"),
    p(
        "Starts the mongod or mongodb service, through systemd or SysV init. Nothing has to be created by hand: on startup the server seeds English as the default language, creates the indexes it relies on, and gives a username to any account that lacks one.",
        "Inicia el servicio mongod o mongodb, con systemd o SysV init. No hay que crear nada a mano: al arrancar, el servidor siembra inglés como idioma por defecto, crea los índices de los que depende y le asigna un nombre de usuario a toda cuenta que no lo tenga."),
    table([
        ["Collection", "Indexes the server creates at startup"],
        ["sessions", "Token lookup and expiry; expired sessions are purged"],
        ["users", "username_unique, email_ci (unique email, case-insensitive)"],
        ["comments, comment_tokens, captcha_used", "Moderation queues, rate limits and expiry"],
        ["mail_queue", "The outgoing mail queue"],
    ], [
        ["Colección", "Índices que crea el servidor al arrancar"],
        ["sessions", "Búsqueda por token y vencimiento; las sesiones vencidas se purgan"],
        ["users", "username_unique, email_ci (correo único, sin distinguir mayúsculas)"],
        ["comments, comment_tokens, captcha_used", "Colas de moderación, límites de frecuencia y vencimiento"],
        ["mail_queue", "La cola de correo saliente"],
    ]),
    p(
        "The rest use <code>_id</code> only. As a site grows, these help, and nothing depends on them existing:",
        "El resto usa solo <code>_id</code>. Cuando un sitio crece, estos ayudan, y nada depende de que existan:"),
    code(
        "db.entries.createIndex({ link: 1 })\n" +
        "db.entries.createIndex({ type: 1, enabled: 1, \"header.date\": -1 })\n" +
        "db.short_links.createIndex({ target_path: 1 }, { unique: true })\n" +
        "db.media.createIndex({ dir_id: 1, _id: -1 })\n" +
        "db.entry_visits_daily.createIndex({ date: 1 })\n" +
        "db.page_visits_daily.createIndex({ year: 1, month: 1 })", "javascript"),

    h2("Backups", "Respaldos"),
    terminal(
        "./scripts/mongodb_dump.sh\n" +
        "./scripts/mongodb_restore.sh\n" +
        "./scripts/mongodb_dump.sh /usr/local/bin/boat-rudder/configs/settings.conf"),
    ul([
        "mongodb_dump.sh: mongodump of this site's database into ./db_backup/<db>/.",
        "mongodb_restore.sh: mongorestore --drop of that folder - it drops the existing collections first.",
        "The database name: comes from mongodb_db in configs/settings.conf, or in the settings.conf you pass. A path that does not exist is an error, never a fallback to another site's database.",
        "Files: back up html/content/ too. Media, theme uploads and fonts are files; the dump only has their paths.",
    ], [
        "mongodb_dump.sh: mongodump de la base de este sitio en ./db_backup/<base>/.",
        "mongodb_restore.sh: mongorestore --drop de esa carpeta; primero borra las colecciones existentes.",
        "El nombre de la base: sale de mongodb_db en configs/settings.conf, o en el settings.conf que pases. Una ruta inexistente es un error, nunca un respaldo hacia la base de otro sitio.",
        "Archivos: respalda también html/content/. Medios, subidas de temas y fuentes son archivos; el volcado solo tiene sus rutas.",
    ]),
    note(
        "A dump holds password hashes (users) and live session tokens (sessions). Keep real dumps out of version control.",
        "Un volcado contiene hashes de contraseñas (users) y tokens de sesión vigentes (sessions). Mantén los volcados reales fuera del control de versiones."),
    p(
        "Updates from the dashboard take their own backup - files and database - before installing, and roll back from it. See " + a("/page/docs-build-run", "Build, run and deploy") + ".",
        "Las actualizaciones desde el panel hacen su propio respaldo (archivos y base) antes de instalar, y revierten desde él. Ver " + a("/page/docs-build-run", "Compilar, ejecutar y desplegar") + "."),

    h2("Migrations", "Migraciones"),
    p(
        "Most changes need none. Translated fields are open maps keyed by language code, so a new language is just a new key; readers tolerate missing fields; and the server repairs what it can on every start (usernames, indexes, the default language). When a change does need data moved, it ships as a mongosh script in <code>scripts/migrations/</code>, named by date, safe to run twice.",
        "La mayoría de los cambios no necesita ninguna. Los campos traducidos son mapas abiertos con el código de idioma como clave, así que un idioma nuevo es solo una clave nueva; los lectores toleran campos faltantes; y el servidor repara lo que puede en cada arranque (nombres de usuario, índices, idioma por defecto). Cuando un cambio sí necesita mover datos, se entrega como un script de mongosh en <code>scripts/migrations/</code>, con la fecha en el nombre, que se puede ejecutar dos veces sin problema."),
    terminal("mongosh \"mongodb://localhost:27017/my_site\" --eval 'var category = \"News\"' scripts/migrations/2026-11-30-news-type.js"),
    p(
        "That one turns the blog posts of a category into news entries, moves their visit history along, and makes their old /blog/ addresses answer 301 to /news/.",
        "Esa convierte los posts de una categoría en noticias, mueve con ellos su historial de visitas y hace que sus viejas direcciones /blog/ respondan 301 hacia /news/."),

    h2("Writing database code", "Escribir código de base de datos"),
    ul([
        "One place: every collection is opened from src/db/ (and the two analytics modules). Nothing else touches MongoDB.",
        "One client per thread: take a mongoc_client_t from the pool and give it back; a client is not thread-safe.",
        "Degrade, do not fail: a reader returns an empty result when the database is down, so a page renders anyway.",
        "Aggregations: always through mongodb_manager_aggregate(). Debian's libmongoc 1.30.4-1+deb13u3 breaks mongoc_collection_aggregate() - it fails client-side with database name invalid and never sends the command.",
        "IDs in C: ObjectIds travel as 24-character hex strings; conversion happens inside src/db/.",
    ], [
        "Un solo lugar: toda colección se abre desde src/db/ (y los dos módulos de analíticas). Nada más toca MongoDB.",
        "Un cliente por hilo: toma un mongoc_client_t del pool y devuélvelo; un cliente no es seguro entre hilos.",
        "Degradar, no fallar: un lector devuelve un resultado vacío cuando la base no responde, así la página se renderiza igual.",
        "Agregaciones: siempre a través de mongodb_manager_aggregate(). libmongoc 1.30.4-1+deb13u3 de Debian rompe mongoc_collection_aggregate(): falla del lado del cliente con database name invalid y nunca envía el comando.",
        "IDs en C: los ObjectId viajan como cadenas hexadecimales de 24 caracteres; la conversión ocurre dentro de src/db/.",
    ]),
    p(
        "The shape of each collection is in " + a("/page/docs-collections", "Database collections") + ".",
        "La forma de cada colección está en " + a("/page/docs-collections", "Colecciones de la base de datos") + "."),
]});
