// User guide - The site, as a visitor sees it.
// Sources: develop_docs/reference/rendering.md, comments.md, CHANGELOG.md

docPage({ link: "docs-visitors", blocks: [

    p(
        "Before writing for the site it helps to know what your readers find on it. None of this needs an account.",
        "Antes de escribir para el sitio conviene saber qué encuentran tus lectores. Nada de esto requiere una cuenta."),

    h2("The navigation bar", "La barra de navegación"),
    shot("guide-visitor-navbar",
        "1: the menu. 2: search. 3: the theme selector. 4: the language selector.",
        "1: el menú. 2: la búsqueda. 3: el selector de tema. 4: el selector de idioma."),
    ol([
        "Menu: the links an administrator chose - see " + a("/page/docs-maintainers", "Categories and the menu") + ".",
        "Search: looks through the titles, summaries and text of every published page, post and news item.",
        "Theme: switches the site's look (here, Dark or Light). The choice is remembered.",
        "Language: shows the site in another of its languages. The choice is remembered too, and an untranslated text falls back to English.",
    ], [
        "Menú: los enlaces que eligió un administrador; ver " + a("/page/docs-maintainers", "Categorías y menú") + ".",
        "Búsqueda: busca en los títulos, resúmenes y textos de todas las páginas, posts y noticias publicados.",
        "Tema: cambia el aspecto del sitio (aquí, Dark o Light). La elección se recuerda.",
        "Idioma: muestra el sitio en otro de sus idiomas. La elección también se recuerda, y un texto sin traducir se muestra en inglés.",
    ]),
    note(
        "On old browsers the same options are plain links - [Eng], [Dark] - that open a page with the choices, so they work without JavaScript or cookies.",
        "En los navegadores antiguos, las mismas opciones son enlaces simples ([Eng], [Dark]) que abren una página con las opciones, así funcionan sin JavaScript ni cookies."),

    h2("The home page", "La portada"),
    shot("guide-visitor-home",
        "The home page with the Featured news layout: the theme's banner, then the newest news item.",
        "La portada con el diseño Featured news: el banner del tema y después la noticia más reciente."),
    p(
        "Under the banner the home page shows the site's welcome content and the latest blog posts and news. Which lists appear, and in which layout, is set by an administrator - see " + a("/page/docs-entries", "Pages, blog posts and news") + ".",
        "Debajo del banner, la portada muestra el contenido de bienvenida del sitio y los últimos posts y noticias. Qué listas aparecen, y con qué diseño, lo define un administrador; ver " + a("/page/docs-entries", "Páginas, posts y noticias") + "."),

    h2("Blog, news and everything at once", "Blog, noticias y todo junto"),
    table([
        ["Address", "What is there"],
        ["/blog", "Blog posts, newest first, in pages, with a bar of categories"],
        ["/news", "News items, the same way"],
        ["/blog/category/... and /news/category/...", "Only the posts or news of one category"],
        ["/blog/categories and /news/categories", "Every category a section uses"],
        ["/content", "A search box and the newest five news, posts and pages"],
        ["/search", "Search results"],
    ], [
        ["Dirección", "Qué hay"],
        ["/blog", "Los posts, del más nuevo al más viejo, en páginas, con una barra de categorías"],
        ["/news", "Las noticias, de la misma forma"],
        ["/blog/category/... y /news/category/...", "Solo los posts o noticias de una categoría"],
        ["/blog/categories y /news/categories", "Todas las categorías que usa una sección"],
        ["/content", "Un buscador y las cinco noticias, posts y páginas más recientes"],
        ["/search", "Los resultados de búsqueda"],
    ]),
    shot("guide-visitor-content",
        "The /content page: search box, then the newest news, posts and pages, each with its picture.",
        "La página /content: el buscador y después las noticias, posts y páginas más recientes, cada uno con su imagen.", 50),
    shot("guide-visitor-search",
        "Search results, with the matching words highlighted.",
        "Los resultados de búsqueda, con las palabras encontradas resaltadas.", 50),

    h2("Reading an entry", "Leer una entrada"),
    ul([
        "Header: date, author (unless hidden) and categories, which link to the category's listing.",
        "Galleries: a click on a photo opens it large; old browsers get a page with one photo at a time, and text browsers a QR code to open the gallery on a phone.",
        "Videos: on browsers that cannot play them, a QR code and a link replace the video.",
        "Related articles and article indexes: links to other posts, chosen by the author or picked by category.",
    ], [
        "Cabecera: la fecha, el autor (salvo que esté oculto) y las categorías, que enlazan al listado de cada una.",
        "Galerías: un clic en una foto la abre en grande; los navegadores antiguos reciben una página con una foto por vez, y los de texto un código QR para abrir la galería en el teléfono.",
        "Videos: en los navegadores que no pueden reproducirlos, un código QR y un enlace reemplazan al video.",
        "Artículos relacionados e índices de artículos: enlaces a otros posts, elegidos por el autor o según la categoría.",
    ]),

    h2("Leaving a comment", "Dejar un comentario"),
    p(
        "When an administrator turns comments on, every blog post ends with its approved comments and a form - in every epoch, WAP phones included. Writing one takes four steps:",
        "Cuando un administrador activa los comentarios, cada post termina con los comentarios aprobados y un formulario, en todas las épocas, incluidos los teléfonos WAP. Escribir uno lleva cuatro pasos:"),
    ol([
        "Fill in a name, an email address and the comment. The address is never shown.",
        "Type the characters of the challenge picture (text browsers get them as text art).",
        "Open the link the site emails you, to confirm the address. A browser that already confirmed it skips this step.",
        "Wait for a moderator to approve it; then it appears under the post.",
    ], [
        "Completa un nombre, una dirección de correo y el comentario. La dirección nunca se muestra.",
        "Escribe los caracteres de la imagen de verificación (los navegadores de texto la reciben como dibujo de texto).",
        "Abre el enlace que te manda el sitio por correo, para confirmar la dirección. Un navegador que ya la confirmó se saltea este paso.",
        "Espera a que un moderador lo apruebe; después aparece debajo del post.",
    ]),
    p(
        "How comments are moderated is in " + a("/page/docs-comments", "Comments and moderation") + ".",
        "Cómo se moderan los comentarios está en " + a("/page/docs-comments", "Comentarios y moderación") + "."),
]});
