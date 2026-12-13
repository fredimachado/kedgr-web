import type { ThemeRegistration } from 'shiki';

// The Shiki theme built from the Kedgr tokens (see global.css). Every token colour keeps at
// least 4.5:1 against the code background (`--sunken`).
type Palette = {
  fg: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  fn: string;
  type: string;
  punct: string;
  tag: string;
};

function theme(name: string, type: 'light' | 'dark', bg: string, c: Palette): ThemeRegistration {
  return {
    name,
    type,
    colors: { 'editor.background': bg, 'editor.foreground': c.fg },
    tokenColors: [
      { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment } },
      {
        scope: ['keyword', 'storage', 'keyword.control', 'keyword.operator.new'],
        settings: { foreground: c.keyword },
      },
      {
        scope: ['string', 'string.quoted', 'punctuation.definition.string'],
        settings: { foreground: c.string },
      },
      {
        scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other'],
        settings: { foreground: c.number },
      },
      {
        scope: ['entity.name.function', 'support.function', 'meta.function-call'],
        settings: { foreground: c.fn },
      },
      {
        scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'],
        settings: { foreground: c.type },
      },
      {
        scope: [
          'entity.name.tag',
          'support.type.property-name',
          'meta.object-literal.key',
          'entity.name.tag.yaml',
        ],
        settings: { foreground: c.tag },
      },
      {
        scope: ['variable', 'variable.other', 'variable.parameter'],
        settings: { foreground: c.fg },
      },
      {
        scope: ['variable.other.constant', 'support.variable', 'variable.language'],
        settings: { foreground: c.number },
      },
      {
        scope: ['punctuation', 'meta.brace', 'keyword.operator'],
        settings: { foreground: c.punct },
      },
      {
        scope: ['string.unquoted.argument', 'constant.other.option', 'variable.parameter.option'],
        settings: { foreground: c.fn },
      },
      {
        scope: ['markup.heading', 'entity.name.section'],
        settings: { foreground: c.keyword, fontStyle: 'bold' },
      },
      { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
      { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
    ],
  };
}

// The site is dark only, so there is one theme. Shiki still needs it under a name.
export const kedgrThemes = {
  dark: theme('kedgr-dark', 'dark', '#0D0D0D', {
    fg: '#FFFFFF',
    comment: '#898989',
    keyword: '#8AB8FF',
    string: '#86EFAC',
    number: '#FACC15',
    fn: '#7DD3FC',
    type: '#D8D8D8',
    punct: '#ABABAB',
    tag: '#8AB8FF',
  }),
};
