// Developer guide - QR codes, short links and code highlighting.
// Sources: develop_docs/reference/qr-and-short-links.md, code-highlighting.md, rendering.md (Terminal block)

docPage({ link: "docs-retro-features", blocks: [

    p(
        "Some content has no equivalent on an old browser: a 1995 computer cannot play a YouTube video, and a text browser shows no pictures. Instead of leaving a hole, Boat Rudder hands the reader something that works - usually a QR code to scan with the phone sitting next to the old machine.",
        "Hay contenido sin equivalente en un navegador antiguo: una computadora de 1995 no puede reproducir un video de YouTube, y un navegador de texto no muestra imágenes. En lugar de dejar un hueco, Boat Rudder le da al lector algo que funciona: normalmente un código QR para escanear con el teléfono que está al lado de la máquina antigua."),

    h2("Where QR codes appear", "Dónde aparecen los códigos QR"),
    table([
        ["Content", "WAP", "Epoch 0", "Epochs 1-2", "Epoch 3"],
        ["YouTube block", "WBMP of youtu.be/<id>", "[View video QR], a link to /youtube-qr/<id>", "GIF of youtu.be/<id>", "iframe"],
        ["Image block", "[View image QR], a link to /image-qr/<code>", "The same", "The picture", "The picture"],
        ["/gallery/<id> page", "WBMP of /qr/<code>", "A text QR of /qr/<code>", "Paged viewer", "Grid and lightbox"],
    ], [
        ["Contenido", "WAP", "Época 0", "Épocas 1-2", "Época 3"],
        ["Bloque YouTube", "WBMP de youtu.be/<id>", "[View video QR], a link to /youtube-qr/<id>", "GIF de youtu.be/<id>", "iframe"],
        ["Bloque de imagen", "[View image QR], enlace a /image-qr/<código>", "Lo mismo", "La imagen", "La imagen"],
        ["Página /gallery/<id>", "WBMP de /qr/<código>", "Un QR de texto de /qr/<código>", "Visor paginado", "Cuadrícula y lightbox"],
    ]),
    p(
        "<code>/youtube-qr/&lt;id&gt;</code> and <code>/image-qr/&lt;code&gt;</code> are pages of their own, always rendered as epoch 0, so the QR is the only thing on screen - inside an article, a paging text browser could split it across two screens and make it unscannable. Each carries a <em>Back to &lt;entry&gt;</em> link.",
        "<code>/youtube-qr/&lt;id&gt;</code> e <code>/image-qr/&lt;código&gt;</code> son páginas propias, siempre renderizadas como época 0, para que el QR sea lo único en pantalla: dentro de un artículo, un navegador de texto que pagina podría partirlo en dos pantallas y dejarlo inescaneable. Cada una lleva un enlace <em>Back to &lt;entrada&gt;</em>."),

    h3("A QR made of text", "Un QR hecho de texto"),
    p(
        "Epoch 0 draws the code with characters. In a UTF-8 terminal, <code>generate_qr_halfblock_text()</code> packs two QR rows into one text row with the half blocks, so the code comes out square despite tall terminal cells. For Cello, the Line Mode Browser and HTTP/0.9 clients, <code>generate_qr_asciiblock_text()</code> uses Latin-1 characters that are block glyphs in the CP437 Terminal font. The choice follows the real browser, not the rendered epoch.",
        "La época 0 dibuja el código con caracteres. En una terminal UTF-8, <code>generate_qr_halfblock_text()</code> mete dos filas del QR en una fila de texto con medios bloques, así el código sale cuadrado pese a las celdas altas de la terminal. Para Cello, el Line Mode Browser y los clientes HTTP/0.9, <code>generate_qr_asciiblock_text()</code> usa caracteres Latin-1 que son bloques en la fuente Terminal de CP437. La elección sigue al navegador real, no a la época renderizada."),
    terminal("lynx 'http://localhost:8080/gallery/<id>'"),

    h2("Short links", "Enlaces cortos"),
    p(
        "A QR grows with the text it encodes. A gallery URL with its domain easily passes 60 characters, which made codes too wide for a Cello window - cutting off the corner markers a scanner locks on to. So most codes encode <code>/qr/&lt;code&gt;</code>: a 7-character base62 code that answers a 302 to the real path.",
        "Un QR crece con el texto que codifica. La URL de una galería con su dominio supera fácilmente los 60 caracteres, lo que hacía códigos demasiado anchos para una ventana de Cello y cortaba las marcas de las esquinas que usa un lector para fijarse. Por eso la mayoría de los códigos codifican <code>/qr/&lt;código&gt;</code>: un código base62 de 7 caracteres que responde con un 302 hacia la ruta real."),
    table([
        ["Function (src/db/short_links.c)", "Does"],
        ["short_link_get_or_create(target)", "The existing code for that path, or a new random one; idempotent, retries on a collision"],
        ["short_link_resolve(code)", "The target path, or NULL"],
    ], [
        ["Función (src/db/short_links.c)", "Hace"],
        ["short_link_get_or_create(destino)", "El código existente para esa ruta, o uno aleatorio nuevo; idempotente, reintenta ante una colisión"],
        ["short_link_resolve(código)", "La ruta de destino, o NULL"],
    ]),
    ul([
        "public_url: the base of the absolute URL inside a code. Set it when old machines browse a LAN address but the phone scanning the code is on the internet.",
        "YouTube: not shortened - youtu.be/<id> is short already.",
        "Without MongoDB: a gallery encodes its full URL; an image block leaves its QR link out.",
        "Cache: QR images are written to html/content/qr/ through a temporary file and rename(), with a fresh LZW table per call - connection threads render at the same time.",
        "The GIF and WBMP writers are plain C; libqrencode only computes the matrix.",
    ], [
        "public_url: la base de la URL absoluta dentro de un código. Configúrala cuando las máquinas antiguas navegan una dirección de la red local pero el teléfono que escanea está en internet.",
        "YouTube: no se acorta; youtu.be/<id> ya es corto.",
        "Sin MongoDB: una galería codifica su URL completa; un bloque de imagen omite su enlace QR.",
        "Caché: las imágenes QR se escriben en html/content/qr/ con un archivo temporal y rename(), con una tabla LZW nueva por llamada: los hilos de conexión renderizan al mismo tiempo.",
        "Los escritores de GIF y WBMP son C puro; libqrencode solo calcula la matriz.",
    ]),

    h2("Code highlighting on the server", "Resaltado de código en el servidor"),
    p(
        "A 1997 browser cannot run a highlighting script, so <code>code-text</code> blocks are highlighted before they leave the server (<code>src/utils/code_highlight.c</code>) - in whatever form each epoch can draw:",
        "Un navegador de 1997 no puede ejecutar un script de resaltado, así que los bloques <code>code-text</code> se resaltan antes de salir del servidor (<code>src/utils/code_highlight.c</code>), en la forma que cada época puede dibujar:"),
    table([
        ["Epoch", "Function", "Output"],
        ["3", "code_highlight_html()", "One span per line, classed token spans, colors from --br-color-code-*, line numbers from a CSS counter"],
        ["2", "code_highlight_html_fonts()", "font color from the theme palette, numbered lines in pre"],
        ["1", "the same, lines ending in <br>", "Mosaic collapses pre newlines and ignores font color - it shows plain numbered text"],
        ["0", "the same, no color", "Escaped text with line numbers"],
        ["-1", "expand_newlines()", "No highlighting; WML has no pre"],
    ], [
        ["Época", "Función", "Salida"],
        ["3", "code_highlight_html()", "Un span por línea, spans de tokens con clase, colores de --br-color-code-*, números de línea con un contador CSS"],
        ["2", "code_highlight_html_fonts()", "font color de la paleta del tema, líneas numeradas en pre"],
        ["1", "lo mismo, con líneas que terminan en <br>", "Mosaic colapsa los saltos de pre e ignora font color: muestra texto numerado sin color"],
        ["0", "lo mismo, sin color", "Texto escapado con números de línea"],
        ["-1", "expand_newlines()", "Sin resaltado; WML no tiene pre"],
    ]),
    p(
        "Twenty-two languages plus plain text, from C, Python and SQL to 6502 assembly, BASIC, Pascal and DOS batch. Nine theme colors cover every token kind (keyword, string, comment, number, variable, tag...), defaulting to Turbo C's palette on navy. On epochs 0-2 the line numbers are part of the text, so a <em>Hide line numbers</em> link reloads the page with <code>?code_lines=off</code> and jumps back to the block.",
        "Veintidós lenguajes más texto plano, de C, Python y SQL a ensamblador 6502, BASIC, Pascal y batch de DOS. Nueve colores del tema cubren todos los tipos de token (palabra clave, cadena, comentario, número, variable, etiqueta...), con la paleta de Turbo C sobre azul marino por defecto. En las épocas 0-2 los números de línea son parte del texto, así que un enlace <em>Hide line numbers</em> recarga la página con <code>?code_lines=off</code> y vuelve al bloque."),
    code(
        "/* Adding a language */\n" +
        "static const char *KW_MYLANG[] = { \"begin\", \"end\", NULL };\n" +
        "/* 1. a LangDef in LANGS[] in code_highlight.c: key, display name, flags\n" +
        "      (comments, quotes, nocase, c_preproc, dollar_vars...)\n" +
        " * 2. an <option> in the editor's code-text_epoch3.html\n" +
        " * 3. a line in tests/code_highlight_test.c                  */", "c"),

    h2("The terminal block", "El bloque terminal"),
    p(
        "A pasted shell session drawn as a console window - Terminal, MS-DOS or PowerShell. A line that starts with the shell's prompt is a command, every other line its output; a block with no prompt at all is a list of commands, each given the shell's prompt. Options, values, variables and operators get their own colors, on epochs 1 to 3.",
        "Una sesión de shell pegada, dibujada como una ventana de consola: Terminal, MS-DOS o PowerShell. Una línea que empieza con el prompt del shell es un comando, y toda otra línea es su salida; un bloque sin ningún prompt es una lista de comandos, y cada uno recibe el prompt del shell. Las opciones, los valores, las variables y los operadores tienen colores propios, en las épocas 1 a 3."),
    terminal(
        "dir /w\n" +
        "copy C:\\AUTOEXEC.BAT A:\\ /v", "dos"),
    p(
        "On epoch 3 the prompt cannot be selected and <em>Copy</em> copies the commands alone. Everything is HTML-escaped on every epoch - a DOS prompt is full of &gt;.",
        "En la época 3 el prompt no se puede seleccionar y <em>Copy</em> copia solo los comandos. Todo se escapa como HTML en todas las épocas: un prompt de DOS está lleno de &gt;."),
]});
