#ifndef TEXT_EXCERPT_H
#define TEXT_EXCERPT_H

#include <stddef.h>

// The start of a summary or teaser, for places that cannot show it whole
// (a WML card, the featured news block's safety net). No database in here,
// so it can be tested alone.

// A malloc'd copy of `text` (NULL is read as "") of at most `max_bytes`
// bytes before the "..." it then ends with - or the whole text, unchanged,
// when it already fits. The cut goes back to the last space when there is
// one in the second half of the allowed length, and never splits a UTF-8
// sequence or an HTML character reference ("&amp;", "&#8230;"); trailing
// spaces and punctuation before the "..." are dropped. NULL only on
// allocation failure.
char *text_excerpt(const char *text, size_t max_bytes);

#endif // TEXT_EXCERPT_H
