// Developer guide - HTTPS, proxies and several sites.
// Sources: develop_docs/reference/scripts.md (TLS), security.md (TLS, Client IP and proxies),
//          configuration.md, wap-gateway.md (Several sites), architecture.md

docPage({ link: "docs-tls", blocks: [

    p(
        "Boat Rudder speaks HTTP and HTTPS itself, on two ports, serving the same site on both. That is deliberate: a 1995 browser cannot do modern TLS, so plain HTTP is never redirected to HTTPS - each visitor uses what their browser can.",
        "Boat Rudder habla HTTP y HTTPS por sí mismo, en dos puertos, y sirve el mismo sitio en ambos. Es a propósito: un navegador de 1995 no puede usar TLS moderno, así que HTTP nunca se redirige a HTTPS; cada visitante usa lo que su navegador puede."),

    h2("A certificate on your machine", "Un certificado en tu máquina"),
    terminal("./boat_rudder_builder.sh createcert compiledebug rundebug"),
    p(
        "<code>createcert</code> writes a self-signed RSA 4096 certificate for localhost, valid two years, to <code>ssl/cert.pem</code> and <code>ssl/key.pem</code>. Set <code>ssl_enabled=1</code> and the HTTPS listener opens on <code>https_port</code>. Browsers warn about a self-signed certificate; import <code>ssl/cert.pem</code> into your system's trust store to stop it.",
        "<code>createcert</code> escribe un certificado RSA 4096 autofirmado para localhost, válido por dos años, en <code>ssl/cert.pem</code> y <code>ssl/key.pem</code>. Pon <code>ssl_enabled=1</code> y se abre el listener HTTPS en <code>https_port</code>. Los navegadores advierten sobre un certificado autofirmado; importa <code>ssl/cert.pem</code> al almacén de confianza del sistema para evitarlo."),

    code(
        "ssl_enabled=1\n" +
        "ssl_cert=./ssl/cert.pem\n" +
        "ssl_key=./ssl/key.pem\n" +
        "https_port=8443", "ini"),
    note(
        "ssl_cert and ssl_key have no default: a configuration of your own must name them. The shipped settings.conf already does.",
        "ssl_cert y ssl_key no tienen valor por defecto: una configuración propia debe indicarlos. El settings.conf incluido ya lo hace."),

    h2("A real certificate", "Un certificado real"),
    ol([
        "Get one from a certificate authority, for example with certbot --standalone.",
        "Copy the full chain (Let's Encrypt's fullchain.pem: your certificate, then its intermediates) to ssl/cert.pem and the key to ssl/key.pem.",
        "Set ssl_enabled=1 and restart.",
    ], [
        "Conseguí uno de una autoridad certificante, por ejemplo con certbot --standalone.",
        "Copia la cadena completa (fullchain.pem de Let's Encrypt: tu certificado y después sus intermedios) a ssl/cert.pem y la clave a ssl/key.pem.",
        "Pon ssl_enabled=1 y reinicia.",
    ]),
    ul([
        "The chain matters: the whole file is sent in the handshake. Clients that do not fetch a missing intermediate themselves - curl, Android, most libraries - fail with only the leaf certificate.",
        "A mismatched key: stops the server at startup rather than failing every handshake.",
        "Protocols: TLS 1.2 minimum; ECDHE with AES-GCM or ChaCha20 on 1.2, and TLS 1.3. No RC4, 3DES or export suites.",
        "Reinstalling: never touches the installed ssl/ - renew certificates there.",
    ], [
        "La cadena importa: el archivo entero se envía en el handshake. Los clientes que no buscan por su cuenta un intermedio faltante (curl, Android, la mayoría de las bibliotecas) fallan si solo está el certificado final.",
        "Una clave que no coincide: detiene el servidor al arrancar, en lugar de hacer fallar cada handshake.",
        "Protocolos: TLS 1.2 como mínimo; ECDHE con AES-GCM o ChaCha20 en 1.2, y TLS 1.3. Sin RC4, 3DES ni suites de exportación.",
        "Reinstalar: nunca toca el ssl/ instalado; renueva los certificados ahí.",
    ]),

    h2("Behind a reverse proxy", "Detrás de un proxy inverso"),
    p(
        "An HTTP proxy in front (nginx, Apache) hides the visitor's address. List the proxy in <code>trusted_proxies</code> and its <code>X-Real-IP</code> / <code>X-Forwarded-For</code> are believed - from that address only. Everyone else gets their socket address, whatever headers they send.",
        "Un proxy HTTP delante (nginx, Apache) oculta la dirección del visitante. Listá el proxy en <code>trusted_proxies</code> y se creen sus <code>X-Real-IP</code> / <code>X-Forwarded-For</code>, solo desde esa dirección. Para todos los demás se usa la dirección del socket, manden los encabezados que manden."),
    code("trusted_proxies=127.0.0.1,10.0.0.1", "ini"),
    note(
        "A proxy that rewrites requests breaks old browsers: it may answer HTTP/0.9 with headers, demand a Host header, or force HTTPS. Prefer a layer-4 front, below.",
        "Un proxy que reescribe peticiones rompe los navegadores antiguos: puede responder a HTTP/0.9 con encabezados, exigir un encabezado Host o forzar HTTPS. Es mejor un front de capa 4, como el de abajo."),

    h2("Several sites on one machine", "Varios sitios en una máquina"),
    p(
        "One process serves one site. Several sites are several installs, each with its own configuration, database and ports, behind a layer-4 front - HAProxy in <code>mode tcp</code> - that routes by Host or SNI without touching the bytes. The separate <strong>multi-br</strong> project sets this up; Boat Rudder only provides what a site behind such a front needs:",
        "Un proceso sirve un sitio. Varios sitios son varias instalaciones, cada una con su configuración, su base de datos y sus puertos, detrás de un front de capa 4 (HAProxy en <code>mode tcp</code>) que enruta por Host o SNI sin tocar los bytes. Lo arma el proyecto aparte <strong>multi-br</strong>; Boat Rudder solo aporta lo que necesita un sitio detrás de un front así:"),
    code(
        "listen_address=127.0.0.1\n" +
        "http_port=18080\n" +
        "https_port=18443\n" +
        "proxy_protocol=1\n" +
        "trusted_proxies=127.0.0.1\n" +
        "mongodb_db=second_site", "ini"),
    ul([
        "listen_address: binds loopback only, so nothing outside reaches the site except through the front.",
        "proxy_protocol: the front sends a PROXY v2 header (send-proxy-v2) with the visitor's address; it becomes the client address for logs, analytics and the per-IP limit.",
        "install.sh --dir: installs a second copy elsewhere, without a systemd unit; the tool that manages the sites runs and updates it.",
        "site_key and site_directory: browsers that send no Host (HTTP/0.9, early HTTP/1.0) cannot name a site, so they choose from a list and carry ?site= on every link.",
        "One WAP gateway for all sites: boat-rudder --wap-only with wap_upstream pointing at the front. See " + a("/page/docs-wap-gateway", "The WAP gateway") + ".",
    ], [
        "listen_address: escucha solo en loopback, así nada de afuera llega al sitio salvo a través del front.",
        "proxy_protocol: el front envía un encabezado PROXY v2 (send-proxy-v2) con la dirección del visitante; pasa a ser la dirección del cliente para logs, analíticas y el límite por IP.",
        "install.sh --dir: instala una segunda copia en otro lugar, sin unidad de systemd; la herramienta que administra los sitios la ejecuta y la actualiza.",
        "site_key y site_directory: los navegadores que no envían Host (HTTP/0.9, los primeros HTTP/1.0) no pueden nombrar un sitio, así que eligen de una lista y llevan ?site= en cada enlace.",
        "Un gateway WAP para todos los sitios: boat-rudder --wap-only con wap_upstream apuntando al front. Ver " + a("/page/docs-wap-gateway", "El gateway WAP") + ".",
    ]),
    table([
        ["Connection, with proxy_protocol=1", "Outcome"],
        ["PROXY header from a trusted_proxies peer", "Accepted; its address is the client's"],
        ["PROXY header from any other peer", "Closed - it could claim any address"],
        ["No header, from loopback", "Served as direct (the WAP gateway, the updater's health check)"],
        ["No header, from anywhere else", "Closed - it went around the front"],
        ["Malformed, over 528 bytes, or too slow", "Closed"],
    ], [
        ["Conexión, con proxy_protocol=1", "Resultado"],
        ["Encabezado PROXY de un par en trusted_proxies", "Aceptada; su dirección es la del cliente"],
        ["Encabezado PROXY de cualquier otro par", "Cerrada: podría afirmar cualquier dirección"],
        ["Sin encabezado, desde loopback", "Se sirve como directa (el gateway WAP, la verificación de salud del actualizador)"],
        ["Sin encabezado, desde cualquier otro lado", "Cerrada: esquivó el front"],
        ["Malformado, de más de 528 bytes o demasiado lento", "Cerrada"],
    ]),
    p(
        "Only the first header is read, before TLS and before HTTP, so a visitor cannot forge one through the front: the front's header always comes first.",
        "Solo se lee el primer encabezado, antes de TLS y antes de HTTP, así que un visitante no puede falsificar uno a través del front: el encabezado del front siempre llega primero."),
]});
