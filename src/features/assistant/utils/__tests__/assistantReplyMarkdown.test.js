import { parseAssistantInline, parseAssistantReply } from '../assistantReplyMarkdown';

describe('parseAssistantReply', () => {
  it('splits paragraphs, lists, headings, bold, and money', () => {
    const blocks = parseAssistantReply(
      'You made **$1,240** last month.\n\n- Jane\n- Jordan\n\n## Follow up\n\n1. Send a note\n2. Offer a time',
    );

    expect(blocks).toEqual([
      { type: 'paragraph', text: 'You made **$1,240** last month.' },
      { type: 'bullets', items: ['Jane', 'Jordan'] },
      { type: 'heading', text: 'Follow up' },
      { type: 'numbered', items: ['Send a note', 'Offer a time'] },
    ]);
    expect(parseAssistantInline('You made **$1,240** last month.')).toEqual([
      { type: 'text', text: 'You made ' },
      { type: 'strong', text: '$1,240' },
      { type: 'text', text: ' last month.' },
    ]);
  });

  it('strips heading marks when the model omits the space or the blank line', () => {
    expect(parseAssistantReply('###Summary\nYou are booked solid.')).toEqual([
      { type: 'heading', text: 'Summary' },
      { type: 'paragraph', text: 'You are booked solid.' },
    ]);
    expect(parseAssistantReply('Done. ###Summary\n\nNext step')).toEqual([
      { type: 'paragraph', text: 'Done.' },
      { type: 'heading', text: 'Summary' },
      { type: 'paragraph', text: 'Next step' },
    ]);
    expect(parseAssistantReply('### Summary ###')).toEqual([{ type: 'heading', text: 'Summary' }]);
  });

  it('flattens the markdown models leave lying around', () => {
    const blocks = parseAssistantReply(
      [
        '###**Summary**',
        'You made **$1,240** last month.',
        '',
        '**Highlights**',
        '- [ ] Jane rebooked',
        '- [x] Jordan paid',
        '',
        '> Mornings book faster.',
        '',
        'See [the calendar](https://example.com/cal).',
        '',
        '---',
        '',
        '```',
        'Thanks for coming in.',
        '```',
        '',
        '| Name | Amount |',
        '| --- | --- |',
        '| Maya | $40 |',
      ].join('\n'),
    );

    expect(blocks.map((block) => block.text ?? block.items)).toEqual([
      'Summary',
      'You made **$1,240** last month.',
      'Highlights',
      ['Jane rebooked', 'Jordan paid'],
      'Mornings book faster.',
      'See [the calendar](https://example.com/cal).',
      'Thanks for coming in.',
      ['Maya — $40'],
    ]);

    expect(readAloud(blocks)).toBe(
      [
        'Summary',
        'You made $1,240 last month.',
        'Highlights',
        'Jane rebooked',
        'Jordan paid',
        'Mornings book faster.',
        'See the calendar.',
        'Thanks for coming in.',
        'Maya — $40',
      ].join('\n'),
    );
  });

  it('hides emphasis marks, underscores, and a bold phrase that is still streaming', () => {
    expect(parseAssistantInline('A *quiet* note and __Jane__')).toEqual([
      { type: 'text', text: 'A quiet note and ' },
      { type: 'strong', text: 'Jane' },
    ]);
    expect(parseAssistantInline('Total **$40')).toEqual([
      { type: 'text', text: 'Total ' },
      { type: 'strong', text: '$40' },
    ]);
    expect(parseAssistantInline('Use `review link` today')).toEqual([
      { type: 'text', text: 'Use review link today' },
    ]);
  });
});

/**
 * @param {Array<{ text?: string; items?: string[] }>} blocks
 */
function readAloud(blocks) {
  return blocks
    .flatMap((block) => block.items ?? [block.text])
    .map((text) =>
      parseAssistantInline(text)
        .map((part) => part.text)
        .join(''),
    )
    .join('\n');
}
