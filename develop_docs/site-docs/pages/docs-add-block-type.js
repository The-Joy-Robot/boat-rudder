// Developer guide - Adding a block type.
// Sources: develop_docs/reference/rendering.md (Content block types), entry-editor.md (3, 4),
//          src/modules/entry_page/entry_page.c (render_block), entry_editor_blocks.c,
//          http_router.c (blocks API, block-preview) - checked 2026-12-08

docPage({ link: "docs-add-block-type", blocks: [

    p(
        "A block type is three things: what the public page shows, one template per epoch; what the editor shows, one epoch 3 form; and two dispatch lines in C. This walk-through adds a <code>quote</code> block - a quotation with its source - touching every place a real block type lives.",
        "Un tipo de bloque son tres cosas: lo que muestra la página pública, una plantilla por época; lo que muestra el editor, un formulario de época 3; y dos líneas de despacho en C. Este recorrido agrega un bloque <code>quote</code> (una cita con su fuente) y toca cada lugar donde vive un tipo de bloque real."),
    table([
        ["Step", "File"],
        ["1. Public templates", "html/templates/elements/quote/quote_epoch{-1,0,1,2,3}.html"],
        ["2. Public renderer", "src/modules/entry_page/entry_page.c - render_quote() and a line in render_block()"],
        ["3. Editor form", "html/templates/dashboard/entries/editor/blocks/quote_epoch3.html"],
        ["4. Editor renderer", "src/modules/entry_editor/entry_editor_blocks.c - a line in entry_editor_render_block()"],
        ["5. Menus", "blocks_epoch3.html (+ Add block) and SLASH_ITEMS in container_epoch3.html"],
        ["6. Preview (optional)", "The block-preview allow-list in src/web_server/http_router.c"],
        ["7. Styles and docs", "styles_epoch3.css of each theme; develop_docs/reference/rendering.md, entry-editor.md, data-model.md"],
    ], [
        ["Paso", "Archivo"],
        ["1. Plantillas públicas", "html/templates/elements/quote/quote_epoch{-1,0,1,2,3}.html"],
        ["2. Renderizador público", "src/modules/entry_page/entry_page.c: render_quote() y una línea en render_block()"],
        ["3. Formulario del editor", "html/templates/dashboard/entries/editor/blocks/quote_epoch3.html"],
        ["4. Renderizador del editor", "src/modules/entry_editor/entry_editor_blocks.c: una línea en entry_editor_render_block()"],
        ["5. Menús", "blocks_epoch3.html (+ Add block) y SLASH_ITEMS en container_epoch3.html"],
        ["6. Vista previa (opcional)", "La lista de tipos permitidos de block-preview en src/web_server/http_router.c"],
        ["7. Estilos y documentación", "styles_epoch3.css de cada tema; develop_docs/reference/rendering.md, entry-editor.md, data-model.md"],
    ]),
    p(
        "First decide what goes where. Every block has a translated <code>text</code> and one untranslated <code>extra_data</code> string: the quotation is <code>text</code>, its source is <code>extra_data</code>. Keep the type name at 15 characters or fewer - the API that creates blocks reads it into a 16-byte buffer.",
        "Primero decide qué va dónde. Todo bloque tiene un <code>text</code> traducido y una cadena <code>extra_data</code> sin traducir: la cita es <code>text</code>, su fuente es <code>extra_data</code>. Mantén el nombre del tipo en 15 caracteres o menos: la API que crea bloques lo lee en un búfer de 16 bytes."),

    h2("1. One template per epoch", "1. Una plantilla por época"),
    p("Each template takes the same arguments in the same order - here the quotation, then the source:", "Cada plantilla recibe los mismos argumentos en el mismo orden; aquí, la cita y después la fuente:"),
    code(
        "<!-- quote_epoch3.html -->\n" +
        "<figure class=\"boat-rudder-quote\">\n" +
        "  <blockquote class=\"boat-rudder-quote__text\">%s</blockquote>\n" +
        "  <figcaption class=\"boat-rudder-quote__source\">%s</figcaption>\n" +
        "</figure>\n" +
        "\n" +
        "<!-- quote_epoch2.html: no classes, presentation in attributes -->\n" +
        "<blockquote><i>%s</i><br><font size=\"2\">- %s</font></blockquote>\n" +
        "\n" +
        "<!-- quote_epoch1.html: HTML 3.2 -->\n" +
        "<blockquote><i>%s</i><br>- %s</blockquote>\n" +
        "\n" +
        "<!-- quote_epoch0.html: HTML 2.0 subset, no blockquote styling to rely on -->\n" +
        "<p><i>\"%s\"</i><br>- %s</p>\n" +
        "\n" +
        "<!-- quote_epoch-1.html: WML, short, br self-closed -->\n" +
        "<p>\"%s\"<br/>- %s</p>", "html"),
    ul([
        "Use only what the epoch allows - see " + a("/page/docs-theming", "Working on epoch templates") + ". ASCII punctuation: epoch 1 and WAP are Latin-1.",
        "A literal % is %% in these files: they are printf format strings.",
        "An epoch with no template renders nothing for the block - the rest of the entry still shows - but every type should have all five.",
    ], [
        "Usa solo lo que permite la época; ver " + a("/page/docs-theming", "Trabajar con plantillas por época") + ". Puntuación ASCII: la época 1 y WAP son Latin-1.",
        "Un % literal es %% en estos archivos: son cadenas de formato de printf.",
        "Una época sin plantilla no muestra nada del bloque (el resto de la entrada se ve igual), pero todo tipo debería tener las cinco.",
    ]),

    h2("2. The public renderer", "2. El renderizador público"),
    code(
        "// entry_page.c\n" +
        "static char *render_quote(const CmsContentBlock *block, int epoch) {\n" +
        "    char *tpl = load_template(\"elements/quote/quote_epoch%d.html\", epoch);\n" +
        "    if (!tpl) return NULL;\n" +
        "\n" +
        "    // The source is plain text typed in the editor: escape it.\n" +
        "    char source[512];\n" +
        "    html_encode(source, block->extra_data ? block->extra_data : \"\", sizeof(source));\n" +
        "\n" +
        "    char *result = render_template(tpl, block->text, source);\n" +
        "    free(tpl);\n" +
        "    return result;\n" +
        "}\n" +
        "\n" +
        "static char *render_block(const CmsContentBlock *block, ...) {\n" +
        "    ...\n" +
        "    if (strcmp(block->type, \"quote\") == 0)           return render_quote(block, epoch);\n" +
        "    return strdup(\"\");\n" +
        "}", "c"),
    ul([
        "block->text is already resolved to the request's language (then English, then empty).",
        "Make what a writer typed safe with html_safe.h: html_safe_text() for plain text, html_safe_url() for an address, html_safe_rich() for a field that holds HTML. Only the generic block of an Administrador goes through as written.",
        "Need theme colors on epochs 1-2? Read them with cms_get_theme_colors(request_theme(), &colors) and pass them as extra arguments, as render_byline() does.",
        "No markup in C: if you need a wrapper or a variant, it is another template.",
    ], [
        "block->text ya está resuelto al idioma de la petición (después inglés, después vacío).",
        "Asegura lo que escribió un redactor con html_safe.h: html_safe_text() para texto plano, html_safe_url() para una dirección, html_safe_rich() para un campo que contiene HTML. Solo el bloque generic de un Administrador pasa tal como está escrito.",
        "¿Necesitas los colores del tema en las épocas 1-2? Léelos con cms_get_theme_colors(request_theme(), &colors) y pásalos como argumentos extra, como hace render_byline().",
        "Nada de marcado en C: si necesitas un envoltorio o una variante, es otra plantilla.",
    ]),

    h2("3 and 4. The editor form", "3 y 4. El formulario del editor"),
    p(
        "Editor templates are epoch 3 only. Copy one close to what you need - <code>blocks/byline_epoch3.html</code> has text plus one extra field - and keep its three <code>%s</code>, in order: the block id, the language fields, the <code>extra_data</code> value.",
        "Las plantillas del editor son solo de época 3. Copia una parecida a lo que necesitas (<code>blocks/byline_epoch3.html</code> tiene texto más un campo extra) y conserva sus tres <code>%s</code>, en orden: el id del bloque, los campos de idioma, el valor de <code>extra_data</code>."),
    code(
        "// entry_editor_blocks.c, in entry_editor_render_block()\n" +
        "if (strcmp(block->type, \"quote\") == 0)\n" +
        "    return render_extra_block(block, \"dashboard/entries/editor/blocks/quote_epoch%d.html\",\n" +
        "                              langs, lang_count, epoch);", "c"),
    p(
        "<code>render_extra_block()</code> fills one text field per language; <code>render_notext_block()</code> is for types with no translated text (separator, entry-index). The editor saves <code>text_&lt;lang&gt;</code> and <code>extra_data</code> for every block, so a plain input bound to the block's extra field needs no new save code.",
        "<code>render_extra_block()</code> completa un campo de texto por idioma; <code>render_notext_block()</code> es para tipos sin texto traducido (separator, entry-index). El editor guarda <code>text_&lt;idioma&gt;</code> y <code>extra_data</code> de cada bloque, así que un input simple vinculado al campo extra del bloque no necesita código de guardado nuevo."),

    h2("5. The menus", "5. Los menús"),
    code(
        "<!-- blocks_epoch3.html, inside the + Add block menu -->\n" +
        "<button class=\"boat-rudder-entry-editor-add-block__option\" type=\"button\"\n" +
        "        onclick=\"insertNewComponent('quote')\">&#8220; Quote</button>\n" +
        "\n" +
        "// container_epoch3.html, SLASH_ITEMS: icon, label, type, variant, keywords\n" +
        "['&#8220;', 'Quote', 'quote', '', 'quotation cite citation'],", "javascript"),
    p(
        "<code>insertNewComponent(type)</code> asks the server to create the block (<code>POST /dashboard/api/entries/&lt;id&gt;/blocks</code>), which answers with the form from step 4 - nothing else to register on the client. Controls that write <code>extra_data</code> from a widget (a select, a picker) follow the pattern of <code>syncCodeLang()</code> or <code>syncLinkUrl()</code>.",
        "<code>insertNewComponent(tipo)</code> le pide al servidor que cree el bloque (<code>POST /dashboard/api/entries/&lt;id&gt;/blocks</code>), que responde con el formulario del paso 4; no hay nada más que registrar en el cliente. Los controles que escriben <code>extra_data</code> desde un widget (un select, un selector) siguen el patrón de <code>syncCodeLang()</code> o <code>syncLinkUrl()</code>."),

    h2("6. A live preview", "6. Una vista previa en vivo"),
    p(
        "When a block is not open, the editor can show it exactly as readers will, rendered by the public renderer through <code>POST /dashboard/api/block-preview</code>. Only types on that route's allow-list are previewed; add yours to the <code>strcmp</code> list next to <code>code-text</code> and <code>table</code> if its look depends on the server.",
        "Cuando un bloque no está abierto, el editor puede mostrarlo exactamente como lo verán los lectores, renderizado por el renderizador público mediante <code>POST /dashboard/api/block-preview</code>. Solo se previsualizan los tipos de la lista permitida de esa ruta; agrega el tuyo a la lista de <code>strcmp</code>, junto a <code>code-text</code> y <code>table</code>, si su aspecto depende del servidor."),

    h2("7. Styles, docs and checks", "7. Estilos, documentación y comprobaciones"),
    ul([
        "CSS: in each theme's styles_epoch3.css, BEM under boat-rudder-quote, colors from var(--br-color-*) tokens.",
        "Docs: add the type to the block table in rendering.md, the editor table in entry-editor.md, and content[].type in data-model.md.",
        "Check every epoch: write a test entry, then look at it with ?preview_epoch=-1 to 3, with Lynx, and as WML.",
        "Run ./scripts/check_css_bem.py and ctest.",
    ], [
        "CSS: en el styles_epoch3.css de cada tema, BEM bajo boat-rudder-quote, colores desde los tokens var(--br-color-*).",
        "Documentación: agrega el tipo a la tabla de bloques de rendering.md, a la tabla del editor de entry-editor.md y a content[].type en data-model.md.",
        "Revisa cada época: escribe una entrada de prueba y mírala con ?preview_epoch=-1 a 3, con Lynx y como WML.",
        "Ejecuta ./scripts/check_css_bem.py y ctest.",
    ]),
    note(
        "The server stores any type name it is given, and both renderers turn an unknown one into nothing. A typo in one of the five places does not fail - it makes the block silently empty.",
        "El servidor guarda cualquier nombre de tipo que reciba, y los dos renderizadores convierten uno desconocido en nada. Un error al escribirlo en uno de los cinco lugares no falla: deja el bloque vacío sin avisar."),
]});
