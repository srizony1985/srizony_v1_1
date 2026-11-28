# Language URL decision

The language switcher keeps the current URL stable and changes the saved `sf-lang`
preference. The `/bn` route alias remains available as an explicitly addressable
Bengali entry point for links and indexing, but switching the language in the UI
does not rewrite the current path. This decision avoids coupling every page route
to a locale-prefixed URL migration.

Public-page static/ISR planning must continue to account for the stable-path locale
preference and the root layout's cookie/header-dependent behavior.
