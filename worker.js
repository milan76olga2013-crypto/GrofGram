// GrofGram: мессенджер + Telegram-бот + админка в одном Cloudflare Worker
// Нужно в настройках воркера: D1 binding DB, секреты BOT_TOKEN и ADMIN_PASSWORD

const LOGO = "data:image/jpeg;base64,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";

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,phone TEXT UNIQUE,tg_id INTEGER UNIQUE,name TEXT NOT NULL,username TEXT UNIQUE COLLATE NOCASE,bio TEXT DEFAULT '',place TEXT DEFAULT '',avatar TEXT DEFAULT '',verified INTEGER DEFAULT 0,banned INTEGER DEFAULT 0,seen INTEGER DEFAULT 0,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS numbers(tg_id INTEGER PRIMARY KEY,phone TEXT UNIQUE)",
  "CREATE TABLE IF NOT EXISTS codes(phone TEXT PRIMARY KEY,code TEXT,exp INTEGER,tries INTEGER,sent INTEGER)",
  "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER,exp INTEGER)",
  "CREATE TABLE IF NOT EXISTS chats(id INTEGER PRIMARY KEY AUTOINCREMENT,type TEXT,title TEXT DEFAULT '',username TEXT UNIQUE COLLATE NOCASE,owner INTEGER,dm_key TEXT UNIQUE,verified INTEGER DEFAULT 0,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS members(chat_id INTEGER,user_id INTEGER,read_id INTEGER DEFAULT 0,pinned INTEGER DEFAULT 0,PRIMARY KEY(chat_id,user_id))",
  "CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,chat_id INTEGER,user_id INTEGER,text TEXT,created INTEGER)",
  "CREATE INDEX IF NOT EXISTS i_msg ON messages(chat_id,id)",
  "CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER,text TEXT,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS likes(post_id INTEGER,user_id INTEGER,PRIMARY KEY(post_id,user_id))",
  "CREATE TABLE IF NOT EXISTS follows(user_id INTEGER,target INTEGER,PRIMARY KEY(user_id,target))",
  "CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,n INTEGER,exp INTEGER)",
  "CREATE TABLE IF NOT EXISTS nfts(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,price INTEGER,supply INTEGER,sold INTEGER DEFAULT 0,image TEXT,hidden INTEGER DEFAULT 0,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY AUTOINCREMENT,nft_id INTEGER,user_id INTEGER,serial INTEGER,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS variants(id INTEGER PRIMARY KEY AUTOINCREMENT,nft_id INTEGER,name TEXT,image TEXT,color1 TEXT,color2 TEXT,weight INTEGER DEFAULT 10,hidden INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS clans(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE COLLATE NOCASE,tag TEXT UNIQUE COLLATE NOCASE,emblem TEXT,color TEXT,owner INTEGER,chat_id INTEGER DEFAULT 0,created INTEGER)",
  "CREATE TABLE IF NOT EXISTS views(user_id INTEGER,viewer INTEGER,at INTEGER,PRIMARY KEY(user_id,viewer))",
  "CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY AUTOINCREMENT,post_id INTEGER,user_id INTEGER,text TEXT,created INTEGER)",
  "CREATE INDEX IF NOT EXISTS i_com ON comments(post_id,id)",
  "CREATE TABLE IF NOT EXISTS donations(id INTEGER PRIMARY KEY AUTOINCREMENT,from_id INTEGER,to_id INTEGER,post_id INTEGER,comment_id INTEGER DEFAULT 0,amount INTEGER CHECK(amount>0),created INTEGER)",
  "CREATE INDEX IF NOT EXISTS i_don ON donations(post_id,comment_id)",
  "CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT)",
  "CREATE TABLE IF NOT EXISTS payments(charge TEXT PRIMARY KEY,user_id INTEGER,stars INTEGER,rubies INTEGER,created INTEGER)",
  "CREATE TRIGGER IF NOT EXISTS t_pay AFTER INSERT ON payments BEGIN UPDATE users SET rubies=rubies+NEW.rubies WHERE id=NEW.user_id; END",
  "INSERT OR IGNORE INTO users(id,name,username,bio,verified,created) VALUES(1,'GrofGram','grofgram','Официальный аккаунт',1,0)"
];
let ready = false;
let hooked = false;

// новые колонки и триггеры: деньги списываются одной операцией вместе с покупкой
const COLS = { chats: ["vnote TEXT DEFAULT ''", "verified_at INTEGER DEFAULT 0"],
  users: ["name_font TEXT DEFAULT ''", "emoji TEXT DEFAULT ''", "banner TEXT DEFAULT ''", "invisible INTEGER DEFAULT 0", "vnote TEXT DEFAULT ''", "verified_at INTEGER DEFAULT 0", "rubies INTEGER DEFAULT 0", "frozen INTEGER DEFAULT 0", "premium_until INTEGER DEFAULT 0", "name_color TEXT DEFAULT ''", "profile_bg TEXT DEFAULT ''", "frame INTEGER DEFAULT 0", "pm_premium INTEGER DEFAULT 0", "clan_id INTEGER DEFAULT 0"],
  nfts: ["kind TEXT DEFAULT 'gift'", "upgrade_price INTEGER DEFAULT 25", "min_price INTEGER DEFAULT 100"],
  items: ["variant_id INTEGER DEFAULT 0", "sale_price INTEGER DEFAULT 0", "from_id INTEGER DEFAULT 0"] };
const UPGRADE = [
  ...Object.entries(COLS).flatMap(([t, cols]) => cols.map(c => "ALTER TABLE " + t + " ADD COLUMN " + c)),
  "DROP TRIGGER IF EXISTS t_buy",
  "CREATE TRIGGER IF NOT EXISTS t_donate AFTER INSERT ON donations BEGIN UPDATE users SET rubies=rubies-NEW.amount WHERE id=NEW.from_id; UPDATE users SET rubies=rubies+NEW.amount WHERE id=NEW.to_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_money BEFORE UPDATE OF rubies ON users WHEN NEW.rubies<0 BEGIN SELECT RAISE(ABORT,'no_rubies'); END",
  "CREATE TRIGGER IF NOT EXISTS t_gift AFTER INSERT ON items BEGIN UPDATE users SET rubies=rubies-(SELECT price FROM nfts WHERE id=NEW.nft_id) WHERE id=CASE WHEN NEW.from_id>0 THEN NEW.from_id ELSE NEW.user_id END; UPDATE nfts SET sold=sold+1 WHERE id=NEW.nft_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_upgrade AFTER UPDATE OF variant_id ON items WHEN OLD.variant_id=0 AND NEW.variant_id>0 BEGIN UPDATE users SET rubies=rubies-(SELECT upgrade_price FROM nfts WHERE id=NEW.nft_id) WHERE id=NEW.user_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_market AFTER UPDATE OF user_id ON items WHEN OLD.sale_price>0 AND OLD.user_id!=NEW.user_id BEGIN UPDATE users SET rubies=rubies-OLD.sale_price WHERE id=NEW.user_id; UPDATE users SET rubies=rubies+OLD.sale_price WHERE id=OLD.user_id; UPDATE users SET frame=0 WHERE id=OLD.user_id AND frame=OLD.nft_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_clan AFTER INSERT ON clans BEGIN UPDATE users SET rubies=rubies-2000, clan_id=NEW.id WHERE id=NEW.owner; INSERT INTO chats(type,title,owner,dm_key,created) VALUES('group','Клан '||NEW.name,NEW.owner,'clan'||NEW.id,NEW.created); INSERT INTO members(chat_id,user_id) SELECT id,NEW.owner FROM chats WHERE dm_key='clan'||NEW.id; UPDATE clans SET chat_id=(SELECT id FROM chats WHERE dm_key='clan'||NEW.id) WHERE id=NEW.id; END"
];
const PREMIUM_PRICE = 500, CLAN_PRICE = 2000, MONTH = 30 * 864e5;
const isPremium = u => u.premium_until > now();
const NAME_COLORS = ["", "gold", "rainbow", "pink", "blue", "green", "red", "violet"];
const FONTS = ["", "mine", "pixel", "round", "script", "hand", "bold", "space"];
const EMOJI = ["", "🔥", "👑", "💀", "⚡", "❤️", "😎", "🐺", "🎮", "🚀", "💜", "🍀"];

const sleep = ms => new Promise(done => setTimeout(done, ms));

async function hook(env, origin, again) {
  const body = { url: origin + "/tg", secret_token: await sha("hook" + botToken(env)), allowed_updates: ["message", "callback_query", "pre_checkout_query"] };
  let r = await tg(env, "setWebhook", body);
  // Telegram иногда не может найти адрес workers.dev по имени: тогда передаём IP сами
  if (!r.ok && /resolve host/i.test(r.description || "")) {
    const dns = await fetch("https://cloudflare-dns.com/dns-query?type=A&name=" + new URL(origin).hostname, { headers: { accept: "application/dns-json" } }).then(x => x.json()).catch(() => null);
    const ip = dns && (dns.Answer || []).find(x => x.type === 1);
    if (ip) {
      // Telegram принимает setWebhook не чаще раза в секунду
      await sleep(1500);
      r = await tg(env, "setWebhook", { ...body, ip_address: ip.data });
    }
  }
  if (!r.ok && r.error_code === 429 && !again) {
    await sleep(2000);
    return hook(env, origin, true);
  }
  if (r.ok) hooked = true;
  return r;
}

const now = () => Date.now();
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
class Err extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const one = (env, sql, ...a) => q(env, sql, ...a).first();
const all = async (env, sql, ...a) => (await q(env, sql, ...a).all()).results;
const run = (env, sql, ...a) => q(env, sql, ...a).run();
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const token = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, "0")).join("");
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
const str = (v, max) => String(v ?? "").trim().slice(0, max);

async function limit(env, key, max, ms) {
  const r = await one(env, "INSERT INTO limits(k,n,exp) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN exp<?3 THEN 1 ELSE n+1 END, exp=CASE WHEN exp<?3 THEN ?2 ELSE exp END RETURNING n", key, now() + ms, now());
  if (r.n > max) throw new Err("Слишком часто, подожди немного", 429);
}

// убираем случайные пробелы и переносы, вставленные вместе с токеном
const botToken = env => String(env.BOT_TOKEN || "").trim();

async function status(env, origin) {
  const out = [];
  if (!env.DB) out.push("❌ База DB не подключена"); else out.push("✅ База подключена");
  if (!botToken(env)) return [...out, "❌ Секрет BOT_TOKEN не задан. Проверь название в Settings → Variables and Secrets"];
  const me = await tg(env, "getMe", {});
  if (!me.ok) return [...out, "❌ Токен бота неверный (" + me.description + "). Скопируй его заново у @BotFather"];
  out.push("✅ Токен верный, бот: @" + me.result.username);
  const set = await hook(env, origin);
  if (!set.ok) return [...out, "❌ Не удалось подключить бота: " + set.description];
  const info = await tg(env, "getWebhookInfo", {});
  out.push("✅ Бот подключён к серверу");
  const ch = await tg(env, "getChatMember", { chat_id: CHANNEL, user_id: me.result.id });
  out.push(ch.ok && ch.result.status === "administrator" ? "✅ Бот админ канала " + CHANNEL : "❌ Добавь бота в администраторы канала " + CHANNEL + ", иначе проверка подписки не работает");
  if (info.result && info.result.last_error_message) out.push("⚠️ Последняя ошибка доставки: " + info.result.last_error_message);
  out.push("Теперь напиши @" + me.result.username + " команду /start");
  return out;
}

async function tg(env, method, body) {
  const r = await fetch("https://api.telegram.org/bot" + botToken(env) + "/" + method, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return r.json();
}

async function getNumber(env, tgId) {
  let r = await one(env, "SELECT phone FROM numbers WHERE tg_id=?", tgId);
  if (r) return r.phone;
  for (let i = 0; i < 10; i++) {
    const phone = "+999" + String(rnd(100000000)).padStart(8, "0");
    await run(env, "INSERT OR IGNORE INTO numbers(tg_id,phone) VALUES(?,?)", tgId, phone);
    r = await one(env, "SELECT phone FROM numbers WHERE tg_id=?", tgId);
    if (r) return r.phone;
  }
  throw new Err("Не удалось выдать номер");
}

const CHANNEL = "@GrofGram", CHANNEL_URL = "https://t.me/GrofGram";
const RUBIES_PER_STAR = 100; // 10 звёзд = 1000 рубинов
const PACKS = [10, 50, 100, 500];
const SUPPORT = "@sumpez", SUPPORT_URL = "https://t.me/sumpez";
const PRICE_888 = 100; // цена номера +888 в звёздах по умолчанию, меняется в админке

const price888 = async env => Number((await one(env, "SELECT v FROM settings WHERE k='price888'"))?.v) || PRICE_888;
const is888 = phone => String(phone || "").startsWith("+888");
const numberOf = async (env, tgId) => (await one(env, "SELECT phone FROM numbers WHERE tg_id=?", tgId))?.phone;

// меняет номер человека на анонимный +888; повторный вызов вернёт уже выданный
async function grant888(env, tgId) {
  const old = await numberOf(env, tgId);
  if (is888(old)) return old;
  for (let i = 0; i < 20; i++) {
    const phone = "+888" + String(rnd(100000000)).padStart(8, "0");
    if (await one(env, "SELECT 1 x FROM numbers WHERE phone=?1 UNION SELECT 1 FROM users WHERE phone=?1", phone)) continue;
    await run(env, "INSERT OR REPLACE INTO numbers(tg_id,phone) VALUES(?,?)", tgId, phone);
    await run(env, "UPDATE users SET phone=? WHERE tg_id=?", phone, tgId);
    if (old) await run(env, "DELETE FROM codes WHERE phone=?", old);
    return phone;
  }
  throw new Err("Не получилось подобрать номер, попробуй ещё раз");
}
const newNumberText = phone => "Ваш анонимный номер: <code>" + phone + "</code>\nВходите теперь по нему, старый номер больше не работает.";

// true / false, а null если бот не может проверить (не админ канала)
async function subscribed(env, tgId) {
  const r = await tg(env, "getChatMember", { chat_id: CHANNEL, user_id: tgId });
  if (!r.ok) return null;
  const m = r.result;
  return ["creator", "administrator", "member"].includes(m.status) || (m.status === "restricted" && m.is_member === true);
}
const askSub = (env, chat, sub) => tg(env, "sendMessage", sub === null
  ? { chat_id: chat, text: "Проверка подписки пока не работает. Попробуй позже." }
  : { chat_id: chat, text: "Чтобы пользоваться ботом, подпишись на наш канал 👇", reply_markup: { inline_keyboard: [[{ text: "📢 Подписаться", url: CHANNEL_URL }], [{ text: "✅ Я подписался", callback_data: "check" }]] } });

const buyer = (env, tgId) => one(env, "SELECT id,rubies FROM users WHERE tg_id=? AND banned=0", tgId);
const packOf = payload => PACKS.find(n => payload === "stars:" + n);

const BACK = [{ text: "⬅️ Назад", callback_data: "menu" }];
// с msg редактирует сообщение меню, без него шлёт новое
const screenMsg = (env, chat, msg, text, rows) => tg(env, msg ? "editMessageText" : "sendMessage", { chat_id: chat, ...(msg ? { message_id: msg } : {}), text, parse_mode: "HTML", reply_markup: { inline_keyboard: rows } });
const mainMenu = (env, chat, msg) => screenMsg(env, chat, msg, "<b>Меню GrofGram</b>", [
  [{ text: "👤 Мой профиль", callback_data: "profile" }],
  [{ text: "🛒 Магазин", callback_data: "shop" }],
  [{ text: "🆘 Поддержка", url: SUPPORT_URL }]]);
async function welcome(env, chat) {
  // убираем старые кнопки под полем ввода
  await tg(env, "sendMessage", { chat_id: chat, text: "Привет! Это бот GrofGram.\nЗдесь твой номер и коды для входа.", reply_markup: { remove_keyboard: true } });
  return mainMenu(env, chat);
}
const html = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const day = t => new Date(t).toLocaleDateString("ru", { timeZone: "Europe/Moscow" });
async function profile(env, chat, msg) {
  const u = await one(env, "SELECT * FROM users WHERE tg_id=?", chat);
  const phone = (await numberOf(env, chat)) || await getNumber(env, chat);
  const lines = ["<b>👤 Мой профиль</b>", "", "Номер: <code>" + phone + "</code>" + (is888(phone) ? " (анонимный)" : "")];
  if (!u) lines.push("", "Аккаунта пока нет: введи этот номер в приложении.");
  else {
    const g = await one(env, "SELECT COUNT(*) n FROM items WHERE user_id=?", u.id);
    lines.push("Имя: " + html(u.name) + (u.verified ? " ✅" : ""), "Юзернейм: " + (u.username ? "@" + u.username : "не задан"), "ID: " + u.id,
      "Stars: " + u.rubies + " 🌟", "Premium: " + (isPremium(u) ? "до " + day(u.premium_until) : "нет"), "Подарки и рамки: " + g.n, "В GrofGram с " + day(u.created));
    if (u.banned) lines.push("⛔ Аккаунт забанен"); else if (u.frozen) lines.push("❄️ Аккаунт заморожен");
  }
  return screenMsg(env, chat, msg, lines.join("\n"), [BACK]);
}
const shopMenu = (env, chat, msg) => screenMsg(env, chat, msg, "<b>🛒 Магазин</b>", [
  [{ text: "🌟 Stars", callback_data: "rubies" }],
  [{ text: "🕶 Анонимный номер +888", callback_data: "888" }], BACK]);
const buyMenu = (env, chat, msg) => screenMsg(env, chat, msg, "Выбери, сколько Stars купить:", [
  ...PACKS.map(n => [{ text: n * RUBIES_PER_STAR + " 🌟 — " + n + " ⭐", callback_data: "buy:" + n }]),
  [{ text: "⬅️ Назад", callback_data: "shop" }]]);
async function numberMenu(env, chat, msg) {
  const phone = await numberOf(env, chat), price = await price888(env);
  return screenMsg(env, chat, msg, is888(phone)
    ? "<b>🕶 У тебя уже есть номер</b>\n<code>" + phone + "</code>"
    : "<b>🕶 Анонимный номер +888</b>\n\nЗаменит твой обычный номер. Аккаунт, чаты и подарки остаются.\nЦена: " + price + " ⭐\n\nИли запроси номер у админа " + SUPPORT + ".",
    [...(is888(phone) ? [] : [[{ text: "Купить за " + price + " ⭐", callback_data: "buy888" }], [{ text: "✉️ Запросить у админа", url: SUPPORT_URL }]]), [{ text: "⬅️ Назад", callback_data: "shop" }]]);
}

async function bot(env, update) {
  // подтверждение оплаты перед списанием звёзд
  const pq = update.pre_checkout_query;
  if (pq) {
    let ok = false;
    if (pq.invoice_payload === "num888") {
      const u = await one(env, "SELECT banned FROM users WHERE tg_id=?", pq.from.id);
      ok = !u?.banned && pq.total_amount === await price888(env) && !is888(await numberOf(env, pq.from.id));
    } else {
      const stars = packOf(pq.invoice_payload);
      ok = !!stars && pq.total_amount === stars && !!await buyer(env, pq.from.id);
    }
    ok = ok && pq.currency === "XTR";
    await tg(env, "answerPreCheckoutQuery", { pre_checkout_query_id: pq.id, ok, ...(ok ? {} : { error_message: "Счёт устарел или не подходит. Открой магазин и создай новый." }) });
    return;
  }

  const cq = update.callback_query;
  if (cq) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
    const chat = cq.from.id;
    const sub = await subscribed(env, chat);
    if (!sub) return askSub(env, chat, sub);
    const msg = cq.message?.message_id;
    if (cq.data === "check") return welcome(env, chat);
    if (cq.data === "menu") return mainMenu(env, chat, msg);
    if (cq.data === "profile") return profile(env, chat, msg);
    if (cq.data === "shop") return shopMenu(env, chat, msg);
    if (cq.data === "rubies") return buyMenu(env, chat, msg);
    if (cq.data === "888") return numberMenu(env, chat, msg);
    if (cq.data === "buy888") {
      if (is888(await numberOf(env, chat))) return numberMenu(env, chat, msg);
      const title = "Анонимный номер +888";
      return tg(env, "sendInvoice", { chat_id: chat, title, description: title + " для GrofGram", payload: "num888", currency: "XTR", prices: [{ label: title, amount: await price888(env) }] });
    }
    const stars = packOf("stars:" + String(cq.data).split(":")[1]);
    if (!String(cq.data).startsWith("buy:") || !stars) return;
    if (!await buyer(env, chat)) return tg(env, "sendMessage", { chat_id: chat, text: "Сначала зарегистрируйся в GrofGram, потом покупай Stars." });
    const title = stars * RUBIES_PER_STAR + " GrofGram Stars";
    return tg(env, "sendInvoice", { chat_id: chat, title, description: title + " для GrofGram", payload: "stars:" + stars, currency: "XTR", prices: [{ label: title, amount: stars }] });
  }

  const m = update.message;
  if (!m || m.chat.type !== "private") return;

  const pay = m.successful_payment;
  if (pay) {
    const u = await one(env, "SELECT id FROM users WHERE tg_id=?", m.from.id);
    if (pay.invoice_payload === "num888" && pay.currency === "XTR") {
      await run(env, "INSERT OR IGNORE INTO payments(charge,user_id,stars,rubies,created) VALUES(?,?,?,0,?)", pay.telegram_payment_charge_id, u?.id || 0, pay.total_amount, now());
      const phone = await grant888(env, m.from.id);
      return tg(env, "sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: "Спасибо!\n" + newNumberText(phone) });
    }
    const stars = packOf(pay.invoice_payload);
    if (!u || !stars || pay.currency !== "XTR") return;
    // повторное уведомление с тем же charge не начислит второй раз
    await run(env, "INSERT OR IGNORE INTO payments(charge,user_id,stars,rubies,created) VALUES(?,?,?,?,?)", pay.telegram_payment_charge_id, u.id, stars, stars * RUBIES_PER_STAR, now());
    const b = await one(env, "SELECT rubies FROM users WHERE id=?", u.id);
    return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Спасибо! Начислено " + stars * RUBIES_PER_STAR + " 🌟 Stars\nБаланс: " + b.rubies });
  }

  const text = m.text || "";
  if (text === "/paysupport") return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Проблема с оплатой? Напиши " + SUPPORT + " и укажи дату и сумму покупки." });
  if (text === "/terms") return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Stars GrofGram — внутренняя валюта приложения (это не Telegram Stars), номера +888 работают только внутри GrofGram. Их нельзя вывести в деньги или звёзды. Выдаются сразу после оплаты. Вопросы по оплате: /paysupport" });

  const sub = await subscribed(env, m.from.id);
  if (!sub) return askSub(env, m.chat.id, sub);

  if (text === "/start buy" || text === "/buy" || text.includes("Купить рубины") || text.includes("Купить Stars")) return buyMenu(env, m.chat.id);
  if (text.startsWith("/start")) return welcome(env, m.chat.id);
  if (text.includes("номер") || text === "/number" || text === "/profile") return profile(env, m.chat.id);
  return mainMenu(env, m.chat.id);
}

async function addDm(env, a, b) {
  if (a === b) {
    await run(env, "INSERT OR IGNORE INTO chats(type,dm_key,created) VALUES('saved',?,?)", "s" + a, now());
    const c = await one(env, "SELECT id FROM chats WHERE dm_key=?", "s" + a);
    await run(env, "INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)", c.id, a);
    return c.id;
  }
  const key = Math.min(a, b) + ":" + Math.max(a, b);
  await run(env, "INSERT OR IGNORE INTO chats(type,dm_key,created) VALUES('dm',?,?)", key, now());
  const c = await one(env, "SELECT id FROM chats WHERE dm_key=?", key);
  for (const u of [a, b]) await run(env, "INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)", c.id, u);
  return c.id;
}
const post = (env, chat, user, text) => run(env, "INSERT INTO messages(chat_id,user_id,text,created) VALUES(?,?,?,?)", chat, user, text, now());

const pub = u => ({ id: u.id, name: u.name, username: u.username, bio: u.bio, place: u.place, avatar: u.avatar, verified: u.verified, created: u.created, online: !(u.invisible && isPremium(u)) && now() - u.seen < 60000 });

async function member(env, chatId, userId) {
  const c = await one(env, "SELECT c.* FROM chats c JOIN members m ON m.chat_id=c.id WHERE c.id=? AND m.user_id=?", chatId, userId);
  if (!c) throw new Err("Нет доступа", 403);
  return c;
}

const GIFT = "SELECT i.id,i.nft_id,i.serial,i.sale_price,i.variant_id,i.user_id,n.title,n.kind,n.supply,n.upgrade_price,n.min_price,v.name variant,v.color1,v.color2,u.name owner,(SELECT COUNT(*) FROM variants x WHERE x.nft_id=n.id AND x.hidden=0) can FROM items i JOIN nfts n ON n.id=i.nft_id JOIN users u ON u.id=i.user_id LEFT JOIN variants v ON v.id=i.variant_id";
const CLAN = "SELECT c.*,(SELECT COUNT(*) FROM users WHERE clan_id=c.id) members FROM clans c";
const gifts = (env, user) => all(env, GIFT + " WHERE i.user_id=? ORDER BY i.id DESC LIMIT 200", user);

async function chatList(env, me) {
  return all(env, `SELECT c.id,c.type,c.owner,m.pinned, o.id peer,
    CASE c.type WHEN 'dm' THEN o.name WHEN 'saved' THEN 'Избранное' ELSE c.title END title,
    CASE c.type WHEN 'dm' THEN o.avatar ELSE '' END avatar,
    CASE c.type WHEN 'dm' THEN o.verified ELSE c.verified END verified,
    CASE c.type WHEN 'dm' THEN o.username ELSE c.username END username,
    l.text last, l.user_id last_user, COALESCE(l.created,c.created) time, COALESCE(l.id,0) last_id,
    (SELECT COUNT(*) FROM messages x WHERE x.chat_id=c.id AND x.id>m.read_id AND x.user_id!=?1) unread,
    (SELECT MAX(read_id) FROM members r WHERE r.chat_id=c.id AND r.user_id!=?1) other_read
    FROM members m JOIN chats c ON c.id=m.chat_id
    LEFT JOIN members om ON c.type='dm' AND om.chat_id=c.id AND om.user_id!=?1
    LEFT JOIN users o ON o.id=om.user_id
    LEFT JOIN messages l ON l.id=(SELECT MAX(id) FROM messages WHERE chat_id=c.id)
    WHERE m.user_id=?1 ORDER BY m.pinned DESC, time DESC LIMIT 100`, me);
}

async function api(env, path, b, req) {
  const ip = req.headers.get("cf-connecting-ip") || "local";

  if (path === "send_code") {
    const phone = str(b.phone, 20).replace(/[^\d+]/g, "");
    await limit(env, "sc:" + ip, 10, 600000);
    const n = await one(env, "SELECT tg_id FROM numbers WHERE phone=?", phone);
    if (!n) throw new Err("Такого номера нет. Получи его у бота");
    const sub = await subscribed(env, n.tg_id);
    if (!sub) throw new Err(sub === null ? "Проверка подписки пока не работает" : "Подпишись на канал t.me/GrofGram и попробуй снова");
    await limit(env, "sp:" + phone, 1, 30000);
    const code = String(rnd(1000000)).padStart(6, "0");
    await run(env, "INSERT OR REPLACE INTO codes(phone,code,exp,tries,sent) VALUES(?,?,?,0,?)", phone, code, now() + 300000, now());
    const r = await tg(env, "sendMessage", { chat_id: n.tg_id, parse_mode: "HTML", text: "Ваш код: <code>" + code + "</code>" });
    if (!r.ok) throw new Err("Бот не смог отправить код. Нажми /start у бота");
    return { ok: true };
  }

  if (path === "login") {
    const phone = str(b.phone, 20).replace(/[^\d+]/g, "");
    await limit(env, "lg:" + ip, 30, 600000);
    const c = await one(env, "UPDATE codes SET tries=tries+1 WHERE phone=? RETURNING *", phone);
    if (!c || c.exp < now() || c.tries > 5) throw new Err("Код устарел, запроси новый");
    if (c.code !== str(b.code, 6)) throw new Err("Неверный код");
    let u = await one(env, "SELECT * FROM users WHERE phone=?", phone);
    if (!u) {
      const name = str(b.name, 40);
      if (!name) return { need_name: true };
      const n = await one(env, "SELECT tg_id FROM numbers WHERE phone=?", phone);
      u = await one(env, "INSERT INTO users(phone,tg_id,name,created) VALUES(?,?,?,?) RETURNING *", phone, n.tg_id, name, now());
      const chat = await addDm(env, 1, u.id);
      await post(env, chat, 1, "Добро пожаловать в GrofGram, " + name + "! Задай себе юзернейм в профиле, чтобы тебя могли найти.");
    }
    if (u.banned) throw new Err("Аккаунт заблокирован", 403);
    await run(env, "DELETE FROM codes WHERE phone=?", phone);
    const t = token();
    await run(env, "INSERT INTO sessions(token,user_id,exp) VALUES(?,?,?)", await sha(t), u.id, now() + 30 * 864e5);
    return { token: t };
  }

  if (path === "bot") {
    const r = await tg(env, "getMe", {});
    if (!r.ok) throw new Err("Бот сейчас недоступен");
    return { url: "https://t.me/" + r.result.username + "?start=1" };
  }

  if (path.startsWith("admin/")) return admin(env, path.slice(6), b, req, ip);

  const auth = await sha((req.headers.get("authorization") || "").slice(7));
  const me = await one(env, "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.exp>?", auth, now());
  if (!me || me.banned) throw new Err("Войди заново", 401);
  if (now() - me.seen > 30000) await run(env, "UPDATE users SET seen=? WHERE id=?", now(), me.id);
  const id = Number(b.id) || 0;
  if (me.frozen && ["send", "post", "create", "join", "open_dm", "profile", "like", "follow", "buy", "upgrade", "sell", "mbuy", "wear", "comment", "donate", "clan_create", "clan_join", "clan_leave", "premium", "style"].includes(path)) throw new Err("Аккаунт заморожен", 403);

  switch (path) {
    case "me": return { ...pub(me), online: true, phone: me.phone, rubies: me.rubies, frozen: me.frozen, premium_until: me.premium_until, name_color: me.name_color, profile_bg: me.profile_bg, frame: me.frame, pm_premium: me.pm_premium, clan_id: me.clan_id, name_font: me.name_font, emoji: me.emoji, banner: me.banner, invisible: me.invisible };
    case "chats": return { chats: await chatList(env, me.id) };
    case "messages": {
      const c = await member(env, id, me.id);
      const after = Number(b.after) || 0;
      const rows = await all(env, "SELECT * FROM (SELECT m.id,m.user_id,m.text,m.created,u.name,u.verified FROM messages m JOIN users u ON u.id=m.user_id WHERE m.chat_id=? AND m.id>? ORDER BY m.id DESC LIMIT 100) ORDER BY id", id, after);
      if (rows.length) await run(env, "UPDATE members SET read_id=? WHERE chat_id=? AND user_id=?", rows[rows.length - 1].id, id, me.id);
      const r = await one(env, "SELECT MAX(read_id) x FROM members WHERE chat_id=? AND user_id!=?", id, me.id);
      return { messages: rows, other_read: r.x || 0, can_write: c.type !== "channel" || c.owner === me.id };
    }
    case "send": {
      const c = await member(env, id, me.id);
      if (c.type === "channel" && c.owner !== me.id) throw new Err("Писать может только владелец", 403);
      const text = str(b.text, 4000);
      if (!text) throw new Err("Пустое сообщение");
      if (c.type === "dm" && !isPremium(me)) {
        const o = await one(env, "SELECT u.id,u.pm_premium,u.premium_until FROM members m JOIN users u ON u.id=m.user_id WHERE m.chat_id=? AND m.user_id!=?", id, me.id);
        if (o && o.id !== 1 && o.pm_premium && isPremium(o)) throw new Err("Этому человеку пишут только Premium", 403);
      }
      await limit(env, "m:" + me.id, 30, 60000);
      await post(env, id, me.id, text);
      return { ok: true };
    }
    case "pin":
      await member(env, id, me.id);
      await run(env, "UPDATE members SET pinned=1-pinned WHERE chat_id=? AND user_id=?", id, me.id);
      return { ok: true };
    case "search": {
      const s = str(b.q, 30).replace(/^@/, "").replace(/[%_]/g, "");
      if (s.length < 2) return { users: [], chats: [] };
      return {
        users: (await all(env, "SELECT * FROM users WHERE banned=0 AND (username LIKE ?1 OR name LIKE ?1) LIMIT 20", s + "%")).map(pub),
        chats: await all(env, "SELECT id,title,username,verified,type FROM chats WHERE type IN('group','channel') AND (username LIKE ?1 OR title LIKE ?1) AND username IS NOT NULL LIMIT 20", s + "%")
      };
    }
    case "open_dm": {
      if (!await one(env, "SELECT id FROM users WHERE id=?", id)) throw new Err("Нет такого");
      return { id: await addDm(env, me.id, id) };
    }
    case "join": {
      const c = await one(env, "SELECT id FROM chats WHERE id=? AND type IN('group','channel') AND username IS NOT NULL", id);
      if (!c) throw new Err("Нет такого чата");
      await run(env, "INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)", id, me.id);
      return { id };
    }
    case "create": {
      const type = b.type === "channel" ? "channel" : "group";
      const title = str(b.title, 50), username = str(b.username, 32) || null;
      if (!title) throw new Err("Нужно название");
      if (username && !/^[a-zA-Z0-9_]{4,32}$/.test(username)) throw new Err("Юзернейм: 4-32 латиницей");
      const max = isPremium(me) ? 5 : 2;
      const has = await one(env, "SELECT COUNT(*) n FROM chats WHERE owner=? AND type=? AND (dm_key IS NULL)", me.id, type);
      if (has.n >= max) throw new Err("Лимит: " + max + ". В Premium можно 5");
      await limit(env, "cr:" + me.id, 10, 3600000);
      const c = await one(env, "INSERT OR IGNORE INTO chats(type,title,username,owner,created) VALUES(?,?,?,?,?) RETURNING id", type, title, username, me.id, now());
      if (!c) throw new Err("Юзернейм занят");
      await run(env, "INSERT INTO members(chat_id,user_id) VALUES(?,?)", c.id, me.id);
      await post(env, c.id, me.id, type === "channel" ? "Канал создан" : "Группа создана");
      return { id: c.id };
    }
    case "profile": {
      const name = str(b.name, 40), username = str(b.username, 32) || null;
      if (!name) throw new Err("Имя не может быть пустым");
      if (username && !/^[a-zA-Z0-9_]{4,32}$/.test(username)) throw new Err("Юзернейм: 4-32 латиницей");
      let avatar = String(b.avatar || "");
      if (avatar && avatar !== me.avatar) {
        const gif = avatar.startsWith("data:image/gif;");
        if (gif && !isPremium(me)) throw new Err("Живая аватарка только в Premium");
        if (!/^data:image\/(jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(avatar) || avatar.length > (gif ? 200000 : 40000)) throw new Err(gif ? "Гифка больше 140 КБ" : "Плохая картинка");
      }
      if (username && await one(env, "SELECT id FROM users WHERE username=? AND id!=?", username, me.id)) throw new Err("Юзернейм занят");
      await run(env, "UPDATE users SET name=?,username=?,bio=?,place=?,avatar=? WHERE id=?", name, username, str(b.bio, isPremium(me) ? 300 : 140), str(b.place, 50), avatar, me.id);
      return { ok: true };
    }
    case "feed": {
      const tag = str(b.tag, 30).replace(/[%_#]/g, "");
      return { posts: await all(env, "SELECT p.id,p.text,p.created,p.user_id,u.name,u.avatar,u.verified,(SELECT COUNT(*) FROM likes WHERE post_id=p.id) likes,(SELECT COUNT(*) FROM comments WHERE post_id=p.id) comments,(SELECT COALESCE(SUM(amount),0) FROM donations WHERE post_id=p.id AND comment_id=0) stars,EXISTS(SELECT 1 FROM likes WHERE post_id=p.id AND user_id=?1) liked,EXISTS(SELECT 1 FROM follows WHERE user_id=?1 AND target=p.user_id) following FROM posts p JOIN users u ON u.id=p.user_id WHERE u.banned=0 AND (?2=0 OR p.user_id IN (SELECT target FROM follows WHERE user_id=?1)) AND (?3='' OR p.text LIKE '%#'||?3||'%') ORDER BY p.id DESC LIMIT 50", me.id, b.following ? 1 : 0, tag) };
    }
    case "follow": {
      const r = await run(env, "DELETE FROM follows WHERE user_id=? AND target=?", me.id, id);
      if (!r.meta.changes) await run(env, "INSERT OR IGNORE INTO follows(user_id,target) VALUES(?,?)", me.id, id);
      return { ok: true };
    }
    case "logout_all":
      await run(env, "DELETE FROM sessions WHERE user_id=?", me.id);
      return { ok: true };
    case "post": {
      const text = str(b.text, isPremium(me) ? 3000 : 1000);
      if (!text) throw new Err("Пустой пост");
      await limit(env, "pp:" + me.id, 1, isPremium(me) ? 15000 : 30000);
      const day = await one(env, "SELECT COUNT(*) n FROM posts WHERE user_id=? AND created>?", me.id, now() - 864e5);
      if (day.n >= (isPremium(me) ? 20 : 5)) throw new Err("Дневной лимит постов. В Premium их 20");
      await run(env, "INSERT INTO posts(user_id,text,created) VALUES(?,?,?)", me.id, text, now());
      return { ok: true };
    }
    case "like": {
      const r = await run(env, "DELETE FROM likes WHERE post_id=? AND user_id=?", id, me.id);
      if (!r.meta.changes) await run(env, "INSERT OR IGNORE INTO likes(post_id,user_id) VALUES(?,?)", id, me.id);
      return { ok: true };
    }
    case "comments": return { comments: await all(env, "SELECT * FROM (SELECT c.id,c.user_id,c.text,c.created,u.name,u.avatar,u.verified,(SELECT COALESCE(SUM(amount),0) FROM donations WHERE comment_id=c.id) stars FROM comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? AND u.banned=0 ORDER BY c.id DESC LIMIT 100) ORDER BY id", id) };
    case "comment": {
      const text = str(b.text, 500);
      if (!text) throw new Err("Пустой комментарий");
      if (!await one(env, "SELECT id FROM posts WHERE id=?", id)) throw new Err("Поста нет");
      await limit(env, "cm:" + me.id, 10, 60000);
      await run(env, "INSERT INTO comments(post_id,user_id,text,created) VALUES(?,?,?,?)", id, me.id, text, now());
      return { ok: true };
    }
    case "donate": {
      const amount = Number(b.amount), comment = Number(b.comment) || 0;
      if (!Number.isInteger(amount) || amount < 1 || amount > 1000000) throw new Err("Сумма от 1 до 1000000");
      const t = comment
        ? await one(env, "SELECT c.user_id,c.post_id FROM comments c JOIN users u ON u.id=c.user_id WHERE c.id=? AND u.banned=0", comment)
        : await one(env, "SELECT p.user_id,p.id post_id FROM posts p JOIN users u ON u.id=p.user_id WHERE p.id=? AND u.banned=0", id);
      if (!t) throw new Err("Не найдено");
      if (t.user_id === me.id) throw new Err("Себе донатить нельзя");
      await limit(env, "dn:" + me.id, 20, 60000);
      // списание и зачисление делает триггер одной операцией
      await run(env, "INSERT INTO donations(from_id,to_id,post_id,comment_id,amount,created) VALUES(?,?,?,?,?,?)", me.id, t.user_id, t.post_id, comment, amount, now());
      await post(env, await addDm(env, 1, t.user_id), 1, me.name + " задонатил тебе " + amount + " Stars за " + (comment ? "комментарий" : "пост"));
      return { ok: true };
    }
    case "deco": {
      const rows = await all(env, "SELECT u.id,u.premium_until,u.name_color,u.name_font,u.emoji,u.frame,c.tag,c.emblem,c.color FROM users u LEFT JOIN clans c ON c.id=u.clan_id WHERE u.premium_until>? OR u.frame>0 OR u.clan_id>0 LIMIT 2000", now());
      const d = {};
      for (const r of rows) d[r.id] = { star: r.premium_until > now(), name: r.premium_until > now() ? r.name_color : "", font: r.premium_until > now() ? r.name_font : "", emoji: r.premium_until > now() ? r.emoji : "", frame: r.frame, tag: r.tag, emblem: r.emblem, color: r.color };
      return { deco: d };
    }
    case "topup": {
      const r = await tg(env, "getMe", {});
      if (!r.ok) throw new Err("Бот сейчас недоступен");
      return { url: "https://t.me/" + r.result.username + "?start=buy" };
    }
    case "shop":
      return { rubies: me.rubies, nfts: await all(env, "SELECT id,title,price,supply,sold,kind FROM nfts WHERE hidden=0 ORDER BY id DESC LIMIT 200") };
    case "buy": {
      const to = Number(b.to) || me.id;
      if (to !== me.id && !await one(env, "SELECT id FROM users WHERE id=? AND id>1 AND banned=0", to)) throw new Err("Нет такого человека");
      const r = await run(env, "INSERT INTO items(nft_id,user_id,serial,created,from_id) SELECT n.id,?2,n.sold+1,?3,?4 FROM nfts n WHERE n.id=?1 AND n.hidden=0 AND n.sold<n.supply", id, to, now(), me.id);
      if (!r.meta.changes) throw new Err("Всё разошлось");
      if (to !== me.id) {
        const n = await one(env, "SELECT title FROM nfts WHERE id=?", id);
        await post(env, await addDm(env, me.id, to), me.id, "🎁 Дарю тебе подарок «" + n.title + "»");
      }
      return { ok: true };
    }
    case "gifts": return { gifts: await gifts(env, Number(b.user) || me.id) };
    case "upgrade": {
      const it = await one(env, "SELECT * FROM items WHERE id=? AND user_id=? AND variant_id=0", id, me.id);
      if (!it) throw new Err("Нечего улучшать");
      const vs = await all(env, "SELECT id,weight FROM variants WHERE nft_id=? AND hidden=0", it.nft_id);
      if (!vs.length) throw new Err("Для этого подарка пока нет улучшений");
      let x = rnd(vs.reduce((a, v) => a + v.weight, 0));
      const v = vs.find(v => (x -= v.weight) < 0);
      await run(env, "UPDATE items SET variant_id=? WHERE id=? AND user_id=? AND variant_id=0", v.id, id, me.id);
      return { ok: true };
    }
    case "sell": {
      const price = Math.trunc(Number(b.price));
      const it = await one(env, "SELECT i.variant_id,n.min_price,n.kind FROM items i JOIN nfts n ON n.id=i.nft_id WHERE i.id=? AND i.user_id=?", id, me.id);
      if (!it) throw new Err("Это не твой подарок");
      if (price === 0) { await run(env, "UPDATE items SET sale_price=0 WHERE id=? AND user_id=?", id, me.id); return { ok: true }; }
      if (!it.variant_id) throw new Err("Сначала улучши подарок");
      if (!(price >= it.min_price && price <= 1000000000)) throw new Err("Минимальная цена: " + it.min_price + " Stars");
      await run(env, "UPDATE items SET sale_price=? WHERE id=? AND user_id=?", price, id, me.id);
      return { ok: true };
    }
    case "market":
      return { rubies: me.rubies, gifts: await all(env, GIFT + " WHERE i.sale_price>0 AND u.banned=0 AND u.frozen=0 ORDER BY i.sale_price LIMIT 200") };
    case "mbuy": {
      const price = Math.trunc(Number(b.price));
      const r = await run(env, "UPDATE items SET user_id=?1, sale_price=0 WHERE id=?2 AND sale_price=?3 AND sale_price>0 AND user_id!=?1 AND user_id IN (SELECT id FROM users WHERE banned=0 AND frozen=0)", me.id, id, price);
      if (!r.meta.changes) throw new Err("Уже продано или цена изменилась");
      return { ok: true };
    }
    case "wear": {
      if (id && !await one(env, "SELECT i.id FROM items i JOIN nfts n ON n.id=i.nft_id WHERE i.user_id=? AND n.id=? AND n.kind='frame'", me.id, id)) throw new Err("У тебя нет этой рамки");
      await run(env, "UPDATE users SET frame=? WHERE id=?", id, me.id);
      return { ok: true };
    }
    case "premium":
      await run(env, "UPDATE users SET rubies=rubies-?, premium_until=MAX(premium_until,?)+? WHERE id=?", PREMIUM_PRICE, now(), MONTH, me.id);
      return { ok: true };
    case "style": {
      if (!isPremium(me)) throw new Err("Это функция Premium");
      const pick = (v, list, old) => list.includes(v) ? v : old;
      const color = pick(b.name_color, NAME_COLORS, me.name_color), bg = pick(b.profile_bg, NAME_COLORS, me.profile_bg);
      const font = pick(b.name_font, FONTS, me.name_font), emoji = pick(b.emoji, EMOJI, me.emoji);
      const flag = (v, old) => v === undefined ? old : (v ? 1 : 0);
      let banner = me.banner || "";
      if (b.banner !== undefined) {
        banner = String(b.banner);
        if (banner && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(banner) || banner.length > 90000)) throw new Err("Не получилось сохранить фото, выбери другое");
      }
      await run(env, "UPDATE users SET name_color=?, profile_bg=?, pm_premium=?, name_font=?, emoji=?, banner=?, invisible=? WHERE id=?", color, bg, flag(b.pm_premium, me.pm_premium), font, emoji, banner, flag(b.invisible, me.invisible), me.id);
      return { ok: true };
    }
    case "badge": {
      let uid = Number(b.uid) || 0, c = null;
      if (!uid && b.chat) {
        c = await one(env, "SELECT * FROM chats WHERE id=?", Number(b.chat) || 0);
        if (c && c.type === "dm") {
          await member(env, c.id, me.id);
          uid = (await one(env, "SELECT user_id x FROM members WHERE chat_id=? AND user_id!=?", c.id, me.id))?.x || 0;
          c = null;
        } else if (c && !c.username) await member(env, c.id, me.id);
      }
      const o = c || await one(env, "SELECT * FROM users WHERE id=? AND banned=0", uid);
      if (!o || !o.verified) throw new Err("Галочки нет");
      return { title: c ? c.title : o.name, username: o.username, kind: c ? c.type : "user", note: o.vnote || (!c && o.id === 1 ? "Официальный аккаунт GrofGram" : ""), at: o.verified_at || 0 };
    }
    case "user": {
      const u = await one(env, "SELECT * FROM users WHERE id=? AND banned=0", id);
      if (!u) throw new Err("Нет такого человека");
      if (id !== me.id) await run(env, "INSERT OR REPLACE INTO views(user_id,viewer,at) VALUES(?,?,?)", id, me.id, now());
      return { user: { ...pub(u), profile_bg: isPremium(u) ? u.profile_bg : "", banner: isPremium(u) ? u.banner : "", seen: isPremium(me) && !(u.invisible && isPremium(u)) ? u.seen : 0 }, gifts: await gifts(env, id) };
    }
    case "viewers": {
      if (!isPremium(me)) throw new Err("Это функция Premium");
      return { users: (await all(env, "SELECT u.*,v.at FROM views v JOIN users u ON u.id=v.viewer WHERE v.user_id=? AND u.banned=0 ORDER BY v.at DESC LIMIT 50", me.id)).map(pub) };
    }
    case "clans": {
      const q2 = str(b.q, 20).replace(/[%_]/g, "");
      return {
        mine: me.clan_id ? await one(env, CLAN + " WHERE c.id=?", me.clan_id) : null,
        top: await all(env, CLAN + " WHERE c.name LIKE ?1 OR c.tag LIKE ?1 ORDER BY members DESC, c.id LIMIT 50", q2 + "%")
      };
    }
    case "clan_create": {
      const name = str(b.name, 24), tag = str(b.tag, 5).toUpperCase();
      if (name.length < 3) throw new Err("Название от 3 символов");
      if (!/^[A-ZА-ЯЁ0-9]{2,5}$/.test(tag)) throw new Err("Тег: 2-5 букв или цифр");
      if (me.clan_id) throw new Err("Ты уже в клане");
      const emblem = ["👑", "💀", "⚡", "🔥", "🐺", "🛡"].includes(b.emblem) ? b.emblem : "🛡";
      const color = ["#8e44ec", "#e5484d", "#2b7fff", "#1c8a4b", "#f59300"].includes(b.color) ? b.color : "#2b7fff";
      await run(env, "INSERT INTO clans(name,tag,emblem,color,owner,created) VALUES(?,?,?,?,?,?)", name, tag, emblem, color, me.id, now());
      return { ok: true };
    }
    case "clan_join": {
      const c = await one(env, "SELECT * FROM clans WHERE id=?", id);
      if (!c) throw new Err("Нет такого клана");
      const r = await run(env, "UPDATE users SET clan_id=?1 WHERE id=?2 AND clan_id=0 AND (SELECT COUNT(*) FROM users WHERE clan_id=?1)<200", id, me.id);
      if (!r.meta.changes) throw new Err("Ты уже в клане или он заполнен");
      await run(env, "INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)", c.chat_id, me.id);
      return { ok: true };
    }
    case "clan_leave": {
      const c = await one(env, "SELECT * FROM clans WHERE id=?", me.clan_id);
      if (!c) throw new Err("Ты не в клане");
      if (c.owner === me.id) throw new Err("Основатель не может выйти из клана");
      await run(env, "UPDATE users SET clan_id=0 WHERE id=?", me.id);
      await run(env, "DELETE FROM members WHERE chat_id=? AND user_id=?", c.chat_id, me.id);
      return { ok: true };
    }
    case "logout":
      await run(env, "DELETE FROM sessions WHERE token=?", auth);
      return { ok: true };
  }
  throw new Err("Не найдено", 404);
}

function int(v, min) {
  const n = Math.trunc(Number(v));
  if (v === "" || v === undefined || !(n >= min && n <= 1000000000)) throw new Err("Проверь числа (минимум " + min + ")");
  return n;
}
function picture(v) {
  v = String(v || "");
  if (!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) || v.length > 400000) throw new Err("Выбери картинку");
  return v;
}

async function admin(env, path, b, req, ip) {
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 8) throw new Err("Задай ADMIN_PASSWORD (от 8 символов)", 500);
  if (await sha(String(b.password || "")) !== await sha(env.ADMIN_PASSWORD)) {
    await limit(env, "ad:" + ip, 5, 900000);
    throw new Err("Неверный пароль", 401);
  }
  const id = Number(b.id) || 0;
  if (path === "list") return {
    price888: await price888(env),
    stats: await one(env, "SELECT (SELECT COUNT(*) FROM users)-1 users,(SELECT COUNT(*) FROM messages) messages,(SELECT COUNT(*) FROM posts) posts"),
    users: (await all(env, "SELECT id,name,username,phone,verified,vnote,banned,frozen,rubies,premium_until FROM users WHERE id>1 ORDER BY id DESC LIMIT 200")).map(u => ({ ...u, premium: isPremium(u) })),
    variants: await all(env, "SELECT id,nft_id,name,color1,color2,weight,hidden FROM variants ORDER BY id LIMIT 500"),
    nfts: await all(env, "SELECT id,title,price,supply,sold,hidden,kind,upgrade_price,min_price FROM nfts ORDER BY id DESC LIMIT 200"),
    chats: await all(env, "SELECT id,title,type,verified,vnote FROM chats WHERE type IN('group','channel') ORDER BY id DESC LIMIT 200")
  };
  if (path === "verify" || path === "verify_chat") {
    const t = path === "verify" ? "users" : "chats";
    const o = await one(env, "SELECT verified,verified_at FROM " + t + " WHERE id=?", id);
    if (!o) throw new Err("Не найдено");
    const on = b.on === undefined ? !o.verified : !!b.on;
    await run(env, "UPDATE " + t + " SET verified=?,vnote=?,verified_at=? WHERE id=?", on ? 1 : 0, on ? str(b.note, 200) : "", on ? (o.verified && o.verified_at) || now() : 0, id);
  }
  else if (path === "number888") {
    const u = await one(env, "SELECT id,tg_id,phone FROM users WHERE id=? AND id>1", id);
    if (!u?.tg_id) throw new Err("Нет такого пользователя");
    if (is888(u.phone)) throw new Err("У него уже есть номер +888");
    const phone = await grant888(env, u.tg_id);
    await post(env, await addDm(env, 1, id), 1, "Тебе выдан анонимный номер " + phone + ". Входи теперь по нему.");
    await tg(env, "sendMessage", { chat_id: u.tg_id, parse_mode: "HTML", text: newNumberText(phone) });
  } else if (path === "price888") {
    await run(env, "INSERT OR REPLACE INTO settings(k,v) VALUES('price888',?)", String(int(b.price, 1)));
  }
  else if (path === "freeze") await run(env, "UPDATE users SET frozen=1-frozen WHERE id=? AND id>1", id);
  else if (path === "rubies") {
    const n = Math.trunc(Number(b.amount));
    if (!n || Math.abs(n) > 1000000000) throw new Err("Введи число Stars (можно с минусом)");
    const u = await one(env, "UPDATE users SET rubies=MAX(0,rubies+?) WHERE id=? AND id>1 RETURNING rubies", n, id);
    if (!u) throw new Err("Нет такого пользователя");
    await post(env, await addDm(env, 1, id), 1, (n > 0 ? "Тебе начислено " + n : "Списано " + -n) + " Stars. Баланс: " + u.rubies);
  } else if (path === "nft_create") {
    const title = str(b.title, 50), price = int(b.price, 0), supply = int(b.supply, 1), kind = b.kind === "frame" ? "frame" : "gift";
    if (!title) throw new Err("Нужно название");
    await run(env, "INSERT INTO nfts(title,price,supply,image,created,kind) VALUES(?,?,?,?,?,?)", title, price, supply, picture(b.image), now(), kind);
  } else if (path === "nft_settings") {
    await run(env, "UPDATE nfts SET upgrade_price=?, min_price=? WHERE id=?", int(b.upgrade_price, 0), int(b.min_price, 1), id);
  } else if (path === "variant_add") {
    const name = str(b.name, 30), hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : "#333333";
    if (!name) throw new Err("Нужно название улучшения");
    if (!await one(env, "SELECT id FROM nfts WHERE id=? AND kind='gift'", id)) throw new Err("Улучшения есть только у подарков");
    await run(env, "INSERT INTO variants(nft_id,name,image,color1,color2,weight) VALUES(?,?,?,?,?,?)", id, name, picture(b.image), hex(b.color1), hex(b.color2), int(b.weight, 1));
  } else if (path === "variant_hide") await run(env, "UPDATE variants SET hidden=1-hidden WHERE id=?", id);
  else if (path === "premium") await run(env, "UPDATE users SET premium_until=MAX(premium_until,?)+? WHERE id=? AND id>1", now(), MONTH, id);
  else if (path === "nft_hide") await run(env, "UPDATE nfts SET hidden=1-hidden WHERE id=?", id);
  else if (path === "ban") {
    await run(env, "UPDATE users SET banned=1-banned WHERE id=? AND id>1", id);
    await run(env, "DELETE FROM sessions WHERE user_id=?", id);
  } else if (path === "broadcast") {
    const text = str(b.text, 4000);
    if (!text) throw new Err("Пустой текст");
    await run(env, "INSERT INTO messages(chat_id,user_id,text,created) SELECT chat_id,1,?,? FROM members WHERE user_id=1", text, now());
  } else if (path === "webhook") {
    const r = await hook(env, new URL(req.url).origin);
    if (!r.ok) throw new Err("Telegram: " + r.description);
  } else throw new Err("Не найдено", 404);
  return { ok: true };
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
body{color:#fff;font:16px Rubik,Roboto,sans-serif;padding:14px 12px 110px;max-width:600px;margin:auto}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
h1{font-size:32px;margin:14px 6px}h2{font-size:21px;margin:22px 4px 10px}.mid{text-align:center}.mute{color:#8e8e93}.small{font-size:13px}
input,textarea{width:100%;background:#111;color:#fff;border:1px solid #2a2a2c;border-radius:16px;padding:14px;font:inherit;margin:5px 0;outline:0}
button{background:#151517;color:#fff;border:1px solid #2c2c2e;border-radius:30px;padding:10px 18px;font:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.main{background:var(--accent,#1a73e8);border:0;width:100%;padding:15px;margin-top:10px}.green{background:#1c8a4b}.gray{background:#3a3a3c}
.round{width:46px;height:46px;padding:0;border-radius:50%}
.row{display:flex;gap:13px;align-items:center;padding:10px 4px;border-bottom:1px solid #151515;min-height:72px}
.grow{flex:1;min-width:0}.cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ava{width:52px;height:52px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600;background:linear-gradient(135deg,#34d399,#0f766e);object-fit:cover}
.mini{width:32px;height:32px;font-size:14px}.big{width:124px;height:124px;font-size:48px;margin:24px auto 14px}
.v{display:inline-block;width:18px;height:18px;vertical-align:-3px;margin-left:5px;cursor:pointer;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%3E%3Cpath%20fill%3D%27%2312a5d6%27%20d%3D%27M10.64%200.88Q12.00%20-0.50%2013.36%200.88L15.87%202.67L18.90%203.17Q20.84%203.16%2020.83%205.10L21.33%208.13L23.12%2010.64Q24.50%2012.00%2023.12%2013.36L21.33%2015.87L20.83%2018.90Q20.84%2020.84%2018.90%2020.83L15.87%2021.33L13.36%2023.12Q12.00%2024.50%2010.64%2023.12L8.13%2021.33L5.10%2020.83Q3.16%2020.84%203.17%2018.90L2.67%2015.87L0.88%2013.36Q-0.50%2012.00%200.88%2010.64L2.67%208.13L3.17%205.10Q3.16%203.16%205.10%203.17L8.13%202.67Z%27/%3E%3Cpath%20fill%3D%27none%27%20stroke%3D%27%23fff%27%20stroke-width%3D%272.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%20d%3D%27M7.6%2012.4l3%203%205.8-6.2%27/%3E%3C/svg%3E") center/contain no-repeat}
.v.big{display:block;width:84px;height:84px;margin:4px auto 10px;cursor:default}.vkind{color:#12a5d6;font-weight:600;margin:12px 0 8px}.vnote{background:#1f1f22;border-radius:18px;padding:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.badge{background:#2b7fff;border-radius:20px;padding:1px 8px;font-size:13px;color:#fff}
.pill{display:inline-block;background:#161618;border-radius:20px;padding:4px 14px;font-size:14px;margin-top:8px}
.tabs{display:flex;margin:0 20px 16px;padding:3px;border:1px solid #1d1d1f;border-radius:40px}
.tabs button{flex:1;background:none;border-color:transparent;color:#999;padding:11px 0}.tabs button.on{background:#151517;border-color:#222;color:#fff}
.box{background:#0b0b0b;border:1px solid #232325;border-radius:20px;padding:14px;margin:12px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.compose{display:flex;gap:10px;align-items:center}.compose textarea{background:none;border:0;margin:0;resize:none;height:48px}
.acts{display:flex;gap:8px;margin-top:10px}.acts button{padding:6px 13px;font-size:14px}.acts svg{width:18px;height:18px}.liked{color:#ff4d67}.liked svg{fill:currentColor}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid .box{margin:0;text-align:center}.grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px}
.sk{height:14px;border-radius:9px;background:#151515;margin:10px 0}
.group{background:#1c1c1e;border-radius:18px;overflow:hidden;margin:14px 0}
.item{display:flex;gap:14px;align-items:center;padding:12px 14px;border-bottom:1px solid #2c2c2e;min-height:60px}.item:last-child{border:0}
.ic{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex:none}
.form{background:#0e0e0e;border:1px solid #333;border-radius:18px;overflow:hidden}
.form label{display:block;padding:10px 18px;border-bottom:1px solid #222;color:#777;font-size:13px}.form label:last-child{border:0}
.form input,.form textarea{background:none;border:0;padding:3px 0;margin:0;font-size:17px;resize:none}
.two{display:flex;gap:10px;margin-top:22px}.two button{flex:1;padding:16px}
.top{display:flex;gap:10px;align-items:center;justify-content:space-between;position:sticky;top:0;padding:6px 0 10px;z-index:2}.top h2{text-shadow:0 1px 8px #000}
.title{display:flex;flex-direction:column;align-items:center}.title div{display:flex;gap:8px;align-items:center;font-size:21px;font-weight:600}.title .pill{margin-top:3px;font-size:12px;padding:2px 12px}
.menu{position:fixed;top:72px;right:20px;width:270px;background:rgba(18,18,20,.96);border:1px solid #444;border-radius:28px;z-index:5;overflow:hidden}
.menu button{width:100%;justify-content:space-between;background:none;border:0;border-bottom:1px solid #2a2a2c;border-radius:0;padding:17px 22px}
.msg{max-width:80%;width:fit-content;background:#1c1c1e;border-radius:18px;padding:8px 12px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.my{background:var(--bubble,#1a5fd0);margin-left:auto}
.send{position:fixed;left:0;right:0;bottom:0;max-width:600px;margin:auto;display:flex;gap:8px;padding:10px;align-items:center}.send input{background:rgba(22,22,24,.92)}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gift{position:relative;overflow:hidden;background:#161616;border-radius:24px;padding:10px 8px 10px;text-align:center;min-width:0}
.gift img{width:100%;aspect-ratio:1;object-fit:contain;display:block}
.price{display:inline-block;background:rgba(255,255,255,.12);border-radius:20px;padding:4px 12px;font-size:14px;font-weight:600;margin-top:4px;white-space:nowrap}
.off{opacity:.45}
.ribbon{position:absolute;top:15px;right:-34px;width:124px;transform:rotate(45deg);background:rgba(0,0,0,.45);font-size:10px;font-weight:700;padding:3px 0;text-align:center}
.ribbon.sale{background:#1c8a4b}
.ruby{white-space:nowrap;background:#2a2008;border-color:#6d5410;color:#ffd66b}
.shade{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(14px);z-index:10;display:flex;align-items:center;justify-content:center;padding:18px}
.modal{position:relative;width:100%;max-width:420px;max-height:90vh;overflow:auto;background:#141416;border:1px solid #2a2a2c;border-radius:32px;padding:26px 18px;text-align:center}
.modal img.pic{width:170px;height:170px;object-fit:contain;margin:auto;display:block}
.modal .x{position:absolute;top:12px;right:12px}
.stage{border-radius:24px;padding:18px;margin-bottom:10px;position:relative;overflow:hidden}
.wrap{position:relative;display:flex;flex:none}.wrap .fr{position:absolute;inset:-12%;width:124%;height:124%;pointer-events:none}
.big+.fr{top:12px}.wrap.bigw{width:124px;margin:24px auto 14px}.wrap.bigw .big{margin:0}.wrap.bigw .fr{top:-12%}
.star{display:inline-block;width:18px;height:18px;vertical-align:-3px;margin-left:4px;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2048%2048%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27a%27%20x1%3D%276%27%20y1%3D%2744%27%20x2%3D%2742%27%20y2%3D%274%27%20gradientUnits%3D%27userSpaceOnUse%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%232aa8ff%27/%3E%3Cstop%20offset%3D%27.52%27%20stop-color%3D%27%237c55f6%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23f257dc%27/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%27b%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23fff%27%20stop-opacity%3D%27.75%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23fff%27%20stop-opacity%3D%27.05%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%27M22%206C24.8%2017.2%2030.8%2023.2%2042%2026C30.8%2028.8%2024.8%2034.8%2022%2046C19.2%2034.8%2013.2%2028.8%202%2026C13.2%2023.2%2019.2%2017.2%2022%206Z%27%20fill%3D%27url%28%23a%29%27%20stroke%3D%27url%28%23a%29%27%20stroke-width%3D%273.5%27%20stroke-linejoin%3D%27round%27/%3E%3Cpath%20d%3D%27M22%208C23.5%2019%2028%2023.800%2040%2026L22%2026Z%27%20fill%3D%27url%28%23b%29%27%20opacity%3D%27.75%27/%3E%3Cpath%20d%3D%27M22%2044C20.500%2033%2016%2028.200%204%2026L22%2026Z%27%20fill%3D%27%231d0f66%27%20opacity%3D%27.22%27/%3E%3Cpath%20d%3D%27M22%2018.5C22.91%2023.14%2024.86%2025.09%2029.5%2026C24.86%2026.91%2022.91%2028.86%2022%2033.5C21.09%2028.86%2019.14%2026.91%2014.5%2026C19.14%2025.09%2021.09%2023.14%2022%2018.5Z%27%20fill%3D%27%23fff%27/%3E%3Cpath%20d%3D%27M39%200.5C39.91%206.14%2041.86%208.09%2047.5%209C41.86%209.91%2039.91%2011.86%2039%2017.5C38.09%2011.86%2036.14%209.91%2030.5%209C36.14%208.09%2038.09%206.14%2039%200.5Z%27%20fill%3D%27url%28%23a%29%27%20stroke%3D%27url%28%23a%29%27%20stroke-width%3D%271%27%20stroke-linejoin%3D%27round%27/%3E%3C/svg%3E") center/contain no-repeat}.emo{margin-left:4px}.tag{font-size:11px;border-radius:8px;padding:1px 6px;margin-left:5px;vertical-align:middle}
.n-gold{color:#ffc53d}.n-pink{color:#ff6fb5}.n-blue{color:#5aa9ff}
.n-rainbow{background:linear-gradient(90deg,#ff5f6d,#ffc371,#47e891,#4facfe,#c86dd7);-webkit-background-clip:text;background-clip:text;color:transparent}
.bg-gold{background:linear-gradient(#8a6a12,#000)}.bg-rainbow{background:linear-gradient(135deg,#402fb5,#8e2fc9,#c73a8a,#000)}.bg-pink{background:linear-gradient(#8f2156,#000)}.bg-blue{background:linear-gradient(#17468f,#000)}
.head{border-radius:28px;padding:8px 0 14px}
.hero{background:linear-gradient(135deg,#402fb5,#8e2fc9 45%,#d9487a);border-radius:30px;padding:24px 18px;text-align:center}.hero b.s{display:block;width:110px;height:110px;margin:0 auto 6px;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2048%2048%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27a%27%20x1%3D%276%27%20y1%3D%2744%27%20x2%3D%2742%27%20y2%3D%274%27%20gradientUnits%3D%27userSpaceOnUse%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%232aa8ff%27/%3E%3Cstop%20offset%3D%27.52%27%20stop-color%3D%27%237c55f6%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23f257dc%27/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%27b%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23fff%27%20stop-opacity%3D%27.75%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23fff%27%20stop-opacity%3D%27.05%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%27M22%206C24.8%2017.2%2030.8%2023.2%2042%2026C30.8%2028.8%2024.8%2034.8%2022%2046C19.2%2034.8%2013.2%2028.8%202%2026C13.2%2023.2%2019.2%2017.2%2022%206Z%27%20fill%3D%27url%28%23a%29%27%20stroke%3D%27url%28%23a%29%27%20stroke-width%3D%273.5%27%20stroke-linejoin%3D%27round%27/%3E%3Cpath%20d%3D%27M22%208C23.5%2019%2028%2023.800%2040%2026L22%2026Z%27%20fill%3D%27url%28%23b%29%27%20opacity%3D%27.75%27/%3E%3Cpath%20d%3D%27M22%2044C20.500%2033%2016%2028.200%204%2026L22%2026Z%27%20fill%3D%27%231d0f66%27%20opacity%3D%27.22%27/%3E%3Cpath%20d%3D%27M22%2018.5C22.91%2023.14%2024.86%2025.09%2029.5%2026C24.86%2026.91%2022.91%2028.86%2022%2033.5C21.09%2028.86%2019.14%2026.91%2014.5%2026C19.14%2025.09%2021.09%2023.14%2022%2018.5Z%27%20fill%3D%27%23fff%27/%3E%3Cpath%20d%3D%27M39%200.5C39.91%206.14%2041.86%208.09%2047.5%209C41.86%209.91%2039.91%2011.86%2039%2017.5C38.09%2011.86%2036.14%209.91%2030.5%209C36.14%208.09%2038.09%206.14%2039%200.5Z%27%20fill%3D%27url%28%23a%29%27%20stroke%3D%27url%28%23a%29%27%20stroke-width%3D%271%27%20stroke-linejoin%3D%27round%27/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 6px 18px rgba(0,0,0,.35))}
.shield{display:inline-flex;width:74px;height:84px;align-items:center;justify-content:center;font-size:34px;margin:6px;border-radius:14px 14px 40px 40px;background:#222;border:4px solid}
.pick{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.pick button.on{border-color:#fff}
.coin{display:inline-block;width:1.25em;height:1.25em;vertical-align:-.24em;flex:none;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2048%2048%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27r%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%271%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23ffe259%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23f27d0c%27/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%27f%27%20x1%3D%271%27%20y1%3D%271%27%20x2%3D%270%27%20y2%3D%270%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23ffd93b%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23f7970f%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle%20cx%3D%2724%27%20cy%3D%2724%27%20r%3D%2723%27%20fill%3D%27url%28%23r%29%27/%3E%3Ccircle%20cx%3D%2724%27%20cy%3D%2724%27%20r%3D%2717.5%27%20fill%3D%27url%28%23f%29%27/%3E%3Cpath%20d%3D%27M24%2011.399999999999999C25.89%2019.459999999999997%2029.94%2023.509999999999998%2038%2025.4C29.94%2027.29%2025.89%2031.34%2024%2039.4C22.11%2031.34%2018.06%2027.29%2010%2025.4C18.06%2023.509999999999998%2022.11%2019.459999999999997%2024%2011.399999999999999Z%27%20fill%3D%27%23b45a00%27%20opacity%3D%27.35%27/%3E%3Cpath%20d%3D%27M24%2010C25.89%2018.06%2029.94%2022.11%2038%2024C29.94%2025.89%2025.89%2029.94%2024%2038C22.11%2029.94%2018.06%2025.89%2010%2024C18.06%2022.11%2022.11%2018.06%2024%2010Z%27%20fill%3D%27%23fff8d0%27%20stroke%3D%27%23fff8d0%27%20stroke-width%3D%271.6%27%20stroke-linejoin%3D%27round%27/%3E%3Cpath%20d%3D%27M7%2020A18%2018%200%200%201%2020%206.500%27%20fill%3D%27none%27%20stroke%3D%27%23fff%27%20stroke-width%3D%272.6%27%20stroke-linecap%3D%27round%27%20opacity%3D%27.75%27/%3E%3C/svg%3E") center/contain no-repeat}.coin.huge{display:block;width:76px;height:76px;margin:0 auto}
#wall{position:fixed;inset:0;z-index:-1;background-position:center;background-size:cover;pointer-events:none}
.f-mine{font-family:"Press Start 2P",monospace;font-size:.74em}.f-pixel{font-family:"Pixelify Sans",sans-serif}.f-round{font-family:Comfortaa,sans-serif}.f-script{font-family:Lobster,cursive}.f-hand{font-family:Caveat,cursive;font-size:1.25em}.f-bold{font-family:"Russo One",sans-serif}.f-space{font-family:Unbounded,sans-serif;font-size:.9em}
body.appf-mine{font-size:10px;line-height:1.7}body.appf-mine h1{font-size:18px}body.appf-mine h2{font-size:13px}body.appf-mine .small{font-size:8px}body.appf-mine nav button{font-size:7px}body.appf-hand{font-size:20px}body.appf-space{font-size:14px}
.n-green{color:#47e891}.n-red{color:#ff5a61}.n-violet{color:#a78bfa}button.n-rainbow{-webkit-background-clip:border-box;background-clip:border-box;color:#fff}
.bg-green{background:linear-gradient(#13713d,#000)}.bg-red{background:linear-gradient(#8c1f27,#000)}.bg-violet{background:linear-gradient(#4b258f,#000)}
.head.photo{padding-bottom:22px;margin-bottom:6px}
.don .coin{width:18px;height:18px}.clist{text-align:left;max-height:45vh;overflow:auto;margin:10px 0}.com{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #242426}.com .ava{width:36px;height:36px;font-size:15px}.com .don{padding:4px 10px;font-size:13px}.ctext{white-space:pre-wrap;overflow-wrap:anywhere}.modal .compose input{margin:0}
.acts{flex-wrap:wrap}
html{background:#000;color-scheme:dark}
body{-webkit-font-smoothing:antialiased;overflow-x:hidden}
@keyframes push{from{transform:translateX(36px)}}@keyframes pop{from{transform:scale(.92)}}@keyframes fade{from{opacity:0}}@keyframes shine{50%{opacity:.4}}@keyframes shake{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
.push>*:not(.send):not(.shade):not(.menu){animation:push .32s cubic-bezier(.2,.8,.2,1)}
button,.row,.item,.gift{transition:transform .18s cubic-bezier(.3,1.4,.5,1),background-color .15s}button:active,.gift:active{transform:scale(.95)}.row:active{background:#111}.item:active{background:#2c2c2e}
.shade{animation:fade .18s}.modal{animation:pop .25s cubic-bezier(.3,1.3,.5,1)}.menu{animation:pop .18s;transform-origin:top right}.sk{animation:shine 1.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.item{position:relative;border:0}.item:not(:last-child)::after{content:'';position:absolute;left:66px;right:0;bottom:0;height:1px;background:#2c2c2e}
.item.go::before{content:'';order:9;width:8px;height:8px;border-top:2px solid #5a5a5f;border-right:2px solid #5a5a5f;transform:rotate(45deg);flex:none;margin-right:3px}
.toast{position:fixed;top:14px;left:16px;right:16px;max-width:420px;margin:auto;z-index:30;background:rgba(44,44,46,.92);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:14px 18px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:drop .35s cubic-bezier(.3,1.3,.5,1)}
@keyframes drop{from{transform:translateY(-140%)}}
.auth{display:flex;flex-direction:column;align-items:center;text-align:center;min-height:calc(100dvh - 28px);margin-bottom:-110px;padding:0 6px 6px;position:relative}
.auth .sp{flex:1;min-height:10px}.auth h1{margin:26px 0 8px;font-size:30px;font-weight:600}.auth h2{margin:0 0 8px;font-size:25px}.auth p{color:#8e8e93;line-height:1.45;max-width:320px}
.logo{width:180px;height:180px;border-radius:50%;object-fit:cover;box-shadow:0 14px 60px rgba(110,60,220,.45)}.logo.s{width:84px;height:84px}
.slides{display:flex;width:100%;padding:40px 0 4px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.slides::-webkit-scrollbar{display:none}.slides>div{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center}
.dots{display:flex;gap:9px;margin:26px 0}.dots i{width:8px;height:8px;border-radius:8px;background:#4a4a4f;transition:width .25s,background .25s}.dots i.on{width:22px;background:#8b5cf6}
.cta{width:100%;max-width:380px;padding:17px;border:0;border-radius:40px;font-weight:600;background:linear-gradient(90deg,#6d3ae0,#9b6bff)}
.field{position:relative;width:100%;display:flex;align-items:center;gap:12px;border:1.5px solid #3a3a3c;border-radius:16px;padding:0 16px;height:60px;margin-top:22px;text-align:left;font-size:18px}
.field.focus{border-color:#8b5cf6}.field label{position:absolute;top:-10px;left:14px;background:#000;padding:0 6px;font-size:13px;color:#8b5cf6}
.field input{background:none;border:0;padding:0;margin:0;font-size:20px;letter-spacing:.5px;caret-color:#8b5cf6}
.cells{position:relative;display:flex;gap:9px;margin-top:28px}.cells b{width:46px;height:56px;border-radius:14px;border:1.5px solid #3a3a3c;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:600}.cells b.cur{border-color:#8b5cf6}.cells b.full{animation:pop .2s cubic-bezier(.3,1.8,.5,1)}.cells input{position:absolute;inset:0;opacity:0;margin:0}.cells.bad{animation:shake .25s 2}.cells.bad b{border-color:#ff453a}
.next{align-self:flex-end;width:60px;height:60px;padding:0;border:0;border-radius:20px;background:#7c4dff;margin:10px 0}.next svg{width:28px;height:28px}
.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.keys button{height:52px;border:0;border-radius:14px;background:#1c1c1e;font-size:25px;justify-content:center;gap:10px;touch-action:manipulation;-webkit-user-select:none;user-select:none}.keys small{font-size:11px;color:#77777c;letter-spacing:1px;width:38px;text-align:left}.keys button:active{background:#3a3a3c;transform:scale(.96)}
.link{background:none;border:0;color:#a78bfa;padding:10px}
nav{position:fixed;left:14px;right:14px;bottom:14px;max-width:572px;margin:auto;display:flex;padding:4px;border-radius:44px;z-index:4;isolation:isolate;
background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.04));-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);
touch-action:none;-webkit-user-select:none;user-select:none;border:1.5px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.55)}
nav button{flex:1;flex-direction:column;gap:3px;background:none;border:0;font-size:12px;padding:9px 0;color:#a9a9ae;transition:color .25s}nav svg{width:25px;height:25px}
nav button{pointer-events:none;color:#e9e9ee}nav button.on{color:#fff;font-weight:600}nav button:active{transform:none}nav svg{fill:currentColor;stroke:none;fill-rule:evenodd;transition:transform .3s cubic-bezier(.3,1.8,.5,1)}nav button.on svg{transform:scale(1.1)}
.lens{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/4);border-radius:40px;z-index:-1;
background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 1px rgba(255,255,255,.12),0 2px 10px rgba(0,0,0,.35);
border:1px solid rgba(255,255,255,.35);transition:transform .45s cubic-bezier(.3,1.35,.4,1),scale .3s cubic-bezier(.3,1.5,.4,1)}.lens.drag{scale:1.12 1.14;transition:scale .25s;background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.1))}
`;

const APP = String.raw`
var app=document.getElementById('app'),tab='chats',chat=null,last=0,timer=null,me=null,view=0;
var T=localStorage.getItem('gg')||'';
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)put(e,text);return e}
// знак \uE000 в наших подписях заменяется на значок Stars
function put(e,text){e.textContent='';String(text).split('\uE000').forEach(function(x,i){if(i){var c=document.createElement('i');c.className='coin';c.setAttribute('aria-label','Stars');e.appendChild(c)}if(x)e.appendChild(document.createTextNode(x))});return e}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
function btn(text,fn,cls){var b=el('button',cls,text);b.onclick=function(){Promise.resolve(fn()).catch(fail)};return b}
function field(ph,val,area){var i=el(area?'textarea':'input');i.placeholder=ph;i.value=val||'';return i}
function fail(e){alert(e.message)}
function api(p,body){return fetch('/api/'+p,{method:'POST',headers:{authorization:'Bearer '+T},body:JSON.stringify(body||{})}).then(function(r){return r.json().then(function(d){if(!r.ok){if(r.status==401&&T){T='';localStorage.removeItem('gg');cache={};login()}throw new Error(d.error)}return d})})}
function ava(o,big){var c='ava'+(big?' big':'');if(o.avatar){var i=el('img',c);i.src=o.avatar;return i}return el('div',c,(o.name||o.title||'?').charAt(0).toUpperCase())}
var IC={nfeed:'M5 3h14a2.5 2.5 0 012.5 2.5v13A2.5 2.5 0 0119 21H5a2.5 2.5 0 01-2.5-2.5v-13A2.5 2.5 0 015 3zM6.5 7.2h11v2h-11zM6.5 11h11v2h-11zM6.5 14.8h11v2h-11z',nchat:'M9 3C5 3 2 5.600 2 9c0 1.800.900 3.300 2.300 4.400L3.500 17l4-2.100c.500.100 1 .100 1.500.100 4 0 7-2.600 7-6s-3-6-7-6zM17.500 9.300c-.200 4.200-3.900 7.300-8.400 7.500 1.200 1.900 3.500 3.200 6.200 3.200.500 0 1 0 1.500-.100l4 2.100-.800-3.600c1.300-1 2-2.500 2-4.100 0-2.300-1.800-4.300-4.500-5z',nuser:'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6a3.800 3.800 0 110 7.600A3.800 3.800 0 0112 6zM6 18.300c1.100-2.300 3.300-3.400 6-3.400s4.900 1.100 6 3.400a8.700 8.700 0 01-12 0z',ngear:'M20.0 10.0L22.9 10.3L22.9 13.7L20.0 14.0L19.0 16.2L20.9 18.5L18.5 20.9L16.2 19.0L14.0 20.0L13.7 22.9L10.3 22.9L10.0 20.0L7.8 19.0L5.5 20.9L3.1 18.5L5.0 16.2L4.0 14.0L1.1 13.7L1.1 10.3L4.0 10.0L5.0 7.8L3.1 5.5L5.5 3.1L7.8 5.0L10.0 4.0L10.3 1.1L13.7 1.1L14.0 4.0L16.2 5.0L18.5 3.1L20.9 5.5L19.0 7.8zM12 8.4a3.6 3.6 0 100 7.2 3.6 3.6 0 000-7.2z',arrow:'M5 12h14M13 6l6 6-6 6',del:'M9 6h11v12H9l-6-6zM12 9l6 6M18 9l-6 6',feed:'M5 4h14v16H5zM8 9h8M8 12h8M8 15h5',chat:'M4 5h12v9H9l-5 4zM19 9h1v11l-4-3h-6',user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',search:'M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5',pen:'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',back:'M15 5l-7 7 7 7',send:'M4 12l16-8-6 16-3-6z',heart:'M12 20C-4 10 6-1 12 7c6-8 16 3 0 13z',group:'M9 4a4 4 0 100 8 4 4 0 000-8zM2 20c0-7 14-7 14 0M17 5a3 3 0 010 6M19 14c2 1 3 3 3 6',horn:'M4 9v6h4l9 5V4L8 9zM20 9v6',mark:'M6 3h12v18l-6-5-6 5z',at:'M12 8a4 4 0 100 8 4 4 0 000-8zM16 8v6c0 4 6 2 5-3-1-11-19-11-18 1 1 9 10 11 14 8',info:'M12 11v7M12 6v1',hash:'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',bell:'M6 17V10a6 6 0 0112 0v7zM4 17h16M10 21h4',lock:'M6 10h12v10H6zM8 10V7a4 4 0 018 0v3',devices:'M3 5h12v10H3zM16 9h5v11h-5z',out:'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',pin:'M9 3h6l-1 7 4 4H6l4-4zM12 14v7'};
function icon(n){var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',IC[n]);s.appendChild(p);return s}
function ib(n,fn,cls){var b=add(btn('',fn,cls||'round'),icon(n));if(n=='back')b.setAttribute('data-back','1');return b}
function tile(n,color){var t=add(el('div','ic'),icon(n));t.style.background=color;return t}
function item(n,color,title,sub,fn,right){var r=add(el('div','item'),tile(n,color),add(el('div','grow'),el('div',null,title),sub?el('div','small mute',sub):null),right?el('div','mute',right):null);if(fn){r.className='item go';r.onclick=function(){Promise.resolve(fn()).catch(fail)}}return r}
function group(){var g=el('div','group');for(var i=0;i<arguments.length;i++)g.appendChild(arguments[i]);return g}
function soon(){alert('Скоро будет')}
var deco={};
function badge(who){var b=el('span','v');b.setAttribute('role','button');b.setAttribute('aria-label','Подтверждённый аккаунт');b.onclick=function(e){e.stopPropagation();e.preventDefault();if(who)badgeInfo(who).catch(fail)};return b}
function badgeInfo(who){return api('badge',who).then(function(d){var m=modal();
var kind=d.kind=='channel'?'Подтверждённый канал':d.kind=='group'?'Подтверждённая группа':'Подтверждённый аккаунт';
add(m.box,el('span','v big'),el('h2',null,d.title),d.username?el('div','mute','@'+d.username):null,el('p','vkind',kind),d.note?el('div','vnote',d.note):el('p','mute small','Личность подтверждена администрацией GrofGram'),d.at?el('p','mute small','Галочка выдана '+new Date(d.at).toLocaleDateString('ru')):null)})}
function name(text,v,uid,cid){var s=el('div','cut'),d=deco[uid]||{},b=el('b',(d.name?'n-'+d.name:'')+(d.font?' f-'+d.font:''),text);add(s,b,v?badge(uid?{uid:uid}:cid?{chat:cid}:null):null,d.emoji?el('span','emo',d.emoji):null,d.star?el('span','star'):null);if(d.tag){var t=el('span','tag',d.emblem+' '+d.tag);t.style.background=d.color;add(s,t)}return s}
function framed(e,uid,big){var d=deco[uid];if(!d||!d.frame)return e;var w=add(el('div','wrap'+(big?' bigw':'')),e),f=el('img','fr');f.src='/nft/'+d.frame;return add(w,f)}
function time(t){return new Date(t).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}
function clear(){view++;clearTimeout(timer);app.textContent='';window.scrollTo(0,0);app.className=''}
function loop(fn){var v=view;(function tick(){if(v!=view)return;var p=document.hidden?Promise.resolve():fn(v);p.catch(function(){}).then(function(){if(v==view)timer=setTimeout(tick,4000)})})()}
function row(o,title,sub,fn,right){var r=el('div','row');var g=add(el('div','grow'),name(title,o.verified,o.uid||(o.type?0:o.id),o.type&&o.type!='saved'?o.id:0),el('div','mute cut',sub));add(r,framed(ava(o),o.uid),g,right);r.onclick=function(){Promise.resolve(fn()).catch(fail)};return r}
var bar=null,lens=null;
var TABS=[['feed','nfeed','Лента'],['chats','nchat','Чаты'],['profile','nuser','Профиль'],['settings','ngear','Настройки']];
function tabIndex(){for(var i=0;i<4;i++)if(TABS[i][0]==tab)return i;return 1}
function mark(i){TABS.forEach(function(x,k){bar.querySelector('[data-tab='+x[0]+']').className=k==i?'on':''})}
function settle(){var i=tabIndex();lens.style.transform='translateX('+i*100+'%)';mark(i)}
function nav(){if(!bar){bar=el('nav');lens=el('i','lens');add(bar,lens);TABS.forEach(function(x){var b=el('button');b.setAttribute('data-tab',x[0]);add(b,icon(x[1]),el('span',null,x[2]));add(bar,b)});document.body.appendChild(bar);drag()}
bar.hidden=false;settle()}
function drag(){var down=false,moved=false,x0=0;
function at(e){var r=bar.getBoundingClientRect(),w=(r.width-8)/4;return {w:w,x:Math.max(0,Math.min(w*3,e.clientX-r.left-4-w/2)),i:Math.max(0,Math.min(3,Math.floor((e.clientX-r.left-4)/w)))}}
bar.onpointerdown=function(e){down=true;moved=false;x0=e.clientX;bar.setPointerCapture(e.pointerId)};
bar.onpointermove=function(e){if(!down)return;if(!moved&&Math.abs(e.clientX-x0)<8)return;moved=true;var a=at(e);lens.classList.add('drag');lens.style.transform='translateX('+a.x+'px)';mark(a.i)};
bar.onpointerup=function(e){if(!down)return;down=false;lens.classList.remove('drag');go(TABS[at(e).i][0])};
bar.onpointercancel=function(){down=false;lens.classList.remove('drag');settle()}}
function hideNav(){if(bar)bar.hidden=true}
function push(){app.className='push';var v=view;setTimeout(function(){if(v==view)app.className=''},400)}
var cache={},toastEl=null;
window.alert=function(text){if(toastEl)toastEl.remove();var t=toastEl=el('div','toast',String(text));document.body.appendChild(t);setTimeout(function(){t.remove()},2600)};
function go(t){tab=t;chat=null;clear();look();({feed:feed,chats:chats,profile:profile,settings:settings})[t]();if(me.frozen)app.insertBefore(el('div','box mid','❄️ Аккаунт заморожен: писать и покупать нельзя'),app.firstChild);
Promise.all([api('me'),api('deco')]).then(function(d){me=d[0];deco=d[1].deco}).catch(function(){})}
function screen(){clear();hideNav();push();var a=el('div','auth');add(app,a);return a}
function logoImg(cls){var i=el('img','logo'+(cls?' '+cls:''));i.src=LOGO;i.alt='GrofGram';return i}
function login(){me=null;look();var a=screen(),slides=el('div','slides'),dots=el('div','dots');
[['GrofGram','Наш мессенджер. Чаты, группы и каналы.'],['Подарки и NFT','Дари, улучшай и продавай на маркете.'],['Кланы','Собирай своих: тег, герб и общий чат.']].forEach(function(x,i){add(slides,add(el('div'),logoImg(),el('h1',null,x[0]),el('p',null,x[1])));add(dots,el('i',i?'':'on'))});
slides.onscroll=function(){var n=Math.round(slides.scrollLeft/slides.clientWidth);Array.prototype.forEach.call(dots.children,function(d,i){d.className=i==n?'on':''})};
add(a,el('div','sp'),slides,dots,el('div','sp'),btn('Начать общение',phoneStep,'cta'))}
function keypad(input,max){var k=el('div','keys');[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],null,['0','+'],['del','']].forEach(function(x){if(!x){add(k,el('span'));return}
var b=el('button');if(x[0]=='del')add(b,icon('del'));else add(b,el('span',null,x[0]),el('small',null,x[1]));
b.onpointerdown=function(e){e.preventDefault()};
b.onclick=function(){var v=input.value;input.value=x[0]=='del'?v.slice(0,-1):(v+x[0]).slice(0,max);input.oninput()};add(k,b)});return k}
function digits(ph,max){var i=el('input');i.inputMode='none';i.autocomplete='off';i.placeholder=ph;return i}
var busy=false;
function once(fn){if(busy)return;busy=true;return fn().then(function(){busy=false},function(e){busy=false;throw e})}
function phoneStep(){var a=screen(),inp=digits('999 00000000',11);
function send(){var phone='+'+inp.value;if(inp.value.length<11)return alert('Введи номер целиком');return once(function(){return api('send_code',{phone:phone}).then(function(){codeStep(phone)})})}
inp.oninput=function(){inp.value=inp.value.replace(/\D/g,'').slice(0,11)};
var f=add(el('div','field focus'),el('label',null,'Номер телефона'),el('span',null,'+'),inp);
var next=ib('arrow',send,'next');
add(a,el('div','sp'),logoImg('s'),el('h2',null,'Номер телефона'),el('p',null,'Получи номер у нашего бота и введи его здесь.'),add(el('div','field'),el('span',null,'GrofGram'),el('span','mute','+999')),f,
btn('Открыть бота',function(){return api('bot').then(function(d){location.href=d.url})},'link'),el('div','sp'),next,keypad(inp,11))}
function codeStep(phone){var a=screen(),inp=digits('',6),cells=el('div','cells');for(var i=0;i<6;i++)add(cells,el('b'));add(cells,inp);inp.value='';var last='';
function paint(){for(var i=0;i<6;i++){var c=cells.children[i],ch=inp.value.charAt(i);if(c.textContent!=ch){c.textContent=ch;c.className=ch?'full':''}c.classList.toggle('cur',i==inp.value.length)}}
inp.oninput=function(){inp.value=inp.value.replace(/\D/g,'').slice(0,6);cells.classList.remove('bad');paint();
if(inp.value.length==6&&inp.value!=last){last=inp.value;Promise.resolve(once(function(){return api('login',{phone:phone,code:inp.value}).then(function(d){if(d.need_name)return nameStep(phone,inp.value);return enter(d)})})).catch(function(e){cells.classList.add('bad');alert(e.message);setTimeout(function(){inp.value='';last='';paint()},600)})}};
paint();add(a,el('div','sp'),logoImg('s'),el('h2',null,'Введи код'),el('p',null,'Код пришёл в Telegram-бот для номера '+phone),cells,
btn('Отправить ещё раз',function(){return api('send_code',{phone:phone}).then(function(){alert('Код отправлен')})},'link'),btn('Изменить номер',phoneStep,'link'),el('div','sp'),keypad(inp,6))}
function enter(d){T=d.token;localStorage.setItem('gg',T);return start()}
function nameStep(phone,code){var a=screen(),n=el('input');n.placeholder='';n.maxLength=40;
var go2=function(){if(!n.value.trim())return alert('Напиши своё имя');return once(function(){return api('login',{phone:phone,code:code,name:n.value}).then(enter)})};
add(a,el('div','sp'),logoImg('s'),el('h2',null,'Как тебя зовут?'),el('p',null,'Это имя увидят другие люди.'),add(el('div','field focus'),el('label',null,'Имя'),n),el('div','sp'),ib('arrow',go2,'next'),el('div','sp'));n.focus()}
function start(){return api('me').then(function(d){me=d;return api('deco')}).then(function(d){deco=d.deco;go('chats')})}
function chats(){var editing=false,old='';
var status=el('span','pill','соединение'),menu=el('div','menu');menu.hidden=true;status.hidden=true;
function mi(text,ic,fn){return add(btn(text,fn,''),icon(ic))}
add(menu,mi('Новая группа','group',function(){create('group')}),mi('Новый канал','horn',function(){create('channel')}),mi('Избранное','mark',saved));
var title=add(el('div','title'),add(el('div'),ava(me),el('span',null,'Чаты')),status);title.querySelector('.ava').classList.add('mini');
var edit=btn('Изм.',function(){editing=!editing;edit.textContent=editing?'Готово':'Изм.';old=''});
var left=add(el('div'),edit);var right=add(el('div','acts'),ib('pen',function(){menu.hidden=!menu.hidden}),ib('search',search));right.style.margin=0;
var list=el('div');add(app,add(el('div','top'),left,title,right),list,menu);nav();
function draw(d){var s=JSON.stringify(d)+editing;if(s==old)return;old=s;list.textContent='';
if(!d.chats.length)add(list,el('p','mute mid','Пока пусто'));
d.chats.forEach(function(c){var mine=c.last_user==me.id;var r=el('div','small mute mid');
if(editing)add(r,ib('pin',function(){return api('pin',{id:c.id}).then(function(){old=''})}));
else add(r,el('div',null,time(c.time)),c.unread?el('span','badge',c.unread):el('div',null,(c.pinned?'📌 ':'')+(mine?(c.other_read>=c.last_id?'✓✓':'✓'):'')));
if(editing)r.onclick=function(e){e.stopPropagation()};
c.uid=c.peer;add(list,row(c,c.title,c.last||'',function(){open(c)},r))})}
if(cache.chats)draw(cache.chats);
loop(function(v){return api('chats').then(function(d){status.hidden=true;cache.chats=d;if(v==view)draw(d)},function(e){status.hidden=false;throw e})})}
function saved(){return api('open_dm',{id:me.id}).then(function(r){open({id:r.id,type:'saved',title:'Избранное'})})}
function open(c){clear();hideNav();push();chat=c;last=0;var box=el('div');var status=[];
var top=add(el('div','top'),ib('back',function(){go('chats')}),(function(){var h=add(el('div','grow mid'),name(c.title,c.verified,c.peer,c.id),el('div','small mute',c.username?'@'+c.username:''));if(c.peer&&c.peer>1)h.onclick=function(){userView(c.peer)};return h})(),ib('pin',function(){return api('pin',{id:c.id}).then(function(){alert('Готово')})}));
var bar=el('div','send'),inp=field('Сообщение');var busy=false;
var sb=ib('send',function(){var t=inp.value.trim();if(!t||busy)return;busy=true;return api('send',{id:c.id,text:t}).then(function(){busy=false;inp.value='';return load(view)},function(e){busy=false;throw e})});
add(bar,inp,sb);bar.hidden=true;add(app,top,box,bar);
var chain=Promise.resolve();
function load(v){chain=chain.catch(function(){}).then(function(){return api('messages',{id:c.id,after:last})}).then(function(d){if(v!=view)return;bar.hidden=!d.can_write;
d.messages.forEach(function(m){var my=m.user_id==me.id;var e=el('div','msg'+(my?' my':''));if(!my&&c.type=='group'){var who=name(m.name,m.verified,m.user_id);who.onclick=function(){userView(m.user_id)};add(e,who)}add(e,el('div',null,m.text));var f=el('div','small mute',time(m.created));if(my){var k=el('span',null,' ✓');status.push({id:m.id,k:k});add(f,k)}add(e,f);add(box,e);last=m.id});
status.forEach(function(x){if(x.id<=d.other_read)x.k.textContent=' ✓✓'});if(d.messages.length)window.scrollTo(0,document.body.scrollHeight)});return chain}
loop(load)}
function search(){clear();push();var i=field('Имя или @юзернейм'),list=el('div'),n=0;i.oninput=function(){var my=++n;api('search',{q:i.value}).then(function(d){if(my!=n)return;list.textContent='';
d.users.forEach(function(u){u.uid=u.id;add(list,row(u,u.name,u.username?'@'+u.username:'',function(){return api('open_dm',{id:u.id}).then(function(r){open({id:r.id,type:'dm',title:u.name,username:u.username,verified:u.verified})})}))});
d.chats.forEach(function(c){add(list,row(c,c.title,(c.type=='channel'?'Канал':'Группа')+' @'+c.username,function(){return api('join',{id:c.id}).then(function(){open(c)})}))})}).catch(fail)};
add(app,add(el('div','top'),ib('back',function(){go('chats')}),el('h2',null,'Поиск'),el('div')),i,list);nav();i.focus()}
function create(type){clear();push();var t=field('Название'),u=field('Юзернейм (чтобы находили в поиске)');
add(app,ib('back',function(){go('chats')}),el('h1',null,type=='channel'?'Новый канал':'Новая группа'),t,u,btn('Создать',function(){return api('create',{type:type,title:t.value,username:u.value}).then(function(){go('chats')})},'main'));nav()}
var feedTab='all',tag='';
function donate(target,who,done){var m=modal(),p=el('div','pick mid'),own=field('Своя сумма');own.type='number';
function send(n){n=Number(n);if(!(n>0))return alert('Введи сумму');if(!confirm('Отправить '+n+' Stars — '+who+'?'))return;target.amount=n;return api('donate',target).then(function(){m.close();alert('Отправлено');return refresh().then(done)})}
[10,50,100,500].forEach(function(n){add(p,btn('\uE000 '+n,function(){return send(n)}))});
add(m.box,el('i','coin huge'),el('h2',null,'Донат для '+who),el('p','mute','У тебя '+me.rubies+' Stars'),p,own,btn('Отправить',function(){return send(own.value)},'main'))}
function comments(post,done){var m=modal(),list=el('div','clist'),t=field('Комментарий');t.maxLength=500;
function load(){return api('comments',{id:post.id}).then(function(d){list.textContent='';if(!d.comments.length)add(list,el('p','mute','Комментариев пока нет'));
d.comments.forEach(function(c){var who=name(c.name,c.verified,c.user_id);who.onclick=function(){m.close();userView(c.user_id)};
var give=add(btn('',function(){if(c.user_id==me.id)return alert('Тебе задонатили: '+c.stars+' Stars');donate({id:post.id,comment:c.id},c.name,load)},'don'),el('i','coin'),el('span',null,c.stars));
add(list,add(el('div','com'),framed(ava(c),c.user_id),add(el('div','grow'),who,el('div','ctext',c.text)),give))})})}
var send=ib('send',function(){var v=t.value.trim();if(!v)return;return api('comment',{id:post.id,text:v}).then(function(){t.value='';return load().then(done)})});
add(m.box,el('h2',null,'Комментарии'),list,add(el('div','compose'),t,send));load().catch(fail)}
function skeleton(){var b=el('div','box');['45%','30%','100%','75%'].forEach(function(w){var l=el('div','sk');l.style.width=w;add(b,l)});return b}
function feed(){var tabs=el('div','tabs'),list=el('div');[['all','Лента'],['sub','Подписки'],['tags','Теги']].forEach(function(x){add(tabs,btn(x[1],function(){feedTab=x[0];tag='';go('feed')},feedTab==x[0]?'on':''))});
var t=field('Что нового?','',true);var a=ava(me);a.classList.add('mini');
var pb=ib('send',function(){return api('post',{text:t.value}).then(function(){go('feed')})});
add(app,tabs,add(el('div','box compose'),a,t,pb),list);
if(feedTab=='tags'){var q=field('#тег',tag);q.onchange=function(){tag=q.value.replace('#','').trim().toLowerCase();load()};add(list,q)}
var posts=el('div');add(list,posts);nav();var v=view,key='feed'+feedTab+tag;
function load(){api('feed',{following:feedTab=='sub',tag:tag}).then(function(d){cache[key]=d;draw(d)}).catch(fail)}
function draw(d){if(v!=view)return;posts.textContent='';if(!d.posts.length)add(posts,el('p','mute mid','Постов пока нет'));
d.posts.forEach(function(p){var count=p.likes,on=p.liked,num=el('span',null,count);var like=btn('',function(){return api('like',{id:p.id}).then(function(){on=!on;count+=on?1:-1;num.textContent=count;like.className=on?'liked':''})},on?'liked':'');add(like,icon('heart'),num);
var acts=add(el('div','acts'),like,add(btn('',function(){comments(p,load)},''),icon('nchat'),el('span',null,p.comments)),add(btn('',function(){if(p.user_id==me.id)return alert('Тебе задонатили: '+p.stars+' Stars');donate({id:p.id},p.name,load)},'don'),el('i','coin'),el('span',null,p.stars)),p.user_id!=me.id?btn(p.following?'Отписаться':'Подписаться',function(){return api('follow',{id:p.user_id}).then(load)}):null);
var h=add(el('div','row'),framed(ava(p),p.user_id),add(el('div','grow'),name(p.name,p.verified,p.user_id),el('div','small mute',new Date(p.created).toLocaleString('ru'))));h.onclick=function(){userView(p.user_id)};add(posts,add(el('div','box'),h,el('p',null,p.text),acts))})}
if(cache[key])draw(cache[key]);else add(posts,skeleton(),skeleton(),skeleton());
load()}
function profile(){var pen=ib('pen',edit);var head=add(el('div','top'),el('div'),pen);
var copy=function(){if(me.username)navigator.clipboard.writeText('@'+me.username).then(function(){alert('Скопировано')})};
add(app,add(banner(el('div','head'+(prem()&&me.profile_bg?' bg-'+me.profile_bg:'')),prem()&&me.banner),head,framed(ava(me,true),me.id,true),add(el('div','mid'),name(me.name,me.verified,me.id),el('span','pill','в сети'))),
group(item('at','#1e88e5',me.username?'@'+me.username:'не задан','Имя пользователя',copy),item('info','#78858f',me.bio||'—','Описание'),item('hash','#7e4fd6',"ID: "+me.id,'Идентификатор'),item('user','#1c8a4b',me.phone,'Номер (виден только тебе)'),item('pin','#e08a00',me.place||'—','Место'),item('clock','#e0315a','На GrofGram с '+new Date(me.created).toLocaleDateString('ru',{day:'numeric',month:'short',year:'numeric'}))));var g=el('div');add(app,el('h2',null,'Мои подарки'),g);nav();var v=view;if(cache.gifts)giftGrid(g,cache.gifts,true);api('gifts').then(function(d){var same=JSON.stringify(cache.gifts)==JSON.stringify(d.gifts);cache.gifts=d.gifts;if(v==view&&!same)giftGrid(g,d.gifts,true)}).catch(fail)}
function edit(){clear();push();var n=field('Имя',me.name),u=field('юзернейм',me.username),b=field('Пара слов о себе',me.bio,true),p=field('Город или страна',me.place),f=el('input'),avatar=me.avatar;f.type='file';f.accept='image/*';f.hidden=true;
var pic=el('div','mid'),img0=ava(me,true);img0.onclick=function(){f.click()};
f.onchange=function(){var file=f.files[0];if(file.type=='image/gif'){if(!prem())return alert('Живая аватарка только в Premium');if(file.size>140000)return alert('Гифка должна быть меньше 140 КБ');var rd=new FileReader();rd.onload=function(){avatar=rd.result;var i=el('img','ava big');i.src=avatar;i.onclick=img0.onclick;img0.replaceWith(i);img0=i};rd.readAsDataURL(file);return}var img=new Image();img.onload=function(){var c=document.createElement('canvas');c.width=c.height=160;var s=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);avatar=c.toDataURL('image/jpeg',0.75);var i=el('img','ava big');i.src=avatar;i.onclick=img0.onclick;img0.replaceWith(i);img0=i};img.src=URL.createObjectURL(f.files[0])};
add(pic,img0,btn('Сменить фото',function(){f.click()}),f);
function lab(t,i){return add(el('label',null,t),i)}
var head=add(el('div','top'),ib('back',function(){go('profile')}),el('h2',null,'Редактировать'),el('div'));
add(app,head,pic,el('h2',null,'Профиль'),add(el('div','form'),lab('Имя',n),lab('Юзернейм',u),lab('Описание',b),lab('Место',p)),
add(el('div','two'),btn('✕ Отмена',function(){go('profile')},'gray'),btn('✓ Сохранить',function(){return api('profile',{name:n.value,username:u.value,bio:b.value,place:p.value,avatar:avatar}).then(function(){return api('me')}).then(function(d){me=d;go('profile')})},'green')));nav()}
function prem(){return me.premium_until>Date.now()}
function modal(){var s=el('div','shade'),m=el('div','modal');var close=function(){s.remove()};var x=btn('✕',close,'round x');x.setAttribute('data-back','1');add(m,x);add(s,m);s.onclick=function(e){if(e.target==s)close()};add(app,s);return {box:m,close:close}}
function picture(src,cls){var i=el('img',cls);i.src=src;return i}
function src(g){return g.variant_id?'/v/'+g.variant_id:'/nft/'+(g.nft_id||g.id)}
function paint(e,g){if(g.variant_id)e.style.background='radial-gradient(circle at 50% 40%,'+g.color1+','+g.color2+')'}
function tile3(g,label,fn){var t=el('div','gift');paint(t,g);add(t,picture(src(g)),el('div','price',label));if(g.variant_id)add(t,el('div','ribbon'+(g.sale_price?' sale':''),g.sale_price?'ПРОДАЖА':'#'+g.serial));t.onclick=fn;return t}
function head(title,back,right){return add(el('div','top'),ib('back',back),el('h2',null,title),right||el('div'))}
function refresh(){return Promise.all([api('me'),api('deco')]).then(function(d){me=d[0];deco=d[1].deco})}
function giftGrid(box,list,own){box.textContent='';if(!list.length){add(box,el('p','mute','Пока нет подарков'));return}var g=el('div','g3');add(box,g);
list.forEach(function(x){add(g,tile3(x,x.sale_price?x.sale_price+' \uE000':(x.kind=='frame'?'Рамка':'#'+x.serial),function(){giftInfo(x,own)}))})}
function giftInfo(x,own){var m=modal(),st=el('div','stage');paint(st,x);add(st,picture(src(x),'pic'));add(m.box,st,el('h2',null,x.title),el('div','mute',(x.variant?x.variant+' · ':'')+'#'+x.serial+' из '+x.supply));
if(!own)return;
function done(){m.close();return refresh().then(function(){go('profile')})}
if(x.kind=='frame'){add(m.box,btn(me.frame==x.nft_id?'Снять рамку':'Надеть рамку',function(){return api('wear',{id:me.frame==x.nft_id?0:x.nft_id}).then(done)},'main green'));return}
if(!x.variant_id){if(x.can)add(m.box,btn('Улучшить за '+x.upgrade_price+' \uE000',function(){return api('upgrade',{id:x.id}).then(function(){return api('gifts')}).then(function(d){m.close();return refresh().then(function(){var n=d.gifts.filter(function(y){return y.id==x.id})[0];go('profile');setTimeout(function(){giftInfo(n,true)},700)})})},'main green'));else add(m.box,el('p','mute','Улучшения пока не добавлены'));return}
if(x.sale_price)add(m.box,btn('Снять с продажи ('+x.sale_price+' \uE000)',function(){return api('sell',{id:x.id,price:0}).then(done)},'main gray'));
else{var p=field('Цена, минимум '+x.min_price+' Stars');p.type='number';add(m.box,p,btn('Выставить на маркет',function(){return api('sell',{id:x.id,price:Number(p.value)||-1}).then(done)},'main green'))}}
function pickUser(done){var m=modal(),i=field('Имя или @юзернейм'),list=el('div'),n=0;add(m.box,el('h2',null,'Кому подарить?'),i,list);i.oninput=function(){var k=++n;api('search',{q:i.value}).then(function(d){if(k!=n)return;list.textContent='';d.users.filter(function(u){return u.id!=me.id&&u.id>1}).forEach(function(u){u.uid=u.id;add(list,row(u,u.name,u.username?'@'+u.username:'',function(){m.close();return done(u)}))})}).catch(fail)};i.focus()}
var shopTab='gift';
function shop(){clear();push();var v=view,box=el('div'),bal=btn('\uE000 '+me.rubies,function(){},'ruby');
var top=add(el('div','top'),ib('back',function(){go('settings')}),el('h2',null,'Магазин'),btn('Пополнить',function(){return api('topup').then(function(d){location.href=d.url})}),bal);
var tabs=el('div','tabs');[['gift','Подарки'],['frame','Рамки']].forEach(function(t){add(tabs,btn(t[1],function(){shopTab=t[0];shop()},shopTab==t[0]?'on':''))});add(app,top,tabs,box);nav();
api('shop').then(function(d){if(v!=view)return;me.rubies=d.rubies;put(bal,'\uE000 '+d.rubies);var list=d.nfts.filter(function(n){return n.kind==shopTab});if(!list.length)add(box,el('p','mute mid','Пока пусто'));var g=el('div','g3');add(box,g);
list.forEach(function(n){var left=n.supply-n.sold;var t=tile3({id:n.id},left?'\uE000 '+n.price:'Разошёлся',function(){if(left)shopItem(n)});if(!left)t.className+=' off';add(g,t)})}).catch(fail)}
function shopItem(n){var m=modal(),lack=n.price-me.rubies;add(m.box,picture('/nft/'+n.id,'pic'),el('h1',null,n.title),el('div','price','\uE000 '+n.price),el('p','mute small','Осталось '+(n.supply-n.sold)+' из '+n.supply));
function ok(){m.close();alert('Готово 🎁');return refresh().then(shop)}
var a=btn('Подарить человеку',function(){pickUser(function(u){if(confirm('Подарить «'+n.title+'» — '+u.name+' за '+n.price+' Stars?'))return api('buy',{id:n.id,to:u.id}).then(ok)})},'main green');
var b=btn(n.kind=='frame'?'Купить себе':'Подарить себе',function(){return api('buy',{id:n.id}).then(ok)},'main gray');
add(m.box,a,b);if(lack>0){a.disabled=b.disabled=true;a.className+=' off';b.className+=' off';add(m.box,el('p','mute','Не хватает '+lack+' Stars'))}}
function market(){clear();push();var v=view,box=el('div'),bal=btn('\uE000 '+me.rubies,function(){},'ruby');add(app,head('Маркет',function(){go('settings')},bal),box);nav();
api('market').then(function(d){if(v!=view)return;me.rubies=d.rubies;put(bal,'\uE000 '+d.rubies);if(!d.gifts.length){add(box,el('p','mute mid','На маркете пока пусто. Улучши подарок в профиле и выставь его.'));return}var g=el('div','g3');add(box,g);
d.gifts.forEach(function(x){add(g,tile3(x,'\uE000 '+x.sale_price,function(){var m=modal(),st=el('div','stage');paint(st,x);add(st,picture(src(x),'pic'));add(m.box,st,el('h2',null,x.title),el('div','mute',x.variant+' · #'+x.serial+' · продаёт '+x.owner));
if(x.user_id==me.id)add(m.box,btn('Снять с продажи',function(){return api('sell',{id:x.id,price:0}).then(function(){m.close();market()})},'main gray'));
else add(m.box,btn('Купить за '+x.sale_price+' \uE000',function(){if(confirm('Купить за '+x.sale_price+' Stars?'))return api('mbuy',{id:x.id,price:x.sale_price}).then(function(){m.close();alert('Твоё 🎉');market()})},'main green'))}))})}).catch(fail)}
function userView(id){if(id==me.id)return go('profile');clear();push();var v=view;add(app,ib('back',function(){go('chats')}));
api('user',{id:id}).then(function(d){if(v!=view)return;var u=d.user;var g=el('div');
add(app,add(banner(el('div','head'+(u.profile_bg?' bg-'+u.profile_bg:'')),u.banner),framed(ava(u,true),u.id,true),add(el('div','mid'),name(u.name,u.verified,u.id),el('span','pill',u.online?'в сети':(u.seen?'был(а) '+new Date(u.seen).toLocaleString('ru'):'не в сети')))),
group(item('at','#1e88e5',u.username?'@'+u.username:'не задан','Имя пользователя'),item('info','#78858f',u.bio||'—','Описание')),
btn('Написать',function(){return api('open_dm',{id:u.id}).then(function(r){open({id:r.id,type:'dm',title:u.name,username:u.username,verified:u.verified,peer:u.id})})},'main'),el('h2',null,'Подарки'),g);giftGrid(g,d.gifts,false)}).catch(fail)}
var EMB=['👑','💀','⚡','🔥','🐺','🛡'],COL=['#8e44ec','#e5484d','#2b7fff','#1c8a4b','#f59300'];
function clans(){clear();push();var v=view,box=el('div');add(app,head('Кланы',function(){go('settings')}),box);nav();
function line(c,list){var s=el('div','shield',c.emblem);s.style.borderColor=c.color;s.style.width='52px';s.style.height='58px';s.style.fontSize='22px';s.style.margin='0';
var r=add(el('div','item'),s,add(el('div','grow'),el('b',null,c.name+' ['+c.tag+']'),el('div','small mute',c.members+' / 200 участников')),me.clan_id?null:btn('Вступить',function(){return api('clan_join',{id:c.id}).then(refresh).then(clans)}));add(list,r)}
api('clans').then(function(d){if(v!=view)return;
if(d.mine){var c=d.mine,s=el('div','shield',c.emblem);s.style.borderColor=c.color;add(box,add(el('div','box mid'),s,el('h2',null,c.name+' ['+c.tag+']'),el('div','mute',c.members+' / 200'),btn('Чат клана',function(){open({id:c.chat_id,type:'group',title:'Клан '+c.name})},'main green'),c.owner==me.id?null:btn('Выйти из клана',function(){if(confirm('Выйти из клана?'))return api('clan_leave').then(refresh).then(clans)},'main gray')))}
else{var em=el('div');[['👑','#8e44ec'],['💀','#e5484d'],['⚡','#2b7fff']].forEach(function(x){var s=el('div','shield',x[0]);s.style.borderColor=x[1];add(em,s)});add(box,add(el('div','box mid'),em,el('h2',null,'Создай свой клан'),el('p','mute','Тег и герб у ника, до 200 участников, свой чат и место в рейтинге.'),btn('Создать за 2 000 \uE000',clanNew,'main green')))}
var q=field('Найти клан'),list=el('div','group');add(box,el('h2',null,'Рейтинг кланов'),q,list);
function fill(top){list.textContent='';if(!top.length)add(list,el('div','item mute','Кланов пока нет'));top.forEach(function(c){line(c,list)})}fill(d.top);
q.oninput=function(){api('clans',{q:q.value}).then(function(r){fill(r.top)}).catch(fail)}}).catch(fail)}
function clanNew(){var m=modal(),n=field('Название клана'),t=field('Тег (2-5 букв)'),emblem=EMB[0],color=COL[0];t.maxLength=5;
function pick(list,set,paintIt){var p=el('div','pick');list.forEach(function(x,i){var b=btn(paintIt?' ':x,function(){set(x);p.querySelectorAll('button').forEach(function(y){y.className=''});b.className='on'},i?'':'on');if(paintIt)b.style.background=x;add(p,b)});return p}
add(m.box,el('h2',null,'Новый клан'),n,t,pick(EMB,function(x){emblem=x}),pick(COL,function(x){color=x},true),btn('Создать за 2 000 \uE000',function(){return api('clan_create',{name:n.value,tag:t.value,emblem:emblem,color:color}).then(function(){m.close();return refresh().then(clans)})},'main green'))}
function banner(e,img){if(img){e.style.background='linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.65)),url("'+img+'") center/cover';e.className+=' photo'}return e}
function saved_(k){try{return localStorage.getItem('gg_'+k)||''}catch(e){return ''}}
function keep(k,v){try{if(v)localStorage.setItem('gg_'+k,v);else localStorage.removeItem('gg_'+k);return true}catch(e){alert('Не хватает места в памяти телефона');return false}}
var BUBBLE={'':'','violet':'#6d3ae0','green':'#1c8a4b','red':'#b8323a','orange':'#b96a00','pink':'#b83b7a'};
var ACCENT={'':'','violet':'#7c4dff','green':'#1c8a4b','red':'#d33c45','orange':'#d98200','pink':'#d6488c'};
var APPF={'':'Rubik,Roboto,sans-serif',mine:'"Press Start 2P",monospace',pixel:'"Pixelify Sans",sans-serif',round:'Comfortaa,sans-serif',script:'Lobster,cursive',hand:'Caveat,cursive',bold:'"Russo One",sans-serif',space:'Unbounded,sans-serif'};
var FNAMES=[['','Обычный'],['mine','Майнкрафт'],['pixel','Пиксели'],['round','Круглый'],['script','Лобстер'],['hand','От руки'],['bold','Жирный'],['space','Космос']];
// оформление только для этого телефона: фон, шрифт и цвета
function look(){var on=me&&prem(),w=document.getElementById('wall');if(!w){w=el('div');w.id='wall';document.body.insertBefore(w,document.body.firstChild)}
var img=on?saved_('wall'):'';w.style.backgroundImage=img?'linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.6)),url("'+img+'")':'';
var f=on?saved_('font'):'';document.body.style.fontFamily=APPF[f]||APPF[''];document.body.className=f?'appf-'+f:'';
var st=document.documentElement.style,b=on&&BUBBLE[saved_('bubble')],c=on&&ACCENT[saved_('accent')];st.setProperty('--bubble',b||'#1a5fd0');st.setProperty('--accent',c||'#1a73e8')}
function pickPhoto(side,max,done){var i=el('input');i.type='file';i.accept='image/*';
i.onchange=function(){if(!i.files[0])return;var img=new Image();img.onload=function(){var k=Math.min(1,side/Math.max(img.width,img.height)),c=document.createElement('canvas'),data='',q=.85;
for(var n=0;n<12;n++){c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);data=c.toDataURL('image/jpeg',q);if(data.length<=max)break;if(q>.55)q-=.1;else k*=.8}
Promise.resolve(done(data)).catch(fail)};img.onerror=function(){alert('Это не похоже на фото')};img.src=URL.createObjectURL(i.files[0])};i.click()}
function style(body){return api('style',body).then(refresh).then(function(){alert('Готово')})}
function choose(title,list,now,done,cls){var m=modal(),p=el('div','pick mid');add(m.box,el('h2',null,title),p);list.forEach(function(x){add(p,btn(x[1],function(){m.close();return done(x[0])},(cls?cls+x[0]:'')+(now==x[0]?' on':'')))})}
var COLORS=[['','Обычный'],['gold','Золото'],['rainbow','Перелив'],['pink','Розовый'],['blue','Синий'],['green','Зелёный'],['red','Красный'],['violet','Фиолет']];
var LOCAL=[['','Обычный'],['violet','Фиолетовый'],['green','Зелёный'],['red','Красный'],['orange','Оранжевый'],['pink','Розовый']];
var EMOS=['','🔥','👑','💀','⚡','❤️','😎','🐺','🎮','🚀','💜','🍀'].map(function(x){return [x,x||'Нет']});
function photo(title,has,pick,clear){var m=modal();add(m.box,el('h2',null,title),btn('Выбрать фото',function(){m.close();pick()},'main'),has?btn('Убрать фото',function(){m.close();return clear()},'main gray'):null)}
function premium(){clear();push();add(app,ib('back',function(){go('settings')}));
var active=prem();add(app,add(el('div','hero'),el('b','s'),el('h1',null,'GrofGram Premium'),el('p',null,active?'Активен до '+new Date(me.premium_until).toLocaleDateString('ru'):'Сделай GrofGram своим'),el('div','price','500 \uE000 / 30 дней')));
function need(fn){return function(){if(!prem())return alert('Сначала оформи Premium');return fn()}}
function local(k,title,list,cls){return need(function(){choose(title,list,saved_(k),function(v){keep(k,v);look();premium()},cls)})}
function server(key,title,list,cls){return need(function(){choose(title,list,me[key]||'',function(v){var body={};body[key]=v;return style(body).then(premium)},cls)})}
add(app,el('h2',null,'Фон и шрифты'),group(
item('image','#8a55e8','Фото на фоне приложения','Своя картинка за чатами и лентой',need(function(){photo('Фон приложения',saved_('wall'),function(){pickPhoto(1280,700000,function(d){if(keep('wall',d)){look();alert('Фон поставлен')}})},function(){keep('wall','');look()})})),
item('image','#e0457b','Фото в профиле','Видно всем, кто открыл профиль',need(function(){photo('Фото в профиле',me.banner,function(){pickPhoto(720,90000,function(d){return style({banner:d}).then(premium)})},function(){return style({banner:''}).then(premium)})})),
item('pen','#17a89a','Шрифт приложения','Майнкрафт, пиксели и другие',local('font','Шрифт приложения',FNAMES,'f-')),
item('pen','#2f7de1','Шрифт имени','Его увидят все',server('name_font','Шрифт имени',FNAMES,'f-'))),
el('h2',null,'Имя и профиль'),group(
item('heart','#8a55e8','Значок Premium','Рядом с именем везде'),
item('heart','#f59300','Эмодзи-статус','Значок возле имени',server('emoji','Эмодзи-статус',EMOS)),
item('pen','#e0457b','Цвет имени','8 вариантов и перелив',server('name_color','Цвет имени',COLORS,'n-')),
item('image','#8a55e8','Цвет профиля','Градиент вместо фото',server('profile_bg','Цвет профиля',COLORS,'bg-')),
item('user','#17a89a','Живая аватарка','Гифка до 140 КБ',need(edit))),
el('h2',null,'Чаты'),group(
item('send','#2f7de1','Цвет твоих сообщений','Свой цвет пузырей',local('bubble','Цвет сообщений',LOCAL)),
item('mark','#a24bd0','Цвет кнопок','Цвет всего приложения',local('accent','Цвет кнопок',LOCAL))),
el('h2',null,'Приватность'),group(
item('lock','#0a84ff','Невидимка','Не видно, что ты в сети',need(function(){return style({invisible:!me.invisible}).then(premium)}),me.invisible&&active?'Вкл':'Выкл'),
item('clock','#2f7de1','Время захода других','Видно в профиле человека'),
item('search','#2aa85a','Кто смотрел профиль','Кто открывал твою страницу',need(function(){return api('viewers').then(function(d){var m=modal();add(m.box,el('h2',null,'Смотрели профиль'));if(!d.users.length)add(m.box,el('p','mute','Пока никто'));d.users.forEach(function(u){u.uid=u.id;add(m.box,row(u,u.name,u.username?'@'+u.username:'',function(){m.close();userView(u.id)}))})})})),
item('lock','#e09a1b','Кто может писать','',need(function(){return style({pm_premium:!me.pm_premium}).then(premium)}),me.pm_premium&&active?'Только Premium':'Все')),
el('h2',null,'Больше места'),group(item('horn','#2f7de1','5 каналов и 5 групп','Вместо 2'),item('send','#2aa85a','20 постов в день по 3000 знаков','Вместо 5 по 1000'),item('info','#78858f','Описание до 300 знаков','Вместо 140')),
btn((active?'Продлить':'Оформить')+' за 500 \uE000',function(){if(confirm('Списать 500 Stars за 30 дней?'))return api('premium').then(refresh).then(function(){look();premium()})},'main green'));nav()}
function settings(){var q=field('Поиск');var box=el('div');
var who=add(el('div','item'),ava(me),add(el('div','grow'),name(me.name,me.verified,me.id),el('div','small mute',me.username?'@'+me.username:'')));who.onclick=function(){go('profile')};
function out(){return api('logout').then(function(){T='';localStorage.removeItem('gg');cache={};login()})}
add(box,group(item('bell','#e53935','Уведомления','',soon),item('mark','#a24bd0','Магазин','',shop),item('hash','#0a84ff','Маркет','',market),item('group','#5e5bd6','Кланы','',clans),item('heart','#e09a1b','GrofGram Premium','',premium),item('heart','#c62848','Stars','',shop,String(me.rubies))),
group(item('lock','#0a84ff','Конфиденциальность','',soon),item('devices','#f59300','Выйти со всех устройств','',function(){return api('logout_all').then(function(){T='';localStorage.removeItem('gg');cache={};login()})}),item('info','#0a84ff','Поддержка','',function(){go('chats')})),
group(item('out','#b3261e','Выйти','',out)));
q.oninput=function(){var s=q.value.toLowerCase();box.querySelectorAll('.item').forEach(function(x){x.hidden=x.textContent.toLowerCase().indexOf(s)<0})};
add(app,el('h1',null,'Настройки'),q,group(who),box);nav()}
if(T)start().catch(fail);else login();
`;

const page = (title, script) => new Response('<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000"><meta name="color-scheme" content="dark"><link rel="icon" href="' + LOGO + '"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&family=Press+Start+2P&family=Pixelify+Sans&family=Comfortaa&family=Lobster&family=Caveat&family=Russo+One&family=Unbounded&display=swap"><title>' + title + '</title><style>' + CSS + '</style></head><body><div id="app"></div><script>var LOGO="' + LOGO + '";' + script + '</script></body></html>', { headers: { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (req.method === "GET" && url.pathname === "/status") {
        const lines = await status(env, url.origin).catch(e => ["❌ Ошибка: " + String(e.message).split(botToken(env) || " ").join("***")]);
        return new Response(lines.join("\n\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
      }
      if (req.method === "GET" && url.pathname === "/") {
        // бот подключается сам при первом открытии приложения
        if (!hooked && env.BOT_TOKEN) await hook(env, url.origin).catch(() => {});
        return page("GrofGram", APP);
      }
      const img = req.method === "GET" && url.pathname.match(/^\/(nft|v)\/(\d+)$/);
      if (img) {
        const n = await one(env, "SELECT image FROM " + (img[1] === "v" ? "variants" : "nfts") + " WHERE id=?", Number(img[2])).catch(() => null);
        if (!n) return new Response("Not found", { status: 404 });
        const [head, data] = n.image.split(",");
        return new Response(Uint8Array.from(atob(data), c => c.charCodeAt(0)), { headers: { "content-type": head.slice(5).split(";")[0], "cache-control": "public,max-age=86400", "x-content-type-options": "nosniff" } });
      }
      if (req.method !== "POST") return new Response("Not found", { status: 404 });
      if (!env.DB) throw new Err("Не подключена база D1 с именем DB", 500);
      if (!env.BOT_TOKEN) throw new Err("Не задан BOT_TOKEN", 500);
      if (!ready) { await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
        for (const s of UPGRADE) await run(env, s).catch(e => { if (!String(e.message).includes("duplicate column")) throw e; });
        await run(env, "UPDATE users SET avatar=? WHERE id=1 AND avatar!=?", LOGO, LOGO);
        ready = true; }
      if (url.pathname === "/tg") {
        if (req.headers.get("x-telegram-bot-api-secret-token") !== await sha("hook" + botToken(env))) return new Response("no", { status: 403 });
        await bot(env, await req.json());
        return new Response("ok");
      }
      if (url.pathname.startsWith("/api/")) {
        const body = await req.json().catch(() => ({}));
        const res = json(await api(env, url.pathname.slice(5), body || {}, req));
        if (url.pathname.startsWith("/api/admin/")) res.headers.set("access-control-allow-origin", "*");
        return res;
      }
      return new Response("Not found", { status: 404 });
    } catch (e) {
      const m = String(e.message);
      if (m.includes("no_rubies")) e = new Err("Не хватает Stars");
      else if (m.includes("UNIQUE") && m.includes("clans")) e = new Err("Такое название или тег заняты");
      if (!(e instanceof Err)) console.log(e.stack);
      const res = json({ error: e instanceof Err ? e.message : "Ошибка сервера" }, e.status || 500);
      if (url.pathname.startsWith("/api/admin/")) res.headers.set("access-control-allow-origin", "*");
      return res;
    }
  }
};
