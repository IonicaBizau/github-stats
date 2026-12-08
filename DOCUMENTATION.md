## Documentation

You can see below the API reference of this module.

### `GitHubStats(options)` <sup><small><kbd>function</kbd></small></sup>

Creates a new `GitHubStats` instance.

#### Params
- **Object** `options`: An object containing the following fields:

 - `repo` (String): The GitHub repository. It can be the
 - ` (String): The GitHub repository.
 - `theme` (null|String|Object): The theme to use (`"LIGHT"`, `"DARK"`). If `null`, no ansi styles will be used. If object, then it should met the `git-stats-colors` specifications.

#### Return
- **GitHubStats** The `GitHubStats` instance.

### `fromUser(callback)` <sup><small><kbd>function</kbd></small></sup>

Fetches user stats.

#### Params
- **Function** `callback`: The callback function.

#### Return
- **GitHubStats** The `GitHubStats` instance.

### `fromRepo(callback)` <sup><small><kbd>function</kbd></small></sup>

Fetches repository stats.

#### Params
- **Function** `callback`: The callback function.

#### Return
- **GitHubStats** The `GitHubStats` instance.

### `calendar(callback)` <sup><small><kbd>function</kbd></small></sup>

Fetches user calendar statistics in JSON format.

#### Params
- **Function** `callback`: The callback function.

#### Return
- **GitHubStats** The `GitHubStats` instance.

### `toString(callback)` <sup><small><kbd>function</kbd></small></sup>

Stringifies the statistics.

#### Params
- **Function** `callback`: The callback function.

### `toJSON(callback)` <sup><small><kbd>function</kbd></small></sup>

Fetches the raw statistics (without rendering them for the terminal), so they can be visualized in other ways (e.g. charts or images).

The callback is called with `null`, an object containing the `cal`, `repo` and/or `user` fields (only the enabled ones which were fetched successfully) and an array of warnings (the errors of the failed requests):

 - `cal` (Object): The calendar data, as returned by `ghcal`.
 - `repo` (Array): The repository languages, as returned by `gh-polyglot`.
 - `user` (Array): The user languages, as returned by `gh-polyglot`.

#### Params
- **Function** `callback`: The callback function.

