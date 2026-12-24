import * as emberHelper from '@ember/helper';

import ClassicElementHelper from '../classic-element.ts';

import type { ComponentLike } from '@glint/template';

export type ElementFromTagName<T extends string> =
  T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element;

type Positional<T extends string> = [name: T];
type Return<T extends string> = ComponentLike<{
  Element: ElementFromTagName<T>;
  Blocks: { default: [] };
}>;

export interface ElementSignature<T extends string> {
  Args: {
    Positional: Positional<T>;
  };
  Return: Return<T> | undefined;
}

// The value is the native helper or a classic Helper class, so the type promises neither.
type ElementHelper = <T extends string>(
  ...positional: Positional<T>
) => ElementSignature<T>['Return'];

// `@ember/helper` exports `element` from ember-source 7.1.
//
// - `in` lets bundlers see which side is dead, and drop the classic helper.
// - `Reflect.get` hides the missing export on older versions. For a plain
//   `emberHelper.element`, Vite logs a warning in every build.
export default ('element' in emberHelper
  ? Reflect.get(emberHelper, 'element')
  : ClassicElementHelper) as ElementHelper;
