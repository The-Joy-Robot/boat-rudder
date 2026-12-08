// User guide - Analytics.
// Sources: develop_docs/reference/analytics.md

docPage({ link: "docs-analytics", blocks: [

    note("Administrators only.", "Solo Administradores."),
    p(
        "Boat Rudder counts its own visits: no cookies, no scripts, no outside service, and no IP addresses stored. Each page view adds one to a daily total by epoch, browser, operating system, country and page - nothing else is kept.",
        "Boat Rudder cuenta sus propias visitas: sin cookies, sin scripts, sin servicios externos y sin guardar direcciones IP. Cada página vista suma uno a un total diario por época, navegador, sistema operativo, país y página; no se guarda nada más."),

    h2("The report", "El informe"),
    p(
        "<em>Administration &gt; Analytics report</em> opens the full report; the dashboard's home shows the last seven days, with a Full report button.",
        "<em>Administration &gt; Analytics report</em> abre el informe completo; la portada del panel muestra los últimos siete días, con un botón Full report."),
    shot("guide-analytics",
        "The top of the report: the period, the total visits and the visits of each epoch.",
        "La parte de arriba del informe: el período, el total de visitas y las visitas de cada época."),
    ul([
        "Period: Day, Week, Month, Year, Last Year or All Time - or two dates and Go.",
        "Totals: all visits, then one tile per epoch, so you can see how many readers come from old browsers.",
        "Routes: which parts of the site are read - home, pages, blog, news and the rest.",
        "Browsers and operating systems: open a row to see its versions.",
        "Countries: grouped by continent; open one to see its countries.",
        "Top articles and categories: the most visited entries and categories of the period.",
    ], [
        "Período: Day, Week, Month, Year, Last Year o All Time, o dos fechas y Go.",
        "Totales: todas las visitas y una tarjeta por época, para ver cuántos lectores llegan desde navegadores antiguos.",
        "Rutas: qué partes del sitio se leen: portada, páginas, blog, noticias y el resto.",
        "Navegadores y sistemas operativos: abre una fila para ver sus versiones.",
        "Países: agrupados por continente; abre uno para ver sus países.",
        "Artículos y categorías más vistos: las entradas y categorías más visitadas del período.",
    ]),

    h2("What is not counted", "Qué no se cuenta"),
    ul([
        "The dashboard: your own work in it does not inflate the numbers.",
        "Pictures, stylesheets and other files: only pages count.",
        "Bots and tools: search engine crawlers, uptime monitors and command-line tools identify themselves and are left out.",
    ], [
        "El panel: tu propio trabajo en él no infla los números.",
        "Imágenes, hojas de estilo y otros archivos: solo cuentan las páginas.",
        "Bots y herramientas: los rastreadores de buscadores, los monitores de disponibilidad y las herramientas de línea de comandos se identifican y quedan afuera.",
    ]),
    note(
        "Countries need a free geolocation database installed with the site; without it every visit's country is Unknown. Bots that pretend to be browsers are counted like any visitor, so a sudden spike on an odd address is usually one of them.",
        "Los países necesitan una base de geolocalización gratuita instalada con el sitio; sin ella, el país de cada visita figura como Unknown. Los bots que se hacen pasar por navegadores se cuentan como cualquier visitante, así que un pico repentino en una dirección rara suele ser uno de ellos."),
]});
