'use strict';

const username = 'Razborkaapp';
const description = `🚘 РАЗБОРКА — автомобильный симулятор в Telegram.

Покупай битые автомобили, разбирай их на детали, участвуй в аукционах и собирай машину своей мечты.

Более 200 автомобилей — от советской классики до современных гиперкаров.

Торгуй с другими игроками, собирай коллекцию и стань легендой автомобильного мира!

🔥 Играй бесплатно прямо в Telegram.`;
const shortDescription = '🚘 Покупай. Разбирай. Собирай. Торгуй. От старой семёрки до Bugatti. Твой гараж — твои правила!';
const welcome = `🚘 <b>Добро пожаловать в РАЗБОРКУ!</b>

Начни со старой семёрки и собери автопарк стоимостью в миллионы.

🔧 Разбирай машины и собирай свою мечту
🔨 Борись за редкие автомобили на аукционах
💰 Торгуй деталями с другими игроками
🏆 Поднимайся в рейтинге
🤝 Собирай бригаду с друзьями

<b>На старте у тебя 90 000 ₽.</b> Как ими распорядиться — решать тебе.

👨‍🔧 <b>Михалыч:</b> «Ну что, новичок? Гараж твой, инструменты на месте. Пора делать деньги!»

👇 <b>Твоя история начинается здесь.</b>`;

function greeting(message) {
  if (message?.chat?.type !== 'private' || message.from?.is_bot) return;
  const match = /^\/start(?:@Razborkaapp)?(?:\s+([A-Za-z0-9_-]{1,64}))?\s*$/i.exec(message.text || '');
  if (!match) return;
  const launch = match[1]
    ? { url: 'https://t.me/' + username + '?startapp=' + match[1] }
    : { web_app: { url: 'https://razborka.77-221-147-102.sslip.io/' } };
  return { chat_id: message.chat.id, text: welcome, parse_mode: 'HTML',
    reply_markup: { inline_keyboard: [
      [{ text: '🚀 Начать игру', ...launch }],
      [{ text: '📢 Новости игры', url: 'https://t.me/Razborkaappchanel' }],
    ] } };
}

async function configure(call) {
  const account = await call('getMe');
  if (account.username?.toLowerCase() !== username.toLowerCase()) return 'other';
  for (const language_code of ['', 'ru']) {
    const lang = { language_code };
    if ((await call('getMyDescription', lang)).description !== description) {
      await call('setMyDescription', { ...lang, description });
    }
    if ((await call('getMyShortDescription', lang)).short_description !== shortDescription) {
      await call('setMyShortDescription', { ...lang, short_description: shortDescription });
    }
  }
  return (await call('getWebhookInfo')).url ? 'webhook' : 'poll';
}

function createSender(call) {
  let fileId;
  return async reply => {
    const { text, ...fields } = reply;
    try {
      let payload;
      if (fileId) {
        payload = { ...fields, caption: text, photo: fileId };
      } else {
        const bytes = await require('node:fs/promises').readFile(require('node:path').join(__dirname, 'welcome.jpg'));
        payload = new FormData();
        payload.set('chat_id', String(fields.chat_id));
        payload.set('caption', text);
        payload.set('parse_mode', fields.parse_mode);
        payload.set('reply_markup', JSON.stringify(fields.reply_markup));
        payload.set('photo', new Blob([bytes], { type: 'image/jpeg' }), 'welcome.jpg');
      }
      const sent = await call('sendPhoto', payload);
      fileId = sent.photo?.at(-1)?.file_id;
    } catch (error) {
      if (error.code !== 400 && error.code !== 'ENOENT') throw error;
      fileId = undefined;
      await call('sendMessage', reply);
    }
  };
}

async function startBot(token, shop) {
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function call(method, body = {}) {
    const response = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'POST', signal: AbortSignal.timeout(40000),
      ...(body instanceof FormData ? { body } :
        { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!data.ok) throw Object.assign(new Error(method), {
      code: data.error_code, retry: data.parameters?.retry_after,
    });
    return data.result;
  }
  const sendWelcome = createSender(call);
  let offset = 0, ready = false;
  const since = Math.floor(Date.now()/1000);
  for (;;) {
    try {
      if (!ready) {
        const mode = await configure(call);
        if (mode === 'other') return console.warn('Bot: токен другого бота, настройки не изменены');
        if (mode === 'webhook') return console.warn('Bot: описания настроены, /start обслуживает существующий webhook');
        ready = true;
        shop?.connect(call);
        console.log('Bot: @Razborkaapp — описания настроены, запуск /start');
      }
      const updates = await call('getUpdates', { offset, timeout: 25, allowed_updates: ['message','pre_checkout_query'] });
      for (const update of updates) {
        let handled;
        try { handled = await shop?.handle(update,call); }
        catch (error) {
          if (![400,403].includes(error.code) || update.message?.successful_payment) throw error;
          handled = true;
        }
        if (handled) {
          offset = update.update_id + 1;
          continue;
        }
        const reply = greeting(update.message);
        if (reply && update.message.date >= since) {
          try { await sendWelcome(reply); }
          catch (err) { if (![400,403].includes(err.code)) throw err; }
        }
        offset = update.update_id + 1;
      }
    } catch (err) {
      // Never log request URLs or user messages.
      if ([409,401].includes(err.code)) shop?.connect(null);
      if (err.code === 409) return console.warn('Bot: уже работает другой обработчик Telegram, /start остановлен');
      if (err.code === 401) return console.warn('Bot: Telegram отклонил токен');
      console.warn('Bot: ошибка Telegram', Number(err.code) || 'network');
      await sleep((err.retry || 15)*1000);
    }
  }
}
module.exports = { startBot, configure, greeting, createSender };
