import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { precompileTemplate } from '@ember/template-compilation';
import templateOnly from '@ember/component/template-only';
import { setComponentTemplate } from '@ember/component';
import { element, element as aliased, hash } from '@ember/helper';

module(
  'Integration | consumer app | element from @ember/helper',
  function (hooks) {
    setupRenderingTest(hooks);

    test('works next to another import', async function (assert) {
      await render(
        <template>
          {{#let (hash Tag=(element "h1")) as |tags|}}
            <tags.Tag id="content">hello world!</tags.Tag>
          {{/let}}
        </template>,
      );

      assert.dom('h1#content').hasText('hello world!');
    });

    test('works with another name', async function (assert) {
      await render(
        <template>
          {{#let (aliased "h2") as |Tag|}}
            <Tag id="content">hello world!</Tag>
          {{/let}}
        </template>,
      );

      assert.dom('h2#content').hasText('hello world!');
    });

    test('can be passed as a value', async function (assert) {
      const Heading = <template>
        {{#let (@helper "h3") as |Tag|}}
          <Tag id="content">hello world!</Tag>
        {{/let}}
      </template>;

      await render(<template><Heading @helper={{element}} /></template>);

      assert.dom('h3#content').hasText('hello world!');
    });

    test('works in the output of a built addon', async function (assert) {
      // This is what a built v2 addon contains
      const FromAddon = setComponentTemplate(
        precompileTemplate(
          `{{#let (aliased @tag) as |Tag|}}<Tag id="content">hello world!</Tag>{{/let}}`,
          { strictMode: true, scope: () => ({ aliased }) },
        ),
        templateOnly(),
      );

      await render(<template><FromAddon @tag="h4" /></template>);

      assert.dom('h4#content').hasText('hello world!');
    });
  },
);
