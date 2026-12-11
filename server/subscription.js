'use strict';

// Only the authenticated account can claim. No membership flags from the browser.
function subscriptionChecker(token, request = fetch) {
  const checking = new Set();
  return async function claim(game, id) {
    if (!token || !/^tg[1-9]\d*$/.test(id)) throw new Error('Открой игру через Telegram');
    if (game.user(id)?.channelClaimedAt != null) throw new Error('Бонус за подписку уже получен');
    if (checking.has(id)) throw new Error('Проверка уже идёт');
    checking.add(id);
    try {
      let data;
      try {
        const response = await request('https://api.telegram.org/bot' + token + '/getChatMember', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({chat_id:'@Razborkaappchanel', user_id:Number(id.slice(2))}),
          signal: AbortSignal.timeout(3500),
        });
        data = await response.json();
      } catch { throw new Error('Telegram не ответил. Попробуй ещё раз'); }
      if (!data?.ok || data.result?.user?.id !== Number(id.slice(2))) {
        throw new Error('Не удалось проверить подписку. Проверь права бота в канале');
      }
      const member = data.result;
      if (!['member','administrator','creator'].includes(member.status) &&
          !(member.status === 'restricted' && member.is_member === true)) {
        throw new Error('Сначала подпишись на канал и нажми «Проверить»');
      }
      return game.creditSubscription(id);
    } finally { checking.delete(id); }
  };
}
module.exports = { subscriptionChecker };
