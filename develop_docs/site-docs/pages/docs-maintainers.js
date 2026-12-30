// User guide - Categories and the menu.
// Sources: develop_docs/reference/dashboard.md (Categories CRUD, Menu CRUD, Routes)

docPage({ link: "docs-maintainers", blocks: [

    h2("Categories", "Categorías"),
    p(
        "Categories group blog posts and news by subject. A reader who clicks one on an entry gets every post or news item in it, and each section shows a bar with its categories, most visited first.",
        "Las categorías agrupan los posts y las noticias por tema. Un lector que hace clic en una desde una entrada recibe todos los posts o noticias de esa categoría, y cada sección muestra una barra con sus categorías, de la más visitada a la menos."),
    shot("guide-categories",
        "Content > Categories: every category, with Edit and Delete, and + New category.",
        "Content > Categories: todas las categorías, con Edit y Delete, y + New category.", 50),
    ol([
        "Press + New category.",
        "Write its name in every language of the site.",
        "Save. It can now be checked in the editor's settings panel.",
    ], [
        "Presiona + New category.",
        "Escribe su nombre en todos los idiomas del sitio.",
        "Guarda. Ya se puede marcar en el panel de ajustes del editor.",
    ]),
    ul([
        "Shared: the blog and the news use the same categories, but each section's bar lists only the ones its published entries use.",
        "Authors: can add a category, but not rename or delete one, since every author's entries share them.",
        "Deleting: the category disappears from the entries that had it. It is not undone by creating another with the same name.",
    ], [
        "Compartidas: el blog y las noticias usan las mismas categorías, pero la barra de cada sección lista solo las que usan sus entradas publicadas.",
        "Autores: pueden agregar una categoría, pero no renombrarla ni borrarla, porque las comparten las entradas de todos los autores.",
        "Borrar: la categoría desaparece de las entradas que la tenían. No se recupera creando otra con el mismo nombre.",
    ]),

    h2("The menu", "El menú"),
    note("Administrators only.", "Solo Administradores."),
    p(
        "The menu is the row of links in the site's navigation bar - and the [Menu] page of a WAP phone.",
        "El menú es la fila de enlaces de la barra de navegación del sitio, y la página [Menu] de un teléfono WAP."),
    shot("guide-menu",
        "Content > Menu: each item with its link, its order and whether it is shown.",
        "Content > Menu: cada ítem con su enlace, su orden y si se muestra.", 50),
    shot("guide-menu-form",
        "A menu item: link, order, Enabled, and its name in each language.",
        "Un ítem del menú: enlace, orden, Enabled y su nombre en cada idioma.", 50),
    ul([
        "Link: an address on the site, such as <code>/</code>, <code>/blog</code>, <code>/news</code>, <code>/content</code> or <code>/page/about</code>.",
        "Order: items are shown from the lowest number to the highest.",
        "Enabled: uncheck it to hide the item without deleting it.",
        "Name: the label, one per language.",
    ], [
        "Link: una dirección del sitio, como <code>/</code>, <code>/blog</code>, <code>/news</code>, <code>/content</code> o <code>/page/about</code>.",
        "Order: los ítems se muestran del número más bajo al más alto.",
        "Enabled: desmárcalo para ocultar el ítem sin borrarlo.",
        "Name: la etiqueta, una por idioma.",
    ]),
    note(
        "Keep the menu short - four to six items. On small screens and old browsers every item takes room, and pages that are not in the menu can still be linked from other entries.",
        "Mantén el menú corto, de cuatro a seis ítems. En pantallas chicas y navegadores antiguos cada ítem ocupa lugar, y las páginas que no están en el menú se pueden enlazar igual desde otras entradas."),
]});
