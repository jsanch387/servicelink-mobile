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
});
