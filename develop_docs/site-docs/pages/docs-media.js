// User guide - Media library and galleries.
// Sources: develop_docs/reference/media-admin.md

docPage({ link: "docs-media", blocks: [

    p(
        "Every picture the site shows lives in the <strong>media library</strong>: <em>Content &gt; Media library</em>. The editor opens the same library when you pick a picture for a block or a cover.",
        "Todas las imágenes que muestra el sitio viven en la <strong>biblioteca de medios</strong>: <em>Content &gt; Media library</em>. El editor abre la misma biblioteca cuando eliges una imagen para un bloque o una portada."),
    shot("guide-media-library",
        "The media library. 1: your folders. 2: drop pictures here, or browse your computer. 3: actions on the selected pictures. 4: the search box. 5: the pictures of the open folder.",
        "La biblioteca de medios. 1: tus carpetas. 2: suelta imágenes aquí, o búscalas en tu computadora. 3: acciones sobre las imágenes elegidas. 4: el buscador. 5: las imágenes de la carpeta abierta."),

    h2("Folders", "Carpetas"),
    p("Folders are listed from the newest, at the top, to the oldest.",
      "Las carpetas se listan de la más reciente, arriba, a la más antigua."),
    ul([
        "+ New: creates a folder. Names use letters, numbers, dashes and underscores, 3 to 60 characters.",
        "Rename: renames the selected folder.",
        "Delete: deletes the selected folder - only once it is empty.",
        "Who sees what: an Author sees and manages only their own folders; an Administrator sees everyone's, marked with their owner.",
    ], [
        "+ New: crea una carpeta. Los nombres usan letras, números, guiones y guiones bajos, de 3 a 60 caracteres.",
        "Rename: cambia el nombre de la carpeta elegida.",
        "Delete: borra la carpeta elegida, solo si está vacía.",
        "Quién ve qué: un Autor ve y administra solo sus carpetas; un Administrador ve las de todos, marcadas con su dueño.",
    ]),

    h2("Searching", "Buscar"),
    p(
        "Type in the <em>Search all images...</em> box to find pictures by their name or their folder's, in all the folders you can see. With several words, in any order, it shows the pictures that match them all. Each result says which folder it is in. Empty the box, or press Escape, to go back to the folder you were in.",
        "Escribe en el cuadro <em>Search all images...</em> para encontrar imágenes por su nombre o el de su carpeta, en todas las carpetas que puedes ver. Con varias palabras, en cualquier orden, muestra las imágenes que coinciden con todas. Cada resultado indica en qué carpeta está. Vacía el cuadro, o presiona Escape, para volver a la carpeta en la que estabas."),

    h2("Uploading", "Subir imágenes"),
    ol([
        "Open the folder the pictures belong in.",
        "Drag the files onto the drop area, or click <em>browse from your computer</em>. Several at once is fine; each shows its own progress.",
        "Wait for them to appear in the grid: Boat Rudder prepares each one before showing it.",
    ], [
        "Abre la carpeta donde van las imágenes.",
        "Arrastra los archivos al área de carga, o haz clic en <em>browse from your computer</em>. Puedes subir varios a la vez; cada uno muestra su progreso.",
        "Espera a que aparezcan en la cuadrícula: Boat Rudder prepara cada una antes de mostrarla.",
    ]),
    p(
        "JPEG, PNG, GIF and WebP pictures are accepted. Upload them at their normal size: from each one Boat Rudder makes the five versions the site needs, and discards the original.",
        "Se aceptan imágenes JPEG, PNG, GIF y WebP. Súbelas en su tamaño normal: de cada una, Boat Rudder genera las cinco versiones que necesita el sitio y descarta el original."),
    table([
        ["Version", "Size", "Used by"],
        ["full", "the original", "The large view, when a reader opens a picture"],
        ["half", "up to 1024 px", "Entries on modern browsers and Netscape 4"],
        ["small", "up to 300 px", "Thumbnails, listings, the library itself"],
        ["medium", "up to 600 px, GIF", "Browsers of the late nineties"],
        ["micro", "up to 180 px, GIF", "NCSA Mosaic and the first browsers"],
    ], [
        ["Versión", "Tamaño", "La usa"],
        ["full", "el original", "La vista grande, cuando un lector abre una imagen"],
        ["half", "hasta 1024 px", "Las entradas en navegadores modernos y en Netscape 4"],
        ["small", "hasta 300 px", "Las miniaturas, los listados y la propia biblioteca"],
        ["medium", "hasta 600 px, GIF", "Los navegadores de fines de los noventa"],
        ["micro", "hasta 180 px, GIF", "NCSA Mosaic y los primeros navegadores"],
    ]),
    note(
        "Photos are stored as JPEG; drawings and screenshots with few colors, as GIF. You never pick a version: each page asks for the one its reader's browser can show.",
        "Las fotos se guardan como JPEG; los dibujos y capturas con pocos colores, como GIF. Nunca eliges una versión: cada página pide la que puede mostrar el navegador de su lector."),

    h2("Working with the pictures", "Trabajar con las imágenes"),
    p("Check one or more pictures, then:", "Marca una o más imágenes y después:"),
    ul([
        "Copy URL: copies their addresses, to paste a picture into a theme's banner or footer.",
        "Edit image: opens the image editor, with one picture checked.",
        "Move to...: moves them to another folder. Entries that use them keep working only if you update them, so move pictures before using them.",
        "Delete selected: deletes them and all their versions, after asking. An entry that used one shows nothing in its place.",
    ], [
        "Copy URL: copia sus direcciones, para pegar una imagen en el banner o el pie de un tema.",
        "Edit image: abre el editor de imágenes, con una sola imagen marcada.",
        "Move to...: las mueve a otra carpeta. Las entradas que las usan siguen funcionando solo si las actualizas, así que mueve las imágenes antes de usarlas.",
        "Delete selected: las borra con todas sus versiones, previa confirmación. Una entrada que usaba una no muestra nada en su lugar.",
    ]),
    p(
        "A click on a picture (not on its checkbox) opens it large; the arrows step through the folder. When the editor opened the library, the large view also has a button that uses the picture on screen and closes both windows: <strong>Use this image</strong> for an image block or a cover, <strong>Add and use selected</strong> for a gallery, which adds it to the pictures already checked.",
        "Un clic en una imagen (no en su casilla) la abre en grande; las flechas recorren la carpeta. Cuando el editor abrió la biblioteca, la vista grande tiene además un botón que usa la imagen en pantalla y cierra ambas ventanas: <strong>Use this image</strong> para un bloque de imagen o una portada, <strong>Add and use selected</strong> para una galería, que la suma a las imágenes ya marcadas."),

    h2("Editing a picture", "Editar una imagen"),
    p("Check one picture and press <strong>Edit image</strong>.",
      "Marca una imagen y presiona <strong>Edit image</strong>."),
    shot("guide-image-editor-open",
        "1: the checked picture. 2: Edit image, which is available with only one picture checked.",
        "1: la imagen marcada. 2: Edit image, disponible con una sola imagen marcada."),
    shot("guide-image-editor",
        "The image editor, about to crop. 1: the tools. 2: the options of the chosen tool. 3: the part to keep; drag its edges to adjust it. 4: undo and redo. 5: save a copy. 6: replace the original.",
        "El editor de imágenes, a punto de recortar. 1: las herramientas. 2: las opciones de la herramienta elegida. 3: la parte que se conserva; arrastra sus bordes para ajustarla. 4: deshacer y rehacer. 5: guardar una copia. 6: reemplazar el original."),
    p("The tools:", "Las herramientas:"),
    table([
        ["Tool", "What it does"],
        ["Crop", "Drag over the part to keep, adjust it, and press Enter. It can keep a proportion or take exact pixels."],
        ["Blur", "Drag over each area to hide, with a blur or a solid color."],
        ["Pencil", "Draws in any color and size. Hold Shift for a straight line."],
        ["Highlighter", "Marks over the picture; what is under it stays readable."],
        ["Text", "Click where it goes and type. Choose the font, size and color, or put a background behind it; drag it to move it, and click outside to finish. Click a finished text to change it."],
        ["Rotate", "Turns the picture, or mirrors it."],
        ["Color", "Brightness, contrast and saturation."],
        ["Background", "Removes the background and fills it with a color. An Administrator turns it on in Settings, Background removal."],
    ], [
        ["Herramienta", "Qué hace"],
        ["Crop", "Recorta: arrastra sobre la parte que quieres conservar, ajústala y presiona Enter. Puede mantener una proporción o usar píxeles exactos."],
        ["Blur", "Oculta: arrastra sobre cada zona, con un difuminado o un color sólido."],
        ["Pencil", "Dibuja con el color y el tamaño que elijas. Mantén Shift para una línea recta."],
        ["Highlighter", "Remarca sobre la imagen; lo que hay debajo se sigue leyendo."],
        ["Text", "Haz clic donde va el texto y escribe. Elige la fuente, el tamaño y el color, o ponle un fondo; arrástralo para moverlo y haz clic fuera para terminar. Haz clic en un texto ya puesto para cambiarlo."],
        ["Rotate", "Gira la imagen o la refleja."],
        ["Color", "Brillo, contraste y saturación."],
        ["Background", "Quita el fondo y lo rellena con un color. Un Administrador lo activa en Settings, Background removal."],
    ]),
    shot("guide-image-editor-draw",
        "Highlighter over the page's menu, and Pencil around the boat.",
        "Highlighter sobre el menú de la página y Pencil alrededor del barco."),
    shot("guide-image-editor-text",
        "Text, in bold and with a white background, still open to edit or move.",
        "Text, en negrita y con fondo blanco, todavía abierto para editarlo o moverlo."),
    p("<strong>Replace original</strong> changes the picture everywhere it is used, and can't be undone. <strong>Save a copy</strong> adds a new picture to the same folder.",
      "<strong>Replace original</strong> cambia la imagen en todos los lugares donde se usa, y no se puede deshacer. <strong>Save a copy</strong> agrega una imagen nueva a la misma carpeta."),
    note("To hide a password or personal data, use the strong blur or a solid color and replace the original: with a copy, the original stays published at its address.",
         "Para ocultar una contraseña o datos personales, usa el difuminado fuerte o un color sólido y reemplaza el original: con una copia, el original sigue publicado en su dirección."),
    shot("guide-image-editor-blur",
        "Blur over the address in Document URL: it can no longer be read.",
        "Blur sobre la dirección en Document URL: ya no se puede leer."),

    h2("Galleries", "Galerías"),
    p(
        "A gallery is a block of several pictures in an entry. In the editor, insert a Gallery block and press <strong>+ Add photos</strong>: the library opens; check the pictures and confirm. They are added after the ones the gallery already has. Then:",
        "Una galería es un bloque de varias imágenes en una entrada. En el editor, inserta un bloque Gallery y presiona <strong>+ Add photos</strong>: se abre la biblioteca; marca las imágenes y confirma. Se agregan después de las que ya tiene la galería. Después:"),
    ul([
        "Reorder: drag a tile, or use its arrows (they also work on touch screens and from the keyboard).",
        "Remove: the x on a tile takes the picture out of the gallery; it stays in the library.",
    ], [
        "Ordenar: arrastra un mosaico, o usa sus flechas (que también funcionan en pantallas táctiles y desde el teclado).",
        "Quitar: la x de un mosaico saca la imagen de la galería; la imagen sigue en la biblioteca.",
    ]),
    p(
        "On the site, a modern browser shows the gallery as a grid that opens each picture large. Every gallery also has a page of its own, at /gallery/..., which older browsers get: one picture at a time with previous and next. Text browsers and WAP phones get a QR code to open it on a phone. The " + a("/page/docs-block-types", "block types page") + " has a live gallery.",
        "En el sitio, un navegador moderno muestra la galería como una cuadrícula que abre cada imagen en grande. Cada galería tiene además su propia página, en /gallery/..., que reciben los navegadores más viejos: una imagen por vez, con anterior y siguiente. Los navegadores de texto y los teléfonos WAP reciben un código QR para abrirla en el teléfono. La " + a("/page/docs-block-types", "página de tipos de bloque") + " tiene una galería en vivo."),
]});
