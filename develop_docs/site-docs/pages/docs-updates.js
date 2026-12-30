// User guide - Updates, maintenance and extensions.
// Sources: develop_docs/reference/scripts.md (boat-rudder-update), extensions.md, dashboard Settings page

docPage({ link: "docs-updates", blocks: [

    note("Administrators only.", "Solo Administradores."),

    h2("Updating Boat Rudder", "Actualizar Boat Rudder"),
    p(
        "<em>Site &gt; General</em> shows the installed version at the top, with a <em>Check for updates</em> link to <em>Updates</em>.",
        "<em>Site &gt; General</em> muestra arriba la versión instalada, con un enlace <em>Check for updates</em> a <em>Updates</em>."),
    shot("dev-updates-page",
        "Updates: the installed version, Check now, and the changes in every release.",
        "Updates: la versión instalada, Check now y los cambios de cada versión."),
    ol([
        "Press Check now. Newer releases appear in the list, each with its notes.",
        "Read what changed, and press Install on the release you want.",
        "Type your password again to confirm.",
        "Wait: the page shows each stage. The site keeps running until the new version is built and checked, then restarts.",
    ], [
        "Presiona Check now. Las versiones más nuevas aparecen en la lista, cada una con sus notas.",
        "Lee qué cambió y presiona Install en la versión que quieras.",
        "Vuelve a escribir tu contraseña para confirmar.",
        "Espera: la página muestra cada etapa. El sitio sigue funcionando hasta que la versión nueva está compilada y verificada, y después se reinicia.",
    ]),
    ul([
        "Safe by design: only releases signed by the project are offered; files and database are backed up first; if the site does not answer after the update, it is rolled back on its own.",
        "Your content: entries, pictures, themes you customized and settings are kept.",
        "Rollback: undoes the last update from its backup. Entries written since are kept.",
    ], [
        "Seguro por diseño: solo se ofrecen versiones firmadas por el proyecto; antes se respaldan los archivos y la base de datos; si el sitio no responde después de actualizar, la actualización se revierte sola.",
        "Tu contenido: las entradas, las imágenes, los temas que personalizaste y los ajustes se conservan.",
        "Rollback: deshace la última actualización a partir de su respaldo. Las entradas escritas después se conservan.",
    ]),
    note(
        "Updating from the dashboard works on a site installed as a service. How it works underneath, and the command-line equivalent, are in the developer guide: " + a("/page/docs-build-run", "Build, run and deploy") + ".",
        "Actualizar desde el panel funciona en un sitio instalado como servicio. Cómo funciona por dentro, y el equivalente por línea de comandos, está en la guía de desarrollador: " + a("/page/docs-build-run", "Compilar, ejecutar y desplegar") + "."),

    h2("Maintenance mode", "Modo mantenimiento"),
    p(
        "While you prepare a new site, or rework one, maintenance mode shows visitors a single page of your choice instead of the site.",
        "Mientras preparas un sitio nuevo, o rehaces uno, el modo mantenimiento muestra a los visitantes una única página elegida por ti en lugar del sitio."),
    shot("guide-maintenance",
        "Site > General > Maintenance mode.",
        "Site > General > Maintenance mode.", 50),
    ol([
        "Write the page visitors will see - a draft is fine - for example \"We are back soon\".",
        "Choose it in Page shown instead of the site.",
        "Check Site in maintenance and save.",
    ], [
        "Escribe la página que verán los visitantes (puede ser un borrador), por ejemplo \"Volvemos pronto\".",
        "Elígela en Page shown instead of the site.",
        "Marca Site in maintenance y guarda.",
    ]),
    ul([
        "Visitors: get the home page with that page's content, without menu or blog, wherever they go on the site.",
        "Who can sign in: only Administrators - and Authors too if you check Authors can sign in and edit. Moderators and Viewers stay out.",
        "To open the site: uncheck Site in maintenance and save.",
    ], [
        "Visitantes: reciben la portada con el contenido de esa página, sin menú ni blog, vayan adonde vayan en el sitio.",
        "Quién puede iniciar sesión: solo los Administradores, y también los Autores si marcas Authors can sign in and edit. Los Moderadores y Observadores no pueden entrar.",
        "Para abrir el sitio: desmarca Site in maintenance y guarda.",
    ]),

    h2("Extensions", "Extensiones"),
    p(
        "Extensions are separate programs installed with the site that add their own screens to the dashboard. <em>Administration &gt; Extensions</em> lists the installed ones.",
        "Las extensiones son programas aparte, instalados con el sitio, que agregan sus propias pantallas al panel. <em>Administration &gt; Extensions</em> lista las instaladas."),
    shot("guide-extensions",
        "Administration > Extensions: each extension, its available version, its status and its buttons.",
        "Administration > Extensions: cada extensión, su versión disponible, su estado y sus botones.", 50),
    ul([
        "Enable: starts the extension; its screens appear in a new group of the dashboard's menu.",
        "Disable: stops it completely. Nothing it stored is deleted.",
        "Update to x.y.z: appears when the installed version is not the one running. One click switches to it.",
        "Restart: stops the extension and starts it again.",
        "Status: the page follows it on its own, with the version that is running (Running 0.3.3).",
        "ARK: an inventory of a retro collection - warehouses, shelves, containers, equipment and parts, with photos.",
    ], [
        "Enable: inicia la extensión; sus pantallas aparecen en un grupo nuevo del menú del panel.",
        "Disable: la detiene por completo. No se borra nada de lo que guardó.",
        "Update to x.y.z: aparece cuando se instaló una versión distinta de la que se está ejecutando. Un clic cambia a ella.",
        "Restart: detiene la extensión y la vuelve a iniciar.",
        "Estado: la página lo sigue por sí sola, con la versión que se está ejecutando (Running 0.3.3).",
        "ARK: un inventario de una colección retro: depósitos, estantes, contenedores, equipos y repuestos, con fotos.",
    ]),
    p(
        "Building an extension is in the developer guide: " + a("/page/docs-extensions", "Writing an extension") + ".",
        "Cómo construir una extensión está en la guía de desarrollador: " + a("/page/docs-extensions", "Escribir una extensión") + "."),
]});
