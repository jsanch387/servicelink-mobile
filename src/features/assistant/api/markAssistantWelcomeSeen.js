import { supabase } from '../../../lib/supabase';

/**
 * Marks the signed-in user's Assistant intro as seen.
 * Writes `profiles.assistant_welcome_seen` for that user only.
 *
 * @param {string | null | undefined} userId
 * @returns {Promise<{ ok: boolean }>}
 */
export async function markAssistantWelcomeSeen(userId) {
  const id = String(userId ?? '').trim();
  if (!id) return { ok: false };

  const { error } = await supabase
    .from('profiles')
    .update({
      assistant_welcome_seen: true,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', id);

  return { ok: !error };
}
