#define _GNU_SOURCE

#include "shutdown.h"

// Only main()'s thread stops things: no locking.
static struct timespec g_end;
static int             g_abandoned;

void shutdown_begin(void) {
    clock_gettime(CLOCK_REALTIME, &g_end);
    g_end.tv_sec += SHUTDOWN_WAIT_SECS;
}

struct timespec shutdown_deadline(int max_seconds) {
    struct timespec t;
    clock_gettime(CLOCK_REALTIME, &t);
    t.tv_sec += max_seconds;
    if (g_end.tv_sec && (t.tv_sec > g_end.tv_sec ||
                         (t.tv_sec == g_end.tv_sec && t.tv_nsec > g_end.tv_nsec)))
        return g_end;
    return t;
}

int shutdown_join(pthread_t thread, int max_seconds) {
    struct timespec deadline = shutdown_deadline(max_seconds);
    if (pthread_timedjoin_np(thread, NULL, &deadline) == 0) return 1;
    shutdown_abandon();
    return 0;
}

void shutdown_abandon(void)   { g_abandoned = 1; }
int  shutdown_abandoned(void) { return g_abandoned; }
