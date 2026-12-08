// Developer guide - Templates and themes.
// Sources: develop_docs/reference/rendering.md (Page assembly, Templates), templates-catalog.md, themes.md

docPage({ link: "docs-templates", blocks: [

    p(
        "Every piece of markup Boat Rudder sends lives in a template file - one file per component per epoch. C code loads templates, fills them and joins them; it holds no markup of its own. That is what lets five very different versions of the site come from one code base.",
        "Todo el marcado que envía Boat Rudder vive en un archivo de plantilla: un archivo por componente por época. El código C carga plantillas, las completa y las une; no tiene marcado propio. Eso es lo que permite que cinco versiones muy distintas del sitio salgan de un solo código."),

    h2("The convention", "La convención"),
    code(
        "html/templates/elements/paragraph/paragraph_epoch-1.html     WML\n" +
        "html/templates/elements/paragraph/paragraph_epoch0.html      HTML 2.0 subset\n" +
        "html/templates/elements/paragraph/paragraph_epoch1.html      HTML 3.2\n" +
        "html/templates/elements/paragraph/paragraph_epoch2.html      HTML 4.01 + CSS1\n" +
        "html/templates/elements/paragraph/paragraph_epoch3.html      HTML5", ""),
    ul([
        "Name: <component>_epoch<N>.html, N one of -1, 0, 1, 2, 3, inside the component's folder.",
        "Loaded with: generate_url_theme(\"elements/paragraph/paragraph_epoch%d.html\", epoch), then read_file_to_string().",
        "A missing file: means that epoch has no such piece. Most callers render nothing; a missing page container becomes a 500.",
        "No markup in C: not even a <p>. A new piece of markup is a new template. The only exception is the last-resort error fallback in send_error_response(), which must not depend on the template pipeline that just failed.",
    ], [
        "Nombre: <componente>_epoch<N>.html, con N entre -1, 0, 1, 2 y 3, dentro de la carpeta del componente.",
        "Se carga con: generate_url_theme(\"elements/paragraph/paragraph_epoch%d.html\", epoch), y después read_file_to_string().",
        "Un archivo faltante: significa que esa época no tiene esa pieza. La mayoría de los llamadores no renderizan nada; un contenedor de página faltante se convierte en un 500.",
        "Nada de marcado en C: ni siquiera un <p>. Una pieza de marcado nueva es una plantilla nueva. La única excepción es el respaldo de último recurso de send_error_response(), que no puede depender del sistema de plantillas que acaba de fallar.",
    ]),

    h2("Two trees: shared and theme", "Dos árboles: compartido y del tema"),
    code(
        "generate_url_theme(subpath, epoch)\n" +
        "  1. ./html/themes/<request_theme()>/<subpath>    if the file exists\n" +
        "  2. ./html/templates/<subpath>                   otherwise", ""),
    table([
        ["Tree", "Holds"],
        ["html/themes/<key>/", "What a theme draws differently: layout/, menu/, mainbanner/, home-content/, home-blog/, category-menu/, page/page-home_*, styles_epoch3.css, styles_admin_epoch3.css, assets/"],
        ["html/templates/", "Everything else: content blocks (elements/), entry wrappers, page shells, login, errors, redirects, the whole dashboard"],
    ], [
        ["Árbol", "Contiene"],
        ["html/themes/<clave>/", "Lo que un tema dibuja distinto: layout/, menu/, mainbanner/, home-content/, home-blog/, category-menu/, page/page-home_*, styles_epoch3.css, styles_admin_epoch3.css, assets/"],
        ["html/templates/", "Todo lo demás: bloques de contenido (elements/), envoltorios de entradas, estructuras de página, login, errores, redirecciones, todo el panel"],
    ]),
    p(
        "A theme only contains the files it overrides. Themes are discovered, not registered: every directory under <code>html/themes/</code> is one, and a new one shows up in the dashboard without a restart. The theme for a request is <code>?theme=</code>, then the cookie, then the dashboard's active theme, then <code>theme=</code> in the configuration.",
        "Un tema solo contiene los archivos que reemplaza. Los temas se descubren, no se registran: cada carpeta bajo <code>html/themes/</code> es uno, y uno nuevo aparece en el panel sin reiniciar. El tema de una petición es <code>?theme=</code>, después la cookie, después el tema activo del panel, después <code>theme=</code> de la configuración."),

    h2("Two mechanisms: %s and {{MARKERS}}", "Dos mecanismos: %s y {{MARCADORES}}"),
    table([
        ["", "%s placeholders", "{{MARKERS}}"],
        ["Filled by", "render_template(tpl, ...) - printf-style, in the order C passes them", "str_replace_first() / str_replace_all(), by name"],
        ["Used in", "Fragments: blocks, items, page containers", "The layout and the parts spliced into it"],
        ["A literal %", "Must be written %%", "Written as is"],
        ["Changing one", "Needs the matching change in C", "Only the template"],
    ], [
        ["", "Marcadores %s", "{{MARCADORES}}"],
        ["Los completa", "render_template(tpl, ...): estilo printf, en el orden en que C los pasa", "str_replace_first() / str_replace_all(), por nombre"],
        ["Se usan en", "Fragmentos: bloques, ítems, contenedores de página", "El layout y las partes que se insertan en él"],
        ["Un % literal", "Debe escribirse %%", "Se escribe tal cual"],
        ["Cambiar uno", "Requiere el cambio correspondiente en C", "Solo la plantilla"],
    ]),
    p(
        "Templates that are only ever inserted into another template's <code>%s</code> (the banner, a menu separator) are not format strings themselves, so they use a single <code>%</code>. Admin-supplied markup - a banner or footer saved from the dashboard - always goes in through a marker, so a <code>%</code> in it is harmless.",
        "Las plantillas que solo se insertan en el <code>%s</code> de otra (el banner, un separador del menú) no son cadenas de formato, así que usan un solo <code>%</code>. El marcado que carga un administrador (un banner o un pie guardado desde el panel) siempre entra por un marcador, así que un <code>%</code> en él no causa problemas."),

    h2("How a page is assembled", "Cómo se arma una página"),
    code(
        "layout/layout_epoch<N>.html        doctype, head, body, {{PAGE_TITLE}}, {{THEME_COLORS}}\n" +
        "  {{CONTENT}} <- page fragment     page/page-home_epoch<N>.html (4 %s: menu, banner,\n" +
        "                                     home content, blog) or page/page_epoch<N>.html\n" +
        "                                     (2 %s: menu, content), page-entry, page-blog\n" +
        "    {{FOOTER}}      <- layout/footer_epoch<N>.html, or the footer saved per theme\n" +
        "    {{FOOTER_LOGO}} <- the footer logo\n" +
        "    {{LIGHTBOX}}    <- layout/lightbox_epoch3.html (epoch 3 only)\n" +
        "  {{SITE_NAME}}, {{COLOR_*}}", ""),
    p(
        "<code>page_layout_wrap()</code> (<code>src/html_builder/page_layout.c</code>) does the splicing. Only the fragment's shape differs between page types, so only fragments go through printf; everything around them exists once per epoch. A fragment opts into a part by carrying its marker, and a part with no file for an epoch resolves to nothing - the retro epochs simply leave the lightbox out.",
        "<code>page_layout_wrap()</code> (<code>src/html_builder/page_layout.c</code>) hace el empalme. Solo la forma del fragmento cambia entre tipos de página, así que solo los fragmentos pasan por printf; todo lo que los rodea existe una vez por época. Un fragmento elige una parte llevando su marcador, y una parte sin archivo para una época se resuelve en nada: las épocas retro simplemente dejan afuera el lightbox."),
    table([
        ["Marker", "Value"],
        ["{{CONTENT}}", "The page fragment"],
        ["{{PAGE_TITLE}}", "The escaped title"],
        ["{{SITE_NAME}}", "site_settings.site_name, escaped"],
        ["{{FOOTER}}, {{FOOTER_LOGO}}", "The theme's footer and footer logo, from the database or the file"],
        ["{{LIGHTBOX}}", "The epoch 3 gallery viewer"],
        ["{{THEME_COLORS}}", "Epoch 3: a <style> with every --br-color-* variable and the logo font"],
        ["{{COLOR_*}}", "Epochs 1-2: plain hex colors for bgcolor, text, link and font color"],
    ], [
        ["Marcador", "Valor"],
        ["{{CONTENT}}", "El fragmento de la página"],
        ["{{PAGE_TITLE}}", "El título escapado"],
        ["{{SITE_NAME}}", "site_settings.site_name, escapado"],
        ["{{FOOTER}}, {{FOOTER_LOGO}}", "El pie y el logo del pie del tema, desde la base o desde el archivo"],
        ["{{LIGHTBOX}}", "El visor de galerías de la época 3"],
        ["{{THEME_COLORS}}", "Época 3: un <style> con cada variable --br-color-* y la fuente del logo"],
        ["{{COLOR_*}}", "Épocas 1-2: colores hexadecimales simples para bgcolor, text, link y font color"],
    ]),

    h2("Colors and stylesheets", "Colores y hojas de estilo"),
    ul([
        "One palette: about forty color tokens per theme (navbar, page, blog list, links, table, code, terminal...), edited in the customizer and stored in themes.colors.",
        "Epoch 3: each token becomes a CSS custom property, --br-color-<name>, and styles_epoch3.css reads var(--br-color-x, default).",
        "Epochs 1-2: the same tokens become HTML attributes (bgcolor, font color) through the {{COLOR_*}} markers; epoch 2 also gets a small inline CSS1 block.",
        "Epochs 0 and WAP: no color at all.",
        "Stylesheets are served by a route, not as files: /themes/<key>/styles_epoch3.css is the theme's file plus the site's customization layer from the database, appended last.",
        "The admin stylesheet loads only under /login and /dashboard, added by page_layout_wrap() by path.",
    ], [
        "Una paleta: unos cuarenta tokens de color por tema (barra de navegación, página, lista del blog, enlaces, tabla, código, terminal...), editados en el personalizador y guardados en themes.colors.",
        "Época 3: cada token se convierte en una propiedad personalizada de CSS, --br-color-<nombre>, y styles_epoch3.css lee var(--br-color-x, valor por defecto).",
        "Épocas 1-2: los mismos tokens se convierten en atributos HTML (bgcolor, font color) mediante los marcadores {{COLOR_*}}; la época 2 recibe además un bloque chico de CSS1 en línea.",
        "Época 0 y WAP: sin color.",
        "Las hojas de estilo se sirven por una ruta, no como archivos: /themes/<clave>/styles_epoch3.css es el archivo del tema más la capa de personalización del sitio desde la base, agregada al final.",
        "La hoja del panel se carga solo bajo /login y /dashboard; la agrega page_layout_wrap() según la ruta.",
    ]),

    h2("The CSS namespace", "El espacio de nombres CSS"),
    p(
        "Every class is BEM with the project prefix: <code>boat-rudder-&lt;block&gt;[__&lt;element&gt;][--&lt;modifier&gt;]</code>, lowercase words joined by single hyphens - <code>boat-rudder-blog-list__item--featured</code>. Templates for epochs -1 to 2 carry no class at all, since there is no stylesheet to read it. <code>scripts/check_css_bem.py</code> checks both rules, plus that the admin stylesheet keeps literal colors in its token block only.",
        "Toda clase es BEM con el prefijo del proyecto: <code>boat-rudder-&lt;bloque&gt;[__&lt;elemento&gt;][--&lt;modificador&gt;]</code>, palabras en minúscula unidas por un guion: <code>boat-rudder-blog-list__item--featured</code>. Las plantillas de las épocas -1 a 2 no llevan ninguna clase, porque no hay hoja de estilos que la lea. <code>scripts/check_css_bem.py</code> comprueba las dos reglas, y además que la hoja del panel tenga colores literales solo en su bloque de tokens."),
    terminal("./scripts/check_css_bem.py"),

    h2("Creating a theme", "Crear un tema"),
    ol([
        "Copy one: cp -r html/themes/dark html/themes/<key> - the key is a lowercase slug, used in URLs, the cookie and the database.",
        "Replace /themes/dark/ with /themes/<key>/ in its templates: they link their own stylesheet and assets by absolute path.",
        "Keep every marker and the %s slots of each fragment in order.",
        "Delete any file you do not change, except the theme-only ones (layout, menu, banner, home sections, category menu, home page): those have no shared copy.",
        "Optionally add default colors to THEME_DEFAULTS in src/db/cms_themes.c; without them the theme starts from dark's palette.",
    ], [
        "Copia uno: cp -r html/themes/dark html/themes/<clave>; la clave es un slug en minúsculas, usado en URLs, en la cookie y en la base.",
        "Reemplazá /themes/dark/ por /themes/<clave>/ en sus plantillas: enlazan su propia hoja de estilos y sus recursos por ruta absoluta.",
        "Conserva todos los marcadores y los %s de cada fragmento, en orden.",
        "Borra todo archivo que no cambies, salvo los exclusivos del tema (layout, menú, banner, secciones de la portada, menú de categorías, portada): esos no tienen copia compartida.",
        "Opcionalmente, agrega colores por defecto a THEME_DEFAULTS en src/db/cms_themes.c; sin ellos el tema parte de la paleta de dark.",
    ]),
    p(
        "Editing templates safely, epoch by epoch, is in " + a("/page/docs-theming", "Working on epoch templates") + ". Every template, its argument count and its markers are listed in <code>develop_docs/reference/templates-catalog.md</code>.",
        "Cómo editar plantillas sin romper nada, época por época, está en " + a("/page/docs-theming", "Trabajar con plantillas por época") + ". Cada plantilla, su cantidad de argumentos y sus marcadores están en <code>develop_docs/reference/templates-catalog.md</code>."),
]});
