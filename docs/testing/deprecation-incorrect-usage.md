---
title: "Testing: Deprecation and Incorrect Usage"
sidebar_label: Deprecation and Incorrect Usage
description: Deprecation and incorrect usage notices can be captured and asserted against in Mantle's Test Case.
---
# Testing: Deprecation and Incorrect Usage

## Introduction

Deprecation notices from `_deprecated_function()`, `_deprecated_argument()`,
and the other `_deprecated_*()` functions, and incorrect usage notices from
`_doing_it_wrong()`, are captured and can be asserted against. By default, an
unexpected deprecation or incorrect usage notice will throw an error and fail
the test.

You declare which notices a test expects or ignores with attributes. When the
name of the notice is only known while the test runs, use the
[methods](#declaring-expectations-with-methods) instead.

## Declaring Expectations with Attributes

The following attributes live in the `Mantle\Testing\Attributes` namespace.
Each one targets a test class or a test method and is repeatable, so you can
stack several on the same class or method. Attributes on a class also apply to
the test classes that extend it.

| Attribute | Argument | Default | Description |
| --- | --- | --- | --- |
| `Expected_Deprecation` | `string $deprecation` | None (required) | The function, argument, class, file, or hook the test is expected to trigger a deprecation notice for. |
| `Expected_Incorrect_Usage` | `string $name` | `'*'` | The function, method, or class the test is expected to trigger a doing it wrong notice for (the first argument passed to `_doing_it_wrong()`). The name must match exactly, so always pass it. |
| `Ignore_Deprecation` | `string $deprecation` | `'*'` (all notices) | The deprecation notices to ignore. Supports `*` as a wildcard. |
| `Ignore_Incorrect_Usage` | `string $name` | `'*'` (all notices) | The doing it wrong notices to ignore. Supports `*` as a wildcard. |

:::tip
The `Ignore_Deprecation` and `Ignore_Incorrect_Usage` attributes support `*` as
a wildcard, such as `wp_*` to ignore every notice for a function starting with
`wp_`. The `Expected_Deprecation` and `Expected_Incorrect_Usage` attributes match
the name exactly.
:::

### Expected Deprecation

Use the `Expected_Deprecation` attribute to declare that a test case or a test
method is expected to trigger a deprecation notice. Each expected notice that is
triggered counts as an assertion.

:::note
If an expected deprecation notice is not triggered, the test will fail.
:::

```php
use Mantle\Testing\Attributes\Expected_Deprecation;
use Tests\Test_Case;

#[Expected_Deprecation( 'example_function' )]
class ExampleAttributeTest extends Test_Case {
	public function test_deprecated_function(): void {
		example_function();
	}
}
```

You can also expect a deprecation notice for a single test method, and repeat
the attribute to expect more than one:

```php
use Mantle\Testing\Attributes\Expected_Deprecation;
use Tests\Test_Case;

class ExampleAttributeTest extends Test_Case {
	#[Expected_Deprecation( 'example_function' )]
	#[Expected_Deprecation( 'another_example_function' )]
	public function test_deprecated_functions(): void {
		example_function();
		another_example_function();
	}
}
```

### Expected Incorrect Usage

Use the `Expected_Incorrect_Usage` attribute to declare that a test case or a
test method is expected to trigger a doing it wrong notice. Each expected notice
that is triggered counts as an assertion.

:::note
If an expected doing it wrong notice is not triggered, the test will fail.
:::

```php
use Mantle\Testing\Attributes\Expected_Incorrect_Usage;
use Tests\Test_Case;

#[Expected_Incorrect_Usage( 'example_function' )]
class ExampleAttributeTest extends Test_Case {
	public function test_incorrect_usage_function(): void {
		example_function();
	}
}
```

You can also expect a doing it wrong notice for a single test method:

```php
use Mantle\Testing\Attributes\Expected_Incorrect_Usage;
use Tests\Test_Case;

class ExampleAttributeTest extends Test_Case {
	#[Expected_Incorrect_Usage( 'example_function' )]
	public function test_incorrect_usage_function(): void {
		example_function();
	}
}
```

### Ignore Deprecation

Use the `Ignore_Deprecation` attribute to ignore deprecation notices for a
specific function or for all functions. An ignored notice does not pass or fail
the test by itself. Without an argument, the attribute ignores every deprecation
notice.

```php
use Mantle\Testing\Attributes\Ignore_Deprecation;
use Tests\Test_Case;

#[Ignore_Deprecation( 'example_function' )]
class ExampleAttributeTest extends Test_Case {
	public function test_deprecated_function(): void {
		$this->assertTrue( true );
	}
}
```

You can also ignore deprecation notices for a single test method, or ignore
every function that matches a wildcard:

```php
use Mantle\Testing\Attributes\Ignore_Deprecation;
use Tests\Test_Case;

class ExampleAttributeTest extends Test_Case {
	#[Ignore_Deprecation( 'wp_*' )]
	public function test_deprecated_function(): void {
		$this->assertTrue( true );
	}
}
```

To ignore all deprecation notices, leave out the argument:

```php
use Mantle\Testing\Attributes\Ignore_Deprecation;
use Tests\Test_Case;

#[Ignore_Deprecation]
class ExampleAttributeTest extends Test_Case {
	public function test_deprecated_function(): void {
		$this->assertTrue( true );
	}
}
```

### Ignore Incorrect Usage

Use the `Ignore_Incorrect_Usage` attribute to ignore doing it wrong notices for
a specific function or for all functions. An ignored notice does not pass or
fail the test by itself. Without an argument, the attribute ignores every doing
it wrong notice.

```php
use Mantle\Testing\Attributes\Ignore_Incorrect_Usage;
use Tests\Test_Case;

#[Ignore_Incorrect_Usage( 'example_function' )]
class ExampleAttributeTest extends Test_Case {
	public function test_incorrect_usage_function(): void {
		$this->assertTrue( true );
	}
}
```

You can also ignore doing it wrong notices for a single test method:

```php
use Mantle\Testing\Attributes\Ignore_Incorrect_Usage;
use Tests\Test_Case;

class ExampleAttributeTest extends Test_Case {
	#[Ignore_Incorrect_Usage( 'example_function' )]
	public function test_incorrect_usage_function(): void {
		$this->assertTrue( true );
	}
}
```

To ignore all doing it wrong notices, leave out the argument:

```php
use Mantle\Testing\Attributes\Ignore_Incorrect_Usage;
use Tests\Test_Case;

#[Ignore_Incorrect_Usage]
class ExampleAttributeTest extends Test_Case {
	public function test_incorrect_usage_function(): void {
		$this->assertTrue( true );
	}
}
```

## Declaring Expectations with Methods

When the name of the notice depends on something only known while the test
runs, declare the expectation by calling one of these methods from inside the
test:

- `setExpectedDeprecated( string $deprecated )`: Declare that the test is
  expected to trigger a deprecation notice for a function.
- `setExpectedIncorrectUsage( string $doing_it_wrong )`: Declare that the test
  is expected to trigger a doing it wrong notice for a function.
- `ignoreDeprecated( string $deprecated = '*' )`: Ignore a deprecation notice
  for a specific function or all functions. Supports `*` as a wildcard.
- `ignoreIncorrectUsage( string $doing_it_wrong = '*' )`: Ignore a doing it
  wrong notice for a specific function or all functions. Supports `*` as a
  wildcard.

### Expected Deprecation

```php
use Tests\Test_Case;

class ExampleMethodTest extends Test_Case {
	public function test_deprecated_function(): void {
		$this->setExpectedDeprecated( 'example_function' );

		example_function();
	}
}
```

### Expected Incorrect Usage

```php
use Tests\Test_Case;

class ExampleMethodTest extends Test_Case {
	public function test_incorrect_usage_function(): void {
		$this->setExpectedIncorrectUsage( 'example_function' );

		example_function();
	}
}
```

### Ignore Deprecation

```php
use Tests\Test_Case;

class ExampleMethodTest extends Test_Case {
	public function test_deprecated_function(): void {
		// Ignore a specific function.
		$this->ignoreDeprecated( 'example_function' );

		// Ignore all functions that start with `wp_`.
		$this->ignoreDeprecated( 'wp_*' );

		// Ignore all deprecation notices.
		$this->ignoreDeprecated();

		$this->assertTrue( true );
	}
}
```

### Ignore Incorrect Usage

```php
use Tests\Test_Case;

class ExampleMethodTest extends Test_Case {
	public function test_incorrect_usage_function(): void {
		// Ignore a specific function.
		$this->ignoreIncorrectUsage( 'example_function' );

		// Ignore all functions that start with `wp_`.
		$this->ignoreIncorrectUsage( 'wp_*' );

		// Ignore all doing it wrong notices.
		$this->ignoreIncorrectUsage();

		$this->assertTrue( true );
	}
}
```

