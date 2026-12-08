// src/utils/text_excerpt.c: where a summary is cut when it does not fit.

#include "../src/utils/text_excerpt.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int failures = 0;
static int checks = 0;

static void expect(const char *input, size_t max, const char *want) {
    char *got = text_excerpt(input, max);
    checks++;
    if (!got || strcmp(got, want) != 0) {
        printf("FAIL \"%s\" (%zu): got \"%s\", wanted \"%s\"\n",
               input ? input : "(null)", max, got ? got : "(null)", want);
        failures++;
    }
    free(got);
}

int main(void) {
    expect(NULL, 10, "");
    expect("", 10, "");
    expect("short", 10, "short");                       // fits: unchanged, no "..."
    expect("exactly10!", 10, "exactly10!");
    expect("two busy weeks for us", 12, "two busy...");  // back to the last space
    expect("two busy weeks, for us", 15, "two busy weeks...");  // no trailing comma
    expect("supercalifragilistic", 8, "supercal...");   // no space in reach: hard cut
    expect("año más pequeño", 2, "a...");               // "ñ" is 2 bytes: never split
    expect("ab ñ", 3, "ab...");
    expect("Rock &amp; roll forever", 9, "Rock...");    // "&amp;" kept whole or dropped
    expect("AT&amp;T rocks", 6, "AT...");
    expect("x &#8230; y and more", 7, "x...");
    expect("ok; then more words here", 4, "ok...");     // a lone ';' is not an entity

    printf("%d/%d checks passed\n", checks - failures, checks);
    return failures ? 1 : 0;
}
