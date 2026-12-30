#ifndef BACKGROUND_REMOVER_H
#define BACKGROUND_REMOVER_H

#include <stddef.h>

// "Remove background" in the image editor, the server's side: sends the
// picture to remove.bg, or to a rembg server (github.com/danielgatis/rembg,
// `rembg s`), and hands back the PNG they answer, transparent where the
// background was. translator_init() has done libcurl's global setup.

// `provider` is "removebg" (`key` its API key) or "rembg" (`url` the
// server's address, without /api/remove). Returns 0 with a malloc'd PNG in
// `out`, or -1 with nothing allocated and a short reason in `error`.
int background_remove(const char *provider, const char *key, const char *url,
                      const char *image, size_t image_len, char **out, size_t *out_len,
                      char *error, size_t error_size);

#endif // BACKGROUND_REMOVER_H
