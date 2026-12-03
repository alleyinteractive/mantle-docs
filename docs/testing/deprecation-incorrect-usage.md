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

You declare which notices a test expects or ignores with attributes. You can
also declare them at runtime with [methods](#declaring-expectations-with-methods)
from inside the test.

## Declaring Expectations with Attributes

The following attributes live in the `Mantle\Testing\Attributes` namespace:

| Attribute | Argument | Description |
| --- | --- | --- |
| `Expected_Deprecation` | `string $deprecation` (required) | The test is expected to trigger a deprecation notice for this function, argument, class, file, or hook. |
| `Expected_Incorrect_Usage` | `string $name` | The test is expected to trigger a doing it wrong notice for this function, method, or class (the first argument passed to `_doing_it_wrong()`). |
| `Ignore_Deprecation` | `string $deprecation = '*'` | Ignore deprecation notices that match this name. Defaults to all deprecation notices. |
| `Ignore_Incorrect_Usage` | `string $name = '*'` | Ignore doing it wrong notices that match this name. Defaults to all doing it wrong notices. |

Each attribute can be applied to a test class, to a single test method, or to
both. Attributes on a class also apply to the test classes that extend it. Every
attribute is repeatable, so you can stack several on the same class or method.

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

When the expectation depends on something only known while the test runs, you
can declare it by calling one of these methods from inside the test:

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

## Upgrading from 1.x

In 1.x, as with `WP_UnitTestCase`, you could declare an expected notice with an
`@expectedDeprecated` or `@expectedIncorrectUsage` docblock annotation. These
annotations are deprecated in 2.x in favor of the `Expected_Deprecation` and
`Expected_Incorrect_Usage` attributes and will be removed in a future release.

:::warning
The annotations are only read when running PHPUnit 11. On PHPUnit 12 and newer
they are silently ignored, so a test that relies on them will fail with an
unexpected notice.
:::

Replace each annotation with the matching attribute. The annotation's value
becomes the attribute's argument:

```diff
+use Mantle\Testing\Attributes\Expected_Deprecation;
+use Mantle\Testing\Attributes\Expected_Incorrect_Usage;
 use Tests\Test_Case;

 class ExampleTest extends Test_Case {
-	/**
-	 * @expectedDeprecated example_function
-	 */
+	#[Expected_Deprecation( 'example_function' )]
 	public function test_deprecated_function(): void {
 		example_function();
 	}

-	/**
-	 * @expectedIncorrectUsage example_function
-	 */
+	#[Expected_Incorrect_Usage( 'example_function' )]
 	public function test_incorrect_usage_function(): void {
 		example_function();
 	}
 }
```

An annotation on the class docblock becomes an attribute on the class.
