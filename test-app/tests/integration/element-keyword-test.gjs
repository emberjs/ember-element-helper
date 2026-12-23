/* global element -- a keyword from ember-source 7.1 */
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { precompileTemplate } from '@ember/template-compilation';
import templateOnly from '@ember/component/template-only';
import { setComponentTemplate } from '@ember/component';

module('Integration | consumer app | element keyword', function (hooks) {
  setupRenderingTest(hooks);

  test('needs no import in a strict mode template', async function (assert) {
    await render(
      <template>
        {{#let (element "h1") as |Tag|}}
          <Tag id="content">hello world!</Tag>
        {{/let}}
      </template>,
    );

    assert.dom('h1#content').hasText('hello world!');
  });

  test('needs no import in the output of a built addon', async function (assert) {
    const Greeting = <template>hello world!</template>;

    // This is what a built v2 addon contains
    const FromAddon = setComponentTemplate(
      precompileTemplate(
        `{{#let (element @tag) as |Tag|}}<Tag id="content"><Greeting /></Tag>{{/let}}`,
        { strictMode: true, scope: () => ({ Greeting }) },
      ),
      templateOnly(),
    );

    await render(<template><FromAddon @tag="h2" /></template>);

    assert.dom('h2#content').hasText('hello world!');
  });

  test('does not replace a binding with the same name', async function (assert) {
    const element = 'a JS variable';

    await render(
      <template>
        <p id="js">{{element}}</p>
        {{#let "a block param" as |element|}}
          <p id="block">{{element}}</p>
        {{/let}}
      </template>,
    );

    assert.dom('#js').hasText('a JS variable');
    assert.dom('#block').hasText('a block param');
  });
});
