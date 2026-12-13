/**
 * One Ask question spent locally, before the usage refetch lands.
 *
 * @param {{ used?: number; limit?: number; remaining?: number } | null | undefined} chat
 */
export function spendChatQuestionUsage(chat) {
  if (!chat || typeof chat !== 'object') return chat ?? null;
  const remaining = Number(chat.remaining);
  if (!Number.isFinite(remaining)) return chat;
  const limit = Number(chat.limit);
  const nextRemaining = Math.max(0, Math.floor(remaining) - 1);
  const used = Number(chat.used);
  const nextUsed = Number.isFinite(used) ? used + 1 : chat.used;
  return {
    ...chat,
    remaining: nextRemaining,
    used:
      Number.isFinite(limit) && limit > 0 && Number.isFinite(nextUsed)
        ? Math.min(Math.floor(limit), nextUsed)
        : nextUsed,
  };
}
