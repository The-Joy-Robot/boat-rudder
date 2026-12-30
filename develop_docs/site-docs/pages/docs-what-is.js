// User guide - What is Boat Rudder.
// Sources: README.md, develop_docs/reference/epochs.md

docPage({ link: "docs-what-is", blocks: [

    p(
        "Boat Rudder is the program that runs this site: a web server and a content manager in one. You write pages, blog posts and news in a dashboard, and Boat Rudder shows them to your readers. What makes it different is <strong>who</strong> can read them: any browser ever made, from the text-only browsers of 1991 and the WAP phones of 1999 to the one you are using now.",
        "Boat Rudder es el programa que hace funcionar este sitio: un servidor web y un gestor de contenidos en uno. Escribes páginas, posts y noticias en un panel, y Boat Rudder se los muestra a tus lectores. Lo que lo distingue es <strong>quiénes</strong> pueden leerlos: cualquier navegador jamás hecho, desde los de solo texto de 1991 y los teléfonos WAP de 1999 hasta el que estás usando ahora."),
    p(
        "You write each entry once. Boat Rudder rewrites it, on the fly, in the simplest form the visiting browser understands. Nobody maintains a separate retro version of the site.",
        "Cada entrada se escribe una sola vez. Boat Rudder la reescribe en el momento, en la forma más simple que entiende el navegador que la visita. Nadie mantiene una versión retro aparte del sitio."),

    h2("The five epochs", "Las cinco épocas"),
    p(
        "Boat Rudder sorts browsers into five <strong>epochs</strong>, by the era of web technology they understand. It recognizes each one by the name it sends with every request (its User-Agent).",
        "Boat Rudder agrupa los navegadores en cinco <strong>épocas</strong>, según la era de tecnología web que entienden. Reconoce a cada uno por el nombre que envía con cada pedido (su User-Agent)."),
    table([
        ["Epoch", "Years", "What it gets", "Browsers"],
        ["3 Modern", "2021-", "HTML5, CSS3 and JavaScript", "Chrome, Firefox, Safari, Edge"],
        ["2 Middle", "1997-2006", "HTML 4 with simple CSS", "Netscape 4, Internet Explorer 5"],
        ["1 Early", "1993-1996", "HTML 3.2 with tables, no CSS", "NCSA Mosaic, Netscape 2"],
        ["0 Text", "1991-", "Plain text with links", "Lynx, w3m, Cello, Line Mode Browser"],
        ["WAP", "1999-2005", "WML for phone screens", "Nokia 7110, UP.Browser"],
    ], [
        ["Época", "Años", "Qué recibe", "Navegadores"],
        ["3 Moderna", "2021-", "HTML5, CSS3 y JavaScript", "Chrome, Firefox, Safari, Edge"],
        ["2 Media", "1997-2006", "HTML 4 con CSS simple", "Netscape 4, Internet Explorer 5"],
        ["1 Temprana", "1993-1996", "HTML 3.2 con tablas, sin CSS", "NCSA Mosaic, Netscape 2"],
        ["0 Texto", "1991-", "Texto plano con enlaces", "Lynx, w3m, Cello, Line Mode Browser"],
        ["WAP", "1999-2005", "WML para pantallas de teléfono", "Nokia 7110, UP.Browser"],
    ]),

    h2("One entry, five ways", "Una entrada, cinco formas"),
    p(
        "This is the same news item - same text, same picture - as each epoch receives it:",
        "Esta es la misma noticia (mismo texto, misma imagen) tal como la recibe cada época:"),
    h3("Epoch 3: a modern browser (Firefox 2026)", "Época 3: un navegador moderno (Firefox 2026)"),
    shot("epoch-3",
        "The full design: the theme's fonts, colors and layout.",
        "El diseño completo: las fuentes, los colores y la diagramación del tema.", 50),
    h3("Epoch 2: Internet Explorer 5 on Windows 95", "Época 2: Internet Explorer 5 en Windows 95"),
    shot("epoch-2",
        "The same colors and layout, built with the HTML and simple CSS of the late nineties.",
        "Los mismos colores y la misma diagramación, armados con el HTML y el CSS simple de fines de los noventa.", 50),
    h3("Epoch 1: NCSA Mosaic 1.0 on Windows 3.11", "Época 1: NCSA Mosaic 1.0 en Windows 3.11"),
    shot("epoch-1",
        "No stylesheets: the colors come from HTML attributes, and the picture is a small GIF that links to the larger one.",
        "Sin hojas de estilo: los colores vienen de atributos HTML, y la imagen es un GIF chico que enlaza a la grande.", 50),
    h3("Epoch 0: Lynx 2.9 on MS-DOS 6.22", "Época 0: Lynx 2.9 en MS-DOS 6.22"),
    shot("epoch-0",
        "Text only. Where the picture was, the reader gets its caption and a link to a QR code to open it on a phone.",
        "Solo texto. Donde estaba la imagen, el lector recibe el pie y un enlace a un código QR para abrirla en el teléfono.", 50),
    h3("WAP: a 2001 Palm with Neomar", "WAP: una Palm con Neomar de 2001"),
    shot("epoch-wap",
        "The home page as a WAP phone shows it: a small black-and-white screen, the content split into short pages.",
        "La portada como la muestra un teléfono WAP: una pantalla chica en blanco y negro, con el contenido partido en páginas cortas.", 30),

    h2("What this means when you write", "Qué significa esto cuando escribes"),
    ul([
        "Write normally: you do not need to think about old browsers. Every block has a version for every epoch.",
        "Fill in the captions of your pictures: on text browsers and WAP phones the caption is what the reader gets instead of the picture.",
        "Prefer structure to decoration: headings, lists and tables survive in every epoch; colors and fonts only in the newer ones.",
        "Check it if you want: the dashboard can show any page as each epoch sees it - see " + a("/page/docs-epoch-preview", "Epoch preview and browser rules") + ".",
    ], [
        "Escribe normalmente: no hace falta pensar en los navegadores antiguos. Cada bloque tiene una versión para cada época.",
        "Completa los pies de tus imágenes: en los navegadores de texto y en los teléfonos WAP, el pie es lo que recibe el lector en lugar de la imagen.",
        "Prefiere la estructura a la decoración: los títulos, las listas y las tablas sobreviven en todas las épocas; los colores y las fuentes, solo en las más nuevas.",
        "Si quieres, revísalo: el panel puede mostrar cualquier página como la ve cada época; ver " + a("/page/docs-epoch-preview", "Vista previa por época y reglas de navegadores") + ".",
    ]),
    note(
        "The dashboard itself is the one exception: it needs a recent browser (Chrome or Edge 111, Firefox 121, Safari 16.2 or newer). Your readers can use anything; you write from a modern browser.",
        "El panel es la única excepción: necesita un navegador reciente (Chrome o Edge 111, Firefox 121, Safari 16.2 o posteriores). Tus lectores pueden usar cualquiera; tú escribes desde un navegador moderno."),
]});
