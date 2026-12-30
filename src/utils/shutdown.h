#ifndef SHUTDOWN_H
#define SHUTDOWN_H

#include <pthread.h>
#include <time.h>

// How long stopping the server may wait for threads that are busy. A thread
// in the middle of a MongoDB operation while the database is down only comes
// back when the driver does (30 s by default), and systemd kills the process
// 10 s after asking it to stop (scripts/boat-rudder.service).

#define SHUTDOWN_WAIT_SECS 8   // for every wait together

// Starts the clock. Called once from main(), before the first *_stop().
void shutdown_begin(void);

// When a wait of `max_seconds` must give up: that long from now, or when
// SHUTDOWN_WAIT_SECS run out if that comes first. CLOCK_REALTIME, as
// pthread_cond_timedwait() takes it.
struct timespec shutdown_deadline(int max_seconds);

// pthread_join() up to shutdown_deadline(max_seconds). Returns 1 if joined, 0
// if the thread still runs - shutdown_abandon() is then already called.
int shutdown_join(pthread_t thread, int max_seconds);

// A thread was left running: nothing it may use can be freed any more, so
// main() ends the process as it is (shutdown_abandoned()).
void shutdown_abandon(void);
int  shutdown_abandoned(void);

#endif // SHUTDOWN_H
