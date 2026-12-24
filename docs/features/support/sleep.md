---
title: Sleep
description: Pause code in a way that tests can skip and check.
---

# Sleep

The `Mantle\Support\Sleep` class pauses your code, like PHP's `sleep()`. The
difference is that a test can skip the wait and check that your code asked for it.

## Usage

Give a number and its unit:

```php
use Mantle\Support\Sleep;

Sleep::for( 2 )->seconds();
Sleep::for( 500 )->milliseconds();
Sleep::for( 1 )->minute()->and( 30 )->seconds();
```

You can also wait until a given time, or use the shortcuts that match PHP's
functions:

```php
use Mantle\Support\Sleep;

use function Mantle\Support\Helpers\now;

Sleep::until( now()->addMinute() );

Sleep::sleep( 2 );    // seconds
Sleep::usleep( 500 ); // microseconds
```

The wait happens at the end of the statement. If you store the result in a
variable, it happens when the variable is destroyed.

### Conditions

Use `when()` or `unless()` to wait only if a condition is met, and `while()` to
keep waiting for as long as a function returns `true`:

```php
use Mantle\Support\Sleep;

Sleep::for( 1 )->second()->when( $is_busy );
Sleep::for( 1 )->second()->while( fn () => $import->is_running() );
```

## Testing

Call `Sleep::fake()` to skip every wait in a test, then check what was asked for:

```php
use Mantle\Support\Sleep;
use Mantle\Testkit\Test_Case;

class ImportTest extends Test_Case {
	public function test_it_pauses_between_batches(): void {
		Sleep::fake();

		( new Import() )->run( batches: 3 );

		Sleep::assert_slept_times( 2 );
		Sleep::assert_sequence(
			[
				Sleep::for( 1 )->second(),
				Sleep::for( 1 )->second(),
			]
		);
	}
}
```

Faking ends after each test. That's done by Mantle's test case, so in a plain
PHPUnit test call `Sleep::fake( false )` yourself.

:::tip
The [`retry`](./helpers.md#retry) helper and
[HTTP client retries](../http-client.mdx#retries) use `Sleep`, so faking it
skips their waits too.
:::

### Assertions

| Assertion | Passes when |
| --- | --- |
| `Sleep::assert_slept_times( 3 )` | The code waited three times. |
| `Sleep::assert_sequence( [ … ] )` | The code waited for these durations, in this order. Use `null` for any duration. |
| `Sleep::assert_slept( $callback, 1 )` | The callback returned `true` for this many waits. It receives the duration. |
| `Sleep::assert_never_slept()` | The code never asked to wait. |
| `Sleep::assert_insomniac()` | No time was spent waiting. Waits of zero length are allowed. |

### Moving the Clock

A faked wait doesn't change the current time. Pass `sync_with_carbon` to move
`now()` forward by the length of each wait:

```php
use Mantle\Support\Sleep;

Sleep::fake( sync_with_carbon: true );
```

### Finding Waits You Didn't Fake

`Sleep::prevent_stray_sleeping()` throws an exception when code waits without
being faked:

```php
use Mantle\Support\Sleep;

Sleep::prevent_stray_sleeping();
```
