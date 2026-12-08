# Scheduling Tasks

## Introduction

To help provide a singular interface for scheduling jobs in WordPress (and to
not interact with WordPress cron) Mantle provides a fluent interface for
defining schedule-able tasks. Underneath Mantle uses a every minute WP cron
job to trigger the scheduled tasks. This allows you to define your scheduled
tasks in a more expressive way.

## Defining Schedules

### Scheduling With an Attribute

To schedule a console command or a queue job, add the
`Mantle\Scheduling\Attributes\Schedule` attribute to its class:

```php title="app/console/class-prune-drafts-command.php"
namespace App\Console;

use Mantle\Console\Command;
use Mantle\Scheduling\Attributes\Schedule;
use Mantle\Scheduling\Every;

#[Schedule( Every::HOUR )]
class Prune_Drafts_Command extends Command {
	protected $signature = 'app:prune-drafts';

	public function handle(): void {
		// ...
	}
}
```

The attribute targets classes. It can be placed on a class that extends
`Mantle\Console\Command` or one that implements `Mantle\Contracts\Queue\Job`.
Mantle finds scheduled classes in your application's `app/console` and
`app/jobs` directories, so there is nothing to add to `routes/console.php`.
Abstract classes are skipped.

The attribute accepts the following arguments:

Argument | Type | Default | Description
------------- | ------------- | ------------- | -------------
`frequency` | `Mantle\Scheduling\Every\|string` | Required | An `Every` case, the name of a [frequency method](#schedule-frequency-options) such as `'dailyAt'`, or a cron expression such as `'*/5 * * * 1-5'`.
`with` | `array<int, mixed>` | `[]` | Arguments passed to the frequency method, such as `[ '13:00' ]` for `'dailyAt'`. Ignored for cron expressions.

The `Mantle\Scheduling\Every` enum covers the common frequencies:

Case | Frequency method
------------- | -------------
`Every::MINUTE` | `everyMinute()`
`Every::TWO_MINUTES` | `everyTwoMinutes()`
`Every::THREE_MINUTES` | `everyThreeMinutes()`
`Every::FOUR_MINUTES` | `everyFourMinutes()`
`Every::FIVE_MINUTES` | `everyFiveMinutes()`
`Every::TEN_MINUTES` | `everyTenMinutes()`
`Every::FIFTEEN_MINUTES` | `everyFifteenMinutes()`
`Every::THIRTY_MINUTES` | `everyThirtyMinutes()`
`Every::HOUR` | `hourly()`
`Every::TWO_HOURS` | `everyTwoHours()`
`Every::THREE_HOURS` | `everyThreeHours()`
`Every::FOUR_HOURS` | `everyFourHours()`
`Every::SIX_HOURS` | `everySixHours()`
`Every::DAY` | `daily()`
`Every::WEEK` | `weekly()`
`Every::MONTH` | `monthly()`
`Every::QUARTER` | `quarterly()`
`Every::YEAR` | `yearly()`

Use a method name with `with` for frequencies that take arguments, or a cron
expression for anything else:

```php
use Mantle\Contracts\Queue\Job;
use Mantle\Scheduling\Attributes\Schedule;

// Run every day at 1:30 PM.
#[Schedule( 'dailyAt', with: [ '13:30' ] )]
class Send_Digest_Job implements Job {
	public function handle(): void {
		// ...
	}
}

// Run every five minutes on weekdays.
#[Schedule( '*/5 * * * 1-5' )]
class Sync_Feeds_Job implements Job {
	public function handle(): void {
		// ...
	}
}
```

The attribute is repeatable. Each `#[Schedule]` adds its own scheduled task:

```php
use Mantle\Console\Command;
use Mantle\Scheduling\Attributes\Schedule;
use Mantle\Scheduling\Every;

#[Schedule( Every::DAY )]
#[Schedule( 'weeklyOn', with: [ 1, '8:00' ] )]
class Report_Command extends Command {
	// ...
}
```

A frequency that is not a frequency method or a valid cron expression throws an
`InvalidArgumentException` when the schedule is loaded.

:::tip
Use the `Schedule` facade below when you need to schedule a closure, pass
arguments to the command or job, or apply constraints such as `between()`,
`when()`, or `environments()`.
:::

### Scheduling With the Schedule Facade

Jobs, console commands, or closures may also be scheduled in your
`routes/console.php` file.

```php title="routes/console.php"
use Mantle\Facade\Schedule;

// Schedule a job class.
Schedule::job( \App\Jobs\Example_Job::class )->daily();

// Schedule a console command.
Schedule::command( \App\Console\Example_Command::class )->hourly();

Schedule::call( function() {
  // Do something great!
} )->weekly();
```

### Schedule Frequency Options
There are a variety of schedules you may assign to your task:

Method  | Description
------------- | -------------
`->cron( '* * * * *' );`  |  Run the task on a custom Cron schedule
`->everyMinute();`  |  Run the task every minute
`->everyTwoMinutes();`  |  Run the task every two minutes
`->everyThreeMinutes();`  |  Run the task every three minutes
`->everyFourMinutes();`  |  Run the task every four minutes
`->everyFiveMinutes();`  |  Run the task every five minutes
`->everyTenMinutes();`  |  Run the task every ten minutes
`->everyFifteenMinutes();`  |  Run the task every fifteen minutes
`->everyThirtyMinutes();`  |  Run the task every thirty minutes
`->hourly();`  |  Run the task every hour
`->hourlyAt(17);`  |  Run the task every hour at 17 minutes past the hour
`->everyTwoHours();`  |  Run the task every two hours
`->everyThreeHours();`  |  Run the task every three hours
`->everyFourHours();`  |  Run the task every four hours
`->everySixHours();`  |  Run the task every six hours
`->daily();`  |  Run the task every day at midnight
`->dailyAt( '13:00' );`  |  Run the task every day at 13:00
`->twiceDaily(1, 13);`  |  Run the task daily at 1:00 & 13:00
`->weekly();`  |  Run the task every sunday at 00:00
`->weeklyOn(1, '8:00' );`  |  Run the task every week on Monday at 8:00
`->monthly();`  |  Run the task on the first day of every month at 00:00
`->monthlyOn(4, '15:00' );`  |  Run the task every month on the 4th at 15:00
`->twiceMonthly( 1, 16, '13:00' );` | Run the task monthly on the 1st and 16th at 13:00
`->lastDayOfMonth( '15:00' );` | Run the task on the last day of the month at 15:00
`->quarterly();` |  Run the task on the first day of every quarter at 00:00
`->yearly();`  |  Run the task on the first day of every year at 00:00
`->timezone( 'America/New_York' );` | Set the timezone

These methods may be combined with additional constraints to create even more
finely tuned schedules that only run on certain days of the week. For example,
to schedule a command to run weekly on Monday:

```php
use Mantle\Facade\Schedule;

// Run once per week on Monday at 1 PM...
Schedule::call( function () {
    //
} )->weekly()->mondays()->at( '13:00' );

// Run hourly from 8 AM to 5 PM on weekdays...
Schedule::command( Example_Command::class )
  ->weekdays()
  ->hourly()
  ->timezone( 'America/Chicago' )
  ->between( '8:00', '17:00' );
```

Below is a list of the additional schedule constraints:

Method  | Description
------------- | -------------
`->weekdays();`  |  Limit the task to weekdays
`->weekends();`  |  Limit the task to weekends
`->sundays();`  |  Limit the task to Sunday
`->mondays();`  |  Limit the task to Monday
`->tuesdays();`  |  Limit the task to Tuesday
`->wednesdays();`  |  Limit the task to Wednesday
`->thursdays();`  |  Limit the task to Thursday
`->fridays();`  |  Limit the task to Friday
`->saturdays();`  |  Limit the task to Saturday
`->days( array|mixed );`  |  Limit the task to specific days
`->between( $start, $end                                                    );`  |  Limit the task to run between start and end times
`->when( Closure );`  |  Limit the task based on a truth test
`->environments($env);`  |  Limit the task to specific environments, accepts multiple environments as additional arguments.

#### Day Constraints

The `days` method may be used to limit the execution of a task to specific days
of the week. For example, you may schedule a command to run hourly on Sundays
and Wednesdays:

```php
Schedule::command( Example_Command::class )
  ->hourly()
  ->days([0, 3]);
```

#### Between Time Constraints

The `between` method may be used to limit the execution of a task based on the
time of day:

```php
Schedule::command( Example_Command::class )
  ->hourly()
  ->between( '7:00', '22:00' );
```

Similarly, the `unlessBetween` method can be used to exclude the execution of a
task for a period of time:

```php
Schedule::command( Example_Command::class )
  ->hourly()
  ->unlessBetween( '23:00', '4:00' );
  ```

#### Truth Test Constraints

The `when` method may be used to limit the execution of a task based on the
result of a given truth test. In other words, if the given `Closure` returns
`true`, the task will execute as long as no other constraining conditions
prevent the task from running:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->when( function () {
      return true;
  } );
```

The `skip` method may be seen as the inverse of `when`. If the `skip` method
returns `true`, the scheduled task will not be executed:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->skip( function () {
    return true;
  } );
```

When using chained `when` methods, the scheduled command will only execute if
all `when` conditions return `true`.

#### Environment Constraints

The `environments` method may be used to execute tasks only on the given
environments:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->environments( 'staging', 'production' );
```

## Task Hooks

Using the `before` and `after` methods, you may specify code to be executed
before and after the scheduled task is executed:

```php
use Mantle\Facade\Schedule;

Schedule::command( Example_Command::class )
  ->daily()
  ->before( function () {
    // The task is about to execute...
  } )
  ->after( function () {
    // The task has executed...
  } );
```

The `on_success` and `on_failure` methods allow you to specify code to be
executed if the scheduled task succeeds or fails. A task fails when it throws an
exception, which is also reported to the application's exception handler:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->on_success( function () {
    // The task succeeded...
  } )
  ->on_failure( function () {
    // The task failed...
  } );
```

### Pinging URLs

Using the `ping_before` and `then_ping` methods, the scheduler can
automatically ping a given URL before or after a task is executed. This is
useful for notifying an external service that your scheduled task is beginning
or has finished execution. `ping_before_if` and `then_ping_if` only ping the URL
if the given condition is `true`:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->ping_before( $url )
  ->then_ping( $url );
```

The `ping_on_success` and `pingOnFailure` methods may be used to ping a given
URL only if the task succeeds or fails:

```php
Schedule::command( Example_Command::class )
  ->daily()
  ->ping_on_success( $success_url )
  ->pingOnFailure( $failure_url );
```

## Future Plans

In the future we plan on adding in additional protection for task overlapping
and task concurrency.
