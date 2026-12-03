import { supabase } from '../../../../lib/supabase';
import { fetchAssistantWelcomeSeen } from '../fetchAssistantWelcomeSeen';

jest.mock('../../../../lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

function profileQuery(result) {
  const builder = {
    select: jest.fn(() => builder),
    eq: jest.fn(() => builder),
    maybeSingle: jest.fn(() => Promise.resolve(result)),
  };
  return builder;
}

describe('fetchAssistantWelcomeSeen', () => {
  beforeEach(() => {
    supabase.from.mockReset();
  });

  it('hides the intro after the user has seen it', async () => {
    const query = profileQuery({ data: { assistant_welcome_seen: true }, error: null });
    supabase.from.mockReturnValue(query);

    const result = await fetchAssistantWelcomeSeen('user-1');

    expect(supabase.from).toHaveBeenCalledWith('profiles');
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(result.showWelcome).toBe(false);
  });

  it('shows the intro when the flag is missing', async () => {
    supabase.from.mockReturnValue(profileQuery({ data: null, error: null }));

    const result = await fetchAssistantWelcomeSeen('user-1');

    expect(result.showWelcome).toBe(true);
  });

  it('shows the intro when the profile read fails', async () => {
    supabase.from.mockReturnValue(profileQuery({ data: null, error: { message: 'fail' } }));

    const result = await fetchAssistantWelcomeSeen('user-1');

    expect(result.showWelcome).toBe(true);
  });
});
