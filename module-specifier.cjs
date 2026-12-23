'use strict';

const { sep } = require('node:path');

/**
 * The app depends on this addon, but the other addons it compiles may not. A
 * strict package manager can't resolve this addon from those, so they need the
 * full path.
 */
module.exports = function moduleSpecifier(filename) {
  const isInApp =
    filename?.startsWith(process.cwd() + sep) &&
    !filename.includes(`${sep}node_modules${sep}`);

  return isInApp ? 'ember-element-helper' : require.resolve('./dist/index.js');
};
