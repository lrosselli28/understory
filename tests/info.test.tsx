import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, test } from 'vitest';
import { FamiliesPage, PrivacyPage, SchoolsPage } from '../src/pages/Info';
test('information pages have no leftover placeholders', () => {
  for (const x of [<SchoolsPage />, <FamiliesPage />, <PrivacyPage />]) expect(html(x)).not.toMatch(/\[(Add|In your)/);
});
test('schools page links to a form only when one is set', () => {
  expect(html(<SchoolsPage form="" />)).toContain('reply to that message');
  expect(html(<SchoolsPage form="https://forms.example/x" />)).toContain('href="https://forms.example/x"');
});
