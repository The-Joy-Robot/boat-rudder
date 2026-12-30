// Developer guide - The content model.
// Sources: develop_docs/reference/data-model.md, rendering.md (Content block types), plans/cms-entry-model-plan.md

docPage({ link: "docs-content-model", blocks: [

    p(
        "Boat Rudder's content is a small set of ideas: an entry is a list of typed blocks; every text in it is a map of translations; pictures are paths to files on disk; categories, menu and languages are short lists that point at entries. Each idea is one MongoDB collection, read and written only from <code>src/db/</code>.",
        "El contenido de Boat Rudder es un conjunto chico de ideas: una entrada es una lista de bloques tipados; cada texto en ella es un mapa de traducciones; las imágenes son rutas a archivos en disco; las categorías, el menú y los idiomas son listas cortas que apuntan a entradas. Cada idea es una colección de MongoDB, que se lee y se escribe solo desde <code>src/db/</code>."),

    h2("Entries", "Entradas"),
    p(
        "One document per page, blog post or news item. Everything read together - the address, the header, every block, every translation - is embedded, so showing an entry is one query.",
        "Un documento por página, post o noticia. Todo lo que se lee junto (la dirección, la cabecera, cada bloque, cada traducción) está embebido, así que mostrar una entrada es una sola consulta."),
    code(
        "{\n" +
        "  \"_id\": ObjectId,\n" +
        "  \"link\": \"my-post\",                   // /blog/my-post, /news/my-post or /page/my-post\n" +
        "  \"type\": \"blog\" | \"news\" | \"page\",\n" +
        "  \"enabled\": true,                     // false = draft\n" +
        "  \"created_by\": ObjectId,              // owner, for the author role\n" +
        "  \"categories\": [ObjectId],\n" +
        "  \"header\": {\n" +
        "    \"title\":   { \"en\": \"Hello\", \"es\": \"Hola\" },\n" +
        "    \"summary\": { \"en\": \"...\", \"es\": \"...\" },\n" +
        "    \"image_url\": \"/content/posts/jane/trips/photo.jpg\",\n" +
        "    \"author_id\": ObjectId, \"date\": ISODate, \"hide_author\": false\n" +
        "  },\n" +
        "  \"content\": [\n" +
        "    { \"_id\": ObjectId, \"type\": \"paragraph\", \"order\": 0,\n" +
        "      \"text\": { \"en\": \"<p>...</p>\" }, \"extra_data\": \"lead\" }\n" +
        "  ]\n" +
        "}", "json"),
    ul([
        "type: pages are standalone (/page/), blog posts and news are dated and listed (/blog/, /news/). The home page's own content is the entry whose link is /.",
        "enabled: false is a draft. Public routes answer 404 - unless the visitor has a dashboard session, who sees it with a [Draft] prefix and Cache-Control: no-store. New entries start as drafts.",
        "author_id and created_by: the byline points at a user and is resolved to users.name when rendering; created_by decides who may edit it.",
        "Nothing cascades: deleting a user, category or picture leaves references behind, and every reader ignores what it cannot resolve.",
    ], [
        "type: las páginas son independientes (/page/); los posts y las noticias tienen fecha y aparecen en listados (/blog/, /news/). El contenido propio de la portada es la entrada cuyo link es /.",
        "enabled: false es un borrador. Las rutas públicas responden 404, salvo que el visitante tenga una sesión del panel: lo ve con el prefijo [Draft] y Cache-Control: no-store. Las entradas nuevas empiezan como borradores.",
        "author_id y created_by: la firma apunta a un usuario y se resuelve a users.name al renderizar; created_by decide quién puede editarla.",
        "Nada se borra en cascada: borrar un usuario, una categoría o una imagen deja referencias, y cada lector ignora lo que no puede resolver.",
    ]),

    h2("Blocks", "Bloques"),
    p(
        "Every block has the same two fields, and each type reads them its own way: <code>text</code> is translated, <code>extra_data</code> is one untranslated string of settings.",
        "Todo bloque tiene los mismos dos campos, y cada tipo los interpreta a su manera: <code>text</code> se traduce, <code>extra_data</code> es una cadena sin traducir con ajustes."),
    table([
        ["Type", "text", "extra_data"],
        ["title", "Heading", "Level 1-6"],
        ["paragraph", "Rich text, stored as HTML and filtered when shown", "Style: lead, note or empty"],
        ["list", "One item per line; text before ': ' is bold", "ol for numbered"],
        ["table", "Rows by line, cells by |", "header makes row 0 a header"],
        ["image", "The bare picture path (not translated in practice)", "caption|width|align"],
        ["gallery", "Paths separated by ;", "The media_galleries _id"],
        ["code-text", "The code", "Language key: c, javascript, bash..."],
        ["terminal", "Commands and their output", "Shell: empty, dos or powershell"],
        ["youtube-embed", "Caption", "The video URL"],
        ["link", "Label", "Target URL"],
        ["byline", "Author", "Date"],
        ["separator", "-", "Style"],
        ["social-networks", "Display name", "icon|url"],
        ["generic", "Raw HTML, as written only in an Administrator's entry", "-"],
        ["related-posts", "-", "Empty (automatic), or left id|right id"],
        ["entry-index", "-", "Up to 20 entry ids joined by |"],
    ], [
        ["Tipo", "text", "extra_data"],
        ["title", "Encabezado", "Nivel 1-6"],
        ["paragraph", "Texto enriquecido, guardado como HTML y filtrado al mostrarlo", "Estilo: lead, note o vacío"],
        ["list", "Un ítem por línea; el texto antes de ': ' va en negrita", "ol para numerada"],
        ["table", "Filas por línea, celdas por |", "header convierte la fila 0 en encabezado"],
        ["image", "La ruta de la imagen sin sufijo (en la práctica no se traduce)", "leyenda|ancho|alineación"],
        ["gallery", "Rutas separadas por ;", "El _id de media_galleries"],
        ["code-text", "El código", "Clave de lenguaje: c, javascript, bash..."],
        ["terminal", "Comandos y su salida", "Shell: vacío, dos o powershell"],
        ["youtube-embed", "Leyenda", "La URL del video"],
        ["link", "Etiqueta", "URL de destino"],
        ["byline", "Autor", "Fecha"],
        ["separator", "-", "Estilo"],
        ["social-networks", "Nombre visible", "icono|url"],
        ["generic", "HTML crudo, tal cual solo en la entrada de un Administrador", "-"],
        ["related-posts", "-", "Vacío (automático), o id izquierdo|id derecho"],
        ["entry-index", "-", "Hasta 20 ids de entradas unidos por |"],
    ]),
    p(
        "<code>render_block()</code> in <code>src/modules/entry_page/entry_page.c</code> dispatches on the type and fills that type's template for the request's epoch. A type with no template for an epoch, or a type it does not know, renders as nothing - the rest of the entry still shows. Adding one is in " + a("/page/docs-add-block-type", "Adding a block type") + ".",
        "<code>render_block()</code> en <code>src/modules/entry_page/entry_page.c</code> despacha según el tipo y completa la plantilla de ese tipo para la época de la petición. Un tipo sin plantilla para una época, o un tipo que no conoce, no produce nada; el resto de la entrada se muestra igual. Cómo agregar uno está en " + a("/page/docs-add-block-type", "Agregar un tipo de bloque") + "."),

    h2("Translations", "Traducciones"),
    p(
        "A translated field is an open map keyed by ISO 639-1 code: <code>{\"en\": \"...\", \"es\": \"...\"}</code>. <code>resolve_lang_map()</code> (<code>src/db/bson_lang.c</code>) picks the request's language, then English, then an empty string. Adding a language is a row in <code>languages</code> and a new key wherever someone writes one - never a migration.",
        "Un campo traducido es un mapa abierto con el código ISO 639-1 como clave: <code>{\"en\": \"...\", \"es\": \"...\"}</code>. <code>resolve_lang_map()</code> (<code>src/db/bson_lang.c</code>) elige el idioma de la petición, después inglés, después una cadena vacía. Agregar un idioma es una fila en <code>languages</code> y una clave nueva donde alguien la escriba; nunca una migración."),
    ul([
        "languages: { code, name, is_default }. Exactly one default; English is seeded when the collection is empty. Codes come from a curated catalog (src/db/language_catalog.c).",
        "The request's language: ?lang=, then the lang cookie, then the default - set once per request by request_lang_set().",
    ], [
        "languages: { code, name, is_default }. Exactamente uno es el predeterminado; inglés se siembra cuando la colección está vacía. Los códigos salen de un catálogo cerrado (src/db/language_catalog.c).",
        "El idioma de la petición: ?lang=, después la cookie lang, después el predeterminado; lo define una vez por petición request_lang_set().",
    ]),

    h2("Media", "Medios"),
    p(
        "A picture is a file; the database knows its name and folder. Uploads land in <code>html/content/posts/&lt;username&gt;/&lt;folder&gt;/</code>, where <code>scripts/image-optimizer.sh</code> replaces the original with five sizes:",
        "Una imagen es un archivo; la base conoce su nombre y su carpeta. Las subidas llegan a <code>html/content/posts/&lt;usuario&gt;/&lt;carpeta&gt;/</code>, donde <code>scripts/image-optimizer.sh</code> reemplaza el original por cinco tamaños:"),
    table([
        ["Suffix", "Format", "Used by"],
        ["_full", "JPEG (GIF for drawings), full size", "Epoch 3 lightbox"],
        ["_half", "JPEG or GIF, at most 1024 px", "Epochs 1-2 when a picture is clicked"],
        ["_small", "JPEG or GIF, at most 300 px", "Epoch 3 pictures and thumbnails"],
        ["_medium", "GIF, at most 600 px", "Epochs 1-2"],
        ["_micro", "GIF, at most 180 px", "Mosaic 1.0 and small thumbnails"],
    ], [
        ["Sufijo", "Formato", "Lo usa"],
        ["_full", "JPEG (GIF para dibujos), tamaño completo", "El lightbox de la época 3"],
        ["_half", "JPEG o GIF, hasta 1024 px", "Las épocas 1-2 al hacer clic en una imagen"],
        ["_small", "JPEG o GIF, hasta 300 px", "Imágenes y miniaturas de la época 3"],
        ["_medium", "GIF, hasta 600 px", "Las épocas 1-2"],
        ["_micro", "GIF, hasta 180 px", "Mosaic 1.0 y miniaturas chicas"],
    ]),
    p(
        "Entries store the <strong>bare</strong> path - <code>/content/posts/jane/trips/photo.jpg</code>, which does not exist on disk - and each renderer adds the suffix it needs with <code>image_url_variant()</code>. That is why one stored path serves every epoch. Folders are per user and named by the permanent <code>username</code>, which is why a username can never change.",
        "Las entradas guardan la ruta <strong>sin sufijo</strong> (<code>/content/posts/jane/trips/photo.jpg</code>, que no existe en disco) y cada renderizador agrega el sufijo que necesita con <code>image_url_variant()</code>. Por eso una sola ruta guardada sirve a todas las épocas. Las carpetas son por usuario y llevan el nombre del <code>username</code> permanente; por eso un nombre de usuario nunca puede cambiar."),
    p(
        "A gallery block keeps its list of paths in the entry and mirrors it into <code>media_galleries</code> when the entry is saved, so <code>/gallery/&lt;id&gt;</code> can show it as a page of its own - and a QR code can point at it.",
        "Un bloque de galería guarda su lista de rutas en la entrada y la copia en <code>media_galleries</code> al guardar la entrada, así <code>/gallery/&lt;id&gt;</code> puede mostrarla como una página propia, y un código QR puede apuntar a ella."),

    h2("Categories and menu", "Categorías y menú"),
    ul([
        "entry_categories: { name } - a translated name only. The URL /blog/category/<slug> is derived from the name in the request's language with slugify(), never stored: renaming a category changes its address.",
        "menu: { link, order, enabled, name } - the navbar, enabled items by order, at most 20. A link is any site path.",
        "site_settings: one document - site name, active theme, home layout, which home lists show, maintenance mode, comment and translation settings, and the site's HMAC secret.",
    ], [
        "entry_categories: { name }: solo un nombre traducido. La URL /blog/category/<slug> se deriva del nombre en el idioma de la petición con slugify(), nunca se guarda: renombrar una categoría cambia su dirección.",
        "menu: { link, order, enabled, name }: la barra de navegación, los ítems activos por orden, como máximo 20. Un enlace es cualquier ruta del sitio.",
        "site_settings: un documento: nombre del sitio, tema activo, diseño de la portada, qué listas muestra la portada, modo mantenimiento, ajustes de comentarios y traducción, y el secreto HMAC del sitio.",
    ]),
    code(
        "users 1---* entries             entries.created_by, header.author_id\n" +
        "users 1---* media_directories 1---* media\n" +
        "entry_categories *---* entries  entries.categories[]\n" +
        "entries 1---* media_galleries   gallery block extra_data = gallery _id\n" +
        "entries ...> media files        paths only, no ObjectId\n" +
        "site_settings.active_theme ...> html/themes/<key>/", ""),
    p(
        "Every field of every collection: " + a("/page/docs-collections", "Database collections") + ".",
        "Cada campo de cada colección: " + a("/page/docs-collections", "Colecciones de la base de datos") + "."),
]});
