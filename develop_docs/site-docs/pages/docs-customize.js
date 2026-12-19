// User guide - Customizing the site.
// Sources: develop_docs/reference/themes.md (8. Theme customizer), fonts.md, dashboard.md (Settings)

docPage({ link: "docs-customize", blocks: [

    note("Administrators only.", "Solo Administradores."),
    p(
        "How the site looks is set in the <em>Site</em> group of the dashboard's menu: the site's name, its themes, the home page, fonts and favicon. Everything is per <strong>theme</strong>, and inside a theme, per <strong>epoch</strong>, since a 1996 browser draws the site very differently from today's.",
        "El aspecto del sitio se define en el grupo <em>Site</em> del menú del panel: el nombre del sitio, sus temas, la portada, las fuentes y el favicon. Todo es por <strong>tema</strong> y, dentro de un tema, por <strong>época</strong>, porque un navegador de 1996 dibuja el sitio de una forma muy distinta a uno actual."),

    h2("The site's name", "El nombre del sitio"),
    shot("guide-site-name",
        "Site > General > Site name: shown in every page title, and wherever the theme prints the name.",
        "Site > General > Site name: aparece en el título de cada página y dondequiera que el tema muestre el nombre.", 50),

    h2("Themes", "Temas"),
    shot("guide-themes",
        "Site > Themes: the installed themes. The active one is what visitors get unless they pick another.",
        "Site > Themes: los temas instalados. El activo es el que reciben los visitantes salvo que elijan otro.", 50),
    ul([
        "Set active: makes that theme the site's default.",
        "Customize: opens the theme customizer.",
        "Visitors: can still switch themes with the selector in the navigation bar.",
    ], [
        "Set active: hace que ese tema sea el predeterminado del sitio.",
        "Customize: abre el personalizador del tema.",
        "Visitantes: igual pueden cambiar de tema con el selector de la barra de navegación.",
    ]),

    h2("The theme customizer", "El personalizador de temas"),
    shot("guide-customizer",
        "The customizer. 1: the epoch you are editing. 2: the preview's screen size. 3: the sections. 4: a live preview of the site. 5: the CSS drawer.",
        "El personalizador. 1: la época que estás editando. 2: el tamaño de pantalla de la vista previa. 3: las secciones. 4: una vista previa del sitio en vivo. 5: el cajón de CSS."),
    ol([
        "Pick the epoch: -1 WAP, 0 Text, 1 Early, 2 Middle or 3 Modern. The sections show only what that epoch uses.",
        "Open a section and change it; the preview jumps to that part of the site.",
        "Press the section's Save. The preview reloads with the change. Sections with unsaved changes are marked, and leaving asks first.",
    ], [
        "Elige la época: -1 WAP, 0 Text, 1 Early, 2 Middle o 3 Modern. Las secciones muestran solo lo que usa esa época.",
        "Abre una sección y cámbiala; la vista previa salta a esa parte del sitio.",
        "Presiona el Save de la sección. La vista previa se recarga con el cambio. Las secciones con cambios sin guardar quedan marcadas, y al salir se pide confirmación.",
    ]),
    table([
        ["Section", "What it sets"],
        ["Logo", "The logo: text in a font of the library, or an uploaded picture"],
        ["Navbar", "The navigation bar's colors"],
        ["Banner", "The picture or markup under the navigation bar"],
        ["Content", "Background, text and link colors of the pages"],
        ["Home blog", "The home page's blog list: colors and background picture"],
        ["Home news", "The home page's news column: colors and background picture"],
        ["Footer", "The footer's markup and colors"],
        ["Data colors", "Tables and code blocks"],
    ], [
        ["Sección", "Qué define"],
        ["Logo", "El logo: texto en una fuente de la biblioteca, o una imagen subida"],
        ["Navbar", "Los colores de la barra de navegación"],
        ["Banner", "La imagen o el marcado debajo de la barra de navegación"],
        ["Content", "Los colores de fondo, texto y enlaces de las páginas"],
        ["Home blog", "La lista del blog de la portada: colores e imagen de fondo"],
        ["Home news", "La columna de noticias de la portada: colores e imagen de fondo"],
        ["Footer", "El marcado y los colores del pie"],
        ["Data colors", "Las tablas y los bloques de código"],
    ]),
    ul([
        "Live colors: on epoch 3 a color change shows in the preview before you save.",
        "WAP preview: epoch -1 is shown on a phone-sized screen, translated from WML, since no browser draws WML.",
        "View images: opens the media library, to copy the address of a picture for the banner or footer.",
        "CSS drawer: extra CSS for the epoch 3 stylesheet, with the original beside it, read-only. Your changes are kept apart from the theme's files, so an update never overwrites them.",
    ], [
        "Colores en vivo: en la época 3, un cambio de color se ve en la vista previa antes de guardar.",
        "Vista previa WAP: la época -1 se muestra en una pantalla del tamaño de un teléfono, traducida desde WML, porque ningún navegador dibuja WML.",
        "View images: abre la biblioteca de medios, para copiar la dirección de una imagen para el banner o el pie.",
        "Cajón de CSS: CSS adicional para la hoja de estilos de la época 3, con el original al lado, de solo lectura. Tus cambios se guardan aparte de los archivos del tema, así que una actualización nunca los pisa.",
    ]),
    note(
        "Pictures for the WAP epoch are converted to WBMP, the black-and-white format WAP phones read, automatically.",
        "Las imágenes para la época WAP se convierten solas a WBMP, el formato en blanco y negro que leen los teléfonos WAP."),

    h2("Fonts", "Fuentes"),
    shot("guide-fonts",
        "Site > Fonts: the fonts available for the epoch 3 logo, and the form to upload one.",
        "Site > Fonts: las fuentes disponibles para el logo de la época 3 y el formulario para subir una.", 50),
    p(
        "Upload a .ttf, .otf, .woff or .woff2 file and give it a name; it becomes available in every theme's Logo section. The list previews each font in its own face.",
        "Sube un archivo .ttf, .otf, .woff o .woff2 y dale un nombre; queda disponible en la sección Logo de todos los temas. La lista muestra cada fuente con su propio diseño."),

    h2("Favicon", "Favicon"),
    shot("guide-favicon",
        "Site > General > Favicon: one icon for epoch 2 browsers and one for modern ones.",
        "Site > General > Favicon: un icono para los navegadores de la época 2 y otro para los modernos.", 50),
    ul([
        "Epoch 2: a 16x16 .ico - the only size Internet Explorer 5 and its peers read.",
        "Epoch 3: a .ico with several sizes (16, 32, 48 px) for tabs and bookmarks.",
        "Without one: each epoch shows its theme's own icon.",
    ], [
        "Época 2: un .ico de 16x16, el único tamaño que leen Internet Explorer 5 y sus contemporáneos.",
        "Época 3: un .ico con varios tamaños (16, 32, 48 px) para las pestañas y los marcadores.",
        "Sin favicon: cada época muestra el icono propio del tema.",
    ]),

    h2("The home page", "La portada"),
    p(
        "Which lists the home page shows, and its Classic or Featured news layout, are explained in " + a("/page/docs-entries", "Pages, blog posts and news") + ".",
        "Qué listas muestra la portada, y su diseño Classic o Featured news, se explica en " + a("/page/docs-entries", "Páginas, posts y noticias") + "."),
]});
