// User guide - Comments and moderation.
// Sources: develop_docs/reference/comments.md

docPage({ link: "docs-comments", blocks: [

    p(
        "Readers can comment on blog posts - never on pages or news - from every kind of browser, WAP phones included. Every comment waits for a moderator before it is shown. Comments are off until an Administrator turns them on.",
        "Los lectores pueden comentar los posts del blog (nunca las páginas ni las noticias) desde cualquier tipo de navegador, incluidos los teléfonos WAP. Cada comentario espera a un moderador antes de mostrarse. Los comentarios están desactivados hasta que un Administrador los activa."),

    h2("Turning comments on", "Activar los comentarios"),
    p(
        "Comments need the site to send email: each commenter confirms their address through a link. Whoever installed the site sets up outgoing mail in its configuration (see the developer guide's " + a("/page/docs-configuration", "Configuration") + "); then:",
        "Los comentarios necesitan que el sitio envíe correo: cada comentarista confirma su dirección con un enlace. Quien instaló el sitio configura el correo saliente (ver " + a("/page/docs-configuration", "Configuración") + " en la guía de desarrollador); después:"),
    ol([
        "Go to Site > General > Comments.",
        "Press Send a test email; it goes to your own address. Check it arrived.",
        "Check Visitors can comment on blog entries and save.",
    ], [
        "Ve a Site > General > Comments.",
        "Presiona Send a test email; llega a tu propia dirección. Verifica que haya llegado.",
        "Marca Visitors can comment on blog entries y guarda.",
    ]),
    shot("guide-comment-settings",
        "Site > General > Comments. The checkbox cannot be checked until mail is set up.",
        "Site > General > Comments. La casilla no se puede marcar hasta que el correo esté configurado.", 50),
    p(
        "To close comments on a single post, check <em>Close comments</em> in its settings panel in the editor: the form goes, the approved comments stay.",
        "Para cerrar los comentarios de un solo post, marca <em>Close comments</em> en su panel de ajustes del editor: el formulario desaparece y los comentarios aprobados se mantienen."),

    h2("Moderating", "Moderar"),
    shot("guide-comments",
        "Content > Comments, with its four tabs.",
        "Content > Comments, con sus cuatro pestañas.", 50),
    table([
        ["Tab", "What is in it", "Actions"],
        ["Pending", "Confirmed comments waiting for you", "Approve, Reject, Delete, Reply"],
        ["Approved", "Comments shown on the site", "Hide (Reject), Delete, Reply"],
        ["Rejected", "Comments you turned down", "Restore, Delete"],
        ["Unverified", "Comments whose email was never confirmed", "Resend email, Approve, Delete"],
    ], [
        ["Pestaña", "Qué contiene", "Acciones"],
        ["Pending", "Comentarios confirmados que te esperan", "Approve, Reject, Delete, Reply"],
        ["Approved", "Comentarios que se muestran en el sitio", "Hide (Reject), Delete, Reply"],
        ["Rejected", "Comentarios que rechazaste", "Restore, Delete"],
        ["Unverified", "Comentarios cuyo correo nunca se confirmó", "Resend email, Approve, Delete"],
    ]),
    ul([
        "Unverified comments: are never public, and are deleted after 24 hours. Approving one makes it public without the email check.",
        "Reply: one reply per comment, from the team. It appears under the comment with your name and <em>Author</em> or <em>Administrator</em>. Replying to a pending comment approves it.",
        "Block email: refuses every future comment from that address; Block and delete all also removes the ones it already sent. Administrators only.",
    ], [
        "Comentarios sin verificar: nunca son públicos y se borran a las 24 horas. Aprobar uno lo hace público sin la verificación del correo.",
        "Reply: una respuesta por comentario, del equipo. Aparece debajo del comentario con tu nombre y <em>Author</em> o <em>Administrator</em>. Responder un comentario pendiente lo aprueba.",
        "Block email: rechaza todos los comentarios futuros de esa dirección; Block and delete all también borra los que ya envió. Solo Administradores.",
    ]),
    table([
        ["Role", "Moderates"],
        ["Administrator", "Every comment, with every action"],
        ["Moderator", "Every comment, but only approves and rejects"],
        ["Author", "Comments on their own posts; can reply to them"],
    ], [
        ["Rol", "Modera"],
        ["Administrator", "Todos los comentarios, con todas las acciones"],
        ["Moderator", "Todos los comentarios, pero solo aprueba y rechaza"],
        ["Author", "Los comentarios de sus propios posts; puede responderlos"],
    ]),
    note(
        "Comments are plain text: links and formatting are shown as typed, never as links. Each commenter becomes a user with the Commenter role, listed under Users > Commenters.",
        "Los comentarios son texto plano: los enlaces y el formato se muestran tal como se escribieron, nunca como enlaces. Cada comentarista queda como usuario con el rol Commenter, en Users > Commenters."),
]});
