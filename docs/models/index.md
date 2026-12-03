# Models

<div className="lead">
Models provide a fluent way to interface with objects in WordPress. Models can
be either a post type, a term, or a subset of a post type. They represent a data
object inside of your application. Models can also allow dynamic registration of
a post type, REST API fields, and more. To make life easier for developers,
Mantle models were designed with uniformity and simplicity in mind.
</div>

:::tip
The Mantle Framework is not required to use Mantle models or the
[query builder](./query-builder.md). You can require the package in your
application with Composer and use the models and query builder in your application.

```bash
composer require mantle-framework/database
```
:::

## Supported Model Types

The common data structures in WordPress are supported as models:

Data Type | Model Class
--------- | -----------
Attachment | `Mantle\Database\Model\Attachment`
Comment | `Mantle\Database\Model\Comment`
Post | `Mantle\Database\Model\Post`
Site | `Mantle\Database\Model\Site`
Term | `Mantle\Database\Model\Term`
User | `Mantle\Database\Model\User`

Models can also represent rows in a custom database table. See
[Database Table Models](./database-table-models.md).

## Generating a Model

Models can be generated through the command:

```bash
bin/mantle make:model <name> --model_type=<model_type> [--registrable] [--object_name] [--label_singular] [--label_plural]
```

## Defining a Model

Models live in the `app/models` folder under the `App\Models` namespace.

### Example Post Model

```php
/**
 * Example_Model class file.
 *
 * @package App\Models
 */

namespace App\Models;

use Mantle\Database\Attributes\Object_Name;
use Mantle\Database\Model\Post;

/**
 * Example_Model Model.
 */
#[Object_Name( 'example-model' )]
class Example_Model extends Post {}
```

### Example Term Model

```php
/**
 * Example_Model class file.
 *
 * @package App\Models
 */

namespace App\Models;

use Mantle\Database\Attributes\Object_Name;
use Mantle\Database\Model\Term;

/**
 * Example_Model Model.
 */
#[Object_Name( 'example-model' )]
class Example_Model extends Term {}
```

The `#[Object_Name]` attribute sets the post type or taxonomy the model
represents. It takes one argument, the object name. When a model has no
`#[Object_Name]`, the name is inferred from the class name in snake case, so
`Example_Model` maps to `example_model`.

### Primary Key

Models use `id` as their primary key. To use a different attribute, add the
`#[Primary_Key]` attribute with the name of the attribute:

```php
use Mantle\Database\Attributes\Primary_Key;
use Mantle\Database\Model\Post;

#[Primary_Key( 'example_id' )]
class Example_Model extends Post {}
```

### Query Builder

Each model type uses a matching query builder: `Post_Query_Builder` for posts,
`Term_Query_Builder` for terms, and so on. To query a model through a builder of
your own, add the `#[Query_Builder]` attribute with the builder's class name.
The builder should extend the one the model would otherwise use:

```php
use App\Database\Product_Query_Builder;
use Mantle\Database\Attributes\Query_Builder;
use Mantle\Database\Model\Post;

#[Query_Builder( Product_Query_Builder::class )]
class Product extends Post {}
```

### Attribute Casting

The `#[Casts]` attribute converts attributes to a type when you read them from
the model, and back to a storable value when you set them. It takes an array of attribute names and the type to cast each one
to:

```php
use App\Enums\Product_Status;
use Mantle\Database\Attributes\Casts;
use Mantle\Database\Model\Post;

#[Casts( [
	'menu_order' => 'int',
	'status'     => Product_Status::class,
] )]
class Product extends Post {}
```

The supported types are `array`, `bool`, `boolean`, `double`, `float`, `int`,
`integer`, `json`, `object`, `real`, `string`, and `timestamp`. A backed enum
class name casts the stored value to a case of that enum.

### Guarded Attributes

The `#[Guarded]` attribute lists attributes that can't be set on the model.
Setting one throws a `Mantle\Database\Model\Model_Exception`. It takes an
array of attribute names, which replaces the list the base model guards. `Post`
guards `ID`, so include it to keep it guarded:

```php
use Mantle\Database\Attributes\Guarded;
use Mantle\Database\Model\Post;

#[Guarded( [ 'ID', 'post_author', 'post_status' ] )]
class Product extends Post {}
```

To allow every attribute to be set, add `#[Unguarded]` instead. It takes no
arguments:

```php
use Mantle\Database\Attributes\Unguarded;
use Mantle\Database\Model\Post;

#[Unguarded]
class Product extends Post {}
```

## Creating a Dynamic Model

A dynamic model is a model that is not defined in the application but is
created on the fly. This is useful for creating a model for a post type that
isn't defined in the application.

Once the dynamic model is created, it can be used like any other model in the
application.

```php
use Mantle\Database\Model\Post;

$model = Post::for( 'my-custom-post-type' );

// Create a new instance of the model.
$instance = $model->create( [ 'title' => 'Example Title' ] );

// Query the model.
$results = $model->where( 'post_status', 'publish' )->get();
```

## Interacting with Models

Setting/updating data with a model can be done using the direct attribute name
you wish to update or a handy alias (see [Core Object](#core-object)).

```php
$post->content = 'Content to set.';

// is the same as...
$post->post_content = 'Content to set.';

// Save the post.
$post->save();
```

### Field Aliases

#### Post Aliases

Alias | Field
----- | -----
`content` | `post_content`
`date` | `post_date`
`date_gmt` | `post_date_gmt`
`modified` | `post_modified`
`modified_gmt` | `post_modified_gmt`
`description` | `post_excerpt`
`id` | `ID`
`title` | `post_title`
`name` | `post_title`
`slug` | `post_name`
`status` | `post_status`

#### Term Aliases

Alias | Field
----- | -----
`id` | `term_id`

#### Custom Aliases

Add your own aliases with the `#[Alias]` attribute. It takes the alias and the
field it points to, and can be repeated for each alias. Custom aliases are added
to the aliases the model already has:

```php
use Mantle\Database\Attributes\Alias;
use Mantle\Database\Model\Post;

#[Alias( 'summary', 'post_excerpt' )]
#[Alias( 'published', 'post_date' )]
class Product extends Post {}
```

```php
$product->summary = 'A short summary.';

// is the same as...
$product->post_excerpt = 'A short summary.';
```

### Saving/Updating Models

The `save()` method on the model will store the data for the respective model.
It also supports an array of attributes to set for the model before saving.

```php
$post->content = 'Content to set.';
$post->save();

$post->save( [ 'content' => 'Fresher content' ] );
```

### Deleting Models

The `delete()` method on the model will delete the model. On `Post` models, the
delete method will attempt to trash the post if the post type supports it. You
can pass `$force = true` to bypass that.

```php
// Force to delete it.
$post->delete( true );

$term->delete();
```

### Interacting with Dates

Post models support setting both the published and modified dates. The dates are
expected to be datetime strings.

```php
$post->date = '2021-01-01 12:00:00';
$post->modified = '2021-01-01 12:00:00';

// Save the post.
$post->save();
```

You can also retrieve and set the dates as `Carbon`/`DateTimeInterface` objects
using the `dates` attribute.

```php
use Carbon\Carbon;

// Retrieve the created date.
$created = $post->dates->created; // Carbon\Carbon
$created_gmt = $post->dates->created_gmt; // Carbon\Carbon

// Retrieve the modified date.
$modified = $post->dates->modified; // Carbon\Carbon
$modified_gmt = $post->dates->modified_gmt; // Carbon\Carbon

// Set the created date as a Carbon object.
$post->dates->created = now()->subDay();

// Set the created date as a string.
$post->dates->created = '2021-01-01 12:00:00';

// Save the post.
$post->save();
```

You can get/set the published date using the `created` attribute and the
modified date using the `modified` attribute.

### Interacting with Meta

The `Post`, `Term`, and `User` model types support setting meta easily. Models
support a fluent way of setting meta using the `meta` attribute. The meta will
be queued for saving and saved once you call the `save()` method on the model:

```php
use App\Models\Post;

$model = Post::factory()->create();

// Retrieve meta value.
$value = $model->meta->meta_key; // mixed

// Update a meta value as an attribute.
$model->meta->meta_key = 'meta-value';
$model->save();

// Delete a meta key.
unset( $model->meta->meta_key );
$model->save();
```

The same syntax is supported for interacting with meta as an array (no
preference to use one over the other):

```php
use App\Models\Post;

$model = Post::factory()->create();

// Retrieve meta value.
$value = $model->meta['meta_key']; // mixed

// Update a meta value as an attribute.
$model->meta['meta_key'] = 'meta-value';
$model->save();

// Delete a meta key.
unset( $model->meta['meta_key'] );
$model->save();
```

When interacting with the `meta` attribute, the meta will not be saved until the
model is saved. This allows you to set multiple meta values before saving the
model.

You can also interact with meta directly using the `get_meta`, `set_meta`, and
`delete_meta` methods:

```php
use App\Models\Post;

$model = Post::factory()->create();

// Meta will be stored immediately unless the model hasn't been saved yet
// (allows you to set meta before saving the post).
$model->set_meta( 'meta-key', 'meta-value' );
$model->delete_meta( 'meta-key' );
$value = $model->get_meta( 'meta-key' ); // mixed

// Meta can also be saved directly with the save() method.
$model->save( [ 'meta' => [ 'meta-key' => 'meta-value' ] ] );
```

:::note

These methods will automatically update the model's meta without needing to call
the `save()` method. If a model is not saved yet an exception will be thrown.
:::

### Interacting with Terms

The `Post` model support interacting with terms through
[relationships](./model-relationships.md) or through the model directly. The
model supports multiple methods to make setting terms on a post simple:

```php
use App\Models\Post;

$category = Category::whereName( 'Example Category' )->first();

// Save the category to a post.
$post = new Post( [ 'title' => 'Example Post' ] );

// Also supports an array of IDs or WP_Term objects.
$post->terms->category = [ $category ];

$post->save();

// Read the tags from a post.
$post->terms->post_tag // Term[]
```

Terms can also be set when creating a post (specifying the taxonomy is
optional):

```php
use App\Models\Post;

$post = new Post( [
  'title' => 'Example Title',
  'terms' => [ $category ],
] );

$post = new Post( [
  'title' => 'Example Title',
  'terms' => [
    'category' => [ $category ],
    'post_tag' => [ $tag ],
  ],
] );
```

Models also support simpler `get_terms`/`set_terms` methods for function based
setting of a post's terms:

```php
use App\Models\Post;

$post = Post::find( 1234 );

// Set the terms on a model.
$post->set_terms( [ $terms ], 'category' );

// Read the terms on a model.
$post->get_terms( 'category' ); // Term[]
```

## Core Object

To promote a uniform interface of data across models, all models implement
`Mantle\Contracts\Database\Core_Object`. This provides a consistent set of
methods to invoke on any model you may come across. A developer shouldn't have
to check the model type before retrieving a field. This helps promote
interoperability between model types in your application.

The `core_object()` method will retrieve the WordPress core object that the
model represents (`WP_Post` for a post, `WP_Term` for a term, and so on).

```php
id(): int
name(): string
slug(): string
description(): string
parent(): ?Core_Object
permalink(): ?string
core_object(): object|null
```

## Events

In the spirit of interoperability, you can listen to model events in a uniform
way across all model types. Currently only `Post` and `Term` models support
events. Model events can be registered inside or outside a model. One common
place to register events is in the `boot` method of a model:

```php
namespace App\Models;

use Mantle\Database\Model\Post as Base_Post;

class Post extends Base_Post {
  protected static function boot() {
    static::created( function( $post ) {
      // Fired after the model is created.
    } );
  }
}
```

### Supported Events

#### created

Fired after a model is created and exists in the database.

```php
use App\Models\Post;

Post::created( function( $post ) {
  // Fired after the model is created.
} );
```

#### updating

Fired before a model is updated.

```php
use App\Models\Post;

Post::updating( function( $post ) {
  // Fired before the model is updated.
} );
```

#### updated

Fired after a model is updated.

```php
use App\Models\Post;

Post::updated( function( $post ) {
  // Fired after the model is updated.
} );
```

#### deleting

Fired before a model is deleted.

```php
use App\Models\Post;

Post::deleting( function( $post ) {
  // Fired before the model is deleted.
} );
```

#### deleted

Fired after a model is deleted.

```php
use App\Models\Post;

Post::deleted( function( $post ) {
  // Fired after the model is deleted.
} );
```

#### trashing

Fired before a model is trashed.

```php
use App\Models\Post;

Post::trashing( function( $post ) {
  // Fired before the model is trashed.
} );
```

#### trashed

Fired after a model is trashed.

```php
use App\Models\Post;

Post::trashed( function( $post ) {
  // Fired after the model is trashed.
} );
```

:::note

Events do require the Mantle Framework to be instantiated if you are using models in isolation.
:::

## Query Scopes

A scope provides a way to add a constraint to a model's query easily.

### Global Scope

Using a global scope, a model can become a subset of a parent model. For
example, a `Post` model can be used to define a post object while a
`Featured_Post` model can describe a featured post. Underneath they are both
posts but the `Featured_Post` model allows for an easier interface to retrieve a
subset of data.

In the example below, the `Featured_Post` model extends itself from `Post` but
includes a meta query in all requests to the model (`is_featured = 1`).

```php
use App\Models\Post;
use Mantle\Database\Query\Post_Query_Builder;

class Featured_Post extends Post {
	protected static function boot() {
		static::add_global_scope(
			'featured',
			fn ( Post_Query_Builder $query ) => $query->whereMeta( 'is_featured', '1' ),
		);
	}
}
```

Global Scopes can also extend from a class to allow for reusability.

```php
use App\Models\Post;
use Mantle\Contracts\Database\Scope;
use Mantle\Database\Model\Model;
use Mantle\Database\Query\Builder;

class Featured_Post extends Post {
	protected static function boot() {
		static::add_global_scope( new Featured_Scope() );
	}
}

class Featured_Scope implements Scope {
	public function apply( Builder $builder, Model $model ): Builder {
		return $builder->whereMeta( 'is_featured', '1' );
	}
}
```

### Local Scope

Local Scopes allow you to define a commonly used set of constraints that you may
easily re-use throughout your application. For example, you can retrieve all
posts that are in a specific category. To add a local scope to the application,
prefix a model method with `scope`.

Scopes can also accept parameters passed to the scope method. The parameters
will be passed down to the scope method after the query builder argument.

```php
use Mantle\Database\Model\Post as Base_Post;
use Mantle\Database\Query\Post_Query_Builder;

class Post extends Base_Post {
  public function scopeActive( Post_Query_Builder $query ) {
    return $query->whereMeta( 'active', '1' );
  }

  public function scopeOfType( Post_Query_Builder $query, string $type ) {
    return $query->whereMeta( 'type', $type );
  }
}
```

#### Using a Local Scope

To use a local scope, you may call the scope methods with querying the model
without the `scope` prefix. Scopes can be chained in the query, too.

```php
Posts::active()->get();

Posts::ofType( 'type-to-query' )->get();
```

## Querying Models

The query builder provides a fluent interface to query models. The query builder
is a powerful tool to query models in a uniform way. You can call a query
builder method on the model itself or call the `query()` method to create a new
query builder instance.

```php
use App\Models\Post;

// Query the model.
$results = Post::query()->where( 'post_status', 'publish' )->get();

// Or use the model directly.
$query = Post::where( 'post_status', 'publish' );
```

For more information on querying models, see [Querying Models](./query-builder.md).

## Attribute Reference

Models are configured with attributes from the `Mantle\Database\Attributes`
namespace. Every attribute targets the model class and can be used once per
class, except `#[Alias]`, which can be repeated. Attributes are inherited from
parent models, and an attribute on a child model replaces the parent's. The
exception is `#[Alias]`: a child model's aliases are added to its parent's.

### `#[Object_Name]`

The post type, taxonomy, or other object type the model represents. Without it,
the name is the snake-cased class name. See [Defining a Model](#defining-a-model).

Argument | Type | Default
-------- | ---- | -------
`name` | `string` | Required.

### `#[Primary_Key]`

The model's primary key. Without it, the primary key is `id`. See
[Primary Key](#primary-key).

Argument | Type | Default
-------- | ---- | -------
`name` | `string` | Required.

### `#[Table]`

The database table for a [database table model](./database-table-models.md),
without the WordPress table prefix. Without it, the table is the snake-cased
class name.

Argument | Type | Default
-------- | ---- | -------
`name` | `string` | Required.

### `#[Query_Builder]`

The query builder class the model's queries are built with. Without it, the
model uses the builder for its type. See [Query Builder](#query-builder).

Argument | Type | Default
-------- | ---- | -------
`builder` | `class-string<Mantle\Database\Query\Builder>` | Required.

### `#[Casts]`

The types the model's attributes are cast to. See
[Attribute Casting](#attribute-casting).

Argument | Type | Default
-------- | ---- | -------
`casts` | `array<string, string>`, keyed by attribute name | Required.

### `#[Guarded]`

Attributes that can't be set on the model. `Post` guards `ID`. See
[Guarded Attributes](#guarded-attributes).

Argument | Type | Default
-------- | ---- | -------
`attributes` | `string[]` | Required.

### `#[Unguarded]`

Allows every attribute to be set on the model, including those the base model
guards. Takes no arguments. See [Guarded Attributes](#guarded-attributes).

### `#[Alias]`

Adds a field alias. Repeat it for each alias. See
[Custom Aliases](#custom-aliases).

Argument | Type | Default
-------- | ---- | -------
`alias` | `string` | Required.
`attribute` | `string`, the attribute the alias reads and writes | Required.

### `#[Hidden]`

Attributes left out when the model is serialized. `Post` hides
`post_password`. See
[Hiding Attributes from Serialization](./serialization.md#hiding-attributes-from-serialization).

Argument | Type | Default
-------- | ---- | -------
`attributes` | `string[]` | Required.

### `#[Visible]`

The only attributes included when the model is serialized. See
[Hiding Attributes from Serialization](./serialization.md#hiding-attributes-from-serialization).

Argument | Type | Default
-------- | ---- | -------
`attributes` | `string[]` | Required.

### `#[Appends]`

Accessors added when the model is serialized, each backed by a
`get_{attribute}_attribute()` method. See
[Appending Values to Serialization](./serialization.md#appending-values-to-serialization).

Argument | Type | Default
-------- | ---- | -------
`attributes` | `string[]` | Required.

### `#[With]`

Relationships eager loaded on every query. See
[Eager Loading Relationships](./model-relationships.md#eager-loading-relationships).

Argument | Type | Default
-------- | ---- | -------
`relations` | `string[]` | Required.

### `#[Post_Type]`

Arguments passed to `register_post_type()` for a model using
`Register_Post_Type`. The model's `get_registration_args()` method, if it has
one, is merged over them. See [Model Registration](./model-registration.md).

Argument | Type | Default
-------- | ---- | -------
`...args` | Any `register_post_type()` argument, by name | WordPress's default for each argument.

### `#[Taxonomy]`

Object types and arguments passed to `register_taxonomy()` for a model using
`Register_Taxonomy`. The model's `get_registration_args()` method, if it has
one, is merged over the arguments. See [Model Registration](./model-registration.md).

Argument | Type | Default
-------- | ---- | -------
`object_types` | `string[]`, post type names or registrable model classes | `[]`
`...args` | Any `register_taxonomy()` argument, by name | WordPress's default for each argument.

### `#[Model_Route]`

The model's singular route, such as `/news/{slug}`. Without it, the route is
the archive route followed by `/{slug}`. The archive route comes from the
static `get_archive_route()` method, which defaults to `/{object_name}`. See
[Model Routing](./model-registration.md#model-routing).

Argument | Type | Default
-------- | ---- | -------
`route` | `string` | Required.
