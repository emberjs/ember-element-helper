'use strict';

const { sep } = require('node:path');

/**
 * Ember 7.1 made `element` a keyword in strict mode templates, so it needs no
 * import. This transform does the same for older versions, with this addon's
 * helper.
 *
 * The transform can't see the JS scope of a gjs template. To not replace a JS
 * variable with the same name, it only changes `element` where it has
 * arguments, such as `(element "h1")`.
 */
module.exports = function elementKeyword(env) {
  function bindElement(node, path) {
    if (node.path.original !== 'element' || node.params.length === 0) return;
    if (env.locals?.includes('element') || isBlockParam(path)) return;

    const name = env.meta.jsutils.bindImport(
      moduleSpecifier(env.filename),
      'element',
      path,
      { nameHint: 'element' },
    );

    node.path = env.syntax.builders.path(name);
  }

  return {
    name: 'ember-element-helper/template-transform',
    // In loose mode, `element` comes from the app's helpers
    visitor: env.strictMode
      ? { SubExpression: bindElement, MustacheStatement: bindElement }
      : {},
  };
};

function isBlockParam(path) {
  for (let parent = path.parent; parent; parent = parent.parent) {
    if (parent.node.blockParams?.includes('element')) return true;
  }

  return false;
}

/**
 * The app depends on this addon, but the other addons it compiles may not. A
 * strict package manager can't resolve this addon from those, so they need the
 * full path.
 */
function moduleSpecifier(filename) {
  const isInApp =
    filename?.startsWith(process.cwd() + sep) &&
    !filename.includes(`${sep}node_modules${sep}`);

  return isInApp ? 'ember-element-helper' : require.resolve('./dist/index.js');
}
