// Developer guide - The WAP gateway.
// Source: develop_docs/reference/wap-gateway.md, configuration.md (WAP gateway)

docPage({ link: "docs-wap-gateway", blocks: [

    p(
        "A WAP 1.x phone does not speak HTTP. It sends WSP requests over UDP to its operator's gateway, which fetched the page, compiled the WML to binary WBXML and answered. Those gateways have been gone for twenty years. <code>src/wap_gateway/</code> is one, built into the server and reduced to what one site needs - tested end to end on a real Palm running Neomar/Rover 1.5.",
        "Un teléfono WAP 1.x no habla HTTP. Envía peticiones WSP por UDP al gateway de su operador, que traía la página, compilaba el WML a WBXML binario y respondía. Esos gateways desaparecieron hace veinte años. <code>src/wap_gateway/</code> es uno, integrado en el servidor y reducido a lo que necesita un sitio; está probado de punta a punta en una Palm real con Neomar/Rover 1.5."),
    note(
        "You do not need the gateway to serve WAP: any WML browser or emulator that speaks HTTP gets epoch -1 directly. The gateway is for real devices.",
        "No hace falta el gateway para servir WAP: cualquier navegador o emulador WML que hable HTTP recibe la época -1 directamente. El gateway es para dispositivos reales."),

    h2("How a phone reaches it", "Cómo llega un teléfono"),
    code(
        "Phone / PDA --UDP to its hardwired gateway IP--> PC running trc-wap-relay\n" +
        "                                                   claims that dead IP locally,\n" +
        "                                                   forwards the datagrams unchanged\n" +
        "                                                   |\n" +
        "                                                   v\n" +
        "                              boat-rudder WAP gateway (UDP 49300 / 9200)\n" +
        "                                                   | GET <path>?preview_epoch=-1&wml_pages=all\n" +
        "                                                   v\n" +
        "                              boat-rudder HTTP listener (127.0.0.1:http_port)", ""),
    p(
        "A phone's gateway address is burned into its settings. <strong>trc-wap-relay</strong>, a separate program on the computer the device connects through (serial, infrared, PPP), claims that address and relays to <code>wap_gateway_ips</code> - so Boat Rudder needs no special network privileges.",
        "La dirección del gateway está grabada en la configuración del teléfono. <strong>trc-wap-relay</strong>, un programa aparte en la computadora a través de la cual se conecta el dispositivo (serie, infrarrojo, PPP), toma esa dirección y reenvía a <code>wap_gateway_ips</code>; así Boat Rudder no necesita privilegios de red especiales."),

    h2("Turning it on", "Activarlo"),
    code(
        "wap_gateway_enabled=1\n" +
        "wap_gateway_ips=192.168.1.10\n" +
        "wap_gateway_rover_port=49300\n" +
        "wap_gateway_wsp_port=9200\n" +
        "wap_gateway_rate_limit=60\n" +
        "trusted_proxies=127.0.0.1", "ini"),
    ul([
        "wap_gateway_ips: bind only the address the relay forwards to. Empty binds every interface.",
        "Ports: 49300 is Palm Neomar/Rover's WTP framing; 9200 is standard connectionless WSP, implemented to the spec but untested on real phones. 0 turns one off.",
        "trusted_proxies=127.0.0.1: the gateway's fetches carry the phone's address in X-Forwarded-For; trusting loopback lets analytics see the phone instead of 127.0.0.1.",
        "Firewall: keep UDP 49300 and 9200 closed to the internet unless relays elsewhere should reach it.",
    ], [
        "wap_gateway_ips: escucha solo en la dirección a la que reenvía el relay. Vacío escucha en todas las interfaces.",
        "Puertos: 49300 es el formato WTP de Palm Neomar/Rover; 9200 es WSP estándar sin conexión, implementado según la especificación pero sin probar en teléfonos reales. 0 desactiva uno.",
        "trusted_proxies=127.0.0.1: las peticiones del gateway llevan la dirección del teléfono en X-Forwarded-For; confiar en loopback permite que las analíticas vean el teléfono en lugar de 127.0.0.1.",
        "Firewall: mantén UDP 49300 y 9200 cerrados hacia internet, salvo que deban llegar relays de otros lugares.",
    ]),

    h2("One datagram in, one datagram out", "Un datagrama entra, un datagrama sale"),
    code(
        "recvfrom() -> handle_datagram()\n" +
        "  framing check            rover: WTP Invoke header; wsp: TID byte\n" +
        "  PDU type                 0x40-0x44 (Get family) or 0x60 (Post); anything else ignored\n" +
        "  URI                      at most 1000 bytes; a Post brings its content type and body\n" +
        "  rate_allow(source IP)    over the limit: dropped silently\n" +
        "  handle_request()\n" +
        "    __page=N read and removed from the URI\n" +
        "    fetch_page(host, path + \"preview_epoch=-1&wml_pages=all\")   up to 3 redirects\n" +
        "    200 WML   -> wbxml_compile_page(page N) -> WSP Reply, application/vnd.wap.wmlc\n" +
        "    200 WBMP  -> passed through as image/vnd.wap.wbmp\n" +
        "    404       -> a Not found card\n" +
        "    no answer -> a The site is not responding card\n" +
        "sendto() from the socket the request arrived on", ""),
    ul([
        "The fetch: a plain HTTP/1.0 request to this server's own listener - so it passes the same connection limits and is counted by analytics with epoch WML. 10 s timeout, 1 MiB response at most.",
        "preview_epoch=-1: forces the WML rendering, so a phone gets exactly what the epoch -1 templates produce over HTTP.",
        "One thread: poll() over every socket with a 500 ms timeout, one request at a time. A slow page delays every phone.",
        "Forms: a WML <go method=\"post\"> arrives as a WSP Post and is forwarded as an HTTP POST with the phone's own User-Agent. It must fit one datagram (4096 bytes) - that is why WAP's comment field takes 300 characters.",
    ], [
        "La petición: una petición HTTP/1.0 simple al propio listener de este servidor, así pasa por los mismos límites de conexión y las analíticas la cuentan con época WML. 10 s de espera, como mucho 1 MiB de respuesta.",
        "preview_epoch=-1: fuerza el renderizado WML, así un teléfono recibe exactamente lo que producen las plantillas de la época -1 por HTTP.",
        "Un hilo: poll() sobre todos los sockets con 500 ms de espera, una petición por vez. Una página lenta demora a todos los teléfonos.",
        "Formularios: un <go method=\"post\"> de WML llega como un WSP Post y se reenvía como un POST HTTP con el User-Agent del propio teléfono. Tiene que entrar en un datagrama (4096 bytes); por eso el campo de comentario en WAP admite 300 caracteres.",
    ]),

    h2("WBXML and single-packet pages", "WBXML y páginas de un paquete"),
    p(
        "<code>src/wap_gateway/wbxml.c</code> parses the deck into a small tree and compiles it to WBXML 1.1 (WML code page 0, inline strings, UTF-8). Unknown tags are dropped and their text kept; every site-relative link is made absolute with the requested <code>scheme://host</code>.",
        "<code>src/wap_gateway/wbxml.c</code> analiza el deck en un árbol chico y lo compila a WBXML 1.1 (página de código 0 de WML, cadenas en línea, UTF-8). Las etiquetas desconocidas se descartan y se conserva su texto; cada enlace relativo al sitio se vuelve absoluto con el <code>scheme://host</code> pedido."),
    p(
        "A connectionless reply is one UDP datagram, and Palm Rover renders nothing past one packet of about 975 bytes. So the first card is cut into pages of at most <strong>860 compiled bytes</strong> (<code>WAP_PAGE_BYTES</code>), at word boundaries, each ending with &lt;&lt; Prev / Next &gt;&gt; links that ask for the same URI with <code>__page=N</code>. The same splitter, with the same limit, paginates WML sent over HTTP - a page looks the same through the gateway and in an emulator.",
        "Una respuesta sin conexión es un datagrama UDP, y la Palm Rover no muestra nada más allí de un paquete de unos 975 bytes. Por eso la primera tarjeta se corta en páginas de como mucho <strong>860 bytes compilados</strong> (<code>WAP_PAGE_BYTES</code>), en límites de palabra, cada una con enlaces &lt;&lt; Prev / Next &gt;&gt; que piden la misma URI con <code>__page=N</code>. El mismo divisor, con el mismo límite, pagina el WML enviado por HTTP: una página se ve igual a través del gateway que en un emulador."),

    h2("Abuse protection", "Protección contra abusos"),
    p(
        "UDP has no handshake, so a request with a forged source address sends its reply to someone else - and replies are about 20 times the request. An unlimited gateway is a free traffic amplifier. <code>rate_allow()</code> answers at most <code>wap_gateway_rate_limit</code> requests per minute per IP, in a 256-entry table only the gateway thread touches; the first drop of each window is logged. A real phone makes a handful of requests a minute and never notices.",
        "UDP no tiene handshake, así que una petición con dirección de origen falsificada envía su respuesta a otro, y las respuestas son unas 20 veces la petición. Un gateway sin límite es un amplificador de tráfico gratuito. <code>rate_allow()</code> responde como mucho <code>wap_gateway_rate_limit</code> peticiones por minuto por IP, en una tabla de 256 entradas que solo toca el hilo del gateway; se registra el primer descarte de cada ventana. Un teléfono real hace unas pocas peticiones por minuto y nunca lo nota."),

    h2("Several sites: wap_upstream and --wap-only", "Varios sitios: wap_upstream y --wap-only"),
    p(
        "A phone has one gateway address, so on a machine with several sites one gateway serves them all. Every WAP request carries the full URL, and its host is enough to route it:",
        "Un teléfono tiene una sola dirección de gateway, así que en una máquina con varios sitios un gateway los sirve a todos. Cada petición WAP lleva la URL completa, y su host alcanza para enrutarla:"),
    code(
        "phone -UDP-> boat-rudder --wap-only -HTTP, Host: example.org, PROXY v1 <phone>->\n" +
        "             wap_upstream (HAProxy, accept-proxy) -by Host, send-proxy-v2-> that site", ""),
    terminal("bin/boat-rudder -c ./configs/wap.conf --wap-only"),
    p(
        "<code>--wap-only</code> runs the gateway alone - no HTTP listener, no MongoDB - and requires <code>wap_gateway_enabled=1</code> and <code>wap_upstream</code>. It only ever fetches from <code>wap_upstream</code>, never from the host a phone names, so it cannot be used as an open proxy.",
        "<code>--wap-only</code> ejecuta solo el gateway (sin listener HTTP, sin MongoDB) y requiere <code>wap_gateway_enabled=1</code> y <code>wap_upstream</code>. Solo trae páginas de <code>wap_upstream</code>, nunca del host que nombra un teléfono, así que no puede usarse como proxy abierto."),

    h2("Not supported", "Sin soporte"),
    ul([
        "Connection-oriented WSP (UDP 9201) and WTLS (9202, 9203).",
        "WTP segmentation and reassembly - hence single-packet pages and single-datagram posts.",
        "IPv6 sockets.",
        "A page size per device: one 860-byte limit for every client.",
    ], [
        "WSP orientado a conexión (UDP 9201) y WTLS (9202, 9203).",
        "Segmentación y reensamblado de WTP; de ahí las páginas de un paquete y los envíos de un datagrama.",
        "Sockets IPv6.",
        "Un tamaño de página por dispositivo: un único límite de 860 bytes para todos los clientes.",
    ]),
    shot("guide-epoch-wap",
        "The theme customizer's WAP preview: what a phone shows of the home page.",
        "La vista previa WAP del personalizador de temas: lo que muestra un teléfono de la portada.", 30),
]});
