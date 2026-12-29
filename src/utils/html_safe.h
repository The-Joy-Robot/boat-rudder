#ifndef HTML_SAFE_H
#define HTML_SAFE_H

#include <stddef.h>

// What a writer types, made safe to put in a page: an Autor's entry must not
// be able to run a script in a reader's - or an Administrador's - browser.
// Every function returns a malloc'd string, NULL only on allocation failure;
// a NULL input reads as "".

// Length of the character reference `s` starts with ("&lt;", "&#124;"), 0 if
// it starts with none.
size_t html_char_ref_len(const char *s);

// Plain text (a title, a caption, a table cell) for markup or an attribute
// value: a tag typed in it shows as written. Character references are kept -
// they can't be markup, and stored texts have them. In WML (`epoch` -1) '$'
// is doubled: a lone one starts a variable reference.
char *html_safe_text(const char *text, int epoch);

// What a form field of the editor holds (a value="", a <textarea>), escaped
// whole, references too: the browser gives back exactly `text`.
char *html_safe_field(const char *text);

// An address for an href or src attribute, escaped like html_safe_text(): a
// path, or one with a scheme that only opens something (http, https, mailto,
// tel, ftp, gopher, gemini, news, irc). Any other - javascript:, data: -
// gives "#".
char *html_safe_url(const char *url, int epoch);

// Rich text (a paragraph, a list item) with only the tags and attributes that
// format it. A tag that is not on the list goes and its text stays; script,
// style, iframe and the like go with their content, as do comments and
// attributes such as onclick. What is left open is closed, so a text can't
// break the page around it.
char *html_safe_rich(const char *html);

#endif // HTML_SAFE_H
