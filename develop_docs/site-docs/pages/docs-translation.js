// User guide - Languages and translation.
// Sources: develop_docs/reference/dashboard.md (languages), entry-editor.md (Translation)

docPage({ link: "docs-translation", blocks: [

    p(
        "A Boat Rudder site can be written in several languages. Every text - an entry's title, summary and blocks, a category's name, a menu item - has one version per language, and each visitor reads the site in the language they pick.",
        "Un sitio Boat Rudder puede escribirse en varios idiomas. Cada texto (el título, el resumen y los bloques de una entrada, el nombre de una categoría, un ítem del menú) tiene una versión por idioma, y cada visitante lee el sitio en el idioma que elige."),

    h2("The site's languages", "Los idiomas del sitio"),
    note("Administrators only.", "Solo Administradores."),
    shot("guide-languages",
        "Site > Languages: the active languages, the default one, and Add language.",
        "Site > Languages: los idiomas activos, el idioma por defecto y Add language.", 50),
    ul([
        "Add language: pick one from the list and press Add. Its fields appear at once in the editor and in every form.",
        "Make default: the language visitors get until they choose another. It takes effect immediately.",
        "Remove: takes a language off the site. The default and the last remaining language cannot be removed.",
    ], [
        "Add language: elige uno de la lista y presiona Add. Sus campos aparecen enseguida en el editor y en todos los formularios.",
        "Make default: el idioma que reciben los visitantes hasta que elijan otro. Se aplica en el momento.",
        "Remove: quita un idioma del sitio. No se puede quitar el idioma por defecto ni el último que quede.",
    ]),
    p(
        "A visitor picks a language with the selector in the navigation bar. A text that has no version in that language is shown in English, so it is worth filling every language before publishing.",
        "Un visitante elige el idioma con el selector de la barra de navegación. Un texto que no tiene versión en ese idioma se muestra en inglés, así que conviene completar todos los idiomas antes de publicar."),

    h2("Writing an entry in several languages", "Escribir una entrada en varios idiomas"),
    p(
        "In the entry editor, the language tabs in the top bar switch every block and the header to that language. The blocks are the same in every language - their order, pictures and settings - only the text changes.",
        "En el editor de entradas, las pestañas de idioma de la barra superior pasan todos los bloques y la cabecera a ese idioma. Los bloques son los mismos en todos los idiomas (su orden, imágenes y ajustes); solo cambia el texto."),
    shot("guide-editor-spanish",
        "1: the language tabs. Here the Spanish tab is selected, and the sheet and the header show the Spanish text.",
        "1: las pestañas de idioma. Aquí está elegida la pestaña Spanish, y la hoja y la cabecera muestran el texto en español."),
    ul([
        "Pictures: each language may have its own; one left without shows the English picture.",
        "Code and terminal blocks: are usually the same in every language.",
        "Captions: a picture's caption is the same in every language. For a translated caption, write it as a Note paragraph under the picture.",
    ], [
        "Imágenes: cada idioma puede tener la suya; uno sin imagen muestra la del inglés.",
        "Bloques de código y terminal: suelen ser iguales en todos los idiomas.",
        "Pies de imagen: el pie de una imagen es el mismo en todos los idiomas. Para un pie traducido, escríbelo como párrafo Note debajo de la imagen.",
    ]),

    h2("The automatic translator", "El traductor automático"),
    p(
        "Boat Rudder can fill the other languages for you. An Administrator sets it up once in <em>Site &gt; General &gt; Translation</em>; then a <strong>Translate</strong> button appears in the editor's top bar.",
        "Boat Rudder puede completar los otros idiomas por ti. Un Administrador lo configura una vez en <em>Site &gt; General &gt; Translation</em>; desde ahí aparece un botón <strong>Translate</strong> en la barra superior del editor."),
    shot("guide-translation-settings",
        "Site > General > Translation: choose the translator, then its key or address.",
        "Site > General > Translation: elige el traductor y después su clave o dirección.", 50),
    table([
        ["Translator", "What you need"],
        ["Azure AI Translator", "A Translator resource in the Azure portal (its free tier gives 2 million characters a month): copy its key and region here. The key is never shown again. If Azure refuses them, the editor shows Azure's own reason."],
        ["A translator on this computer", "A LibreTranslate-compatible server running where you write. Your browser calls it directly, so the site never needs to reach it."],
    ], [
        ["Traductor", "Qué necesitas"],
        ["Azure AI Translator", "Un recurso Translator en el portal de Azure (su nivel gratuito da 2 millones de caracteres por mes): copia aquí su clave y su región. La clave no se vuelve a mostrar. Si Azure los rechaza, el editor muestra el motivo que da Azure."],
        ["Un traductor en esta computadora", "Un servidor compatible con LibreTranslate corriendo donde escribes. Tu navegador lo llama directamente, así que el sitio nunca necesita alcanzarlo."],
    ]),
    p("To translate an entry:", "Para traducir una entrada:"),
    ol([
        "Write it in one language and stay on that language's tab.",
        "Press Translate. The panel lists the other languages, all checked.",
        "Press Translate in the panel. Only empty fields are filled: what you already wrote in another language is kept.",
        "Review the result in each language tab, and save.",
    ], [
        "Escríbela en un idioma y quédate en la pestaña de ese idioma.",
        "Presiona Translate. El panel lista los otros idiomas, todos marcados.",
        "Presiona Translate en el panel. Solo se completan los campos vacíos: lo que ya escribiste en otro idioma se conserva.",
        "Revisa el resultado en cada pestaña de idioma y guarda.",
    ]),
    ul([
        "Replace what is already written: redoes every field instead, after asking. It is unchecked each time the panel opens, so it cannot be left on by mistake.",
        "What is translated: the title and summary, headings, paragraphs (keeping their formatting), lists, tables and links.",
        "What is copied: code and terminal blocks, unchanged - a translator would rename commands and keywords.",
        "What is left alone: pictures, galleries, bylines, videos, separators, social links and HTML.",
        "Saving: with autosave on, the result is saved when the translation ends; otherwise press Save all.",
    ], [
        "Replace what is already written: rehace todos los campos, previa confirmación. Se desmarca cada vez que se abre el panel, así que no puede quedar activado por error.",
        "Qué se traduce: el título y el resumen, los títulos, los párrafos (conservando el formato), las listas, las tablas y los enlaces.",
        "Qué se copia: los bloques de código y terminal, sin cambios, porque un traductor renombraría comandos y palabras clave.",
        "Qué no se toca: imágenes, galerías, firmas, videos, separadores, enlaces sociales y HTML.",
        "Guardado: con el guardado automático activado, el resultado se guarda al terminar la traducción; si no, presiona Save all.",
    ]),
    note(
        "A machine translation is a first draft. Read it before publishing, especially headings and summaries, which readers see first.",
        "Una traducción automática es un primer borrador. Léela antes de publicar, sobre todo los títulos y los resúmenes, que es lo primero que ven los lectores."),
]});
