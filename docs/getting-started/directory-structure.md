# Directory Structure

# Overview

Below is the current proposed directory structure for sites using Mantle. The
tree is assumed to be placed inside of a `wp-content/plugin/{site}` folder.

```
.
├── README.md
├── app
│   ├── console
│   │   └── class-kernel.php
│   ├── exceptions
│   │   └── class-handler.php
│   ├── http
│   │   ├── class-kernel.php
│   │   ├── controller
│   │   └── middleware
│   ├── jobs
│   │   └── class-example-job.php
│   ├── models
│   │   └── class-post.php
│   └── providers
│       └── class-app-service-provider.php
├── bootstrap
│   └── app.php
├── composer.json
├── config
│   └── app.php
├── database
│   ├── factory
│   │   └── class-post-factory.php
│   └── seeds
│       └── class-database-seeder.php
├── routes
│   ├── console.php
│   ├── rest-api.php
│   └── web.php
└── tests
    ├── Feature
    │   └── ExampleTest.php
    ├── Unit
    ├── TestCase.php
    └── bootstrap.php
```

# Root Directory

## The App Directory

The `app` directory contains the core code of your application. This includes
console commands, routes, models, providers, and more. Most of the application
will live inside of this folder. By default this folder is namespaced `App` and
autoloaded using a WordPress-style autoloader.

## The Bootstrap Directory

The `bootstrap` directory contains the `app.php` file which bootstraps and loads the
framework. It can also contain a `cache` folder which contains framework
generated files for performance optimization including routes and packages.

## The Config Directory

The `config` directory contains the application configuration. For more
information about this, read the Configuration documentation page.

## The Database Directory

The `database` directory contains the database factories and seeders used to
initialize the database for testing. For more information about this, read the
'Model Factory' documentation page.

## The Routes Directory

The `routes` directory contains all of the application's route definitions. By
default, this includes `web.php` and `rest-api.php` for web and REST API routes,
respectively, and `console.php` for closure-based console commands, which is
loaded by the console kernel.

## The Tests Directory

The `tests` directory contains the automated tests for the application powered
by PHPUnit and the Mantle Test Framework. Tests are autoloaded using PSR-4 under
the `App\Tests` namespace (for example, `tests/Feature/ExampleTest.php` is
`App\Tests\Feature\ExampleTest`).
