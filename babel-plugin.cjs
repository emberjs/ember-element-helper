'use strict';

const moduleSpecifier = require('./module-specifier.cjs');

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
      ImportDeclaration(path, state) {
        if (path.node.source.value !== '@ember/helper') return;

        const specifiers = path.get('specifiers');
        const elements = specifiers.filter(({ node }) =>
          t.isIdentifier(node.imported, { name: 'element' }),
        );

        if (elements.length === 0) return;

        const source = t.stringLiteral(moduleSpecifier(state.filename));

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
