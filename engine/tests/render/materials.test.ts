import { render } from '@blind/engine/render';
import type { tRenderMaterial } from '@blind/engine/render';
import { assert, test } from 'vitest';

const { Basic } = render.materials;

// Проверяет: цвет без opacity → нижний регистр, полная непрозрачность и только поля материала в JSON.
test('basic material normalizes hex color and defaults to full opacity', () => {
  const options = { color: '#A0b1CF', width: 3 };
  const material: tRenderMaterial = Basic.create(options);

  assert.deepEqual(material, { type: 'basic', color: '#a0b1cf', opacity: 1 });
  assert.deepEqual(JSON.parse(JSON.stringify(material)), material);
  assert.deepEqual(options, { color: '#A0b1CF', width: 3 });
});

// Проверяет: границы и дробная opacity → каждое описание неизменяемо и независимо от входных данных.
test('basic material preserves opacity from zero to one in a fresh frozen description', () => {
  for (const opacity of [0, 0.25, 1]) {
    const options = { color: '#ff0000', opacity };
    const material = Basic.create(options);

    assert.notStrictEqual(material, Basic.create(options));
    assert.isTrue(Object.isFrozen(material));

    options.color = '#000000';
    options.opacity = 0.75;
    assert.deepEqual(material, { type: 'basic', color: '#ff0000', opacity });
  }
});

// Проверяет: неверный формат цвета или недопустимая opacity → фабрика отклоняет материал.
test('basic material rejects invalid hex colors and opacity', () => {
  for (const color of ['', 'red', 'ffffff', '#fff', '#12345g', '#11223344', ' #123456', '#123456 ']) {
    assert.throws(() => Basic.create({ color }), RangeError);
  }

  for (const opacity of [-0.01, 1.01, NaN, Infinity, -Infinity]) {
    assert.throws(() => Basic.create({ color: '#000000', opacity }), RangeError);
  }
});
