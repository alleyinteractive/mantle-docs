# Assets and Blocks

Mantle provides a fluent wrapper on-top of WordPress' enqueue system. It relies
on the [wp-asset-manager](https://github.com/alleyinteractive/wp-asset-manager)
package to provide a number of flexible methods for asset registration.

Mantle includes a `Asset_Service_Provider` class for managing asset and block
registration. Assets can be registered in any of your service providers, too.
You can use the `Asset` facade or the `asset()` helper method to quickly access
the API.

:::info

Mantle's front-end asset and block system aims to be as flexible as possible and inline
with Alley's [create-wordpress-plugin](https://github.com/alleyinteractive/create-wordpress-plugin) project.
:::

## Installation

A fresh installation of Mantle will include a `package.json` and depends on
**Node 16**. You can get started by running:

```bash
npm install
```

Mantle is configured to have a development mode and a build mode to make it easy
to develop and build your application.

```bash
# Development mode
npm run dev

# Build mode
npm run build
```

## Configuration

Mantle's build system is powered by Webpack and configured via the
`webpack.config.js` file. Out of the box, you will be able to build standalone
entries as well as WordPress blocks using either JavaScript or TypeScript.

## Standalone Entries

Mantle is configured to read entries from the `entries` directory. You can
create a new entry by creating a new folder in the `entries` directory and
adding an `index.js`/`index.ts` file. For example, if you wanted to create an
entry for your application's homepage, you could create a `entries/home`
directory and add an `index.ts` file.

Once you have created an entry, you can register and enqueue it via
[Registering Assets](#registering-assets).

:::tip What is a webpack entry?

A webpack entry is a file that webpack will use to start building your
application. It is the entry point to your application. For example, you could
have an entry point for your application's homepage and another for articles.

:::

## WordPress Blocks

Mantle is designed to make it easy to build WordPress blocks and works with
Alley's standard practice of building and defining WordPress blocks. To get
started, you can use Alley's Create Block package to define a new block:

```bash
npx @alleyinteractive/create-block
```

Without providing any options the tool will prompt the user through several
options for creating a block.

Once the block is created, the block will be automatically registered and loaded
by Mantle via the `Asset_Service_Provider`'s `load_blocks` method.

### Block Classes

A block that renders on the server can be backed by a PHP class. Block classes
extend `Mantle\Blocks\Block` and are configured with the `#[Block]` attribute:

```php
namespace App\Blocks;

use Mantle\Blocks\Attributes\Block;
use Mantle\Blocks\Block as Base_Block;

#[Block( name: 'hero', namespace: 'example' )]
class Hero extends Base_Block {}
```

Block classes are discovered from the `app/blocks` directory by the
`Mantle\Blocks\Block_Service_Provider`, which you add to the `providers` array
in `config/app.php`. A class in `app/blocks/class-hero.php` is loaded as
`App\Blocks\Hero`. The `make:block` command generates the class along with its
editor script and view:

```bash
wp mantle make:block "App\Blocks\Hero" example hero
```

A dynamic block renders the `{namespace}/{name}` view, falling back to
`blocks/{namespace}/{name}`, and passes it the block's `$attributes` and
`$content`. The `{namespace}/{name}_attributes` filter can change the attributes
before they reach the view, and the `{namespace}/{name}_should_register` filter
can stop the block from being registered.

#### The `#[Block]` Attribute

`Mantle\Blocks\Attributes\Block` targets a block class and is required: a
block class without it throws a `LogicException` when it is registered.

| Argument | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | Required | The block's name without its namespace, such as `hero`. |
| `namespace` | `?string` | `null`, which uses the `app.namespace` config value, lowercased | The block's namespace. The block is registered as `{namespace}/{name}`. |
| `dynamic` | `bool` | `true` | Whether the block is rendered on the server. Set to `false` for a block that saves its markup in the editor. |
| `post_types` | `string[]` | `[ 'all' ]` | The post types the block is registered for. `all` registers it for every post type. |
| `entry_filename` | `string` | `'index'` | The block's built entry file, without its extension, in `build/blocks/{name}/`. |
| `attributes` | `array` | `[]` | The block's attribute schema, passed to `register_block_type()`. |

```php
use Mantle\Blocks\Attributes\Block;
use Mantle\Blocks\Block as Base_Block;

#[Block(
	name: 'hero',
	namespace: 'example',
	dynamic: true,
	post_types: [ 'post', 'page' ],
	entry_filename: 'main',
	attributes: [
		'title' => [ 'type' => 'string' ],
	],
)]
class Hero extends Base_Block {}
```

When an attribute's schema needs a value that can't be written in an attribute
argument, such as a translated default, override `get_attributes()` instead of
passing `attributes`:

```php
use Mantle\Blocks\Attributes\Block;
use Mantle\Blocks\Block as Base_Block;

#[Block( name: 'read-more', namespace: 'example' )]
class Read_More extends Base_Block {
	protected function get_attributes(): array {
		return [
			'label' => [
				'type'    => 'string',
				'default' => __( 'Read more', 'example' ),
			],
		];
	}
}
```

#### The `#[Block_Assets]` Attribute

`Mantle\Blocks\Attributes\Block_Assets` targets a block class and is optional.
It overrides the scripts and styles the block registers. Every argument is
optional and defaults to `null`, which keeps the behavior described below.

| Argument | Type | When `null` | Description |
| --- | --- | --- | --- |
| `editor_script` | `?string` | The built `blocks/{name}/{entry_filename}.js` | URL of the block's editor script. |
| `editor_script_handle` | `?string` | `{namespace}-{name}-editor-script` | Handle the editor script is registered under. |
| `editor_script_dependencies` | `?string[]` | Read from the entry's `.asset.php` file | Dependencies of the editor script. |
| `editor_script_version` | `?string` | Read from the entry's `.asset.php` file | Version of the editor script. |
| `editor_style` | `?string` | No editor style | URL of a stylesheet loaded in the block editor. |
| `editor_style_handle` | `?string` | `{namespace}-{name}-editor-style` | Handle the editor style is registered under. |
| `frontend_script` | `?string` | No front-end script | URL of a script loaded on the front end. |
| `frontend_script_handle` | `?string` | `{namespace}-{name}-frontend-script` | Handle the front-end script is registered under. |
| `frontend_style` | `?string` | No front-end style | URL of a stylesheet loaded on the front end. |
| `frontend_style_handle` | `?string` | `{namespace}-{name}-frontend-style` | Handle the front-end style is registered under. |

```php
use Mantle\Blocks\Attributes\Block;
use Mantle\Blocks\Attributes\Block_Assets;
use Mantle\Blocks\Block as Base_Block;

#[Block( name: 'hero', namespace: 'example' )]
#[Block_Assets(
	editor_style: 'https://example.org/hero-editor.css',
	frontend_script: 'https://example.org/hero.js',
	frontend_style: 'https://example.org/hero.css',
)]
class Hero extends Base_Block {}
```

## Registering Assets

Assets can be enqueued in a fluent-basis on top of the existing WordPress API
using the `asset()` helper method. Mantle will read the Webpack manifest and
automatically determine the URL for the asset.

To get us started, let's enqueue a script from our `entries` directory:

```php
asset()->script( '/example-entry/index.js' );
```

Mantle will take it from there and register the asset with WordPress as well as
all dependencies from `@wordpress/dependency-extraction-webpack-plugin`.

Scripts can also be made to load with `async` and/or `defer`:

```php
asset()
	->script( '/example-entry/index.js' )
	->async()
	->defer();
```

Styles can be enqueued in the same way:

```php
asset()->style( '/example-entry/index.css' );
```

### Registering Non-Webpack Assets

Mantle also provides a way to register non-Webpack assets that don't come from
the Webpack manifest. This is useful for registering assets from plugins or
other sources.

```php
asset()->script( 'example-handle', '/path/to/example.js' );

asset()->style( 'example-handle', '/path/to/example.css' );
```

The version and other dependencies of the asset can also be specified with the
`version()` and `dependencies()` method:

```php
asset()
	->script( 'example-handle', '/path/to/example.js' )
	->version( '1.0' )
	->dependencies( [ 'unicorn-js' ] );
```

### Where Assets Load

By default, assets are enqueued on the front end and in the admin. Use
`frontend()`, `admin()`, and `block_editor()` to turn each location on or off,
or `only_frontend()`, `only_admin()`, and `only_block_editor()` to load the
asset in a single location:

```php
asset()
	->script( 'example-handle', '/path/to/example.js' )
	->only_block_editor();

asset()
	->style( 'example-handle', '/path/to/example.css' )
	->frontend( true )
	->block_editor( true );
```

Assets can be loaded in the header or footer with `header()` and `footer()`, or
on a specific hook with `hook()`:

```php
asset()
	->script( 'example-handle', '/path/to/example.js' )
	->footer();
```

### Preloading Assets

A `<link rel="preload">` tag can be added for an asset with the `preload()`
method. The type of the asset and its MIME type are detected from the file URL
when not passed:

```php
asset()->preload( 'example-font', '/path/to/font.woff2' );
```

### Asset Conditions

Mantle also provides a way to conditionally enqueue assets. By default, all
assets registered will be enqueued on all pages. However, you can specify
conditions for when the asset should be enqueued via Alley's `wp-asset-manager`
plugin (which Mantle depends on).

```php
asset()
	->script( 'example-handle', '/path/to/example.js' )
	->condition( 'home' );
```

For more information, checkout the [wp-asset-manager
documentation](https://github.com/alleyinteractive/wp-asset-manager/#conditions).
The `Asset_Service_Provider` included with Mantle has a
`on_am_asset_conditions`` method that can be used to register/manipulate
conditions.

```php
namespace App\Providers;

use Mantle\Assets\Asset_Service_Provider as Service_Provider;

class Asset_Service_Provider extends Service_Provider {
	// ...

	/**
	 * Filter the asset conditions for the site.
	 *
	 * @param array $conditions Conditions to filter.
	 * @return array
	 */
	public function on_am_asset_conditions( array $conditions ): array {
		$conditions['podcast-page'] = is_singular( 'podcast' ) || is_post_type_archive( 'podcast' );

		return $conditions;
	}
}
```

We can now use the `podcast-page` condition in our asset registration:

```php
asset()
	->script( 'example-handle', '/path/to/example.js' )
	->condition( 'podcast-page' );
```