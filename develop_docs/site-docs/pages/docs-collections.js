// Developer guide - Database collections (reference).
// Source of truth: develop_docs/reference/data-model.md; indexes checked against a live database 2026-12-08.

docPage({ link: "docs-collections", blocks: [

    p(
        "Every collection in a site's database, what it holds and which file owns it. All access goes through <code>src/db/</code> - plus the two analytics modules and the mailer for their own collections. The concepts behind them are in " + a("/page/docs-content-model", "The content model") + ".",
        "Todas las colecciones de la base de un sitio, qué contienen y qué archivo las maneja. Todo acceso pasa por <code>src/db/</code>, más los dos módulos de analíticas y el mailer para sus propias colecciones. Los conceptos detrás están en " + a("/page/docs-content-model", "El modelo de contenido") + "."),
    table([
        ["Collection", "Holds", "Owner"],
        ["entries", "Pages, blog posts and news, with header and blocks", "cms_entries.c, cms_entries_admin.c"],
        ["entry_categories", "Blog categories", "cms_categories.c"],
        ["languages", "Content languages and the default", "cms_languages.c"],
        ["menu", "Navbar items", "cms_menu.c"],
        ["media", "Uploaded pictures", "cms_media.c"],
        ["media_directories", "Per-user media folders", "cms_media.c"],
        ["media_galleries", "Picture lists behind gallery blocks", "cms_media_galleries.c"],
        ["users", "Team accounts and commenters", "auth.c, cms_users_admin.c"],
        ["sessions", "Sign-ins", "session_manager.c"],
        ["site_settings", "One document: name, theme, home, maintenance, comments, translation", "cms_site_settings.c"],
        ["themes", "Per-theme overrides, only for customized themes", "cms_themes.c"],
        ["fonts", "Uploaded font library", "cms_fonts.c"],
        ["browser_detection", "One document: the detection rules and test cases", "cms_browser_detection.c"],
        ["extensions", "Which extensions are enabled", "cms_extensions.c"],
        ["comments, comment_tokens, captcha_used", "Blog comments, email confirmation, used challenges", "cms_comments.c"],
        ["mail_queue", "Outgoing mail", "utils/mailer.c"],
        ["short_links", "Codes behind /qr/<code>", "short_links.c"],
        ["page_visits_daily, entry_visits_daily", "Analytics counters, one document per day", "modules/analytics/"],
        ["ext_<name>_*", "An extension's own data - never read by Boat Rudder", "The extension"],
    ], [
        ["Colección", "Contiene", "Dueño"],
        ["entries", "Páginas, posts y noticias, con cabecera y bloques", "cms_entries.c, cms_entries_admin.c"],
        ["entry_categories", "Categorías del blog", "cms_categories.c"],
        ["languages", "Idiomas de contenido y el predeterminado", "cms_languages.c"],
        ["menu", "Ítems de la barra de navegación", "cms_menu.c"],
        ["media", "Imágenes subidas", "cms_media.c"],
        ["media_directories", "Carpetas de medios por usuario", "cms_media.c"],
        ["media_galleries", "Listas de imágenes detrás de los bloques de galería", "cms_media_galleries.c"],
        ["users", "Cuentas del equipo y comentaristas", "auth.c, cms_users_admin.c"],
        ["sessions", "Inicios de sesión", "session_manager.c"],
        ["site_settings", "Un documento: nombre, tema, portada, mantenimiento, comentarios, traducción", "cms_site_settings.c"],
        ["themes", "Reemplazos por tema, solo de temas personalizados", "cms_themes.c"],
        ["fonts", "Biblioteca de fuentes subidas", "cms_fonts.c"],
        ["browser_detection", "Un documento: las reglas de detección y sus casos de prueba", "cms_browser_detection.c"],
        ["extensions", "Qué extensiones están activadas", "cms_extensions.c"],
        ["comments, comment_tokens, captcha_used", "Comentarios del blog, confirmación por correo, desafíos usados", "cms_comments.c"],
        ["mail_queue", "Correo saliente", "utils/mailer.c"],
        ["short_links", "Los códigos detrás de /qr/<código>", "short_links.c"],
        ["page_visits_daily, entry_visits_daily", "Contadores de analíticas, un documento por día", "modules/analytics/"],
        ["ext_<nombre>_*", "Los datos propios de una extensión; Boat Rudder nunca los lee", "La extensión"],
    ]),

    h2("Conventions", "Convenciones"),
    ul([
        "map<lang,string>: a translated field, keyed by ISO 639-1 code, resolved to the request's language, then en, then empty.",
        "Epoch keys: per-epoch values are keyed epoch_neg1, epoch0 ... epoch3 - a BSON field name cannot start with a minus sign.",
        "IDs in C: 24-character hex strings; converted inside src/db/.",
        "Degrading: every reader returns an empty result when MongoDB is down.",
        "No cascades: readers ignore references that no longer resolve.",
    ], [
        "map<lang,string>: un campo traducido, con el código ISO 639-1 como clave, resuelto al idioma de la petición, después en, después vacío.",
        "Claves de época: los valores por época usan las claves epoch_neg1, epoch0 ... epoch3; un nombre de campo BSON no puede empezar con un signo menos.",
        "IDs en C: cadenas hexadecimales de 24 caracteres; se convierten dentro de src/db/.",
        "Degradación: todo lector devuelve un resultado vacío cuando MongoDB no responde.",
        "Sin cascadas: los lectores ignoran referencias que ya no se resuelven.",
    ]),

    h2("Users and sessions", "Usuarios y sesiones"),
    code(
        "users     { _id, name, username, email, password: \"$argon2id$...\",\n" +
        "            role: \"admin\" | \"author\" | \"viewer\" | \"moderator\" | \"commenter\",\n" +
        "            email_verified_at, blocked, created_at }\n" +
        "sessions  { _id, user_id, token: \"<64 hex>\", created_at, expires_at }", "javascript"),
    ul([
        "username: permanent, 3-32 of [a-z0-9._-], not starting with a dot; names the media folder. Index username_unique.",
        "email: unique without regard to case (index email_ci). Sign-in is by email.",
        "password: libsodium crypto_pwhash_str() (Argon2id). Commenters have none and cannot sign in. A user with no role is an admin (old accounts).",
        "sessions: token is 32 CSPRNG bytes in hex, the session cookie's value. Index token_unique and a TTL index on expires_at; the CSRF token is derived from it, not stored.",
    ], [
        "username: permanente, 3-32 caracteres de [a-z0-9._-], sin empezar con punto; da nombre a la carpeta de medios. Índice username_unique.",
        "email: único sin distinguir mayúsculas (índice email_ci). El inicio de sesión es por correo.",
        "password: crypto_pwhash_str() de libsodium (Argon2id). Los comentaristas no tienen y no pueden iniciar sesión. Un usuario sin role es admin (cuentas antiguas).",
        "sessions: token son 32 bytes del CSPRNG en hexadecimal, el valor de la cookie session. Índice token_unique y un índice TTL sobre expires_at; el token CSRF se deriva de él, no se guarda.",
    ]),

    h2("Content", "Contenido"),
    code(
        "entries           { _id, link, type, enabled, created_by, categories: [ObjectId],\n" +
        "                    comments_closed,\n" +
        "                    header: { title, summary, edition, image_url, author_id, date, hide_author },\n" +
        "                    content: [ { _id, type, order, text, extra_data } ] }\n" +
        "entry_categories  { _id, name: map }\n" +
        "menu              { _id, link, order, enabled, name: map }\n" +
        "languages         { _id, code, name, is_default }\n" +
        "media             { _id, name, date, format, author_id, dir_id }\n" +
        "media_directories { _id, name, parent: \"posts\", author_id }\n" +
        "media_galleries   { _id, content: [paths], entry_id }\n" +
        "short_links       { _id: \"a1B2c3D\", target_path }", "javascript"),
    ul([
        "header.edition: news only - the masthead line of the featured news on the digest home layout.",
        "media.name: the bare file name; the files on disk carry the size suffixes.",
        "media_directories.name: 3-60 of [a-zA-Z0-9_-]; a folder called default is created when an upload names none.",
        "media_galleries: written when an entry is saved; not deleted with its block or entry.",
        "short_links._id: 7 base62 characters from libsodium; one per target path.",
    ], [
        "header.edition: solo noticias; la línea de cabecera de la noticia destacada en el diseño digest de la portada.",
        "media.name: el nombre de archivo sin sufijo; los archivos en disco llevan los sufijos de tamaño.",
        "media_directories.name: 3-60 caracteres de [a-zA-Z0-9_-]; se crea una carpeta llamada default cuando una subida no indica ninguna.",
        "media_galleries: se escribe al guardar una entrada; no se borra con su bloque ni con su entrada.",
        "short_links._id: 7 caracteres base62 generados con libsodium; uno por ruta de destino.",
    ]),

    h2("Look and settings", "Apariencia y ajustes"),
    code(
        "site_settings     { site_name, active_theme, home_layout: \"classic\" | \"digest\",\n" +
        "                    hide_home_blog, hide_home_news,\n" +
        "                    under_construction, under_construction_page, under_construction_authors,\n" +
        "                    comments_enabled, secret,\n" +
        "                    cutout_provider, cutout_rembg_url, cutout_removebg_key,\n" +
        "                    translate_provider, translate_azure_key, translate_azure_region,\n" +
        "                    translate_local_url, translate_local_key }\n" +
        "themes            { key, colors: { 40 tokens }, banner_html, footer_html, logo_html, logo,\n" +
        "                    logo_font, home_blog_background, home_blog_item_background,\n" +
        "                    home_blog_item_color, css_custom_epoch3, css_admin_custom_epoch3 }\n" +
        "fonts             { name, filename }\n" +
        "browser_detection { _id: \"rules\", fallback_epoch, rules: [...], cases: [...],\n" +
        "                    updated_at, updated_by }\n" +
        "extensions        { name, enabled }", "javascript"),
    ul([
        "site_settings: a singleton, always written with filter {} and upsert. under_construction is maintenance mode's name in the code.",
        "themes: sparse - a document exists only for a customized theme, and every missing field falls back to the theme's files. banner_html, footer_html, logo_html and logo are keyed by epoch.",
        "css_custom_epoch3: a layer appended after the theme's styles_epoch3.css, so an update to the theme never erases it.",
        "browser_detection: no document means the factory rules. Limits: 64 rules, 8 tiers, 300 test cases.",
        "Translation keys: kept in the database, not settings.conf, so each site has its own and none reaches a commit.",
    ], [
        "site_settings: un único documento, siempre escrito con filtro {} y upsert. under_construction es el nombre del modo mantenimiento en el código.",
        "themes: disperso: existe un documento solo para un tema personalizado, y cada campo faltante recurre a los archivos del tema. banner_html, footer_html, logo_html y logo tienen clave por época.",
        "css_custom_epoch3: una capa que se agrega después del styles_epoch3.css del tema, así una actualización del tema nunca la borra.",
        "browser_detection: sin documento se usan las reglas de fábrica. Límites: 64 reglas, 8 niveles, 300 casos de prueba.",
        "Claves de traducción: se guardan en la base, no en settings.conf, así cada sitio tiene la suya y ninguna llega a un commit.",
    ]),

    h2("Comments and mail", "Comentarios y correo"),
    code(
        "comments       { entry_id, commenter_id, name, text, status, created_at, verified_at,\n" +
        "                 moderated_at, moderated_by, ip_hash, expires_at,\n" +
        "                 browser, os, user_agent, epoch, reply: { text, user_id, name, by_author, ... } }\n" +
        "comment_tokens { token_hash, comment_id, expires_at }\n" +
        "captcha_used   { nonce, expires_at }\n" +
        "mail_queue     { to, subject, text, status, attempts, created_at, next_attempt_at,\n" +
        "                 sent_at, last_error }", "javascript"),
    ul([
        "status: unverified, then pending once the email link is followed, then approved or rejected. An unverified comment is deleted after 24 hours by its TTL index.",
        "ip_hash: an HMAC of the address with the site's secret - enough for rate limits, never the address itself.",
        "comment_tokens: only the SHA-256 of the token is stored; the token exists only in the email.",
    ], [
        "status: unverified, después pending cuando se sigue el enlace del correo, después approved o rejected. Un comentario sin verificar se borra a las 24 horas por su índice TTL.",
        "ip_hash: un HMAC de la dirección con el secreto del sitio; alcanza para los límites de frecuencia, nunca es la dirección.",
        "comment_tokens: solo se guarda el SHA-256 del token; el token existe únicamente en el correo.",
    ]),

    h2("Analytics", "Analíticas"),
    code(
        "page_visits_daily  { _id: \"2026-10-06\", date, year, month, week, total,\n" +
        "                     by_epoch, by_browser, by_os, by_country, by_route }\n" +
        "entry_visits_daily { _id: \"blog__my-post__2026-10-06\", date, year, month, week,\n" +
        "                     entry_type, slug, total, by_epoch }", "javascript"),
    p(
        "One document per UTC day (and per entry or category per day), each visit a single <code>$inc</code> upsert. Neither stores an IP address or any per-visit record.",
        "Un documento por día UTC (y por entrada o categoría por día); cada visita es un único upsert con <code>$inc</code>. Ninguna guarda una dirección IP ni un registro por visita."),

    h2("Indexes", "Índices"),
    table([
        ["Collection", "Created by the server at startup"],
        ["sessions", "token_unique, TTL on expires_at"],
        ["users", "username_unique, email_ci"],
        ["comments", "{entry_id, status, created_at}, {status, created_at}, {ip_hash, created_at}, {commenter_id, created_at}, TTL on expires_at"],
        ["comment_tokens, captcha_used", "Unique token_hash / nonce, TTL on expires_at"],
        ["mail_queue", "{status, next_attempt_at}"],
    ], [
        ["Colección", "Creados por el servidor al arrancar"],
        ["sessions", "token_unique, TTL sobre expires_at"],
        ["users", "username_unique, email_ci"],
        ["comments", "{entry_id, status, created_at}, {status, created_at}, {ip_hash, created_at}, {commenter_id, created_at}, TTL sobre expires_at"],
        ["comment_tokens, captcha_used", "token_hash / nonce únicos, TTL sobre expires_at"],
        ["mail_queue", "{status, next_attempt_at}"],
    ]),
    p(
        "Everything else has <code>_id</code> only; the indexes worth adding by hand as a site grows are listed in " + a("/page/docs-mongodb", "MongoDB: setup, backups and migrations") + ".",
        "Todo lo demás tiene solo <code>_id</code>; los índices que conviene agregar a mano cuando un sitio crece están en " + a("/page/docs-mongodb", "MongoDB: instalación, respaldos y migraciones") + "."),
]});
