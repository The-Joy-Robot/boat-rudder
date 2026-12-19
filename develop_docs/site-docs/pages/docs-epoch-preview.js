// User guide - Epoch preview and browser rules.
// Sources: develop_docs/reference/epochs.md, themes.md (8.2)

docPage({ link: "docs-epoch-preview", blocks: [

    note("Administrators only.", "Solo Administradores."),

    h2("Seeing the site as an old browser does", "Ver el sitio como un navegador antiguo"),
    p(
        "You do not need a 1995 computer to check how the site looks on one. <em>Site &gt; Epoch preview</em> shows the site as each epoch receives it, inside your own browser.",
        "No hace falta una computadora de 1995 para revisar cómo se ve el sitio en una. <em>Site &gt; Epoch preview</em> muestra el sitio tal como lo recibe cada época, dentro de tu propio navegador."),
    shot("guide-epoch-preview",
        "The home page as epoch 1 (NCSA Mosaic) receives it: HTML 3.2, tables and no stylesheets.",
        "La portada tal como la recibe la época 1 (NCSA Mosaic): HTML 3.2, tablas y sin hojas de estilo."),
    ul([
        "Epoch: 0 Text, 1 Early, 2 Middle or 3 Modern.",
        "Screen size: full width, or a narrower screen.",
        "Navigating: links followed inside the preview stay in the same epoch, so you can browse the whole site that way.",
        "WAP: is not shown here, because WML is not HTML; the theme customizer has a WAP preview (pick epoch -1).",
    ], [
        "Epoch: 0 Text, 1 Early, 2 Middle o 3 Modern.",
        "Screen size: ancho completo, o una pantalla más angosta.",
        "Navegar: los enlaces que sigues dentro de la vista previa se mantienen en la misma época, así puedes recorrer todo el sitio de esa forma.",
        "WAP: no se muestra aquí, porque WML no es HTML; el personalizador de temas tiene una vista previa WAP (elige la época -1).",
    ]),
    note(
        "The preview is drawn by a modern browser, so it is close to, not identical with, what a real old browser shows - a real Mosaic ignores some things Chrome does not.",
        "La vista previa la dibuja un navegador moderno, así que se parece mucho, pero no es idéntica, a lo que muestra un navegador antiguo real: un Mosaic real ignora algunas cosas que Chrome no."),

    h2("Browser rules: which browser gets which epoch", "Reglas de navegadores: qué época recibe cada uno"),
    p(
        "Boat Rudder decides each visitor's epoch from the name their browser sends (its User-Agent), following a list of rules in <em>Site &gt; Browser detection</em>. The rules it ships with cover the usual browsers; change them only when a browser gets the wrong epoch.",
        "Boat Rudder decide la época de cada visitante a partir del nombre que envía su navegador (su User-Agent), según una lista de reglas en <em>Site &gt; Browser detection</em>. Las reglas que trae de fábrica cubren los navegadores habituales; cámbialas solo cuando un navegador recibe la época equivocada."),
    shot("guide-browser-rules",
        "Browser detection. 1: try any User-Agent and see the epoch it gets. 2: the rules, checked from top to bottom. 3: back to the factory rules.",
        "Browser detection. 1: prueba cualquier User-Agent y mira qué época recibe. 2: las reglas, que se revisan de arriba a abajo. 3: volver a las reglas de fábrica."),
    ol([
        "Try a User-Agent: paste a browser's User-Agent and the page says which epoch it gets, and whether it may use the dashboard. It starts with yours.",
        "Rules: checked from top to bottom; the first one whose words appear in the User-Agent decides. A rule can also read the browser's version, giving newer versions a newer epoch.",
        "Restore factory rules: undoes every change.",
    ], [
        "Try a User-Agent: pega el User-Agent de un navegador y la página dice qué época recibe y si puede usar el panel. Empieza con el tuyo.",
        "Rules: se revisan de arriba a abajo; decide la primera cuyas palabras aparecen en el User-Agent. Una regla también puede leer la versión del navegador, para dar una época más nueva a las versiones más nuevas.",
        "Restore factory rules: deshace todos los cambios.",
    ]),
    ul([
        "No rule matches: the epoch at the end of the list (Early by default) is used for any browser no rule recognizes.",
        "Add as a test case: keeps a User-Agent you tried, so you can check it still gets the right epoch after changing the rules.",
        "Stylesheet check: warns when a theme's modern stylesheet uses a feature that some browser given epoch 3 does not support.",
        "Save or Discard changes: the bar that appears while you edit the rules.",
    ], [
        "Ninguna regla coincide: la época al final de la lista (Early por defecto) se usa para cualquier navegador que ninguna regla reconozca.",
        "Add as a test case: guarda un User-Agent que probaste, para comprobar que sigue recibiendo la época correcta después de cambiar las reglas.",
        "Stylesheet check: avisa cuando la hoja de estilos moderna de un tema usa una función que algún navegador con época 3 no soporta.",
        "Save o Discard changes: la barra que aparece mientras editas las reglas.",
    ]),
    note(
        "A wrong rule can lock browsers out of the dashboard - including yours. Try the User-Agent of your own browser before saving.",
        "Una regla equivocada puede dejar navegadores sin acceso al panel, incluido el tuyo. Prueba el User-Agent de tu propio navegador antes de guardar."),
]});
