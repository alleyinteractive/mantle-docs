---
description: Mantle provides a MVC framework on-top of WordPress. You can add a route fluently and send a response straight back without needing to work with WordPress's `add_rewrite_rule()` at all.
---

# Requests and Routing

Mantle provides a MVC framework on-top of WordPress. You can add a route
fluently and send a response straight back without needing to work with
WordPress's `add_rewrite_rule()` at all.

```php title="routes/web.php"
Route::get( '/example-route', function() {
	return 'Welcome!';
} );

Route::get( '/hello/{who}', function( $name ) {
	return "Welcome {$name}!";
} );
```

Web routes are defined in the `routes/web.php` file and
[REST API routes](/docs/basics/requests#rest-api-routing) are defined in the
`routes/rest-api.php` file. Routes are loaded via the bootloader's
`with_routing()` method:

```php title="bootstrap/app.php"
use Mantle\Framework\Bootloader;

return Bootloader::create()
	->with_kernels(
		console: App\Console\Kernel::class,
		http: App\Http\Kernel::class,
	)
	->with_exception_handler( App\Exceptions\Handler::class )
	// highlight-start
	->with_routing(
		web: __DIR__ . '/../routes/web.php',
		rest_api: __DIR__ . '/../routes/rest-api.php',
		pass_through: true,
	);
	// highlight-end
```

## Registering Routes

Routes are registered for the application in the `routes/` folder of the
application. Underneath all of it, routes are a wrapper on-top of [Symfony
routing](https://symfony.com/doc/current/routing.html) with a fluent-interface
on top.

### Closure Routes

At its most basic level, routes can be a simple anonymous function.

```php title="routes/web.php"
Route::get( '/endpoint', function() {
	return 'Hello!';
} );
```

### Controller Routes

You can use a controller to handle routes as well. Controllers can also declare
their own routes with [attributes](#attribute-routes) instead of being
registered in a routes file.

```php title="routes/web.php"
Route::get( '/controller-endpoint', Controller_Class::class . '@method_to_invoke' );
Route::get( '/controller-endpoint', [ Controller_Class::class, 'method_to_invoke' ] );
```

#### Generating a Controller

A controller can be generated through the CLI.

```bash
bin/mantle make:controller <name>
```

#### Invokable Controllers

A single-method controller is supported by defining a controller with an `__invoke`
method.

```php
use Mantle\Http\Controller;

class Invokable_Controller extends Controller {
	/**
	 * Method to run.
	 */
	public function __invoke() {
		return [ ... ];
	}
}
```

Invokable controllers can be registered by passing the controller class name to
the router.

```php
Route::get( '/example-route', Invokable_Controller::class );
```

Invokable controllers are also generate-able through the CLI.

```bash
wp mantle make:controller Invokable_Controller --invokable
```

## Attribute Routes

Controllers can declare their routes with PHP attributes. Mantle discovers the
controllers, reads their attributes, and registers the routes with the same
router that file-based routes use, so route parameters, named routes, route
model binding, and middleware all work the same way. File-based routes in
`routes/web.php` and `routes/rest-api.php` are still supported, and you can use
both in the same application.

```php title="app/http/controller/class-book-controller.php"
namespace App\Http\Controller;

use App\Models\Book;
use Mantle\Http\Controller;
use Mantle\Http\Request;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Middleware;
use Mantle\Http\Attributes\Name_Prefix;
use Mantle\Http\Attributes\Post;
use Mantle\Http\Attributes\Prefix;

#[Prefix( '/books' )]
#[Name_Prefix( 'books.' )]
#[Middleware( 'auth' )]
class Book_Controller extends Controller {
	#[Get( '/', name: 'index' )]
	public function index() {
		return Book::all();
	}

	#[Get( '/{book}', name: 'show' )]
	public function show( Book $book ) {
		return $book;
	}

	#[Post( '/', name: 'store', middleware: [ 'can:edit_posts' ] )]
	public function store( Request $request ) {
		// ...
	}
}
```

The controller above registers `GET /books` (named `books.index`),
`GET /books/{book}` (named `books.show`), and `POST /books` (named
`books.store`). Every route requires the `auth` middleware and the `POST` route
also requires the `can:edit_posts` middleware.

All of the route attributes live in the `Mantle\Http\Attributes`
namespace.

### Discovering Controllers

Route discovery is turned off by default. Turn it on with the `discover`
argument of the bootloader's `with_routing()` method. Pass `true` to scan the
`app/http/controller` directory for controllers:

```php title="bootstrap/app.php"
use Mantle\Framework\Bootloader;

return Bootloader::create()
	->with_kernels(
		console: App\Console\Kernel::class,
		http: App\Http\Kernel::class,
	)
	// highlight-start
	->with_routing(
		web: __DIR__ . '/../routes/web.php',
		rest_api: __DIR__ . '/../routes/rest-api.php',
		discover: true,
	);
	// highlight-end
```

Pass an array of directories instead to scan those directories, including any
subdirectories:

```php title="bootstrap/app.php"
use Mantle\Framework\Bootloader;

return Bootloader::create()
	->with_kernels(
		console: App\Console\Kernel::class,
		http: App\Http\Kernel::class,
	)
	// highlight-start
	->with_routing(
		web: __DIR__ . '/../routes/web.php',
		rest_api: __DIR__ . '/../routes/rest-api.php',
		discover: [
			__DIR__ . '/../app/http/controller',
			__DIR__ . '/../app/admin/controller',
		],
	);
	// highlight-end
```

Discovered web routes are placed in the `web` middleware group, the same as
routes in `routes/web.php`. Routes on a controller with a
[`#[Rest_Namespace]`](#rest_namespace) attribute are registered as REST API
routes in the `rest-api` middleware group.

Discovered routes are registered after the routes in your routes files, so
when a file-based route and a discovered route both match a request, the
file-based route wins.

Route names must be unique across discovered routes and file-based routes, and
so must unnamed routes with the same HTTP method and URI. Mantle throws a
`LogicException` when two routes collide.

Abstract controllers are skipped, but their routes and class attributes are
inherited. A controller that extends a base controller registers the base
controller's routes under its own `#[Prefix]`, with the base controller's
`#[Middleware]` applied before its own:

```php
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Middleware;
use Mantle\Http\Attributes\Prefix;
use Mantle\Http\Controller;

#[Middleware( 'auth' )]
abstract class Base_Controller extends Controller {
	#[Get( '/ping' )]
	public function ping() {
		return 'pong';
	}
}

// Registers GET /status/ping with the "auth" and "can:edit_posts" middleware.
#[Prefix( '/status' )]
#[Middleware( 'can:edit_posts' )]
class Status_Controller extends Base_Controller {}
```

### Caching Discovered Routes

Scanning controllers on every request is slow, so you should cache the
discovered routes in production. The `route:cache` command scans the
controller directories and writes the routes to `bootstrap/cache/routes.php`,
which Mantle loads instead of scanning. Set the `APP_ROUTES_CACHE` environment
variable to change the cache file's path, relative to the `bootstrap`
directory.

```bash
bin/mantle route:cache
```

Run `route:cache` again after you add, remove, or change a route attribute, and
make it part of your deployment process. To remove the cache and go back to
scanning on each request, use `route:clear`:

```bash
bin/mantle route:clear
```

### Generating an Attribute Controller

The `make:controller` command generates a controller with an `index()` method
that declares a `#[Get]` route. The route's URI comes from the class name, so
`Featured_Book_Controller` gets `#[Get( '/featured-book' )]`:

```bash
bin/mantle make:controller Featured_Book_Controller
```

With the `--invokable` option, the `#[Get]` route is declared on the
controller's `__invoke()` method instead.

### HTTP Method Attributes

Add one of the HTTP method attributes to a public controller method to register
a route for it. Each attribute targets methods and can be repeated, so one
method can respond to more than one route.

| Attribute   | HTTP methods                                 |
| ----------- | -------------------------------------------- |
| `#[Get]`    | `GET`                                        |
| `#[Post]`   | `POST`                                       |
| `#[Put]`    | `PUT`                                        |
| `#[Patch]`  | `PATCH`                                      |
| `#[Delete]` | `DELETE`                                     |
| `#[Any]`    | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` |

Every HTTP method attribute accepts the same arguments:

| Argument     | Type                    | Default | Description |
| ------------ | ----------------------- | ------- | ----------- |
| `uri`        | `string`                | `'/'`   | The route's URI, relative to the controller's [`#[Prefix]`](#prefix). Supports [route parameters](#route-parameters). |
| `name`       | `?string`               | `null`  | The route's name, used to [generate URLs](#generating-urls-to-named-routes). Prepended with the controller's [`#[Name_Prefix]`](#name_prefix). |
| `middleware` | `string\|array<string>` | `[]`    | Middleware for this route, added after the controller's and the method's [`#[Middleware]`](#middleware). |
| `where`      | `array<string, string>` | `[]`    | Regular expression constraints for route parameters, keyed by parameter name. |

```php
use App\Models\Book;
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Delete;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Patch;
use Mantle\Http\Attributes\Put;

class Book_Controller extends Controller {
	#[Get( '/books/{id}', name: 'books.show', where: [ 'id' => '[0-9]+' ] )]
	#[Get( '/library/{id}', where: [ 'id' => '[0-9]+' ] )]
	public function show( int $id ) {
		return Book::find( $id );
	}

	#[Put( '/books/{book}' )]
	#[Patch( '/books/{book}' )]
	public function update( Book $book ) {
		// ...
	}

	#[Delete( '/books/{book}', middleware: 'can:delete_posts' )]
	public function destroy( Book $book ) {
		// ...
	}
}
```

An invokable controller can put the attribute on its `__invoke()` method:

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Any;

class Webhook_Controller extends Controller {
	#[Any( '/webhook' )]
	public function __invoke() {
		// ...
	}
}
```

### Route

`#[Route]` registers a route for any set of HTTP methods. Use it when none of
the HTTP method attributes fit, such as an `OPTIONS` route or a route for a
custom combination of methods. It targets methods and can be repeated.

| Argument     | Type                    | Default | Description |
| ------------ | ----------------------- | ------- | ----------- |
| `methods`    | `string\|array<string>` | —       | The HTTP methods the route responds to, such as `'GET'` or `[ 'GET', 'POST' ]`. Case-insensitive. Required. |
| `uri`        | `string`                | `'/'`   | The route's URI, relative to the controller's [`#[Prefix]`](#prefix). |
| `name`       | `?string`               | `null`  | The route's name. Prepended with the controller's [`#[Name_Prefix]`](#name_prefix). |
| `middleware` | `string\|array<string>` | `[]`    | Middleware for this route. |
| `where`      | `array<string, string>` | `[]`    | Regular expression constraints for route parameters. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Route;

class Search_Controller extends Controller {
	#[Route( methods: [ 'GET', 'POST' ], uri: '/search', name: 'search' )]
	public function __invoke() {
		// ...
	}
}
```

### Prefix

`#[Prefix]` targets a controller class and prepends a URI prefix to every route
the controller declares.

| Argument | Type     | Default | Description |
| -------- | -------- | ------- | ----------- |
| `prefix` | `string` | —       | The URI prefix, such as `'/books'`. Required. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Prefix;

#[Prefix( '/account' )]
class Account_Controller extends Controller {
	// Registers GET /account/settings.
	#[Get( '/settings' )]
	public function settings() {
		// ...
	}
}
```

### Middleware

`#[Middleware]` assigns [middleware](#route-middleware) to routes. On a
controller class it applies to every route the controller declares; on a
method it applies to that method's routes. It can be repeated. Middleware is
applied in order: the controller's `#[Middleware]`, then the method's
`#[Middleware]`, then the route attribute's `middleware` argument.

| Argument     | Type                    | Default | Description |
| ------------ | ----------------------- | ------- | ----------- |
| `middleware` | `string\|array<string>` | —       | The middleware name, class, or alias to apply, or an array of them. Required. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Middleware;

#[Middleware( 'auth' )]
class Dashboard_Controller extends Controller {
	#[Get( '/dashboard' )]
	public function index() {
		// ...
	}

	#[Get( '/dashboard/settings' )]
	#[Middleware( [ 'can:manage_options', Example_Middleware::class ] )]
	public function settings() {
		// ...
	}
}
```

### Without_Middleware

`#[Without_Middleware]` [removes middleware](#removing-middleware) that would
otherwise apply, such as middleware from the `web` group or from the
controller's `#[Middleware]`. With no arguments it removes all middleware. On a controller class it applies to every route
the controller declares; on a method it applies to that method's routes. It
can be repeated.

| Argument     | Type                    | Default | Description |
| ------------ | ----------------------- | ------- | ----------- |
| `middleware` | `string\|array<string>` | `'*'`   | The middleware name, class, or alias to remove, or an array of them. `'*'` removes all middleware. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Middleware;
use Mantle\Http\Attributes\Without_Middleware;

#[Middleware( 'auth' )]
class Feed_Controller extends Controller {
	#[Get( '/feed.json' )]
	#[Without_Middleware( 'auth' )]
	public function __invoke() {
		// ...
	}
}
```

### Name_Prefix

`#[Name_Prefix]` targets a controller class and prepends a prefix to the name
of every named route the controller declares. Routes without a `name` are not
affected.

| Argument | Type     | Default | Description |
| -------- | -------- | ------- | ----------- |
| `prefix` | `string` | —       | The name prefix, such as `'books.'`. Required. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Name_Prefix;

#[Name_Prefix( 'admin.' )]
class Report_Controller extends Controller {
	// Named "admin.reports".
	#[Get( '/reports', name: 'reports' )]
	public function index() {
		// ...
	}
}
```

### Rest_Namespace

`#[Rest_Namespace]` targets a controller class and registers its routes with
the [WordPress REST API](#rest-api-routing) under the given namespace, instead
of as web routes. The routes are placed in the `rest-api` middleware group and
the controller's methods receive a `WP_REST_Request`.

| Argument    | Type     | Default | Description |
| ----------- | -------- | ------- | ----------- |
| `namespace` | `string` | —       | The REST API namespace, such as `'books/v1'`. Required. |

```php
use Mantle\Http\Controller;
use Mantle\Http\Attributes\Get;
use Mantle\Http\Attributes\Rest_Namespace;
use WP_REST_Request;

#[Rest_Namespace( 'books/v1' )]
class Book_Api_Controller extends Controller {
	// Registers GET /wp-json/books/v1/books/(?P<slug>[a-z\-]+).
	#[Get( '/books/(?P<slug>[a-z\-]+)' )]
	public function show( WP_REST_Request $request ) {
		return [ 'slug' => $request['slug'] ];
	}
}
```

## Available Router Methods

The router has all HTTP request methods available:

```php
use Mantle\Facade\Route;

Route::get( $uri, $callback );
Route::post( $uri, $callback );
Route::put( $uri, $callback );
Route::patch( $uri, $callback );
Route::delete( $uri, $callback );
Route::options( $uri, $callback );
```

## Route Parameters

Routes can have parameters that are passed to the callback function from
variables in the URI. The parameters are defined by wrapping the variable name
in curly braces.

```php title="routes/web.php"
Route::get( '/post/{slug}', function( $slug ) {
	return "Post slug: {$slug}";
} );
```

### Required Parameters

Parameters are required by default. If a parameter is not provided, the
application will return a 404 response.

### Optional Parameters

You can make a parameter optional by adding a `?` after the parameter name.

```php title="routes/web.php"
Route::get( '/post/{slug?}', function( $slug = null ) {
	return "Post slug: {$slug}";
} );
```

## Named Routes

Naming a route provides an easy-to-reference way of generating URLs for a
route.

```php
Route::get( '/post/{slug}', function() {
	//
} )->name( 'route-name' );
```

Routes can also pass the name to the router through as an array.

```php
Route::get( '/posts/{slug}', [
	'name' => 'named-route',
	'callback' => function() { ... },
] );
```

## Generating URLs to Named Routes

Once a route has a name assigned to it, you may use the route's name when
generating URLs or redirects via the helper `route` function.

```php
$url = route( 'route-name' );
```

## Route Middleware

Middleware can be used to filter incoming requests and the response sent to the
browser. Think of it like a WordPress filter on top of the request and the end
response.

### Example Middleware

```php
/**
 * Example_Middleware class file.
 *
 * @package Mantle
 */

namespace App\Middleware;

use Closure;
use Mantle\Http\Request;

/**
 * Example Middleware
 */
class Example_Middleware {
	/**
	 * Handle the request.
	 *
	 * @param Request $request Request object.
	 * @param Closure $next Callback to proceed.
	 * @return \Mantle\Http\Response
	 */
	public function handle( Request $request, Closure $next ) {
		// Modify the request or bail early.
		$request->setMethod( 'POST' );

		/**
		 * @var Mantle\Http\Response
		 */
		$response = $next( $request );

		// Modify the response.
		$response->headers->set( 'Special-Header', 'Value' );

		return $response;
	}
}
```

### Authorization Middleware

Included with Mantle, the `can` middleware checks that the current user is
logged in and has a capability before allowing them to view a page. Multiple
capabilities can be passed separated by commas; the user must have every one of
them.

```php
use Mantle\Facade\Route;

Route::get( '/route-to-protect', function () {
	// The current user can 'manage_options'.
} )->middleware( 'can:manage_options' );

Route::get( '/another-route', function () {
	// The current user can 'edit_posts' and 'upload_files'.
} )->middleware( 'can:edit_posts,upload_files' );
```

Users that are not logged in or that are missing a capability will receive a
`403` response. The error messages can be customized with the
`mantle_auth_not_logged_in_error` and `mantle_auth_insufficient_permissions_error`
filters.

### Removing Middleware

Middleware can be removed from a route by using the `without_middleware` method.
You can pass a single middleware, an array of middleware to remove, or remove
all middleware.

```php
use Mantle\Facade\Route;

Route::get( '/route', function() {
	// ...
} )->without_middleware( 'middleware_name' );
```

Once common use case is to remove the wrap template middleware (which will wrap
your response in a WordPress header/footer). You can use the
`without_wrap_template()` method.

```php
use Mantle\Facade\Route;

Route::get( '/route', function() {
	// ...
} )->without_wrap_template();
```

## Route Prefix

Routes can be prefixed to make it easier to group routes together.

```php
Route::prefix( 'prefix/to/use' )->group( function() {
	// Register a route with a prefix here!
} );
```

## Requests Pass-Through to WordPress Routing

By default, requests will pass down to WordPress if there is no match in Mantle.
That can be changed inside of the bootloader's `bootstrap/app.php` file. If the
request doesn't have a match, the request will 404 and terminate before going
through WordPress' require rules. REST API requests will always pass through to
WordPress and bypass Mantle routing.

## Model Routing

Models can have their permalinks and routing handled automatically. The
underlying WordPress object will use the Mantle-generated URL for the model,
too. The application will generate an archive route for post models and singular
routes for post and term models.

:::tip
Models that are automatically registered will have their routing automatically
registered. Read more about [model registration here](../models/model-registration.md#model-routing).
:::

### Model Routing Controller

Similar to a resource controller, the router will invoke a single controller for
the 'resource' (the model).

| Method | Callback |
| ------ | ---------|
| Archive `/product/` | `Product_Controller::index()` |
| Singular `/product/{slug}/` | `Product_Controller::show()` |

### Registering a Model for Routing

Route models can be registered like any other route and also supports prefixes,
middleware, etc.

```php
use App\Http\Controllers\Product_Controller;
use App\Models\Product;
use Mantle\Facade\Route;

Route::model( Product::class, Product_Controller::class );
```

In the above example the `Product` model will have `/product/{slug}` and
`/product` routes registered. An entity controller with `index()` and `show()`
methods can be generated with the `make:controller` command:

```bash
bin/mantle make:controller Product_Controller --entity --entity-model="App\Models\Product"
```

The routes are determined by the model's static `get_route()` and
`get_archive_route()` methods, which default to `/{object_name}/{slug}` and
`/{object_name}`, respectively. Override them to customize the routes. The
`Custom_Post_Permalink` trait will update the post's permalink in WordPress to
match (models using `Register_Post_Type` include it automatically):

```php
use Mantle\Database\Model\Concerns\Custom_Post_Permalink;
use Mantle\Database\Model\Post;

class Product extends Post {
	use Custom_Post_Permalink;

	public static function get_route(): ?string {
		return '/shop/{slug}';
	}

	public static function get_archive_route(): ?string {
		return '/shop';
	}
}
```

:::note
Custom permalinks are only applied when pretty permalinks are enabled in
WordPress.
:::


## Route Model Binding

Routes support model binding that will automatically resolve a model based on a
route parameter and a type-hint on the route method. This supports implicit and
explicit binding from a service provider.

### Implicit Binding

Mantle will automatically resolve models that are type-hinted for the route's
method. For example:

```php
use App\Models\Post;

Route::get( 'posts/{post}', function ( Post $post ) {
	return $post->title;
} );
```

Since the `$post` variable is type-hinted as the `App\Models\Post` model and
the variable name matches the `{post}` segment, Mantle will automatically inject
the model instance that has a slug matching the corresponding value from the
request URI. If a matching model instance is not found in the database, a 404
HTTP response will automatically be generated. Post models will also return a 404
for posts that aren't publicly viewable (such as drafts) unless the current user
can read them.

#### Customizing The Default Key Name

If you would like model binding to use a field other than the slug when
retrieving a given model class, you may override the `get_route_key_name` method
on the model:

```php
/**
 * Get the route key for the model.
 */
public function get_route_key_name(): string {
	return 'id';
}
```

### Explicit Binding

To register an explicit binding, use the router's model method to specify the
class for a given parameter. You should define your explicit model bindings in
the boot method of the `App_Service_Provider` class:

```php
use Mantle\Facade\Route;

public function boot() {
  parent::boot();

  Route::bind_model( 'user', App\User::class );
}
```

Next, define a route that contains a `{user}` parameter:

```php
Route::get( 'profile/{user}', function ( App\User $user ) {
  //
} );
```

Since we have bound all `{user}` parameters to the `App\User` model, a `User`
instance will be injected into the route. So, for example, a request to
`profile/1` will inject the `User` instance from the database which has an ID of
`1`.

If a matching model instance is not found in the database, a 404 HTTP response
will be automatically generated.

#### Customizing The Resolution Logic

If you wish to use your own resolution logic, you may use the Route::bind
method. The Closure you pass to the bind method will receive the value of the
URI segment and should return the instance of the class that should be injected
into the route:

```php
/**
 * Bootstrap any application services.
 *
 * @return void
 */
public function boot() {
  parent::boot();

  Route::bind( 'user', function ( $value ) {
    return App\User::where( 'name', $value )->firstOrFail();
  } );
}
```

Alternatively, you may override the `resolve_route_binding` method on your
model. This method will receive the value of the URI segment and should return
the instance of the class that should be injected into the route:

```php
/**
 * Retrieve the model for a bound value.
 *
 * @param  mixed       $value
 * @param  string|null $field
 * @return static|null
 */
public function resolve_route_binding( $value, $field = null ) {
  return $this->where( 'name', $value )->firstOrFail();
}
```

## Responses

Responses for routed requests can come in all shapes and sizes. Underneath all
of it, the response will always come out to be a
`Symfony\Component\HttpFoundation\Response` object. The `response()` helper
exists to help with returning responses.

#### Strings & Arrays

```php
use Mantle\Facade\Route;

Route::get( '/', function () {
    return 'Hello World';
} );

Route::get( '/', function () {
    return [ 1, 2, 3 ];
} );
```

### Views
WordPress template parts can be returned for a route.

```php
Route::get( '/', function () {
  return response()->view( 'template-parts/block', [ 'variable' => '123' ] );
} );
```

#### View Location
By default WordPress will only load a template part from the active theme and
parent theme if applicable. Mantle supports loading views from a dynamic set of
locations. Mantle support automatically register the current theme and parent
theme as view locations.

##### Default View Locations

- Active Theme
- Parent of Active Theme
- `{root of mantle site}/views`

For more information about views, read the 'Templating' documentation.

### Redirects

Redirects can be generated using the `response()` helper.

```php
use Mantle\Facade\Route;

Route::get( '/logout', function() {
  return response()->redirect_to( '/home' );
} );

Route::get( '/old-page', function() {
  return response()->redirect_to( '/home', 301 );
} );

// Redirects can also be done to a named route.
Route::get( '/oh-no', function() {
  return response()->redirect_to_route( 'route_name' );
} );
```

## REST API Routing

Mantle supports registering to the WordPress REST API directly. REST API Routes
are registered underneath with native core functions and does not use the
Symfony-based routing that web requests pass through.

### Registering Routes

Registering a REST API route requires a different function call if you do not
wish to use a closure.

```php
use Mantle\Facade\Route;

Route::rest_api( 'namespace/v1', '/route-to-use', function() {
  return [ 1, 2, 3 ];
} );
```

Routes can also be registered using the same HTTP verbs web routes use with some
minor differences.

```php
use Mantle\Facade\Route;
use WP_REST_Request;

Route::rest_api(
	'namespace/v1',
	function() {
		Route::get(
			'/example-group-get',
			function() {
				return [ 1, 2, 3 ];
			}
		);

		Route::get(
			'/example-with-param/(?P<slug>[a-z\-]+)',
			function( WP_REST_Request $request) {
				return $request['slug'];
			}
		);
	}
);
```

REST API routes can also be registered using the same arguments you would pass
to `register_rest_route()`.

```php
use Mantle\Facade\Route;

Route::rest_api(
	'namespace/v1',
	function() {
		Route::get(
			'/example-endpoint',
			function() {
				// This callback can be omitted, too.
			},
			[
				'permission_callback' => function() {
					// ...
				}
			]
		);
	}
);
```

### Using Controllers

REST API routes can also use controllers to handle the request. You can use a
specific method on a controller or make the controller invokeable to handle the
request.

```php
use Mantle\Facade\Route;
use WP_REST_Request;

Route::rest_api(
	'namespace/v1',
	function() {
		Route::get( '/example-endpoint', Example_Controller::class );
		Route::get( '/another-endpoint', [ Another_Example_Controller::class, 'method' ] );
	}
);

class Example_Controller {
	public function __invoke( WP_REST_Request $request ) {
		return [ 1, 2, 3 ];
	}
}

class Another_Example_Controller {
	public function method( WP_REST_Request $request ) {
		return [ 1, 2, 3 ];
	}
}
```

A controller can also declare its REST API routes with attributes. See
[`#[Rest_Namespace]`](#rest_namespace).

### Using Middleware

REST API routes also support the same [Route Middleware](#route-middleware) that
web requests use. The only difference is that web requests are passed a Mantle
Request object while REST API requests are passed a `WP_REST_Request` one.

```php
use Mantle\Facade\Route;

Route::middleware( Example_Middleware::class )->group(
	function() {
		Route::rest_api( 'namespace/v1', '/example-route', function() { /* ... */ } );
	}
)
```

## Events

Mantle-powered routes for both web and REST API will fire the `Route_Matched`
event when a route has been matched. It will always include the current request
object. For web routes it will include the `Route` object as the route property.
For REST API requests it will include an array of information about the current
matched route.

```php
use Mantle\Http\Routing\Events\Route_Matched;

Event::listen(
	Route_Matched::class,
	function( Route_Matched $event ) {
		var_dump( $event->route );
		var_dump( $event->request->ip() );
	}
);
```

### New Relic

Using the `Route_Matched` event Mantle will automatically fill in transaction
information for New Relic if the extension is loaded. All requests will
have the transaction name properly formatted instead of relying on New Relic to
fill in the blanks.
