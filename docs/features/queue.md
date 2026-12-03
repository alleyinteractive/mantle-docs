---
title: Queues
description: Dispatch jobs and closures to a database-backed queue that runs them in the background.
---

# Queues

Mantle provides a Queue interface for queueing asynchronous jobs that should be
run in the background instead of blocking the user's request. Jobs are stored in
a dedicated `{prefix}mantle_queue` database table and processed by WordPress
cron. The process is abstracted so that another queue provider could be used,
but only the database-backed queue is supported out of the box.

:::tip Mantle's Queue System Can Be Used In Any WordPress Project

Mantle's queue system is designed to be used in any WordPress project, not just
those built with Mantle. You can instantiate the bootloader and then use the
queue without any additional setup.

```php
use function Mantle\Queue\dispatch;

// Instantiate the bootloader.
bootloader()->boot();

// Dispatch a job.
dispatch( function () {
		// Perform some task...
} );
```
:::

## Creating Jobs

Application jobs are stored in the `app/jobs` directory. Jobs can be generated
with the `make:job` command:

```bash
bin/mantle make:job Send_Welcome_Email
```

That will generate a new job class in `app/jobs/class-send-welcome-email.php` that
looks like this:

```php
namespace App\Jobs;

use Mantle\Contracts\Queue\Can_Queue;
use Mantle\Contracts\Queue\Job;
use Mantle\Queue\Dispatchable;
use Mantle\Queue\Queueable;

/**
 * Send_Welcome_Email Job.
 */
class Send_Welcome_Email implements Job, Can_Queue {
	use Queueable, Dispatchable;

	/**
	 * Handle the job.
	 */
	public function handle() {
		// Handle it here!
	}
}
```

## Dispatching Jobs

Once you have a job class you can dispatch to it from anywhere in your
application.

```php
use App\Jobs\Send_Welcome_Email;

Send_Welcome_Email::dispatch( $arguments_to_pass_to_constructor );
```

Any arguments passed to the `dispatch` method will be passed to the job's
constructor. The job will be serialized and stored in the database until it is
processed.

You can also dispatch using the `dispatch` helper function:

```php
dispatch( new Send_Welcome_Email( $arguments_to_pass_to_constructor ) );
```

If you need any application services in your job, you can type-hint them in the
handle method and they will be injected automatically:

```php
namespace App\Jobs;

use App\Models\Post;
use App\Services\Example_Service;
use Mantle\Contracts\Queue\Can_Queue;
use Mantle\Contracts\Queue\Job;
use Mantle\Queue\Dispatchable;
use Mantle\Queue\Queueable;

class Send_Welcome_Email implements Job, Can_Queue {
	use Queueable, Dispatchable;

	/**
	 * Create a new job instance.
	 *
	 * @param Post $post
	 */
	public function __construct( public Post $post ) {}

	/**
	 * Handle the job.
	 */
	public function handle( Example_Service $service ) {
		// Service is automatically injected at runtime.
	}
}
```

The above job can be dispatched like this:

```php
$post = App\Models\Post::find( 1 );

Example_Job::dispatch( $post );
```

### Dispatching Closures/Anonymous Functions

Closures can be dispatched to the queue as well. The closure will be serialized
and unserialized when it is run. Dispatching an anonymous function is an
incredibly powerful tool that can quickly take an expensive operation and move
it to the background.

```php
$post = App\Models\Post::find( 1 );

dispatch( function () use ( $post ) {
	$post->perform_expensive_operation();
} );
```

Using the `catch` method, you may provide a closure that should be executed if
the queued closure fails to complete successfully after exhausting all of your
queue's configured retry attempts.

```php
dispatch( function () {
	// Perform some task...
} )->catch( function ( Throwable $e ) {
	// Send the exception to Sentry, etc...
} );
```

### Delayed Dispatching

A job can be delayed so that it isn't processed until a later time. The `delay`
method accepts the number of seconds to delay the job or a `DateTimeInterface`
instance:

```php
// Run the job in 10 minutes.
Example_Job::dispatch()->delay( 600 );

// Run the job tomorrow.
Example_Job::dispatch()->delay( now()->addDay() );
```

### Dispatch Synchronously

A job can be invoked synchronously and will be run in the current request.

```php
Example_Job::dispatch_now();
```

### Dispatching After the Request is Sent

If you need to dispatch a job after the response has been sent to the user, you
can use the `dispatch_after_response` method. This is useful for deferring
actions that should be executed after the response has been sent to the user but
before the request is completed.

```php
dispatch( function () {
		// Perform some task...
} )->after_response();

// Or with a job class:
Example_Job::dispatch_after_response();
```

### Multiple Queues

To allow for some priority between jobs a job can be sent to a specific queue.
By default all jobs will be sent to the `default` queue. A job can be
selectively sent to a smaller/different queue to allow for some priority among
jobs.

```php
// Sent to the 'default' queue.
Example_Job::dispatch();

// Sent to the 'priority' queue.
Example_Job::dispatch()->on_queue( 'priority' );
```

Dispatching to an isolated/smaller queue can be useful for ensuring that a
specific job is processed before others. For example, a job that sends a welcome
email to a new user might be sent to a `welcome-email` queue to ensure that it
is processed before other jobs that are sent to a larger `default` queue.

## Handling Failed Jobs

If a job throws an exception, it will be marked as failed. A job can define a
`failed()` method that will be called with the exception when the job fails, as
well as a `completed()` method that will be called when the job completes
successfully:

```php
namespace App\Jobs;

use Mantle\Contracts\Queue\Can_Queue;
use Mantle\Contracts\Queue\Job;
use Mantle\Queue\Dispatchable;
use Mantle\Queue\Queueable;
use Throwable;

class Sync_Post implements Job, Can_Queue {
	use Queueable, Dispatchable;

	public function handle(): void {
		// Sync the post...
	}

	public function failed( Throwable $e ): void {
		// Notify the team about the failure...
	}

	public function completed(): void {
		// Log the successful sync...
	}
}
```

### Retrying Failed Jobs

A job is attempted once by default. To retry a job when it fails, add the
`#[Tries]` attribute to the job class with the maximum number of times the job
may be attempted. The `#[Retry_Backoff]` attribute sets the number of seconds to
wait before each retry:

```php
use Mantle\Contracts\Queue\Can_Queue;
use Mantle\Contracts\Queue\Job;
use Mantle\Queue\Attributes\Retry_Backoff;
use Mantle\Queue\Attributes\Tries;
use Mantle\Queue\Dispatchable;
use Mantle\Queue\Queueable;

#[Tries( 3 )]
#[Retry_Backoff( 60 )]
class Sync_Post implements Job, Can_Queue {
	use Queueable, Dispatchable;
}
```

Queue attributes are inherited, so a base job class can set defaults that its
child classes override by declaring the attribute again.

An attempt is counted when a worker starts the job, not when it finishes. A job
that crashes its worker (a fatal error or a timeout that kills the PHP process)
still uses up an attempt, and once it is out of tries it is marked as failed
instead of being retried forever. The `failed()` method is called each time an
attempt throws, so it may run more than once for a job with multiple tries.

Failed jobs can also be retried manually from the [queue admin](#queue-admin).
Retrying a job from the admin resets its attempts.

### Job Timeout

While a job is running it is locked to prevent it from being run more than once.
The lock is held for 10 minutes by default. Jobs that take longer can increase
the lock by adding the `#[Timeout]` attribute with the number of seconds the job
may run for:

```php
use Mantle\Contracts\Queue\Can_Queue;
use Mantle\Contracts\Queue\Job;
use Mantle\Queue\Attributes\Timeout;
use Mantle\Queue\Dispatchable;
use Mantle\Queue\Queueable;

#[Timeout( 1800 )]
class Import_Feed implements Job, Can_Queue {
	use Queueable, Dispatchable;
}
```

If a worker is killed while a job is running, the job stays locked until its
timeout passes. When a batch starts, the queue schedules a run for the moment
the oldest lock expires so that the job is picked up again by another worker
(counting as another attempt).

### Job Attributes

Every job setting is an attribute from the `Mantle\Queue\Attributes` namespace
added to the job class:

| Attribute | Default | Description |
| --- | --- | --- |
| [`#[Tries( int $tries )]`](#retrying-failed-jobs) | `1` | Maximum number of times the job may be attempted. |
| [`#[Retry_Backoff( int $seconds )]`](#retrying-failed-jobs) | `0` | Seconds to wait before each retry. |
| [`#[Timeout( int $seconds )]`](#job-timeout) | `600` | Seconds the job stays locked while it runs. |

## Queue Worker

The queue worker is a scheduled task that runs via cron to process batches of
queued jobs. When a queue job is dispatched, it is stored in the database and a
queue worker batch is scheduled to run. The queue worker will process a batch of
5 jobs by default and can be configured via the `queue.batch_size` configuration
value or `QUEUE_BATCH_SIZE` environment variable.

The queue worker also supports concurrent processing of job batches. By default,
only a single batch will be processed at a time. For sites with a lot of queued
jobs, it may be beneficial to process multiple batches concurrently. This can be
configured via the `queue.max_concurrent_batches` configuration value or
`QUEUE_MAX_CONCURRENT_BATCHES` environment variable. The default value is 1,
meaning only a single batch will be processed at a time. A value of 2 would
allow for two batches to be processed concurrently, and so on. The value should
be adjusted based on the site's server resources and the number of queued jobs.

Multiple workers can safely run against the same queue at the same time. Each
job is claimed with an atomic database update before it runs, so a job is never
run by two workers at once.

Jobs will be deleted from the queue after a week once they have either completed
or failed. This can be configured via the `queue.delete_after` configuration
value or `QUEUE_DELETE_AFTER` environment variable. The cleanup runs daily at
midnight through the [task scheduler](./scheduling-tasks.md), and the schedule can be
changed with the `mantle_queue_cleanup_schedule` filter:

```php
// Clean up old jobs every hour instead.
add_filter( 'mantle_queue_cleanup_schedule', fn () => '0 * * * *' );
```

### Running the Queue Manually

The queue can be processed from the command line with the `queue:run` command.
The command accepts the name of the queue to run (defaulting to `default`) and
an optional `--count` of jobs to process (defaulting to the batch size):

```bash
wp mantle queue:run
wp mantle queue:run priority --count=50
```

Old completed and failed jobs can be deleted immediately with the
`queue:cleanup` command:

```bash
wp mantle queue:cleanup
```

## Job Storage

Jobs are stored in the `{prefix}mantle_queue` table (for example,
`wp_mantle_queue`). The table is created automatically when the queue service
provider boots and its schema version is tracked in the `mantle_queue_db_version`
option. On multisite, each site gets its own table: it is created when a new
site is initialized and dropped by WordPress when the site is deleted.

Each row holds the serialized job along with its queue, status, attempts, and
the time it becomes available to run. A job moves through the following
statuses, available as the `Mantle\Queue\Jobs\Status` enum:

| Status | Description |
| --- | --- |
| `pending` | Waiting to be run. Delayed jobs and jobs waiting on a retry backoff stay pending until their scheduled time. |
| `running` | Claimed by a worker and locked until its [timeout](#job-timeout) passes. |
| `completed` | Ran successfully. |
| `failed` | Threw an exception and has no attempts left. |

Every job also keeps a log of the events that happened to it (starting,
finishing, failing with the exception and stack trace, and retrying), which is
shown on the job's page in the [queue admin](#queue-admin).

The table can be queried like any other model through
`Mantle\Queue\Jobs\Database_Job_Record`:

```php
use Mantle\Queue\Jobs\Database_Job_Record;
use Mantle\Queue\Jobs\Status;

$failed = Database_Job_Record::query()
	->where( 'queue', 'default' )
	->where( 'status', Status::FAILED->value )
	->get();
```

## Configuration

The queue is configured in the application's `config/queue.php` file:

| Key | Environment Variable | Default | Description |
| --- | --- | --- | --- |
| `default` | `QUEUE_CONNECTION` | `wordpress` | The queue provider to use. |
| `batch_size` | `QUEUE_BATCH_SIZE` | `5` | The number of jobs processed in one run of the queue. |
| `max_concurrent_batches` | `QUEUE_MAX_CONCURRENT_BATCHES` | `1` | The maximum number of batches that can run concurrently. |
| `delete_after` | `QUEUE_DELETE_AFTER` | 1 week | Seconds to keep completed and failed jobs before deleting them. |
| `enable_admin` | `QUEUE_ENABLE_ADMIN` | `true` | Whether to show the [queue admin](#queue-admin). |
| `wordpress.delay` | `QUEUE_DELAY` | `0` | Seconds to wait between runs of the queue. |

The `batch_size`, `max_concurrent_batches`, and `delay` values can be set for a
specific queue under the `wordpress.queues` key:

```php title="config/queue.php"
'wordpress' => [
	'delay'  => environment( 'QUEUE_DELAY', 0 ),
	'queues' => [
		'priority' => [
			'batch_size'             => 20,
			'max_concurrent_batches' => 3,
		],
	],
],
```

## Queue Events

The queue fires [events](./hooks.md) as jobs are queued and processed. Each
event includes the queue `$provider` and the `$job`:

| Event | Fired |
| --- | --- |
| `Mantle\Queue\Events\Job_Queued` | When a job is added to the queue. |
| `Mantle\Queue\Events\Run_Start` | Before a batch of jobs is run. Includes the `$queue` and `$jobs`. |
| `Mantle\Queue\Events\Job_Processing` | Before a job is run. |
| `Mantle\Queue\Events\Job_Processed` | After a job has run successfully. |
| `Mantle\Queue\Events\Job_Failed` | After a job has failed. Includes the exception as `$e`. |
| `Mantle\Queue\Events\Run_Complete` | After a batch of jobs is run. Includes the `$queue` and `$jobs`. |

```php
use Mantle\Facade\Event;
use Mantle\Queue\Events\Job_Failed;

Event::listen( Job_Failed::class, function ( Job_Failed $event ) {
	// Report $event->e...
} );
```

## Upgrading From 1.x

Mantle 1.x stored queue jobs as posts in a `mantle_queue` post type. Mantle 2.x
moves them to the dedicated `{prefix}mantle_queue` table, which keeps queue
writes out of `wp_posts` and lets jobs be claimed atomically.

- Jobs left in the old post type are not moved to the new table and will not be
  run. Let the queue drain before deploying the upgrade, then delete the old
  posts with the `--legacy` flag:

  ```bash
  wp mantle queue:cleanup --legacy
  ```

- The post-based provider classes under `Mantle\Queue\Providers\WordPress`
  (`Provider`, `Meta_Key`, `Queue_Record`, `Post_Status`, `Scheduler`, and
  `Queue_Worker_Job`) were removed. Use `Mantle\Queue\Database_Queue_Provider`,
  `Mantle\Queue\Database_Scheduler`, and the `Mantle\Queue\Jobs\*` classes
  (`Job`, `Database_Job`, `Database_Job_Record`, and `Status`) instead. The
  provider is still registered under the `wordpress` name, so
  `QUEUE_CONNECTION` does not need to change.
- Jobs are configured with attributes instead of properties. The `$retry`,
  `$tries`, `$retry_backoff`, and `$timeout` properties are no longer read, so a
  job that still sets them runs with the defaults (one attempt, no backoff, and
  a 10 minute timeout). Replace them with the
  [`#[Tries]` and `#[Retry_Backoff]`](#retrying-failed-jobs) and
  [`#[Timeout]`](#job-timeout) attributes from `Mantle\Queue\Attributes`. A
  job that set `$retry = true` should add `#[Tries]` with the number of
  attempts it may make.
- Custom providers implementing `Mantle\Contracts\Queue\Provider` must accept
  an optional `?string $queue` argument in `push()`, rename `pending_count()`
  to `pending_size()`, and add a `size()` method.

## Testing

Queued jobs can be asserted against and processed in tests. See [Testing: Cron
and Queue](../testing/cron.md#queue) for more information.

## Queue Admin

The queue includes an admin page for monitoring the queue
status, reviewing pending/failed/completed jobs, and retrying failed jobs. It is
accessible via the WordPress admin under the `Tools` menu and can be disabled by
setting the `queue.enable_admin` configuration value or `QUEUE_ENABLE_ADMIN`
environment variable to `false`:

<img src={require('@site/static/img/docs/queue.png').default} alt="Queue Admin" />