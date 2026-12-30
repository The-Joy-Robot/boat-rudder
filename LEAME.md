# Boat Rudder

**Un sitio web para todos los navegadores de la historia de la web.**

[![Versión](https://img.shields.io/badge/versi%C3%B3n-1.0.0-0a7?style=flat-square)](CHANGELOG.md)
[![Escrito en C17](https://img.shields.io/badge/C-17-555?style=flat-square)](develop_docs/reference/style-guide.md)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-a33?style=flat-square)](LICENCIA)

[English](README.md)

<p align="center">
  <img src="develop_docs/images/epoch-3.jpg" alt="Un sitio hecho con Boat Rudder en un navegador actual, con el tema oscuro" width="820">
</p>

Boat Rudder es un servidor web y gestor de contenidos escrito en C. Tiene un objetivo poco común:
que un sitio hecho con él se pueda abrir en **cualquier navegador que haya existido**. Eso incluye
el navegador de línea de comandos de 1991, NCSA Mosaic en Windows 3.1, Netscape 4, un teléfono
Nokia 7110 por WAP y el navegador que estás usando ahora.

No lo logra con una versión "ligera" del sitio. Cada página se genera en el momento, para cada
visitante, con el marcado más simple que su navegador puede leer. Los mismos artículos, menú, tema
y comentarios llegan a una computadora de 1993 como tablas HTML 3.2 y a un teléfono como WML
compilado.

---

## La idea

Gran parte de la web antigua ya no existe, y las máquinas que la recorrían no pueden abrir los
sitios de hoy. Una computadora de 1996 no falla ante una página moderna por ser lenta. Falla porque
nunca oyó hablar de CSS, UTF-8 ni HTTPS.

Boat Rudder permite que coleccionistas, museos y comunidades de computación retro publiquen un sitio
vivo que esas máquinas todavía pueden usar. Para todos los demás, funciona además como un sitio
moderno. Escribes en un navegador actual, y cada visitante recibe algo que su equipo puede mostrar.

## Cinco épocas, un solo sitio

El servidor lee el User-Agent de cada petición y le asigna una de cinco **épocas**. Cada época tiene
sus propias plantillas y reglas:

| Época | Pensada para | Qué recibe | Navegadores |
|---|---|---|---|
| **3** Moderna | 2021 en adelante | HTML5, CSS grid, JavaScript | Chrome, Firefox, Safari, Edge |
| **2** Media | 1997-2006 | HTML 4.01, CSS1 en línea | Netscape 4, Internet Explorer 5 |
| **1** Temprana | 1993-1996 | Tablas HTML 3.2 y `<font>`, Latin-1 | NCSA Mosaic, Netscape 2 |
| **0** Texto | 1991 en adelante | HTML 2.0, texto plano, incluso HTTP/0.9 | Line Mode Browser, Lynx, Cello |
| **-1** WAP | 1999-2005 | WML 1.1, compilado a WBXML | Nokia 7110, UP.Browser |

<table>
  <tr>
    <td align="center" width="50%"><img src="develop_docs/images/epoch-2.jpg" alt="Época 2"><br><sub><b>Época 2</b>: HTML 4.01 y CSS1, como lo muestra Internet Explorer 5</sub></td>
    <td align="center" width="50%"><img src="develop_docs/images/epoch-1.jpg" alt="Época 1"><br><sub><b>Época 1</b>: HTML 3.2, sin CSS, como lo muestra NCSA Mosaic</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="develop_docs/images/epoch-0.gif" alt="Época 0"><br><sub><b>Época 0</b>: texto, como lo muestra Lynx</sub></td>
    <td align="center"><img src="develop_docs/images/epoch-wap.jpg" alt="WAP"><br><sub><b>WAP</b>: WML en la pantalla Palm con Neomar</sub></td>
  </tr>
</table>

Cuando un navegador antiguo no puede mostrar algo, Boat Rudder ofrece una alternativa en lugar de
dejar un hueco:

- **Videos, imágenes y galerías** se convierten en **códigos QR**, que se escanean con el teléfono
  que está al lado de la máquina antigua. En los navegadores de texto, los QR se dibujan con
  caracteres.
- **El código fuente** se resalta en el servidor en 22 lenguajes, desde C y Python hasta
  ensamblador 6502 y BASIC. Cada época recibe los colores que puede dibujar.
- **El texto con acentos** se envía en Latin-1 a los navegadores anteriores a Unicode.
- **Los teléfonos o Palm con WAP** reciben páginas divididas en mazos de un solo paquete. Un gateway WAP 1.x
  incorporado se las sirve a dispositivos reales por UDP.

Las reglas que deciden la época de cada navegador son datos, no código. Puedes probarlas y
cambiarlas desde el panel.

---

## Qué hace

**Para los lectores**

- Un blog, una sección de noticias y páginas, con categorías, búsqueda y una vista general en `/content`
- Comentarios desde todas las épocas, con confirmación por correo y un desafío propio (sin captcha de terceros)
- Varios idiomas por sitio, y temas claro y oscuro a elección del visitante
- Sin cookies de seguimiento. Las analíticas cuentan visitas por día, época, navegador, sistema y
  país, y nunca guardan direcciones IP.

**Para quienes escriben**

- Un editor visual que muestra la página tal como se publicará. Tiene 16 tipos de bloque: texto,
  imágenes, galerías, tablas, código, sesiones de terminal, videos de YouTube, artículos
  relacionados y más.
- Borradores, guardado automático y traducción de una entrada a los demás idiomas del sitio
- Una biblioteca de medios que crea, a partir de una sola subida, todos los tamaños que necesita
  cada época (JPEG para navegadores modernos, GIF pequeños para los antiguos)
- Un editor de imágenes en la biblioteca: recortar, ocultar zonas sensibles, dibujar, escribir texto,
  rotar, ajustar el color y quitar el fondo

**Para quienes administran**

- Cinco roles: Administrador, Autor, Moderador, Observador (solo lectura) y Comentarista
- Un personalizador de temas con vista previa en vivo para cada época: colores, logo, banner, pie
  de página, fuentes y CSS
- Una vista previa de cualquier página tal como la muestra cada época, sin hardware antiguo
- Actualizaciones firmadas desde el panel, con vuelta atrás
- Extensiones: programas aparte que agregan sus propias páginas al panel, y se actualizan y
  reinician con un clic

**Por dentro**

- Un único binario en C17 sobre hilos POSIX. Necesita MongoDB, OpenSSL, libsodium, libqrencode y libcurl.
- HTTPS opcional, límites anti-DDoS, protección CSRF, contraseñas con Argon2id
- Funciona solo o detrás de un proxy de capa 4 (protocolo PROXY v1/v2)

<table>
  <tr>
    <td align="center" width="50%"><img src="develop_docs/images/editor-overview.jpg" alt="Editor de entradas"><br><sub>El editor de entradas</sub></td>
    <td align="center" width="50%"><img src="develop_docs/images/customizer.jpg" alt="Personalizador de temas"><br><sub>El personalizador de temas, época por época</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="develop_docs/images/epoch-preview.jpg" alt="Vista previa por época"><br><sub>Vista previa del sitio como época 1</sub></td>
    <td align="center"><img src="develop_docs/images/analytics.jpg" alt="Analíticas"><br><sub>Visitas por época, sin cookies</sub></td>
  </tr>
</table>

---

## Inicio rápido

En Debian o Ubuntu, con MongoDB ya en marcha:

```bash
sudo apt install cmake gcc pkg-config libssl-dev libmongoc-dev libsodium-dev libqrencode-dev libcurl4-openssl-dev
./boat_rudder_builder.sh compiledebug rundebug
```

El servidor lee `configs/settings.conf` y sirve `html/`. Ese archivo trae los valores de una máquina
de desarrollo (puerto 80, HTTPS activado), así que cópialo a `configs/local.conf`, ajusta la copia
y ejecútala con `rundebug@local`. Todas las claves están documentadas en
[configuration.md](develop_docs/reference/configuration.md).

No hay asistente de instalación: la primera cuenta de administrador se crea directamente en la base
de datos. La página *Inicio rápido* de la documentación del sitio (más abajo) muestra cómo, paso a
paso. [scripts.md](develop_docs/reference/scripts.md) cubre macOS, Fedora y la instalación como
servicio de systemd.

---

## Documentación

- **Documentación del sitio**: una guía de usuario y una guía para desarrolladores, en inglés y
  español, publicadas como páginas de un sitio Boat Rudder. Sus fuentes están en
  [develop_docs/site-docs/](develop_docs/site-docs/), y un solo comando las carga en cualquier sitio.
- **[Visión general del proyecto](develop_docs/boat-rudder.md)**: el servidor, la estrategia de
  épocas, el ciclo de una petición y la hoja de ruta.
- **[Referencia](develop_docs/reference/)**: un documento por subsistema, que cubre rutas, modelo de
  datos, renderizado, temas, seguridad, el gateway WAP y las extensiones.
- **[CHANGELOG](CHANGELOG.md)**: qué cambió en cada versión.

La documentación técnica de `develop_docs/` está en inglés.

## Hoja de ruta

Lo que viene, en orden de prioridad:

1. Feeds RSS y JSON
2. Una API de noticias y blog para aplicaciones cliente
3. Un servidor de video RealPlayer
4. Contenido y comentarios mediante un Micro-BBS
5. Chat por IRC

## Estructura del proyecto

```
src/            el servidor: web_server, html_builder, modules, db, utils, wap_gateway, extensions
html/           plantillas, temas, recursos y el contenido subido del sitio
configs/        settings.conf
scripts/        compilación, ejecución, instalación, actualización y respaldos
sdk/            brext, el SDK en C para extensiones
tests/          pruebas unitarias (ctest)
develop_docs/   visión general, referencia, planes, diagramas y la documentación del sitio
```

---

## Licencia

MIT. Consulta [LICENCIA](LICENCIA).

## Contacto

**Jonathan Pablo Toledo Moya**
info@thejoyrobot.com
