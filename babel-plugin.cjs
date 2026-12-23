'use strict';

/**
 * `@ember/helper` exports `element` from Ember 7.1. This plugin makes the same
 * import work on older versions, with this addon's helper:
 *
 *   import { element, hash } from '@ember/helper';
 *
 * becomes
 *
 *   import { hash } from '@ember/helper';
 *   import { element } from 'ember-element-helper';
 */
module.exports = function elementImport({ types: t }) {
  return {
    name: 'ember-element-helper/babel-plugin',
    visitor: {
      ImportDeclaration(path) {
        if (path.node.source.value !== '@ember/helper') return;

        const specifiers = path.get('specifiers');
        const elements = specifiers.filter(({ node }) =>
          t.isIdentifier(node.imported, { name: 'element' }),
        );

        if (elements.length === 0) return;

        // This also runs on built addons. Embroider does not let an addon
        // import a package that it does not depend on, so this needs the full
        // path.
        const source = t.stringLiteral(require.resolve('./dist/index.js'));

        if (elements.length === specifiers.length) {
          path.node.source = source;
          return;
        }

        const moved = t.importDeclaration(
          elements.map(({ node }) => node),
          source,
        );
        moved.importKind = path.node.importKind;

        elements.forEach((specifier) => specifier.remove());
        path.insertAfter(moved);
      },
    },
  };
};
