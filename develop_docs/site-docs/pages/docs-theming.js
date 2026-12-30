// Developer guide - Working on epoch templates.
// Sources: develop_docs/reference/epochs.md, rendering.md (Epochs, WML strict-XML fixups, pagination,
//          Character encoding), style-guide.md (BEM), themes.md (6)

docPage({ link: "docs-theming", blocks: [

    p(
        "A change that looks right in Chrome can break a 1995 browser without any error you would see. This page is the checklist for editing a template or a stylesheet: what each epoch may use, the traps real old browsers have shown, and how to check your work.",
        "Un cambio que se ve bien en Chrome puede romper un navegador de 1995 sin ningún error visible. Esta página es la lista de control para editar una plantilla o una hoja de estilos: qué puede usar cada época, las trampas que mostraron los navegadores antiguos reales y cómo comprobar el resultado."),

    h2("What each epoch may use", "Qué puede usar cada época"),
    table([
        ["Epoch", "Markup", "Style", "Script"],
        ["-1", "WML 1.1: wml, card, p, a, br, b, img - nothing else", "None", "None"],
        ["0", "HTML 2.0: h1-h6, p, a, hr, br, ul/li, pre, b, i. No attributes for looks, no tables", "None", "None"],
        ["1", "HTML 3.2: tables, font size/color/face, body colors, img width/height/align, cell bgcolor", "None", "None"],
        ["2", "HTML 4.01 Transitional, table layout; presentation in attributes", "One inline <style>, CSS1 plus a:hover", "JavaScript 1.0, one onClick at most"],
        ["3 public", "HTML5", "styles_epoch3.css: grid, flex gap, inset, custom properties", "ES2015"],
        ["3 dashboard", "HTML5 and its forms", "styles_admin_epoch3.css: :has(), color-mix()", "ES5 syntax, fetch, Promise"],
    ], [
        ["Época", "Marcado", "Estilo", "Script"],
        ["-1", "WML 1.1: wml, card, p, a, br, b, img; nada más", "Ninguno", "Ninguno"],
        ["0", "HTML 2.0: h1-h6, p, a, hr, br, ul/li, pre, b, i. Sin atributos de presentación, sin tablas", "Ninguno", "Ninguno"],
        ["1", "HTML 3.2: tablas, font size/color/face, colores del body, img width/height/align, bgcolor en celdas", "Ninguno", "Ninguno"],
        ["2", "HTML 4.01 Transitional, maquetación con tablas; presentación en atributos", "Un <style> en línea, CSS1 más a:hover", "JavaScript 1.0, como mucho un onClick"],
        ["3 público", "HTML5", "styles_epoch3.css: grid, flex gap, inset, propiedades personalizadas", "ES2015"],
        ["3 panel", "HTML5 y sus formularios", "styles_admin_epoch3.css: :has(), color-mix()", "Sintaxis ES5, fetch, Promise"],
    ]),
    note(
        "Nothing checks HTML and JavaScript levels automatically. A tag above its epoch's row is only caught by review against develop_docs/reference/epochs.md.",
        "Nada comprueba automáticamente los niveles de HTML y JavaScript. Una etiqueta por encima de la fila de su época solo se detecta en la revisión contra develop_docs/reference/epochs.md."),

    h2("Traps found on real browsers", "Trampas encontradas en navegadores reales"),
    ul([
        "Netscape 4 and box properties: it paints padding, margin, border and display on inline elements without moving the text cursor, so elements print on top of each other - and it drops a whole rule block it cannot parse. Epoch 2 keeps presentation in attributes; never put a class in an epoch 2 template expecting it to be styled.",
        "Mosaic and charset: Mosaic matches Content-Type literally against its viewers, charset included, and shows Undefined Viewer for text/html; charset=UTF-8. Epoch 1 is sent bare text/html and Latin-1.",
        "Percent widths: before HTML 4.0, <img width=\"50%\"> draws the picture zero pixels wide. Retro image widths are pixels, computed from the file.",
        "pre on early engines: Mosaic 1.x and Cello do not reliably keep pre's line breaks, so epoch 1 ends each code line with <br>.",
        "Cello and images: it has no dependable inline images, so it is classified as epoch 0.",
        "WML anchors: &lt;a&gt; may contain only text, br and img - &lt;b&gt; inside &lt;a&gt; fails, &lt;b&gt; around &lt;a&gt; is fine.",
        "WML strictness: one stray <p> inside a template's <p>, a <span> or a lone $ and a strict phone shows a blank deck. Paragraph text is rebuilt for WML by wml_safe_paragraph_text(); your templates must be valid on their own.",
        "Size: a WML page is cut at 860 compiled bytes. Every byte of a WML template is paid on every page - keep them short.",
    ], [
        "Netscape 4 y las propiedades de caja: pinta padding, margin, border y display en elementos en línea sin mover el cursor de texto, así que los elementos se imprimen uno encima de otro, y descarta un bloque de reglas entero si no lo puede interpretar. La época 2 mantiene la presentación en atributos; nunca pongas una clase en una plantilla de época 2 esperando que tenga estilo.",
        "Mosaic y el charset: Mosaic compara Content-Type literalmente con sus visores, charset incluido, y muestra Undefined Viewer para text/html; charset=UTF-8. La época 1 se envía como text/html a secas y en Latin-1.",
        "Anchos en porcentaje: antes de HTML 4.0, <img width=\"50%\"> dibuja la imagen con cero píxeles de ancho. Los anchos de imagen retro van en píxeles, calculados a partir del archivo.",
        "pre en motores tempranos: Mosaic 1.x y Cello no conservan bien los saltos de línea de pre, así que la época 1 termina cada línea de código con <br>.",
        "Cello y las imágenes: no tiene imágenes en línea confiables, así que se clasifica como época 0.",
        "Anclas WML: &lt;a&gt; solo puede contener texto, br e img; &lt;b&gt; dentro de &lt;a&gt; falla, &lt;b&gt; alrededor de &lt;a&gt; funciona.",
        "Rigidez de WML: un <p> de más dentro del <p> de una plantilla, un <span> o un $ suelto, y un teléfono estricto muestra un deck en blanco. El texto de los párrafos se reconstruye para WML con wml_safe_paragraph_text(); tus plantillas tienen que ser válidas por sí solas.",
        "Tamaño: una página WML se corta a los 860 bytes compilados. Cada byte de una plantilla WML se paga en cada página; mantenlas cortas.",
    ]),

    h2("Text and characters", "Texto y caracteres"),
    ul([
        "ASCII punctuation in templates: epoch 1 and WAP are transcoded to Latin-1, and characters outside it (en dash, typographic quotes, arrows, middle dot) do not survive. Use - , \" , >> instead.",
        "Accented letters are fine: they exist in Latin-1.",
        "Entities: epoch 0 is HTML 2.0, which predates most named entities. Prefer &lt; &gt; &amp; &quot; and plain characters.",
        "Literal %: write %% in any template filled with render_template(); a single % in layout files and inserted parts.",
    ], [
        "Puntuación ASCII en las plantillas: la época 1 y WAP se transcodifican a Latin-1, y los caracteres de fuera (raya, comillas tipográficas, flechas, punto medio) no sobreviven. Usa - , \" , >> en su lugar.",
        "Las letras acentuadas están bien: existen en Latin-1.",
        "Entidades: la época 0 es HTML 2.0, anterior a la mayoría de las entidades con nombre. Prefiere &lt; &gt; &amp; &quot; y caracteres simples.",
        "% literal: escribe %% en toda plantilla que se complete con render_template(); un solo % en los archivos de layout y en las partes insertadas.",
    ]),

    h2("Epoch 3 CSS", "CSS de la época 3"),
    ul([
        "Names: BEM with the boat-rudder- prefix; run ./scripts/check_css_bem.py.",
        "Colors: never a literal color in a public rule - read var(--br-color-<token>, fallback) so the customizer reaches it. In the admin stylesheet, literal colors live only in its :root token block; rules read var(--br-admin-*).",
        "Floors: no CSS newer than Chrome 87, Firefox 66 and Safari 14.1 in styles_epoch3.css; no newer than Chrome 111, Firefox 121 and Safari 16.2 in the admin one. tests/css_compat_test.c fails the build otherwise, and the CSS editor warns live.",
        "Site customizations survive: a site's own CSS is a layer appended after your file. Renaming a class silently orphans rules aimed at the old name - mention renames in the changelog.",
    ], [
        "Nombres: BEM con el prefijo boat-rudder-; ejecuta ./scripts/check_css_bem.py.",
        "Colores: nunca un color literal en una regla pública; lee var(--br-color-<token>, respaldo) para que el personalizador llegue. En la hoja del panel, los colores literales viven solo en su bloque de tokens :root; las reglas leen var(--br-admin-*).",
        "Pisos: nada de CSS más nuevo que Chrome 87, Firefox 66 y Safari 14.1 en styles_epoch3.css; nada más nuevo que Chrome 111, Firefox 121 y Safari 16.2 en la del panel. tests/css_compat_test.c hace fallar la compilación si no, y el editor de CSS avisa en vivo.",
        "Las personalizaciones del sitio sobreviven: el CSS propio de un sitio es una capa agregada después de tu archivo. Renombrar una clase deja huérfanas las reglas dirigidas al nombre viejo; menciona los renombres en el changelog.",
    ]),

    h2("Checking your work", "Comprobar el resultado"),
    p(
        "Templates are read from disk on every request, so a saved template shows on the next reload - no rebuild, no restart. Then look at every epoch you touched:",
        "Las plantillas se leen del disco en cada petición, así que una plantilla guardada se ve en la siguiente recarga, sin recompilar ni reiniciar. Después mira cada época que tocaste:"),
    terminal(
        "curl -s 'http://localhost:8080/page/about?preview_epoch=2' | less\n" +
        "curl -s -A 'NCSA_Mosaic/2.0 (Windows 3.1)' http://localhost:8080/page/about | iconv -f latin1\n" +
        "lynx -dump http://localhost:8080/page/about\n" +
        "curl -s -A 'Nokia7110/1.0 (05.00)' http://localhost:8080/page/about > page.wml\n" +
        "xmllint --noout --dtdvalid wml_1.1.dtd page.wml\n" +
        "ctest --test-dir build/debug"),
    ul([
        "In the dashboard: Site > Epoch preview shows each epoch in the browser, and the theme customizer previews WAP.",
        "Validate WML against the WML 1.1 DTD (the WAP Forum's wml_1.1.dtd, not in the repository), not just for well-formedness: both WML fixups in build_epoch_response.c were found that way.",
        "Real browsers win: the preview is drawn by Chrome. Before a release, open the pages in an emulator or on real hardware - Mosaic, Netscape 4, Lynx, a WAP emulator.",
    ], [
        "En el panel: Site > Epoch preview muestra cada época en el navegador, y el personalizador de temas tiene vista previa WAP.",
        "Valida WML contra el DTD de WML 1.1 (el wml_1.1.dtd del WAP Forum, que no está en el repositorio), no solo que esté bien formado: las dos correcciones de WML de build_epoch_response.c se encontraron así.",
        "Mandan los navegadores reales: la vista previa la dibuja Chrome. Antes de publicar una versión, abre las páginas en un emulador o en hardware real: Mosaic, Netscape 4, Lynx, un emulador WAP.",
    ]),
    shot("guide-epoch-preview",
        "Site > Epoch preview: the page as epoch 1 receives it, inside the dashboard.",
        "Site > Epoch preview: la página tal como la recibe la época 1, dentro del panel."),
]});
