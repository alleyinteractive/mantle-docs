# Serialization

Often times a Model will need to be converted to arrays or JSON for use in a API
endpoint. Mantle includes convenient methods for making these conversions and
controlling which attributes remain hidden/visible in your serializations.

## Serializing Models

Models implement the `Arrayable` contract and include a convenient `to_array()`
method to convert a model to an array. The array includes the model's
attributes (passed through any accessors) and any appended attributes. Loaded
relations are not included in the array:

```php
$post = App\Models\Post::first();

return $post->to_array();
```

A collection of models will also properly serialize all models to array.

```php
$posts = App\Models\Post::all();

return $posts->to_array();
```

## Hiding Attributes from Serialization

Sometimes you may need to hide attributes from serialization to prevent public
display. Model attributes can be hidden from serialization by adding the
`#[Hidden]` attribute to your model, or by using the `set_hidden()` or
`make_hidden_if()` methods on the model. `#[Hidden]` takes any number of
attribute names:

```php
namespace App\Models;

use Mantle\Database\Model\Attributes\Hidden;
use Mantle\Database\Model\Post;

#[Hidden( 'post_title' )]
class Product extends Post {}
```

Alternatively, you may use the `#[Visible]` attribute to define an allow list of
attributes that should be included in your model's array and JSON
representation. In addition to `#[Visible]`, you can also use the
`set_visible()` or `make_visible_if()` methods on the model. Once an attribute
is set visible, all other attributes will be hidden:

```php
namespace App\Models;

use Mantle\Database\Model\Attributes\Visible;
use Mantle\Database\Model\Post;

#[Visible( 'post_title', 'post_content' )]
class Product extends Post {}
```

### Temporarily Setting Attribute Visibility

Attributes on a model can use the additional methods on the model to set
attribute visibility.

```php
$post->make_visible( 'attribute' )->to_array():
$post->make_hidden( 'title' )->to_array():
```

## Appending Values to Serialization

When converting to an array or JSON, you may need to append attributes that do
not have a corresponding column in your database. This can be accomplished by
defining a custom accessor for the value and adding the `#[Appends]` attribute
to your model. `#[Appends]` takes any number of attribute names:

```php
use Mantle\Database\Model\Attributes\Appends;
use Mantle\Database\Model\Post;

#[Appends( 'avatar' )]
class Author extends Post {
	public function get_avatar_attribute(): string {
		return "https://example.org/{$this->id}.jpg";
	}
}
```

In the `Author` model, an `avatar` attribute will be included in the serialized
response. An attribute can also be appended at run-time:

```php
$author->append( 'avatar' )->to_array();
$author->set_appends( 'avatar' )->to_array();
```

## Upgrading from 1.x

In 1.x, serialization was configured with the `$hidden`, `$visible`, and
`$appends` properties. They still work in 2.x but are deprecated. Replace them
with the attributes:

```php
// 1.x
class Author extends Post {
	protected $hidden = [ 'post_password' ];

	protected $appends = [ 'avatar' ];
}

// 2.x
#[Hidden( 'post_password' )]
#[Appends( 'avatar' )]
class Author extends Post {}
```

See [Upgrading from 1.x](./index.md#upgrading-from-1x) for the other model
attributes.
