// User guide - Pages, blog posts and news.
// Sources: CHANGELOG.md (News), develop_docs/reference/dashboard.md (Entries listing), rendering.md

docPage({ link: "docs-entries", blocks: [

    p(
        "Everything the site publishes is an <strong>entry</strong>. There are three kinds, all written in the same " + a("/page/docs-entry-editor", "entry editor") + "; what changes is where they appear.",
        "Todo lo que publica el sitio es una <strong>entrada</strong>. Hay tres tipos, y todos se escriben en el mismo " + a("/page/docs-entry-editor", "editor de entradas") + "; lo que cambia es dónde aparecen."),
    table([
        ["Type", "Address", "Where it appears", "Who writes it"],
        ["Page", "/page/...", "Only where you link it: the menu, another entry", "Administrators"],
        ["Blog", "/blog/...", "/blog, its categories, the home page, search, related articles", "Administrators and Authors"],
        ["News", "/news/...", "/news, its categories, the home page (and its featured spot), search", "Administrators"],
    ], [
        ["Tipo", "Dirección", "Dónde aparece", "Quién lo escribe"],
        ["Page", "/page/...", "Solo donde la enlaces: el menú, otra entrada", "Administradores"],
        ["Blog", "/blog/...", "/blog, sus categorías, la portada, la búsqueda, los artículos relacionados", "Administradores y Autores"],
        ["News", "/news/...", "/news, sus categorías, la portada (y su lugar destacado), la búsqueda", "Administradores"],
    ]),
    p(
        "Use a <strong>page</strong> for what does not age: About, Contact, this documentation. Use <strong>blog</strong> for articles, and <strong>news</strong> for short, dated items - or for a periodic digest, which the home page can feature.",
        "Usa una <strong>página</strong> para lo que no envejece: Acerca de, Contacto, esta documentación. Usa <strong>blog</strong> para artículos, y <strong>noticias</strong> para novedades cortas y fechadas, o para un resumen periódico, que la portada puede destacar."),

    h2("The entries list", "La lista de entradas"),
    shot("guide-entries-list",
        "Content > Entries. 1: New entry. 2: the type badge (PAGE, BLOG or NEWS). 3: Edit, View and Delete.",
        "Content > Entries. 1: New entry. 2: la etiqueta de tipo (PAGE, BLOG o NEWS). 3: Edit, View y Delete."),
    ul([
        "Order: newest date first, with picture, title, summary, author, date and categories. Click the Entry, Author, Date or Categories heading to sort by it; click again to reverse the order.",
        "Search: finds words in the title, summary, author, type and categories. Capitals and accents do not matter.",
        "Filters: by type, by category (or entries with no category) and by date, from one day, up to another, or between both. <em>Clear filters</em> shows every entry again.",
        "Pages: 10 entries per page; <em>Show ... per page</em> under the list changes it to 25, 50 or 100. Searching, filtering or sorting goes back to page 1.",
        "Searches, filters, sorting and the page stay in the address, so going back from the editor returns to the same list, and the link can be saved.",
        "An Author: sees only their own blog posts, without Delete.",
        "Delete: asks first and cannot be undone. To take an entry off the site for a while, turn it back into a draft instead.",
    ], [
        "Orden: de la fecha más nueva a la más vieja, con imagen, título, resumen, autor, fecha y categorías. Haz clic en el encabezado Entry, Author, Date o Categories para ordenar por esa columna; otro clic invierte el orden.",
        "Búsqueda: encuentra palabras en el título, el resumen, el autor, el tipo y las categorías. No importan las mayúsculas ni los acentos.",
        "Filtros: por tipo, por categoría (o las entradas sin categoría) y por fecha: desde un día, hasta otro, o entre ambos. <em>Clear filters</em> vuelve a mostrar todas las entradas.",
        "Páginas: 10 entradas por página; <em>Show ... per page</em>, debajo de la lista, lo cambia a 25, 50 o 100. Buscar, filtrar u ordenar vuelve a la página 1.",
        "La búsqueda, los filtros, el orden y la página quedan en la dirección, así que al volver desde el editor regresas a la misma lista, y puedes guardar el enlace.",
        "Un Autor: ve solo sus propios posts, sin Delete.",
        "Delete: pide confirmación y no se puede deshacer. Para sacar una entrada del sitio por un tiempo, mejor vuélvela a borrador.",
    ]),

    h2("Drafts and publishing", "Borradores y publicación"),
    p(
        "A new entry starts as a <strong>draft</strong>. It has an address, but only signed-in users can open it, and it shows <strong>[Draft]</strong>. It appears in no listing, search or menu until you publish it with the Published switch in the editor. Drafts are also listed on the dashboard's home, under <em>Entries pending publication</em>.",
        "Una entrada nueva empieza como <strong>borrador</strong>. Tiene dirección, pero solo la pueden abrir los usuarios con sesión iniciada, y muestra <strong>[Draft]</strong>. No aparece en ningún listado, búsqueda ni menú hasta que la publicas con el interruptor Published del editor. Los borradores también se listan en la portada del panel, en <em>Entries pending publication</em>."),

    h2("Changing an entry's type", "Cambiar el tipo de una entrada"),
    p(
        "An Administrator can change the type in the editor's settings panel. The address changes with it - <code>/blog/my-post</code> becomes <code>/news/my-post</code> - but a blog post turned into news keeps working at its old address: visitors and search engines are sent on to the new one.",
        "Un Administrador puede cambiar el tipo en el panel de ajustes del editor. La dirección cambia con él (<code>/blog/mi-post</code> pasa a <code>/news/mi-post</code>), pero un post convertido en noticia sigue funcionando en su dirección vieja: los visitantes y los buscadores son redirigidos a la nueva."),

    h2("The home page", "La portada"),
    p(
        "The home page shows the site's welcome content, then <em>Latest Blog Posts</em> and, once there is news, <em>Latest News</em>. Both are set in <em>Site &gt; General &gt; Home page</em> (Administrators):",
        "La portada muestra el contenido de bienvenida del sitio y después <em>Latest Blog Posts</em> y, cuando hay noticias, <em>Latest News</em>. Las dos se configuran en <em>Site &gt; General &gt; Home page</em> (Administradores):"),
    shot("guide-home-settings",
        "Site > General > Home page: hide either list, and choose the layout.",
        "Site > General > Home page: ocultar cualquiera de las listas y elegir el diseño.", 50),
    ul([
        "Hide latest blog posts / Hide latest news: removes that list from the home page. The blog and the news stay at /blog and /news.",
        "Classic layout: the welcome content, then the two lists, one under the other. The default.",
        "Featured news layout: the newest news item opens the home page - its edition line, title, full summary, categories and picture - then the welcome content, then the latest four posts beside the four news before it.",
    ], [
        "Hide latest blog posts / Hide latest news: quita esa lista de la portada. El blog y las noticias siguen en /blog y /news.",
        "Diseño Classic: el contenido de bienvenida y después las dos listas, una debajo de la otra. Es el diseño por defecto.",
        "Diseño Featured news: la noticia más reciente abre la portada (su línea de edición, título, resumen completo, categorías e imagen), después va el contenido de bienvenida y después los últimos cuatro posts junto a las cuatro noticias anteriores.",
    ]),
    shot("guide-home-featured",
        "The Featured news layout: the edition line, the title, the summary in two columns and the picture.",
        "El diseño Featured news: la línea de edición, el título, el resumen en dos columnas y la imagen."),
    note(
        "Featured news is meant for a site that publishes its news as a periodic digest. Write the digest's summary with care - up to 900 characters, shown whole - and fill in the news item's Edition line (Issue #01, November 16-30). While no news is published, the home page falls back to Classic.",
        "Featured news está pensado para un sitio que publica sus noticias como resumen periódico. Escribe el resumen con cuidado (hasta 900 caracteres, que se muestran completos) y completa la línea Edition de la noticia (Número 01, 16 al 30 de noviembre). Mientras no haya noticias publicadas, la portada vuelve al diseño Classic."),
]});
