// User guide - Users and roles.
// Sources: develop_docs/reference/dashboard.md (Roles and privileges, Users CRUD), comments.md

docPage({ link: "docs-users", blocks: [

    note("Administrators only.", "Solo Administradores."),
    p(
        "Everyone who signs in to the dashboard has a user account, created by an Administrator in <em>Administration &gt; Users</em>. There is no public sign-up.",
        "Todas las personas que entran al panel tienen una cuenta de usuario, creada por un Administrador en <em>Administration &gt; Users</em>. No hay registro público."),
    shot("guide-users",
        "Administration > Users. The Team tab lists the accounts that sign in; Commenters, the people who commented on the blog.",
        "Administration > Users. La pestaña Team lista las cuentas que inician sesión; Commenters, las personas que comentaron en el blog.", 50),

    h2("Creating a user", "Crear un usuario"),
    shot("guide-user-form",
        "A new user: name, username, email, password and role.",
        "Un usuario nuevo: nombre, nombre de usuario, correo, contraseña y rol.", 50),
    ul([
        "Name: shown as the author of their entries and replies.",
        "Username: 3 to 32 lowercase letters, numbers, dots, dashes or underscores. It names the user's folder in the media library and <strong>cannot be changed later</strong>.",
        "Email: what they sign in with. Each address can have one account.",
        "Password: on an existing user, leave it empty to keep the current one.",
        "Role: what they may do - see below.",
    ], [
        "Name: se muestra como autor de sus entradas y respuestas.",
        "Username: de 3 a 32 letras minúsculas, números, puntos, guiones o guiones bajos. Da nombre a la carpeta del usuario en la biblioteca de medios y <strong>no se puede cambiar después</strong>.",
        "Email: con lo que inicia sesión. Cada dirección puede tener una sola cuenta.",
        "Password: en un usuario existente, déjala vacía para conservar la actual.",
        "Role: lo que puede hacer; ver abajo.",
    ]),

    h2("The five roles", "Los cinco roles"),
    table([
        ["Role", "For", "Can"],
        ["Administrator", "Whoever runs the site", "Everything"],
        ["Author", "Writers", "Their own blog posts, their own media folders, adding categories, comments on their posts. No Generic HTML blocks"],
        ["Viewer (read-only)", "A public demo account", "See every screen an Administrator sees; change nothing"],
        ["Moderator (blog comments only)", "Community helpers", "Approve and reject comments"],
        ["Commenter (can't sign in)", "Readers who commented", "Nothing in the dashboard"],
    ], [
        ["Rol", "Para", "Puede"],
        ["Administrator", "Quien administra el sitio", "Todo"],
        ["Author", "Redactores", "Sus propios posts, sus carpetas de medios, agregar categorías y los comentarios de sus posts. Sin bloques Generic HTML"],
        ["Viewer (read-only)", "Una cuenta de demostración pública", "Ver todas las pantallas que ve un Administrador, sin cambiar nada"],
        ["Moderator (blog comments only)", "Colaboradores de la comunidad", "Aprobar y rechazar comentarios"],
        ["Commenter (can't sign in)", "Lectores que comentaron", "Nada en el panel"],
    ]),
    ul([
        "Commenters: are created by the comment form, with no password. To make one part of the team, open them in the Commenters tab, choose another role and give them a password.",
        "Protection: you cannot delete your own account, nor delete or demote the last Administrator.",
        "Entries of a deleted user: stay on the site. An Administrator can give them another author in the entry editor's settings.",
    ], [
        "Comentaristas: los crea el formulario de comentarios, sin contraseña. Para sumar uno al equipo, ábrelo en la pestaña Commenters, elige otro rol y asígnale una contraseña.",
        "Protección: no puedes borrar tu propia cuenta, ni borrar o quitarle el rol al último Administrador.",
        "Entradas de un usuario borrado: siguen en el sitio. Un Administrador puede asignarles otro autor en los ajustes del editor de entradas.",
    ]),
    note(
        "Give each person the smallest role that lets them do their work. A Viewer account is safe to share publicly: every change it tries is refused.",
        "Dale a cada persona el rol más chico que le permita hacer su trabajo. Una cuenta Viewer se puede compartir públicamente sin riesgo: todo cambio que intente se rechaza."),
]});
