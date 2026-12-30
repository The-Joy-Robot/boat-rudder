// User guide - The sixteen block types.
// Replaces the hand-written page that listed fourteen. Every example below is
// a real block of that type, so the page renders exactly what the editor produces.
// Sources: develop_docs/reference/entry-editor.md (Block rendering), rendering.md

docPage({ link: "docs-block-types", blocks: [

    p(
        "An entry is a column of blocks. These are all sixteen, in the order of the editor's + Insert menu. Each example below is a real block of that type, so what you see is exactly what the editor produces - try this page on an old browser to see how each one adapts.",
        "Una entrada es una columna de bloques. Estos son los dieciséis, en el orden del menú + Insert del editor. Cada ejemplo es un bloque real de ese tipo, así que lo que ves es exactamente lo que produce el editor; prueba esta página en un navegador antiguo para ver cómo se adapta cada uno."),
    table([
        ["Block", "For", "In the editor"],
        ["Title", "Headings", "Type it; pick H1 to H6"],
        ["Paragraph", "Running text", "Type it, with bold, italic, links and lists"],
        ["Image", "One picture", "Select photo; size and alignment"],
        ["Gallery", "Several pictures", "+ Add photos; reorder them"],
        ["Byline", "A signature", "Name and date"],
        ["Separator", "A dividing line", "Nothing"],
        ["Link", "A link on its own line", "Text and address"],
        ["List", "Bulleted or numbered items", "One item per line"],
        ["YouTube", "A video", "The video's address"],
        ["Code", "Source code", "Paste it; pick the language"],
        ["Terminal", "Commands", "Paste them; pick the shell"],
        ["Generic HTML", "Anything else", "Raw HTML"],
        ["Table", "Rows and columns", "A grid of cells"],
        ["Social", "A profile link with its icon", "Network and address"],
        ["Related articles", "Previous and next post", "Automatic, or two chosen posts"],
        ["Article index", "A list of chosen posts", "Search and pick up to 20"],
    ], [
        ["Bloque", "Para", "En el editor"],
        ["Title", "Títulos", "Escríbelo; elige H1 a H6"],
        ["Paragraph", "Texto corrido", "Escríbelo, con negrita, cursiva, enlaces y listas"],
        ["Image", "Una imagen", "Select photo; tamaño y alineación"],
        ["Gallery", "Varias imágenes", "+ Add photos; ordénalas"],
        ["Byline", "Una firma", "Nombre y fecha"],
        ["Separator", "Una línea divisoria", "Nada"],
        ["Link", "Un enlace en su propia línea", "Texto y dirección"],
        ["List", "Ítems con viñetas o números", "Un ítem por línea"],
        ["YouTube", "Un video", "La dirección del video"],
        ["Code", "Código fuente", "Pégalo; elige el lenguaje"],
        ["Terminal", "Comandos", "Pégalos; elige el intérprete"],
        ["Generic HTML", "Cualquier otra cosa", "HTML crudo"],
        ["Table", "Filas y columnas", "Una cuadrícula de celdas"],
        ["Social", "Un perfil con su icono", "Red y dirección"],
        ["Related articles", "Post anterior y siguiente", "Automático, o dos posts elegidos"],
        ["Article index", "Una lista de posts elegidos", "Busca y elige hasta 20"],
    ]),

    sep(),
    h2("Title", "Title"),
    p(
        "A heading, level 1 to 6. Use one level 1 per entry - the entry's own title - and levels 2 and 3 for its sections; screen readers and search engines read the levels as the entry's outline. In an empty paragraph, typing <code>## </code> makes a level 2 heading.",
        "Un título, de nivel 1 a 6. Usa un solo nivel 1 por entrada (el título de la entrada) y los niveles 2 y 3 para sus secciones; los lectores de pantalla y los buscadores leen los niveles como el índice de la entrada. En un párrafo vacío, escribir <code>## </code> crea un título de nivel 2."),
    h3("A level 3 heading", "Un título de nivel 3"),

    h2("Paragraph", "Paragraph"),
    p(
        "Running text, with <strong>bold</strong>, <em>italic</em>, " + a("/page/docs-guide", "links") + " and line breaks. It has three styles:",
        "Texto corrido, con <strong>negrita</strong>, <em>cursiva</em>, " + a("/page/docs-guide", "enlaces") + " y saltos de línea. Tiene tres estilos:"),
    lead(
        "Lead: larger, for the one paragraph that opens an article.",
        "Lead: más grande, para el párrafo que abre un artículo."),
    note(
        "Note: smaller and dimmer, for asides and captions.",
        "Note: más chico y tenue, para aclaraciones y pies de imagen."),

    h2("Image", "Image"),
    p(
        "One picture, at 100, 50 or 30 percent of the column, aligned left, center or right - or floated, so the following text wraps around it. Write a caption: it is shown under the picture and is what text browsers and WAP phones get instead.",
        "Una imagen, al 100, 50 o 30 por ciento de la columna, alineada a la izquierda, al centro o a la derecha, o flotante, para que el texto siguiente la rodee. Escribe un pie: se muestra debajo de la imagen y es lo que reciben en su lugar los navegadores de texto y los teléfonos WAP."),
    imageRaw("icon-docs-media", 30, "float-left"),
    p(
        "This paragraph wraps around the picture on its left, which uses <em>Float left</em> at 30 percent. On browsers too old to float pictures, it simply comes after it.",
        "Este párrafo rodea la imagen de su izquierda, que usa <em>Float left</em> al 30 por ciento. En los navegadores demasiado viejos para hacer flotar imágenes, simplemente queda debajo."),
    p(
        "Upload the picture at its normal size: Boat Rudder makes the smaller versions and the GIFs that old browsers need. See " + a("/page/docs-media", "Media library and galleries") + ".",
        "Sube la imagen en su tamaño normal: Boat Rudder genera las versiones chicas y los GIF que necesitan los navegadores antiguos. Ver " + a("/page/docs-media", "Biblioteca de medios y galerías") + "."),

    h2("Gallery", "Gallery"),
    p(
        "Several pictures in a grid; a click opens one large and lets the reader step through them. In the editor, + Add photos picks them from the media library; drag the tiles, or use their arrows, to reorder them. A click on a picture opens the library with it selected, to edit it or put another one in its place.",
        "Varias imágenes en una cuadrícula; un clic abre una en grande y permite recorrerlas. En el editor, + Add photos las elige de la biblioteca de medios; arrastra los mosaicos, o usa sus flechas, para ordenarlas. Un clic en una imagen abre la biblioteca con ella seleccionada, para editarla o poner otra en su lugar."),
    gallery(["guide-epoch-3", "ie5-win95-epoch2", "ie2-win311-epoch1", "cello-win311-epoch0", "neomar-palm-epoch-1"]),
    note(
        "Old browsers get a gallery page with one picture at a time; text browsers and WAP phones, a QR code to open it on a phone.",
        "Los navegadores antiguos reciben una página de galería con una imagen por vez; los de texto y los teléfonos WAP, un código QR para abrirla en el teléfono."),

    h2("Byline", "Byline"),
    p("A signature line - a name and a date - to close an article.",
      "Una línea de firma (un nombre y una fecha) para cerrar un artículo."),
    byline("Boat Rudder", "2026-12-08"),

    h2("Separator", "Separator"),
    p("A horizontal line between sections. It has nothing to fill in. One follows.",
      "Una línea horizontal entre secciones. No tiene nada para completar. Sigue una."),
    sep(),

    h2("Link", "Link"),
    p(
        "A link on a line of its own, drawn as a button-like line. It always opens in a new tab, so for links inside the site prefer a link inside a paragraph.",
        "Un enlace en su propia línea, dibujado como una línea tipo botón. Siempre abre en una pestaña nueva, así que para enlaces dentro del sitio conviene un enlace dentro de un párrafo."),
    linkBlock("https://github.com/jpablotoledom/boat-rudder", "Boat Rudder on GitHub", "Boat Rudder en GitHub"),

    h2("List", "List"),
    p(
        "One item per line, bulleted or numbered. Text before a colon is shown bold, which suits lists of terms:",
        "Un ítem por línea, con viñetas o numerado. El texto antes de los dos puntos se muestra en negrita, lo que viene bien para listas de términos:"),
    ul([
        "Bulleted: in an empty paragraph, type - and a space",
        "Numbered: in an empty paragraph, type 1. and a space",
        "Empty lines: are skipped",
    ], [
        "Con viñetas: en un párrafo vacío, escribe - y un espacio",
        "Numerada: en un párrafo vacío, escribe 1. y un espacio",
        "Líneas vacías: se descartan",
    ]),

    h2("YouTube", "YouTube"),
    p(
        "A video from YouTube: paste its address. Browsers that cannot play it get the block's text, a link and a QR code to watch it on a phone.",
        "Un video de YouTube: pega su dirección. Los navegadores que no pueden reproducirlo reciben el texto del bloque, un enlace y un código QR para verlo en el teléfono."),

    h2("Code", "Code"),
    p(
        "Source code, with its line breaks and highlighting by language - done by the server, so even 1990s browsers show the colors. Pick the language in the context bar.",
        "Código fuente, con sus saltos de línea y resaltado según el lenguaje, hecho por el servidor, así que hasta los navegadores de los noventa muestran los colores. Elige el lenguaje en la barra de contexto."),
    code("#include <stdio.h>\n\nint main(void) {\n    printf(\"Hello, 1991!\\n\");\n    return 0;\n}", "c"),

    h2("Terminal", "Terminal"),
    p(
        "Commands, drawn in a console window: Linux and Unix, MS-DOS or PowerShell. Paste only the commands and each gets its prompt; paste a whole session and the lines starting with a prompt are shown as commands, the rest as their output.",
        "Comandos, dibujados en una ventana de consola: Linux y Unix, MS-DOS o PowerShell. Pega solo los comandos y cada uno recibe su indicador; pega una sesión entera y las líneas que empiezan con un indicador se muestran como comandos y el resto como su salida."),
    terminal("C:\\>dir /w\nC:\\>cd GAMES", "dos"),

    h2("Generic HTML", "Generic HTML"),
    p(
        "Raw HTML, for the rare case no other block covers. It is sent as written, so it is up to you that old browsers can read it; prefer the other blocks. Only an Administrator can add or change one: raw HTML can run scripts. In an Author's entry, one that was already there keeps only its formatting.",
        "HTML crudo, para el caso raro que ningún otro bloque cubre. Se envía tal como está escrito, así que depende de ti que los navegadores antiguos puedan leerlo; prefiere los otros bloques. Solo un Administrador puede agregar o cambiar uno: el HTML crudo puede ejecutar scripts. En una entrada de un Autor, uno que ya estaba conserva solo su formato."),
    generic(
        "<p><strong>Raw HTML.</strong> This line is a Generic HTML block.</p>",
        "<p><strong>HTML crudo.</strong> Esta línea es un bloque Generic HTML.</p>"),

    h2("Table", "Table"),
    p(
        "Rows and columns, edited as a grid of cells; the first row can be a header. Tables work on every epoch, down to text browsers, which draw them with characters. Cells hold plain text: HTML typed in one is shown as written.",
        "Filas y columnas, editadas como una cuadrícula de celdas; la primera fila puede ser un encabezado. Las tablas funcionan en todas las épocas, hasta en los navegadores de texto, que las dibujan con caracteres. Las celdas contienen texto sin formato: el HTML escrito en una se muestra tal cual."),
    table([
        ["Epoch", "Example browser"],
        ["3", "Firefox"],
        ["1", "NCSA Mosaic"],
        ["0", "Lynx"],
    ], [
        ["Época", "Navegador de ejemplo"],
        ["3", "Firefox"],
        ["1", "NCSA Mosaic"],
        ["0", "Lynx"],
    ]),

    h2("Social", "Social"),
    p("A link to a profile - GitHub, a social network, a website - with the network's icon.",
      "Un enlace a un perfil (GitHub, una red social, un sitio web) con el icono de la red."),
    social("github", "https://github.com/jpablotoledom/boat-rudder", "Boat Rudder on GitHub", "Boat Rudder en GitHub"),

    h2("Related articles", "Related articles"),
    p(
        "Two blog posts side by side, as <em>previous</em> and <em>next</em>: chosen automatically from the post's categories, or picked by hand. It is meant for blog posts, so it shows nothing on a page like this one.",
        "Dos posts uno al lado del otro, como <em>anterior</em> y <em>siguiente</em>: elegidos automáticamente según las categorías del post, o a mano. Está pensado para los posts del blog, así que no muestra nada en una página como esta."),

    h2("Article index", "Article index"),
    p(
        "A list of up to 20 blog posts you choose, in your order, each with its picture and summary: a reading list, or the chapters of a series.",
        "Una lista de hasta 20 posts que eliges, en tu orden, cada uno con su imagen y resumen: una lista de lectura, o los capítulos de una serie."),
    entryIndex(["boat-rudder-launch", "estoy-construyendo-un-cms-retrocompatible"]),
]});
