// User guide - Signing in and the dashboard.
// Sources: develop_docs/reference/dashboard.md (Routes, Roles and privileges), security.md

docPage({ link: "docs-dashboard", blocks: [

    p(
        "The dashboard is where the site is written and run. It lives at <code>/login</code> on your site's own address, and it needs a recent browser: Chrome or Edge 111, Firefox 121, Safari 16.2 or newer. Older browsers are told the dashboard is not available to them.",
        "El panel es donde se escribe y se administra el sitio. Está en <code>/login</code>, en la misma dirección de tu sitio, y necesita un navegador reciente: Chrome o Edge 111, Firefox 121, Safari 16.2 o posteriores. A los navegadores más viejos se les avisa que el panel no está disponible para ellos."),

    h2("Signing in", "Iniciar sesión"),
    shot("guide-login",
        "The sign-in page: the email address and password of your account.",
        "La página de inicio de sesión: la dirección de correo y la contraseña de tu cuenta.", 50),
    ul([
        "Accounts: an Administrator creates them in " + a("/page/docs-users", "Users and roles") + "; there is no public sign-up.",
        "Session: lasts 24 hours by default, then you sign in again. Log out, at the top right of the dashboard, ends it at once.",
        "Forgotten password: ask an Administrator to set a new one from your user's page.",
    ], [
        "Cuentas: las crea un Administrador en " + a("/page/docs-users", "Usuarios y roles") + "; no hay registro público.",
        "Sesión: dura 24 horas por defecto; después vuelves a iniciar sesión. Log out, arriba a la derecha del panel, la cierra en el momento.",
        "Contraseña olvidada: pídele a un Administrador que te asigne una nueva desde tu usuario.",
    ]),

    h2("Roles", "Roles"),
    p(
        "What you can do depends on your account's role:",
        "Lo que puedes hacer depende del rol de tu cuenta:"),
    table([
        ["Role", "Can"],
        ["Administrator", "Everything: every entry, the site's settings, themes, users, analytics, updates"],
        ["Author", "Write and edit their own blog posts, upload pictures to their own folders, add categories, moderate comments on their posts"],
        ["Moderator", "Approve and reject blog comments - nothing else"],
        ["Viewer", "See everything an Administrator sees, and change nothing: for a public demo account"],
        ["Commenter", "Nothing in the dashboard: someone who left a comment. Cannot sign in"],
    ], [
        ["Rol", "Puede"],
        ["Administrator", "Todo: todas las entradas, los ajustes del sitio, temas, usuarios, analíticas, actualizaciones"],
        ["Author", "Escribir y editar sus propios posts, subir imágenes a sus carpetas, agregar categorías y moderar los comentarios de sus posts"],
        ["Moderator", "Aprobar y rechazar comentarios del blog, y nada más"],
        ["Viewer", "Ver todo lo que ve un Administrador, sin poder cambiar nada: pensado para una cuenta de demostración"],
        ["Commenter", "Nada en el panel: es alguien que dejó un comentario. No puede iniciar sesión"],
    ]),
    note(
        "Authors cannot write pages or news, and cannot delete entries - not even their own. A Viewer sees a notice on every screen saying it is read-only.",
        "Los Autores no pueden escribir páginas ni noticias, ni borrar entradas, ni siquiera las propias. Un Observador ve en cada pantalla un aviso de que es de solo lectura."),

    h2("The dashboard's home", "La portada del panel"),
    p(
        "After signing in you land on the dashboard's home. From top to bottom it shows:",
        "Al iniciar sesión llegas a la portada del panel. De arriba a abajo muestra:"),
    ul([
        "Comments waiting: a notice when there are comments to moderate.",
        "Analytics: visits today and over the last seven days, by day, epoch, browser and country (Administrators only) - see " + a("/page/docs-analytics", "Analytics") + ".",
        "Entries pending publication: every draft, with + New entry and View all. An Author sees only their own.",
    ], [
        "Comentarios pendientes: un aviso cuando hay comentarios para moderar.",
        "Analíticas: las visitas de hoy y de los últimos siete días, por día, época, navegador y país (solo Administradores); ver " + a("/page/docs-analytics", "Analíticas") + ".",
        "Entradas pendientes de publicación: todos los borradores, con + New entry y View all. Un Autor ve solo los suyos.",
    ]),

    h2("The menu", "El menú"),
    shot("guide-dashboard-menu",
        "1: the Menu button opens every screen of the dashboard, in three groups. This is an Administrator's menu.",
        "1: el botón Menu abre todas las pantallas del panel, en tres grupos. Este es el menú de un Administrador.", 50),
    table([
        ["Group", "Screens", "Explained in"],
        ["Content", "Entries, Categories, Media library, Comments, Menu", "Write and publish, in this guide"],
        ["Site", "General, Themes, Fonts, Languages, Epoch preview, Browser detection", "Customizing the site; Epoch preview and browser rules"],
        ["Administration", "Users, Analytics report, Extensions", "Users and roles; Analytics; Updates, maintenance and extensions"],
    ], [
        ["Grupo", "Pantallas", "Se explica en"],
        ["Content", "Entries, Categories, Media library, Comments, Menu", "Escribir y publicar, en esta guía"],
        ["Site", "General, Themes, Fonts, Languages, Epoch preview, Browser detection", "Personalizar el sitio; Vista previa por época y reglas de navegadores"],
        ["Administration", "Users, Analytics report, Extensions", "Usuarios y roles; Analíticas; Actualizaciones, mantenimiento y extensiones"],
    ]),
    p(
        "An Author's menu has only the Content group (Entries, Categories, Media library, Comments); a Moderator's, only Comments. Enabled extensions add a fourth group with their own screens.",
        "El menú de un Autor tiene solo el grupo Content (Entries, Categories, Media library, Comments); el de un Moderador, solo Comments. Las extensiones activadas agregan un cuarto grupo con sus propias pantallas."),
]});
