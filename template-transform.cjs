'use strict';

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

    // This also runs on built addons. Embroider does not let an addon import
    // a package that it does not depend on, so this needs the full path.
    const name = env.meta.jsutils.bindImport(
      require.resolve('./dist/index.js'),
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
