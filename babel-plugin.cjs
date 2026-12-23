'use strict';

const { isAbsolute, relative } = require('node:path');

/**
 * Ember 7.1 made `element` a keyword in strict mode templates, so it needs no
 * import. This plugin does the same for older versions. It gives each strict
 * mode template that uses `element` this addon's helper in its scope.
 *
 * It must come before babel-plugin-ember-template-compilation in the list of
 * plugins. That plugin compiles templates in `pre`, before any visitor runs, so
 * this one also has to use `pre`.
 */
module.exports = function elementKeyword({ types: t }) {
  return {
    name: 'ember-element-helper/babel-plugin',
    pre(file) {
      const program = file.path;
      const imported = new Set();

      const importElement = (local) => {
        if (!imported.has(local)) {
          const [path] = program.unshiftContainer('body', [
            t.importDeclaration(
              [t.importSpecifier(t.identifier(local), t.identifier('element'))],
              t.stringLiteral(moduleSpecifier(this)),
            ),
          ]);

          program.scope.registerDeclaration(path);
          imported.add(local);
        }

        return t.identifier(local);
      };

      let explicitLocal;

      program.traverse({
        CallExpression(call) {
          const callee = call.get('callee');
          const isTemplate = callee.referencesImport(
            '@ember/template-compiler',
            'template',
          );
          const isPrecompile = callee.referencesImport(
            '@ember/template-compilation',
            'precompileTemplate',
          );

          if (!isTemplate && !isPrecompile) return;

          const [source, options] = call.get('arguments');

          if (!mentionsElement(source)) return;

          // precompileTemplate defaults to loose mode, where `element` is
          // resolved from the app's helpers.
          if (
            isPrecompile &&
            getOption(options, 'strictMode')?.node.value?.value !== true
          ) {
            return;
          }

          if (getOption(options, 'eval')) {
            // The template can see every binding around it, including a
            // different `element`.
            if (!call.scope.hasBinding('element', true)) {
              importElement('element');
            }

            return;
          }

          const property = () => {
            explicitLocal ??= program.scope.generateUid('element');

            return t.objectProperty(
              t.identifier('element'),
              importElement(explicitLocal),
            );
          };

          const scope = getOption(options, 'scope');

          if (scope) {
            const bag = scopeBag(scope);

            if (bag && !getOption(bag, 'element')) {
              bag.pushContainer('properties', property());
            }

            return;
          }

          const newScope = t.objectProperty(
            t.identifier('scope'),
            t.arrowFunctionExpression([], t.objectExpression([property()])),
          );

          if (options?.isObjectExpression()) {
            options.pushContainer('properties', newScope);
          } else if (!options) {
            call.pushContainer('arguments', t.objectExpression([newScope]));
          }
        },
      });
    },
    visitor: {},
  };
};

function mentionsElement(source) {
  const text = source?.isTemplateLiteral()
    ? source.node.quasis.map((quasi) => quasi.value.raw).join('')
    : source?.node.value;

  return typeof text === 'string' && /\belement\b/.test(text);
}

function getOption(object, name) {
  if (!object?.isObjectExpression()) return;

  return object
    .get('properties')
    .find(({ node }) => (node.key?.name ?? node.key?.value) === name);
}

/**
 * The object that `scope: () => ({ ... })` or `scope() { return { ... } }` returns
 */
function scopeBag(scope) {
  const fn = scope.isObjectMethod() ? scope : scope.get('value');
  const body = fn.get('body');

  if (body.isObjectExpression()) return body;
  if (!body.isBlockStatement()) return;

  const result = body.get('body').find((path) => path.isReturnStatement());
  const value = result?.get('argument');

  return value?.isObjectExpression() ? value : undefined;
}

/**
 * The app depends on this addon, but the other addons it compiles may not. A
 * strict package manager can't resolve this addon from those, so they need the
 * full path.
 */
function moduleSpecifier({ filename, cwd }) {
  const path = filename && relative(cwd, filename);
  const isInApp =
    path &&
    !isAbsolute(path) &&
    !path.startsWith('..') &&
    !/(^|[\\/])node_modules[\\/]/.test(path);

  return isInApp ? 'ember-element-helper' : require.resolve('./dist/index.js');
}
