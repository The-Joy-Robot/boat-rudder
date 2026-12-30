// User guide - The entry editor.
// Source of truth: develop_docs/reference/entry-editor.md

docPage({ link: "docs-entry-editor", blocks: [

    note(
        "Who can use it: Administrators edit every entry; Authors edit only their own blog posts; Observers can open the editor but not save. The editor needs a recent browser (Chrome or Edge 111, Firefox 121, Safari 16.2 or newer).",
        "Quién puede usarlo: los Administradores editan cualquier entrada; los Autores, solo sus propios posts; los Observadores pueden abrir el editor pero no guardar. El editor necesita un navegador reciente (Chrome o Edge 111, Firefox 121, Safari 16.2 o posteriores)."),

    h2("Opening the editor", "Abrir el editor"),
    p(
        "Every entry - page, blog post or news item - is written in the same editor. You reach it from the entries list, in the dashboard's menu under <em>Content &gt; Entries</em>.",
        "Todas las entradas (páginas, posts y noticias) se escriben en el mismo editor. Se llega desde la lista de entradas, en el menú del panel, en <em>Content &gt; Entries</em>."),
    shot("guide-entries-list",
        "The entries list. 1: New entry creates a draft and opens it in the editor. 2: the badge tells pages, blog posts and news apart. 3: Edit opens the editor, View the public page, Delete removes the entry (Administrators only).",
        "La lista de entradas. 1: New entry crea un borrador y lo abre en el editor. 2: la etiqueta distingue páginas, posts y noticias. 3: Edit abre el editor, View la página pública y Delete borra la entrada (solo Administradores)."),
    ul([
        "To edit an entry: press <strong>Edit</strong> on its row.",
        "To write a new one: press <strong>+ New entry</strong>. The entry is created right away as a draft - nobody outside the dashboard sees it until you publish it.",
    ], [
        "Para editar una entrada, presiona <strong>Edit</strong> en su fila.",
        "Para escribir una nueva, presiona <strong>+ New entry</strong>. La entrada se crea en el momento como borrador, y nadie fuera del panel la ve hasta que la publiques.",
    ]),

    h2("The four areas of the editor", "Las cuatro zonas del editor"),
    shot("guide-editor-overview",
        "The editor, showing a published news item. 1: top bar. 2: context bar. 3: the sheet, where you write. 4: the settings panel.",
        "El editor, con una noticia publicada. 1: barra superior. 2: barra de contexto. 3: la hoja, donde escribes. 4: el panel de ajustes."),
    ol([
        "Top bar: saving, publishing, language and the settings button. It stays fixed at the top.",
        "Context bar: the tools of the block you are editing - they change with each block.",
        "Sheet: the entry itself, drawn as it will look on the site, so writing looks like reading.",
        "Settings panel: the entry's address, type, categories and header (cover picture, date, title and summary).",
    ], [
        "Barra superior: guardar, publicar, idioma y el botón de ajustes. Queda fija arriba.",
        "Barra de contexto: las herramientas del bloque que estás editando; cambian con cada bloque.",
        "Hoja: la entrada en sí, dibujada como se verá en el sitio, así escribir se parece a leer.",
        "Panel de ajustes: la dirección de la entrada, su tipo, categorías y cabecera (imagen de portada, fecha, título y resumen).",
    ]),

    h2("The top bar", "La barra superior"),
    shot("guide-editor-topbar",
        "The top bar's controls, numbered as in the list below.",
        "Los controles de la barra superior, numerados como en la lista de abajo."),
    ol([
        "Entries: back to the list of entries. If something is not saved, the browser asks before leaving.",
        "View post: opens the public page in a new tab - drafts too, because you are signed in.",
        "Save all: saves the settings, the header and every block at once. The status beside it says <em>Saved</em> or why it could not save.",
        "Manual / Auto: with Auto, the editor saves by itself three seconds after you stop typing.",
        "Published / Draft: publishes the entry or takes it back to draft. The change is stored with the next save.",
        "Theme: switches between the site's themes, here and on the site. Unsaved work is saved first.",
        "Languages: one tab per site language. Each tab shows that language's text in every block and in the header.",
        "Settings: shows or hides the settings panel.",
    ], [
        "Entries: vuelve al listado de entradas. Si hay algo sin guardar, el navegador pregunta antes de salir.",
        "View post: abre la página pública en otra pestaña, incluso si es un borrador, porque tienes la sesión iniciada.",
        "Save all: guarda los ajustes, la cabecera y todos los bloques a la vez. El estado al lado dice <em>Saved</em> o por qué no pudo guardar.",
        "Manual / Auto: en Auto, el editor guarda solo tres segundos después de que dejas de escribir.",
        "Published / Draft: publica la entrada o la vuelve a borrador. El cambio se guarda con el siguiente guardado.",
        "Theme: cambia entre los temas del sitio, aquí y en el sitio. Lo que no está guardado se guarda antes.",
        "Idiomas: una pestaña por idioma del sitio. Cada pestaña muestra el texto de ese idioma en todos los bloques y en la cabecera.",
        "Settings: muestra u oculta el panel de ajustes.",
    ]),
    note(
        "When the site has more than one language and a translator is set up, a Translate button also appears here - see " + a("/page/docs-translation", "Languages and translation") + ". On screens narrower than 1280px the secondary buttons show only their icon.",
        "Si el sitio tiene más de un idioma y hay un traductor configurado, aquí aparece también un botón Translate; ver " + a("/page/docs-translation", "Idiomas y traducción") + ". En pantallas de menos de 1280px los botones secundarios muestran solo su icono."),

    h2("Writing on the sheet", "Escribir en la hoja"),
    p(
        "An entry is a column of <strong>blocks</strong>: a heading, a paragraph, a picture, a list, a code sample... Paragraphs and headings are always ready to type in: click and write. Every other block shows how it will look until you click it; then it opens, with an outline, and its tools move to the context bar.",
        "Una entrada es una columna de <strong>bloques</strong>: un título, un párrafo, una imagen, una lista, un ejemplo de código... Los párrafos y los títulos están siempre listos para escribir: haces clic y escribes. Los demás bloques muestran cómo se verán hasta que haces clic; ahí se abren, con un borde, y sus herramientas pasan a la barra de contexto."),
    shot("guide-editor-paragraph",
        "Editing a paragraph. 1: the block type - turn a paragraph into a heading or a list without retyping it. 2: formatting: bold, italic, underline, strikethrough, link, alignment, lists, quote, code, undo, redo and the HTML source. 3: the block's actions.",
        "Editando un párrafo. 1: el tipo de bloque, para convertir un párrafo en título o lista sin volver a escribirlo. 2: formato: negrita, cursiva, subrayado, tachado, enlace, alineación, listas, cita, código, deshacer, rehacer y el HTML. 3: las acciones del bloque."),
    p(
        "The actions on the right of the context bar work on the open block:",
        "Las acciones a la derecha de la barra de contexto actúan sobre el bloque abierto:"),
    ul([
        "Split: cuts the paragraph in two where the cursor is.",
        "Merge: joins the paragraph to the one above.",
        "Up and down arrows: move the block one place.",
        "Gear (Advanced): shows the block's raw fields, for the rare case you need them.",
        "Trash: deletes the block. There is no undo, so the editor never deletes a block from the keyboard.",
    ], [
        "Split: corta el párrafo en dos donde está el cursor.",
        "Merge: une el párrafo con el de arriba.",
        "Flechas arriba y abajo: mueven el bloque un lugar.",
        "Engranaje (Advanced): muestra los campos internos del bloque, para el caso raro en que los necesites.",
        "Papelera: borra el bloque. No se puede deshacer, por eso el editor nunca borra un bloque desde el teclado.",
    ]),
    p(
        "To reorder blocks you can also drag them: hover a block and grab the handle that appears in the left margin.",
        "Para reordenar bloques también puedes arrastrarlos: pasa el mouse sobre un bloque y toma el asa que aparece en el margen izquierdo."),

    h3("Adding blocks", "Agregar bloques"),
    p("There are four ways to add a block; use whichever is quickest for you:",
      "Hay cuatro formas de agregar un bloque; usa la que te resulte más rápida:"),
    ol([
        "+ Insert, in the context bar: adds the block after the one that is open.",
        "+ Add block, at the end of the sheet: adds it at the end.",
        "The / menu: in an empty paragraph type <code>/</code> and the block list opens; keep typing to filter it (<code>/ima</code> finds Image and Gallery) and press Enter.",
        "Markdown shortcuts: in an empty paragraph type <code>#</code>, <code>##</code> or <code>###</code> and a space for a heading, <code>-</code> and a space for a bulleted list, <code>1.</code> and a space for a numbered list, three backticks for code, or <code>---</code> for a separator.",
    ], [
        "+ Insert, en la barra de contexto: agrega el bloque después del que está abierto.",
        "+ Add block, al final de la hoja: lo agrega al final.",
        "El menú /: en un párrafo vacío escribe <code>/</code> y se abre la lista de bloques; sigue escribiendo para filtrarla (<code>/ima</code> encuentra Image y Gallery) y presiona Enter.",
        "Atajos de Markdown: en un párrafo vacío escribe <code>#</code>, <code>##</code> o <code>###</code> y un espacio para un título, <code>-</code> y un espacio para una lista con viñetas, <code>1.</code> y un espacio para una lista numerada, tres comillas invertidas para código o <code>---</code> para un separador.",
    ]),
    shot("guide-editor-insert-menu",
        "The block menu that + Insert opens: all sixteen block types.",
        "El menú de bloques que abre + Insert: los dieciséis tipos de bloque."),
    p(
        "What each block is for, and how it looks on old browsers, is in " + a("/page/docs-block-types", "The sixteen block types") + ".",
        "Para qué sirve cada bloque y cómo se ve en los navegadores antiguos está en " + a("/page/docs-block-types", "Los dieciséis tipos de bloque") + "."),

    h3("Pictures", "Imágenes"),
    shot("guide-editor-block-open",
        "An open image block. 1: the block, with its caption below the picture. 2: its tools - Select photo, Size and Alignment. 3: the block's actions.",
        "Un bloque de imagen abierto. 1: el bloque, con el pie debajo de la imagen. 2: sus herramientas: Select photo, Size y Alignment. 3: las acciones del bloque."),
    ul([
        "Select photo: opens the media library to pick or upload one.",
        "A click on the picture: opens the media library with that picture selected, to change it with Edit image or pick another one.",
        "Size: 100, 50 or 30 percent of the column.",
        "Alignment: left, center or right - or Float left / Float right, so the text that follows wraps around the picture.",
        "Caption / alt text: shown under the picture, and read aloud to people who cannot see it.",
    ], [
        "Select photo: abre la biblioteca de medios para elegir o subir una.",
        "Un clic en la imagen: abre la biblioteca de medios con esa imagen seleccionada, para modificarla con Edit image o elegir otra.",
        "Size: 100, 50 o 30 por ciento de la columna.",
        "Alignment: izquierda, centro o derecha, o Float left / Float right para que el texto siguiente rodee la imagen.",
        "Caption / alt text: se muestra debajo de la imagen y lo leen en voz alta los lectores de pantalla.",
    ]),
    note(
        "Upload pictures at their normal size: Boat Rudder makes the smaller versions and the GIFs old browsers need by itself. Each language can have its own picture; a language left without one shows the English picture.",
        "Sube las imágenes en su tamaño normal: Boat Rudder genera solo las versiones chicas y los GIF que necesitan los navegadores antiguos. Cada idioma puede tener su propia imagen; un idioma sin imagen muestra la del inglés."),

    h3("Keyboard", "Teclado"),
    table([
        ["Where", "Key", "What happens"],
        ["Paragraph", "Enter", "A new line inside the same paragraph"],
        ["Start of a paragraph", "Backspace", "Joins it to the paragraph above"],
        ["Heading", "Enter", "Starts a paragraph below"],
        ["Code, terminal or list", "Ctrl+Enter", "Starts a paragraph below"],
        ["First or last line", "Up / Down arrow", "Moves to the previous or next block"],
        ["Open block", "Escape", "Closes it"],
    ], [
        ["Dónde", "Tecla", "Qué pasa"],
        ["Párrafo", "Enter", "Una línea nueva dentro del mismo párrafo"],
        ["Inicio de un párrafo", "Retroceso", "Lo une al párrafo de arriba"],
        ["Título", "Enter", "Empieza un párrafo debajo"],
        ["Código, terminal o lista", "Ctrl+Enter", "Empieza un párrafo debajo"],
        ["Primera o última línea", "Flecha arriba / abajo", "Pasa al bloque anterior o siguiente"],
        ["Bloque abierto", "Escape", "Lo cierra"],
    ]),

    h2("The settings panel", "El panel de ajustes"),
    shot("guide-editor-settings",
        "The settings panel. 1: entry settings - address, type and categories. 2: cover picture. 3: date. 4: title, summary and, for news, the edition line.",
        "El panel de ajustes. 1: ajustes de la entrada: dirección, tipo y categorías. 2: imagen de portada. 3: fecha. 4: título, resumen y, en las noticias, la línea de edición.",
        30),
    ul([
        "URL slug: the last part of the entry's address - <code>my-first-post</code> becomes <code>/blog/my-first-post</code>. Lowercase letters, numbers and dashes.",
        "Type: Page, Blog or News. Pages live at /page/..., posts at /blog/..., news at /news/.... Authors always write blog posts.",
        "Categories: hold Ctrl (Cmd on a Mac) to pick more than one. Posts and news are listed by category on the site.",
        "Cover image: the picture shown in listings, on the home page and when the entry is shared.",
        "Date: the date the entry shows; listings are sorted by it.",
        "Author: who created the entry. An Administrator can pick another Administrator or Author; a blog post then belongs to the new author, who can edit it, and the previous one no longer can. <em>Hide author on the public page</em> leaves the name out.",
        "Close comments (blog posts): removes the comment form from this post; the comments already approved stay.",
        "Title and summary: one pair per language - switch with the language tabs. The summary is what listings and search show under the title.",
        "Edition (news only, optional): a line such as <em>Issue #01 - November 16-30</em>, shown above the title when the home page features this news. A counter shows how long the summary is.",
    ], [
        "URL slug: la última parte de la dirección de la entrada; <code>mi-primer-post</code> queda como <code>/blog/mi-primer-post</code>. Minúsculas, números y guiones.",
        "Type: Page, Blog o News. Las páginas viven en /page/..., los posts en /blog/... y las noticias en /news/.... Los Autores siempre escriben posts.",
        "Categories: mantén Ctrl (Cmd en Mac) para elegir más de una. En el sitio, los posts y las noticias se listan por categoría.",
        "Cover image: la imagen que se muestra en los listados, en la portada y cuando se comparte la entrada.",
        "Date: la fecha que muestra la entrada; los listados se ordenan por ella.",
        "Author: quien creó la entrada. Un Administrator puede elegir a otro Administrator o Author; un post del blog pasa entonces a ser del nuevo autor, que puede editarlo, y el anterior ya no. <em>Hide author on the public page</em> oculta el nombre.",
        "Close comments (posts): quita el formulario de comentarios de este post; los comentarios ya aprobados se mantienen.",
        "Title y summary: un par por idioma, que se cambia con las pestañas de idioma. El resumen es lo que muestran los listados y la búsqueda debajo del título.",
        "Edition (solo noticias, opcional): una línea como <em>Número 01 - 16 al 30 de noviembre</em>, que aparece sobre el título cuando la portada destaca esta noticia. Un contador muestra el largo del resumen.",
    ]),

    h2("Saving and publishing", "Guardar y publicar"),
    ol([
        "Write the entry and fill in the settings panel: at least the title, in every language the site uses.",
        "Press Save all, or switch to Auto and let the editor save for you.",
        "Press View post to check it on the site.",
        "Turn the switch to Published and save. The entry now appears in its listing, on the home page and in search.",
    ], [
        "Escribe la entrada y completa el panel de ajustes: como mínimo el título, en todos los idiomas del sitio.",
        "Presiona Save all, o pasa a Auto y deja que el editor guarde por ti.",
        "Presiona View post para revisarla en el sitio.",
        "Pasa el interruptor a Published y guarda. La entrada ya aparece en su listado, en la portada y en la búsqueda.",
    ]),
    p(
        "A draft is still reachable at its address, but only for signed-in users, and it is marked <strong>[Draft]</strong>. Unpublished entries are listed on the dashboard's home page under <em>Entries pending publication</em>.",
        "Un borrador sigue estando en su dirección, pero solo para usuarios con sesión iniciada, y aparece marcado como <strong>[Draft]</strong>. Las entradas sin publicar se listan en la portada del panel, en <em>Entries pending publication</em>."),

    h3("If your session ends while you write", "Si la sesión se cierra mientras escribes"),
    p(
        "A session lasts 24 hours by default and does not renew while you write. The editor checks it every few minutes; if it has ended, a notice appears under the context bar. Your text is still on the page: sign in again in a new tab, come back and press <strong>Save again</strong>. Nothing is lost as long as you do not close the editor's tab.",
        "Una sesión dura 24 horas por defecto y no se renueva mientras escribes. El editor la revisa cada pocos minutos; si se cerró, aparece un aviso debajo de la barra de contexto. Tu texto sigue en la página: inicia sesión de nuevo en otra pestaña, vuelve y presiona <strong>Save again</strong>. No se pierde nada mientras no cierres la pestaña del editor."),
]});
