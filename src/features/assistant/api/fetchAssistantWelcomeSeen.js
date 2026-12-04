import { supabase } from '../../../lib/supabase';

/**
 * Whether this user still needs the Assistant intro.
 * A failed read shows the modal, matching web.
 *
 * @param {string | null | undefined} userId
 * @returns {Promise<{ showWelcome: boolean }>}
 */
export async function fetchAssistantWelcomeSeen(userId) {
  const id = String(userId ?? '').trim();
  if (!id) return { showWelcome: true };

  const { data, error } = await supabase
    .from('profiles')
    .select('assistant_welcome_seen')
    .eq('user_id', id)
    .maybeSingle();

  if (error) return { showWelcome: true };
  return { showWelcome: data?.assistant_welcome_seen !== true };
}
