// Dependencies
var GitHubPolyglot = require("gh-polyglot")
  , GitHubCal = require("ghcal")
  , CliGhCal = require("cli-gh-cal")
  , AnsiParser = require("ansi-parser")
  , CliPie = require("cli-pie")
  , Ul = require("ul")
  , Couleurs = require("couleurs")()
  ;

// `process` is not available in browsers
var hasProcess = typeof process !== "undefined" && process !== null
  , nextTick = hasProcess && typeof process.nextTick === "function"
    ? process.nextTick
    : function (fn) { setTimeout(fn, 0); }
  ;

/**
 * GitHubStats
 * Creates a new `GitHubStats` instance.
 *
 * @name GitHubStats
 * @function
 * @param {Object} options An object containing the following fields:
 *
 *  - `repo` (String): The GitHub repository. It can be the
 *  - ` (String): The GitHub repository.
 *  - `theme` (null|String|Object): The theme to use (`"LIGHT"`, `"DARK"`).
 *    If `null`, no ansi styles will be used. If object, then it should met
 *    the `git-stats-colors` specifications.
 *
 * @return {GitHubStats} The `GitHubStats` instance.
 */
function GitHubStats(options) {

    var splits = null
      , rows = (hasProcess && process.stdout && process.stdout.rows) || 60
      ;

    this.theme = options.theme;
    this.host = options.host;

    this.repo = options.repo;
    this.user = options.user;
    if (this.repo || this.user) {
        splits = (this.repo || this.user).split("/");
        if (splits.length === 2) {
            this.user = splits[0];
            this.repo = splits[1];
        }
    }
    this.token = options.token;
    this.s_repo = options.s_repo;
    this.s_user = options.s_user;
    this.cal = options.cal;
    this.size = options.size || "auto";

    if (this.size === "auto") {
        this.size = {
            repo: (rows - (this.cal ? 12 : 0)) / (this.s_repo && this.s_user ? 4 : 2) - 4
        };
        this.size.user = this.size.repo;
    }

    this.size = Ul.merge({
        repo: 10
      , user: 10
    }, this.size);

    this.size.repo = Math.round(this.size.repo);
    this.size.user = Math.round(this.size.user);
}

/**
 * fromUser
 * Fetches user stats.
 *
 * @name fromUser
 * @function
 * @param {Function} callback The callback function.
 * @return {GitHubStats} The `GitHubStats` instance.
 */
GitHubStats.prototype.fromUser = function (callback) {
    var self = this;
    if (!self.user) {
        callback(new Error("User is missing."));
        return self;
    }
    var stats = new GitHubPolyglot(self.user, self.token, self.host);
    stats.userStats(callback);
    return self;
};

/**
 * fromRepo
 * Fetches repository stats.
 *
 * @name fromRepo
 * @function
 * @param {Function} callback The callback function.
 * @return {GitHubStats} The `GitHubStats` instance.
 */
GitHubStats.prototype.fromRepo = function (callback) {
    var self = this;

    if (!self.user) {
        callback(new Error("User is missing."));
        return self;
    }
    if (!self.repo) {
        callback(new Error("Repository is missing."));
        return self;
    }

    var stats = new GitHubPolyglot([self.user, self.repo].join("/"), self.token, self.host);
    stats.repoStats(callback);
    return self;
};

/**
 * calendar
 * Fetches user calendar statistics in JSON format.
 *
 * @name calendar
 * @function
 * @param {Function} callback The callback function.
 * @return {GitHubStats} The `GitHubStats` instance.
 */
GitHubStats.prototype.calendar = function (callback) {
    var self = this;
    if (!self.user) {
        return callback(new Error("User is missing."));
    }
    GitHubCal(self.user, function (err, cal) {
        if (err) { return callback(err); }
        cal = CliGhCal(cal, {
            theme: self.theme
        });
        callback(null, cal);
    });
    return self;
};

/**
 * toString
 * Stringifies the statistics.
 *
 * @name toString
 * @function
 * @param {Function} callback The callback function.
 */
GitHubStats.prototype.toString = function (callback) {
    var self = this
      , reqCount = 0
      , warns = []
      , data = {}
      , str = ""
      ;

    function done() {

        // Display the calendar
        if (data.cal) {
            data.cal.err && warns.push(data.cal.err);
            data.cal.res && (str += data.cal.res);
        }

        // Display the repo pie
        if (data.repo) {
            data.repo.err && warns.push(data.repo.err);
            if (data.repo.res) {
                str += Couleurs.bold("\nRepository languages\n");
                str += new CliPie(self.size.repo, data.repo.res, {
                    legend: true
                  , no_ansi: self.theme === null
                }).toString();
            }
        }
        // Display the user pie
        if (data.user) {
            data.user.err && warns.push(data.user.err);
            if (data.user.res) {
                str += Couleurs.bold("\nUser languages\n");
                str += new CliPie(self.size.user, data.user.res, {
                    legend: true
                  , no_ansi: self.theme === null
                }).toString();
            }
        }

        if (self.theme === null) {
            str = AnsiParser.removeAnsi(str);
        }

        callback(null, str, warns);
    }

    function handler(type) {
        return function (err, res) {
            nextTick(function () {
                data[type] = { err: err, res: res };
                if (!--reqCount) {
                    done();
                }
            });
        }
    }

    self.cal && ++reqCount && self.calendar(handler("cal"));
    self.s_repo && ++reqCount && self.fromRepo(handler("repo"))
    self.s_user && ++reqCount && self.fromUser(handler("user"))

    if (!reqCount) {
        callback(null, "", []);
    }
};

/**
 * toJSON
 * Fetches the raw statistics (without rendering them for the terminal), so
 * they can be visualized in other ways (e.g. charts or images).
 *
 * The callback is called with `null`, an object containing the `cal`, `repo`
 * and/or `user` fields (only the enabled ones which were fetched successfully)
 * and an array of warnings (the errors of the failed requests):
 *
 *  - `cal` (Object): The calendar data, as returned by `ghcal`.
 *  - `repo` (Array): The repository languages, as returned by `gh-polyglot`.
 *  - `user` (Array): The user languages, as returned by `gh-polyglot`.
 *
 * @name toJSON
 * @function
 * @param {Function} callback The callback function.
 */
GitHubStats.prototype.toJSON = function (callback) {
    var self = this
      , reqCount = 0
      , warns = []
      , data = {}
      ;

    function handler(type) {
        return function (err, res) {
            nextTick(function () {
                if (err) {
                    warns.push(err);
                } else {
                    data[type] = res;
                }
                if (!--reqCount) {
                    callback(null, data, warns);
                }
            });
        };
    }

    if (self.cal) {
        ++reqCount;
        if (self.user) {
            GitHubCal(self.user, handler("cal"));
        } else {
            handler("cal")(new Error("User is missing."));
        }
    }
    self.s_repo && ++reqCount && self.fromRepo(handler("repo"));
    self.s_user && ++reqCount && self.fromUser(handler("user"));

    if (!reqCount) {
        callback(null, data, warns);
    }
};

module.exports = GitHubStats;
