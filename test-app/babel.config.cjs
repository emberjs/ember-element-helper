const {
  babelCompatSupport,
  templateCompatSupport,
} = require('@embroider/compat/babel');

module.exports = {
  plugins: [
    'ember-element-helper/babel-plugin',
    [
      'babel-plugin-ember-template-compilation',
      {
        transforms: [
          'ember-element-helper/template-transform',
          ...templateCompatSupport(),
        ],
      },
    ],
    [
      'module:decorator-transforms',
      {
        runtime: {
          import: require.resolve('decorator-transforms/runtime-esm'),
        },
      },
    ],
    ...babelCompatSupport(),
  ],

  generatorOpts: {
    compact: false,
  },
};
