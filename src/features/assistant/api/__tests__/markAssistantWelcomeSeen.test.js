import { supabase } from '../../../../lib/supabase';
import { markAssistantWelcomeSeen } from '../markAssistantWelcomeSeen';

jest.mock('../../../../lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

function updateQuery(error = null) {
  const builder = {
    update: jest.fn(() => builder),
    eq: jest.fn(() => Promise.resolve({ error })),
  };
  return builder;
}

describe('markAssistantWelcomeSeen', () => {
  beforeEach(() => {
    supabase.from.mockReset();
  });

  it('sets the welcome flag on the signed-in profile', async () => {
    const query = updateQuery();
    supabase.from.mockReturnValue(query);

    const result = await markAssistantWelcomeSeen('user-1');

    expect(supabase.from).toHaveBeenCalledWith('profiles');
    expect(query.update).toHaveBeenCalledWith(
      expect.objectContaining({ assistant_welcome_seen: true }),
    );
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(result.ok).toBe(true);
  });

  it('does not write without a user id', async () => {
    const result = await markAssistantWelcomeSeen('');

    expect(supabase.from).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
  });
});
