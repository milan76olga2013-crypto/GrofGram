// GrofGram: мессенджер + Telegram-бот + админка в одном Cloudflare Worker
// Нужно в настройках воркера: D1 binding DB, секреты BOT_TOKEN и ADMIN_PASSWORD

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
  "CREATE TABLE IF NOT EXISTS payments(charge TEXT PRIMARY KEY,user_id INTEGER,stars INTEGER,rubies INTEGER,created INTEGER)",
  "CREATE TRIGGER IF NOT EXISTS t_pay AFTER INSERT ON payments BEGIN UPDATE users SET rubies=rubies+NEW.rubies WHERE id=NEW.user_id; END",
  "INSERT OR IGNORE INTO users(id,name,username,bio,verified,created) VALUES(1,'GrofGram','grofgram','Официальный аккаунт',1,0)"
];
let ready = false;
let hooked = false;

// новые колонки и триггеры: деньги списываются одной операцией вместе с покупкой
const COLS = { users: ["rubies INTEGER DEFAULT 0", "frozen INTEGER DEFAULT 0", "premium_until INTEGER DEFAULT 0", "name_color TEXT DEFAULT ''", "profile_bg TEXT DEFAULT ''", "frame INTEGER DEFAULT 0", "pm_premium INTEGER DEFAULT 0", "clan_id INTEGER DEFAULT 0"],
  nfts: ["kind TEXT DEFAULT 'gift'", "upgrade_price INTEGER DEFAULT 25", "min_price INTEGER DEFAULT 100"],
  items: ["variant_id INTEGER DEFAULT 0", "sale_price INTEGER DEFAULT 0", "from_id INTEGER DEFAULT 0"] };
const UPGRADE = [
  ...Object.entries(COLS).flatMap(([t, cols]) => cols.map(c => "ALTER TABLE " + t + " ADD COLUMN " + c)),
  "DROP TRIGGER IF EXISTS t_buy",
  "CREATE TRIGGER IF NOT EXISTS t_money BEFORE UPDATE OF rubies ON users WHEN NEW.rubies<0 BEGIN SELECT RAISE(ABORT,'no_rubies'); END",
  "CREATE TRIGGER IF NOT EXISTS t_gift AFTER INSERT ON items BEGIN UPDATE users SET rubies=rubies-(SELECT price FROM nfts WHERE id=NEW.nft_id) WHERE id=CASE WHEN NEW.from_id>0 THEN NEW.from_id ELSE NEW.user_id END; UPDATE nfts SET sold=sold+1 WHERE id=NEW.nft_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_upgrade AFTER UPDATE OF variant_id ON items WHEN OLD.variant_id=0 AND NEW.variant_id>0 BEGIN UPDATE users SET rubies=rubies-(SELECT upgrade_price FROM nfts WHERE id=NEW.nft_id) WHERE id=NEW.user_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_market AFTER UPDATE OF user_id ON items WHEN OLD.sale_price>0 AND OLD.user_id!=NEW.user_id BEGIN UPDATE users SET rubies=rubies-OLD.sale_price WHERE id=NEW.user_id; UPDATE users SET rubies=rubies+OLD.sale_price WHERE id=OLD.user_id; UPDATE users SET frame=0 WHERE id=OLD.user_id AND frame=OLD.nft_id; END",
  "CREATE TRIGGER IF NOT EXISTS t_clan AFTER INSERT ON clans BEGIN UPDATE users SET rubies=rubies-2000, clan_id=NEW.id WHERE id=NEW.owner; INSERT INTO chats(type,title,owner,dm_key,created) VALUES('group','Клан '||NEW.name,NEW.owner,'clan'||NEW.id,NEW.created); INSERT INTO members(chat_id,user_id) SELECT id,NEW.owner FROM chats WHERE dm_key='clan'||NEW.id; UPDATE clans SET chat_id=(SELECT id FROM chats WHERE dm_key='clan'||NEW.id) WHERE id=NEW.id; END"
];
const PREMIUM_PRICE = 500, CLAN_PRICE = 2000, MONTH = 30 * 864e5;
const isPremium = u => u.premium_until > now();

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
const KEYBOARD = { keyboard: [[{ text: "📱 Получить номер" }], [{ text: "⭐ Купить рубины" }]], resize_keyboard: true };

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

const welcome = (env, chat) => tg(env, "sendMessage", { chat_id: chat, text: "Привет! Это бот GrofGram.\nЗдесь ты получаешь номер и коды для входа.", reply_markup: KEYBOARD });
const buyMenu = (env, chat) => tg(env, "sendMessage", { chat_id: chat, text: "Выбери, сколько рубинов купить:", reply_markup: { inline_keyboard: PACKS.map(n => [{ text: n * RUBIES_PER_STAR + " 💎 — " + n + " ⭐", callback_data: "buy:" + n }]) } });

async function bot(env, update) {
  // подтверждение оплаты перед списанием звёзд
  const pq = update.pre_checkout_query;
  if (pq) {
    const stars = packOf(pq.invoice_payload);
    const ok = !!stars && pq.currency === "XTR" && pq.total_amount === stars && !!await buyer(env, pq.from.id);
    await tg(env, "answerPreCheckoutQuery", { pre_checkout_query_id: pq.id, ok, ...(ok ? {} : { error_message: "Счёт не подходит. Сначала зарегистрируйся и создай новый." }) });
    return;
  }

  const cq = update.callback_query;
  if (cq) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id });
    const chat = cq.from.id;
    const sub = await subscribed(env, chat);
    if (!sub) return askSub(env, chat, sub);
    if (cq.data === "check") return welcome(env, chat);
    const stars = packOf("stars:" + String(cq.data).split(":")[1]);
    if (!String(cq.data).startsWith("buy:") || !stars) return;
    if (!await buyer(env, chat)) return tg(env, "sendMessage", { chat_id: chat, text: "Сначала зарегистрируйся в GrofGram, потом покупай рубины." });
    const title = stars * RUBIES_PER_STAR + " рубинов";
    return tg(env, "sendInvoice", { chat_id: chat, title, description: title + " для GrofGram", payload: "stars:" + stars, currency: "XTR", prices: [{ label: title, amount: stars }] });
  }

  const m = update.message;
  if (!m || m.chat.type !== "private") return;

  const pay = m.successful_payment;
  if (pay) {
    const u = await one(env, "SELECT id FROM users WHERE tg_id=?", m.from.id);
    const stars = packOf(pay.invoice_payload);
    if (!u || !stars || pay.currency !== "XTR") return;
    // повторное уведомление с тем же charge не начислит второй раз
    await run(env, "INSERT OR IGNORE INTO payments(charge,user_id,stars,rubies,created) VALUES(?,?,?,?,?)", pay.telegram_payment_charge_id, u.id, stars, stars * RUBIES_PER_STAR, now());
    const b = await one(env, "SELECT rubies FROM users WHERE id=?", u.id);
    return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Спасибо! Начислено " + stars * RUBIES_PER_STAR + " 💎\nБаланс: " + b.rubies, reply_markup: KEYBOARD });
  }

  const text = m.text || "";
  if (text === "/paysupport") return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Проблема с оплатой? Напиши админу через канал " + CHANNEL + " и укажи дату и сумму покупки." });
  if (text === "/terms") return tg(env, "sendMessage", { chat_id: m.chat.id, text: "Рубины — внутренняя валюта GrofGram. Их нельзя вывести в деньги или звёзды. Начисляются сразу после оплаты. Вопросы по оплате: /paysupport" });

  const sub = await subscribed(env, m.from.id);
  if (!sub) return askSub(env, m.chat.id, sub);

  if (text === "/start buy" || text === "/buy" || text.includes("Купить рубины")) return buyMenu(env, m.chat.id);
  if (text.startsWith("/start")) return welcome(env, m.chat.id);
  if (text.includes("номер") || text === "/number") {
    const phone = await getNumber(env, m.from.id);
    return tg(env, "sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: "Ваш номер: <code>" + phone + "</code>", reply_markup: KEYBOARD });
  }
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

const pub = u => ({ id: u.id, name: u.name, username: u.username, bio: u.bio, place: u.place, avatar: u.avatar, verified: u.verified, created: u.created, online: now() - u.seen < 60000 });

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

  if (path.startsWith("admin/")) return admin(env, path.slice(6), b, req, ip);

  const auth = await sha((req.headers.get("authorization") || "").slice(7));
  const me = await one(env, "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.exp>?", auth, now());
  if (!me || me.banned) throw new Err("Войди заново", 401);
  if (now() - me.seen > 30000) await run(env, "UPDATE users SET seen=? WHERE id=?", now(), me.id);
  const id = Number(b.id) || 0;
  if (me.frozen && ["send", "post", "create", "join", "open_dm", "profile", "like", "follow", "buy", "upgrade", "sell", "mbuy", "wear", "clan_create", "clan_join", "clan_leave", "premium", "style"].includes(path)) throw new Err("Аккаунт заморожен", 403);

  switch (path) {
    case "me": return { ...pub(me), online: true, phone: me.phone, rubies: me.rubies, frozen: me.frozen, premium_until: me.premium_until, name_color: me.name_color, profile_bg: me.profile_bg, frame: me.frame, pm_premium: me.pm_premium, clan_id: me.clan_id };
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
      await run(env, "UPDATE users SET name=?,username=?,bio=?,place=?,avatar=? WHERE id=?", name, username, str(b.bio, 140), str(b.place, 50), avatar, me.id);
      return { ok: true };
    }
    case "feed": {
      const tag = str(b.tag, 30).replace(/[%_#]/g, "");
      return { posts: await all(env, "SELECT p.id,p.text,p.created,p.user_id,u.name,u.avatar,u.verified,(SELECT COUNT(*) FROM likes WHERE post_id=p.id) likes,EXISTS(SELECT 1 FROM likes WHERE post_id=p.id AND user_id=?1) liked,EXISTS(SELECT 1 FROM follows WHERE user_id=?1 AND target=p.user_id) following FROM posts p JOIN users u ON u.id=p.user_id WHERE u.banned=0 AND (?2=0 OR p.user_id IN (SELECT target FROM follows WHERE user_id=?1)) AND (?3='' OR p.text LIKE '%#'||?3||'%') ORDER BY p.id DESC LIMIT 50", me.id, b.following ? 1 : 0, tag) };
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
      const text = str(b.text, 1000);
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
    case "deco": {
      const rows = await all(env, "SELECT u.id,u.premium_until,u.name_color,u.frame,c.tag,c.emblem,c.color FROM users u LEFT JOIN clans c ON c.id=u.clan_id WHERE u.premium_until>? OR u.frame>0 OR u.clan_id>0 LIMIT 2000", now());
      const d = {};
      for (const r of rows) d[r.id] = { star: r.premium_until > now(), name: r.premium_until > now() ? r.name_color : "", frame: r.frame, tag: r.tag, emblem: r.emblem, color: r.color };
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
      if (!(price >= it.min_price && price <= 1000000000)) throw new Err("Минимальная цена: " + it.min_price + " 💎");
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
      const ok = v => ["", "gold", "rainbow", "pink", "blue"].includes(v);
      const color = ok(b.name_color) ? b.name_color : me.name_color, bg = ok(b.profile_bg) ? b.profile_bg : me.profile_bg;
      await run(env, "UPDATE users SET name_color=?, profile_bg=?, pm_premium=? WHERE id=?", color, bg, b.pm_premium === undefined ? me.pm_premium : (b.pm_premium ? 1 : 0), me.id);
      return { ok: true };
    }
    case "user": {
      const u = await one(env, "SELECT * FROM users WHERE id=? AND banned=0", id);
      if (!u) throw new Err("Нет такого человека");
      if (id !== me.id) await run(env, "INSERT OR REPLACE INTO views(user_id,viewer,at) VALUES(?,?,?)", id, me.id, now());
      return { user: { ...pub(u), profile_bg: isPremium(u) ? u.profile_bg : "", seen: isPremium(me) ? u.seen : 0 }, gifts: await gifts(env, id) };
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
    stats: await one(env, "SELECT (SELECT COUNT(*) FROM users)-1 users,(SELECT COUNT(*) FROM messages) messages,(SELECT COUNT(*) FROM posts) posts"),
    users: (await all(env, "SELECT id,name,username,phone,verified,banned,frozen,rubies,premium_until FROM users WHERE id>1 ORDER BY id DESC LIMIT 200")).map(u => ({ ...u, premium: isPremium(u) })),
    variants: await all(env, "SELECT id,nft_id,name,color1,color2,weight,hidden FROM variants ORDER BY id LIMIT 500"),
    nfts: await all(env, "SELECT id,title,price,supply,sold,hidden,kind,upgrade_price,min_price FROM nfts ORDER BY id DESC LIMIT 200"),
    chats: await all(env, "SELECT id,title,type,verified FROM chats WHERE type IN('group','channel') ORDER BY id DESC LIMIT 200")
  };
  if (path === "verify") await run(env, "UPDATE users SET verified=1-verified WHERE id=?", id);
  else if (path === "verify_chat") await run(env, "UPDATE chats SET verified=1-verified WHERE id=?", id);
  else if (path === "freeze") await run(env, "UPDATE users SET frozen=1-frozen WHERE id=? AND id>1", id);
  else if (path === "rubies") {
    const n = Math.trunc(Number(b.amount));
    if (!n || Math.abs(n) > 1000000000) throw new Err("Введи число рубинов (можно с минусом)");
    const u = await one(env, "UPDATE users SET rubies=MAX(0,rubies+?) WHERE id=? AND id>1 RETURNING rubies", n, id);
    if (!u) throw new Err("Нет такого пользователя");
    await post(env, await addDm(env, 1, id), 1, (n > 0 ? "Тебе начислено " + n : "Списано " + -n) + " 💎. Баланс: " + u.rubies);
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
body{background:#000;color:#fff;font:16px Rubik,system-ui,sans-serif;padding:14px 12px 110px;max-width:600px;margin:auto}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
h1{font-size:32px;margin:14px 6px}h2{font-size:21px;margin:22px 4px 10px}.mid{text-align:center}.mute{color:#8e8e93}.small{font-size:13px}
input,textarea{width:100%;background:#111;color:#fff;border:1px solid #2a2a2c;border-radius:16px;padding:14px;font:inherit;margin:5px 0;outline:0}
button{background:#151517;color:#fff;border:1px solid #2c2c2e;border-radius:30px;padding:10px 18px;font:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.main{background:#1a73e8;border:0;width:100%;padding:15px;margin-top:10px}.green{background:#1c8a4b}.gray{background:#3a3a3c}
.round{width:46px;height:46px;padding:0;border-radius:50%}
.row{display:flex;gap:13px;align-items:center;padding:10px 4px;border-bottom:1px solid #151515;min-height:72px}
.grow{flex:1;min-width:0}.cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ava{width:52px;height:52px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600;background:linear-gradient(135deg,#34d399,#0f766e);object-fit:cover}
.mini{width:32px;height:32px;font-size:14px}.big{width:124px;height:124px;font-size:48px;margin:24px auto 14px}
.v{display:inline-flex;width:16px;height:16px;border-radius:50%;background:#2b7fff;font-size:11px;align-items:center;justify-content:center;vertical-align:middle;margin-left:5px}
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
.top{display:flex;gap:10px;align-items:center;justify-content:space-between;position:sticky;top:0;background:#000;padding:6px 0 10px;z-index:2}
.title{display:flex;flex-direction:column;align-items:center}.title div{display:flex;gap:8px;align-items:center;font-size:21px;font-weight:600}.title .pill{margin-top:3px;font-size:12px;padding:2px 12px}
.menu{position:fixed;top:72px;right:20px;width:270px;background:rgba(18,18,20,.96);border:1px solid #444;border-radius:28px;z-index:5;overflow:hidden}
.menu button{width:100%;justify-content:space-between;background:none;border:0;border-bottom:1px solid #2a2a2c;border-radius:0;padding:17px 22px}
.msg{max-width:80%;width:fit-content;background:#1c1c1e;border-radius:18px;padding:8px 12px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.my{background:#1a5fd0;margin-left:auto}
.send{position:fixed;left:0;right:0;bottom:0;max-width:600px;margin:auto;display:flex;gap:8px;padding:10px;background:#000;align-items:center}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gift{position:relative;overflow:hidden;background:#161616;border-radius:24px;padding:10px 8px 10px;text-align:center;min-width:0}
.gift img{width:100%;aspect-ratio:1;object-fit:contain;display:block}
.price{display:inline-block;background:rgba(255,255,255,.12);border-radius:20px;padding:4px 12px;font-size:14px;font-weight:600;margin-top:4px;white-space:nowrap}
.off{opacity:.45}
.ribbon{position:absolute;top:15px;right:-34px;width:124px;transform:rotate(45deg);background:rgba(0,0,0,.45);font-size:10px;font-weight:700;padding:3px 0;text-align:center}
.ribbon.sale{background:#1c8a4b}
.ruby{white-space:nowrap;background:#2a0f12;border-color:#6d2a30;color:#ffb4b4}
.shade{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(14px);z-index:10;display:flex;align-items:center;justify-content:center;padding:18px}
.modal{position:relative;width:100%;max-width:420px;max-height:90vh;overflow:auto;background:#141416;border:1px solid #2a2a2c;border-radius:32px;padding:26px 18px;text-align:center}
.modal img.pic{width:170px;height:170px;object-fit:contain;margin:auto;display:block}
.modal .x{position:absolute;top:12px;right:12px}
.stage{border-radius:24px;padding:18px;margin-bottom:10px;position:relative;overflow:hidden}
.wrap{position:relative;display:flex;flex:none}.wrap .fr{position:absolute;inset:-12%;width:124%;height:124%;pointer-events:none}
.big+.fr{top:12px}.wrap.bigw{width:124px;margin:24px auto 14px}.wrap.bigw .big{margin:0}.wrap.bigw .fr{top:-12%}
.star{color:#ffc53d;margin-left:4px}.tag{font-size:11px;border-radius:8px;padding:1px 6px;margin-left:5px;vertical-align:middle}
.n-gold{color:#ffc53d}.n-pink{color:#ff6fb5}.n-blue{color:#5aa9ff}
.n-rainbow{background:linear-gradient(90deg,#ff5f6d,#ffc371,#47e891,#4facfe,#c86dd7);-webkit-background-clip:text;background-clip:text;color:transparent}
.bg-gold{background:linear-gradient(#8a6a12,#000)}.bg-rainbow{background:linear-gradient(135deg,#402fb5,#8e2fc9,#c73a8a,#000)}.bg-pink{background:linear-gradient(#8f2156,#000)}.bg-blue{background:linear-gradient(#17468f,#000)}
.head{border-radius:28px;padding:8px 0 14px}
.hero{background:linear-gradient(135deg,#402fb5,#8e2fc9 45%,#d9487a);border-radius:30px;padding:24px 18px;text-align:center}.hero b.s{font-size:54px;display:block}
.shield{display:inline-flex;width:74px;height:84px;align-items:center;justify-content:center;font-size:34px;margin:6px;border-radius:14px 14px 40px 40px;background:#222;border:4px solid}
.pick{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.pick button.on{border-color:#fff}
@keyframes up{from{opacity:0;transform:translateY(10px)}}@keyframes pop{from{opacity:0;transform:scale(.94)}}@keyframes fade{from{opacity:0}}@keyframes shine{50%{opacity:.4}}
.enter>*:not(nav):not(.send):not(.shade):not(.menu){animation:up .35s ease backwards}
.enter .row,.enter .item,.enter .gift{animation:up .35s ease backwards}
.enter .row:nth-child(2),.enter .item:nth-child(2),.enter .gift:nth-child(2){animation-delay:.05s}.enter .row:nth-child(3),.enter .item:nth-child(3),.enter .gift:nth-child(3){animation-delay:.1s}.enter .row:nth-child(n+4),.enter .item:nth-child(n+4),.enter .gift:nth-child(n+4){animation-delay:.15s}
button,.row,.item,.gift{transition:transform .15s,background-color .2s}button:active,.row:active,.item:active,.gift:active{transform:scale(.95)}
.shade{animation:fade .2s}.modal{animation:pop .22s ease-out}.menu{animation:pop .2s;transform-origin:top right}
.msg{animation:up .2s ease-out}.sk{animation:shine 1.2s ease-in-out infinite}.big{animation:pop .4s ease}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
nav{position:fixed;left:14px;right:14px;bottom:14px;max-width:572px;margin:auto;display:flex;padding:4px;border-radius:44px;z-index:4;isolation:isolate;
background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.04));-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);
border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.55)}
nav button{flex:1;flex-direction:column;gap:3px;background:none;border:0;font-size:12px;padding:9px 0;color:#a9a9ae;transition:color .25s}nav svg{width:25px;height:25px}
nav button.on{color:#fff}nav button:active{transform:none}nav button:active svg{transform:scale(.88)}nav svg{transition:transform .15s}
.lens{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/4);border-radius:40px;z-index:-1;
background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 1px rgba(255,255,255,.12),0 2px 10px rgba(0,0,0,.35);
transition:transform .42s cubic-bezier(.3,1.25,.4,1)}
`;

const APP = String.raw`
var app=document.getElementById('app'),tab='chats',chat=null,last=0,timer=null,me=null,view=0;
var T=localStorage.getItem('gg')||'';
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
function btn(text,fn,cls){var b=el('button',cls,text);b.onclick=function(){Promise.resolve(fn()).catch(fail)};return b}
function field(ph,val,area){var i=el(area?'textarea':'input');i.placeholder=ph;i.value=val||'';return i}
function fail(e){alert(e.message)}
function api(p,body){return fetch('/api/'+p,{method:'POST',headers:{authorization:'Bearer '+T},body:JSON.stringify(body||{})}).then(function(r){return r.json().then(function(d){if(!r.ok){if(r.status==401&&T){T='';localStorage.removeItem('gg');login()}throw new Error(d.error)}return d})})}
function ava(o,big){var c='ava'+(big?' big':'');if(o.avatar){var i=el('img',c);i.src=o.avatar;return i}return el('div',c,(o.name||o.title||'?').charAt(0).toUpperCase())}
var IC={feed:'M5 4h14v16H5zM8 9h8M8 12h8M8 15h5',chat:'M4 5h12v9H9l-5 4zM19 9h1v11l-4-3h-6',user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',search:'M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5',pen:'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',back:'M15 5l-7 7 7 7',send:'M4 12l16-8-6 16-3-6z',heart:'M12 20C-4 10 6-1 12 7c6-8 16 3 0 13z',group:'M9 4a4 4 0 100 8 4 4 0 000-8zM2 20c0-7 14-7 14 0M17 5a3 3 0 010 6M19 14c2 1 3 3 3 6',horn:'M4 9v6h4l9 5V4L8 9zM20 9v6',mark:'M6 3h12v18l-6-5-6 5z',at:'M12 8a4 4 0 100 8 4 4 0 000-8zM16 8v6c0 4 6 2 5-3-1-11-19-11-18 1 1 9 10 11 14 8',info:'M12 11v7M12 6v1',hash:'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',bell:'M6 17V10a6 6 0 0112 0v7zM4 17h16M10 21h4',lock:'M6 10h12v10H6zM8 10V7a4 4 0 018 0v3',devices:'M3 5h12v10H3zM16 9h5v11h-5z',out:'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',pin:'M9 3h6l-1 7 4 4H6l4-4zM12 14v7'};
function icon(n){var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',IC[n]);s.appendChild(p);return s}
function ib(n,fn,cls){var b=add(btn('',fn,cls||'round'),icon(n));if(n=='back')b.setAttribute('data-back','1');return b}
function tile(n,color){var t=add(el('div','ic'),icon(n));t.style.background=color;return t}
function item(n,color,title,sub,fn,right){var r=add(el('div','item'),tile(n,color),add(el('div','grow'),el('div',null,title),sub?el('div','small mute',sub):null),right?el('div','mute',right):null);if(fn)r.onclick=function(){Promise.resolve(fn()).catch(fail)};return r}
function group(){var g=el('div','group');for(var i=0;i<arguments.length;i++)g.appendChild(arguments[i]);return g}
function soon(){alert('Скоро будет')}
var deco={};
function name(text,v,uid){var s=el('div','cut'),d=deco[uid]||{},b=el('b',d.name?'n-'+d.name:'',text);add(s,b,v?el('span','v','✓'):null,d.star?el('span','star','★'):null);if(d.tag){var t=el('span','tag',d.emblem+' '+d.tag);t.style.background=d.color;add(s,t)}return s}
function framed(e,uid,big){var d=deco[uid];if(!d||!d.frame)return e;var w=add(el('div','wrap'+(big?' bigw':'')),e),f=el('img','fr');f.src='/nft/'+d.frame;return add(w,f)}
function time(t){return new Date(t).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}
function clear(){view++;clearTimeout(timer);app.textContent='';window.scrollTo(0,0);app.className='';void app.offsetWidth;app.className='enter';var v=view;setTimeout(function(){if(v==view)app.className=''},900)}
function loop(fn){var v=view;(function tick(){if(v!=view)return;var p=document.hidden?Promise.resolve():fn(v);p.catch(function(){}).then(function(){if(v==view)timer=setTimeout(tick,4000)})})()}
function row(o,title,sub,fn,right){var r=el('div','row');var g=add(el('div','grow'),name(title,o.verified,o.uid),el('div','mute cut',sub));add(r,framed(ava(o),o.uid),g,right);r.onclick=function(){Promise.resolve(fn()).catch(fail)};return r}
var bar=null,lens=null;
function nav(){var tabs=[['feed','feed','Лента'],['chats','chat','Чаты'],['profile','user','Профиль'],['settings','gear','Настройки']];
if(!bar){bar=el('nav');lens=el('i','lens');add(bar,lens);tabs.forEach(function(x){var b=btn('',function(){go(x[0])});b.setAttribute('data-tab',x[0]);add(b,icon(x[1]),el('span',null,x[2]));add(bar,b)});document.body.appendChild(bar)}
bar.hidden=false;tabs.forEach(function(x,i){var b=bar.querySelector('[data-tab='+x[0]+']');b.className=tab==x[0]?'on':'';if(tab==x[0])lens.style.transform='translateX('+i*100+'%)'})}
function hideNav(){if(bar)bar.hidden=true}
function go(t){tab=t;chat=null;clear();({feed:feed,chats:chats,profile:profile,settings:settings})[t]();if(me.frozen)app.insertBefore(el('div','box mid','❄️ Аккаунт заморожен: писать и покупать нельзя'),app.firstChild);
Promise.all([api('me'),api('deco')]).then(function(d){me=d[0];deco=d[1].deco}).catch(function(){})}
function login(){clear();hideNav();var ph=field('+999 номер из бота'),code=field('Код из бота'),nm=field('Как тебя зовут');code.inputMode='numeric';code.hidden=nm.hidden=true;
var sent=false;var b=btn('Получить код',function(){if(!sent)return api('send_code',{phone:ph.value}).then(function(){sent=true;code.hidden=false;b.textContent='Войти'});
return api('login',{phone:ph.value,code:code.value,name:nm.value}).then(function(d){if(d.need_name){nm.hidden=false;return}T=d.token;localStorage.setItem('gg',T);start()})},'main');
add(app,el('h1','mid','GrofGram'),el('p','mute mid','Сначала возьми номер у нашего Telegram-бота'),ph,code,nm,b)}
function start(){return api('me').then(function(d){me=d;return api('deco')}).then(function(d){deco=d.deco;go('chats')})}
function chats(){var editing=false,old='';
var status=el('span','pill','соединение'),menu=el('div','menu');menu.hidden=true;
function mi(text,ic,fn){return add(btn(text,fn,''),icon(ic))}
add(menu,mi('Новая группа','group',function(){create('group')}),mi('Новый канал','horn',function(){create('channel')}),mi('Избранное','mark',saved));
var title=add(el('div','title'),add(el('div'),ava(me),el('span',null,'Чаты')),status);title.querySelector('.ava').classList.add('mini');
var edit=btn('Изм.',function(){editing=!editing;edit.textContent=editing?'Готово':'Изм.';old=''});
var left=add(el('div'),edit);var right=add(el('div','acts'),ib('pen',function(){menu.hidden=!menu.hidden}),ib('search',search));right.style.margin=0;
var list=el('div');add(app,add(el('div','top'),left,title,right),list,menu);nav();
loop(function(v){return api('chats').then(function(d){status.hidden=true;var s=JSON.stringify(d)+editing;if(v!=view||s==old)return;old=s;list.textContent='';
if(!d.chats.length)add(list,el('p','mute mid','Пока пусто'));
d.chats.forEach(function(c){var mine=c.last_user==me.id;var r=el('div','small mute mid');
if(editing)add(r,ib('pin',function(){return api('pin',{id:c.id}).then(function(){old=''})}));
else add(r,el('div',null,time(c.time)),c.unread?el('span','badge',c.unread):el('div',null,(c.pinned?'📌 ':'')+(mine?(c.other_read>=c.last_id?'✓✓':'✓'):'')));
if(editing)r.onclick=function(e){e.stopPropagation()};
c.uid=c.peer;add(list,row(c,c.title,c.last||'',function(){open(c)},r))})},function(e){status.hidden=false;status.textContent='соединение';throw e})})}
function saved(){return api('open_dm',{id:me.id}).then(function(r){open({id:r.id,type:'saved',title:'Избранное'})})}
function open(c){clear();hideNav();chat=c;last=0;var box=el('div');var status=[];
var top=add(el('div','top'),ib('back',function(){go('chats')}),(function(){var h=add(el('div','grow mid'),name(c.title,c.verified,c.peer),el('div','small mute',c.username?'@'+c.username:''));if(c.peer&&c.peer>1)h.onclick=function(){userView(c.peer)};return h})(),ib('pin',function(){return api('pin',{id:c.id}).then(function(){alert('Готово')})}));
var bar=el('div','send'),inp=field('Сообщение');var busy=false;
var sb=ib('send',function(){var t=inp.value.trim();if(!t||busy)return;busy=true;return api('send',{id:c.id,text:t}).then(function(){busy=false;inp.value='';return load(view)},function(e){busy=false;throw e})});
add(bar,inp,sb);bar.hidden=true;add(app,top,box,bar);
var chain=Promise.resolve();
function load(v){chain=chain.catch(function(){}).then(function(){return api('messages',{id:c.id,after:last})}).then(function(d){if(v!=view)return;bar.hidden=!d.can_write;
d.messages.forEach(function(m){var my=m.user_id==me.id;var e=el('div','msg'+(my?' my':''));if(!my&&c.type=='group'){var who=name(m.name,m.verified,m.user_id);who.onclick=function(){userView(m.user_id)};add(e,who)}add(e,el('div',null,m.text));var f=el('div','small mute',time(m.created));if(my){var k=el('span',null,' ✓');status.push({id:m.id,k:k});add(f,k)}add(e,f);add(box,e);last=m.id});
status.forEach(function(x){if(x.id<=d.other_read)x.k.textContent=' ✓✓'});if(d.messages.length)window.scrollTo(0,document.body.scrollHeight)});return chain}
loop(load)}
function search(){clear();var i=field('Имя или @юзернейм'),list=el('div'),n=0;i.oninput=function(){var my=++n;api('search',{q:i.value}).then(function(d){if(my!=n)return;list.textContent='';
d.users.forEach(function(u){u.uid=u.id;add(list,row(u,u.name,u.username?'@'+u.username:'',function(){return api('open_dm',{id:u.id}).then(function(r){open({id:r.id,type:'dm',title:u.name,username:u.username,verified:u.verified})})}))});
d.chats.forEach(function(c){add(list,row(c,c.title,(c.type=='channel'?'Канал':'Группа')+' @'+c.username,function(){return api('join',{id:c.id}).then(function(){open(c)})}))})}).catch(fail)};
add(app,add(el('div','top'),ib('back',function(){go('chats')}),el('h2',null,'Поиск'),el('div')),i,list);nav();i.focus()}
function create(type){clear();var t=field('Название'),u=field('Юзернейм (чтобы находили в поиске)');
add(app,ib('back',function(){go('chats')}),el('h1',null,type=='channel'?'Новый канал':'Новая группа'),t,u,btn('Создать',function(){return api('create',{type:type,title:t.value,username:u.value}).then(function(){go('chats')})},'main'));nav()}
var feedTab='all',tag='';
function skeleton(){var b=el('div','box');['45%','30%','100%','75%'].forEach(function(w){var l=el('div','sk');l.style.width=w;add(b,l)});return b}
function feed(){var tabs=el('div','tabs'),list=el('div');[['all','Лента'],['sub','Подписки'],['tags','Теги']].forEach(function(x){add(tabs,btn(x[1],function(){feedTab=x[0];tag='';go('feed')},feedTab==x[0]?'on':''))});
var t=field('Что нового?','',true);var a=ava(me);a.classList.add('mini');
var pb=ib('send',function(){return api('post',{text:t.value}).then(function(){go('feed')})});
add(app,tabs,add(el('div','box compose'),a,t,pb),list);
if(feedTab=='tags'){var q=field('#тег',tag);q.onchange=function(){tag=q.value.replace('#','').trim().toLowerCase();load()};add(list,q)}
var posts=el('div');add(list,posts);add(posts,skeleton(),skeleton(),skeleton());nav();var v=view;
function load(){api('feed',{following:feedTab=='sub',tag:tag}).then(function(d){if(v!=view)return;posts.textContent='';if(!d.posts.length)add(posts,el('p','mute mid','Постов пока нет'));
d.posts.forEach(function(p){var count=p.likes,on=p.liked,num=el('span',null,count);var like=btn('',function(){return api('like',{id:p.id}).then(function(){on=!on;count+=on?1:-1;num.textContent=count;like.className=on?'liked':''})},on?'liked':'');add(like,icon('heart'),num);
var acts=add(el('div','acts'),like,p.user_id!=me.id?btn(p.following?'Отписаться':'Подписаться',function(){return api('follow',{id:p.user_id}).then(load)}):null);
var h=add(el('div','row'),framed(ava(p),p.user_id),add(el('div','grow'),name(p.name,p.verified,p.user_id),el('div','small mute',new Date(p.created).toLocaleString('ru'))));h.onclick=function(){userView(p.user_id)};add(posts,add(el('div','box'),h,el('p',null,p.text),acts))})}).catch(fail)}
load()}
function profile(){var pen=ib('pen',edit);var head=add(el('div','top'),el('div'),pen);
var copy=function(){if(me.username)navigator.clipboard.writeText('@'+me.username).then(function(){alert('Скопировано')})};
add(app,add(el('div','head'+(prem()&&me.profile_bg?' bg-'+me.profile_bg:'')),head,framed(ava(me,true),me.id,true),add(el('div','mid'),name(me.name,me.verified,me.id),el('span','pill','в сети'))),
group(item('at','#1e88e5',me.username?'@'+me.username:'не задан','Имя пользователя',copy),item('info','#78858f',me.bio||'—','Описание'),item('hash','#7e4fd6',"ID: "+me.id,'Идентификатор'),item('user','#1c8a4b',me.phone,'Номер (виден только тебе)'),item('pin','#e08a00',me.place||'—','Место'),item('clock','#e0315a','На GrofGram с '+new Date(me.created).toLocaleDateString('ru',{day:'numeric',month:'short',year:'numeric'}))));var g=el('div');add(app,el('h2',null,'Мои подарки'),g);nav();var v=view;api('gifts').then(function(d){if(v==view)giftGrid(g,d.gifts,true)}).catch(fail)}
function edit(){clear();var n=field('Имя',me.name),u=field('юзернейм',me.username),b=field('Пара слов о себе',me.bio,true),p=field('Город или страна',me.place),f=el('input'),avatar=me.avatar;f.type='file';f.accept='image/*';f.hidden=true;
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
list.forEach(function(x){add(g,tile3(x,x.sale_price?x.sale_price+' 💎':(x.kind=='frame'?'Рамка':'#'+x.serial),function(){giftInfo(x,own)}))})}
function giftInfo(x,own){var m=modal(),st=el('div','stage');paint(st,x);add(st,picture(src(x),'pic'));add(m.box,st,el('h2',null,x.title),el('div','mute',(x.variant?x.variant+' · ':'')+'#'+x.serial+' из '+x.supply));
if(!own)return;
function done(){m.close();return refresh().then(function(){go('profile')})}
if(x.kind=='frame'){add(m.box,btn(me.frame==x.nft_id?'Снять рамку':'Надеть рамку',function(){return api('wear',{id:me.frame==x.nft_id?0:x.nft_id}).then(done)},'main green'));return}
if(!x.variant_id){if(x.can)add(m.box,btn('Улучшить за '+x.upgrade_price+' 💎',function(){return api('upgrade',{id:x.id}).then(function(){return api('gifts')}).then(function(d){m.close();return refresh().then(function(){var n=d.gifts.filter(function(y){return y.id==x.id})[0];go('profile');setTimeout(function(){giftInfo(n,true)},700)})})},'main green'));else add(m.box,el('p','mute','Улучшения пока не добавлены'));return}
if(x.sale_price)add(m.box,btn('Снять с продажи ('+x.sale_price+' 💎)',function(){return api('sell',{id:x.id,price:0}).then(done)},'main gray'));
else{var p=field('Цена, минимум '+x.min_price+' 💎');p.type='number';add(m.box,p,btn('Выставить на маркет',function(){return api('sell',{id:x.id,price:Number(p.value)||-1}).then(done)},'main green'))}}
function pickUser(done){var m=modal(),i=field('Имя или @юзернейм'),list=el('div'),n=0;add(m.box,el('h2',null,'Кому подарить?'),i,list);i.oninput=function(){var k=++n;api('search',{q:i.value}).then(function(d){if(k!=n)return;list.textContent='';d.users.filter(function(u){return u.id!=me.id&&u.id>1}).forEach(function(u){u.uid=u.id;add(list,row(u,u.name,u.username?'@'+u.username:'',function(){m.close();return done(u)}))})}).catch(fail)};i.focus()}
var shopTab='gift';
function shop(){clear();var v=view,box=el('div'),bal=btn('💎 '+me.rubies,function(){},'ruby');
var top=add(el('div','top'),ib('back',function(){go('settings')}),el('h2',null,'Магазин'),btn('Пополнить',function(){return api('topup').then(function(d){location.href=d.url})}),bal);
var tabs=el('div','tabs');[['gift','Подарки'],['frame','Рамки']].forEach(function(t){add(tabs,btn(t[1],function(){shopTab=t[0];shop()},shopTab==t[0]?'on':''))});add(app,top,tabs,box);nav();
api('shop').then(function(d){if(v!=view)return;me.rubies=d.rubies;bal.textContent='💎 '+d.rubies;var list=d.nfts.filter(function(n){return n.kind==shopTab});if(!list.length)add(box,el('p','mute mid','Пока пусто'));var g=el('div','g3');add(box,g);
list.forEach(function(n){var left=n.supply-n.sold;var t=tile3({id:n.id},left?'💎 '+n.price:'Разошёлся',function(){if(left)shopItem(n)});if(!left)t.className+=' off';add(g,t)})}).catch(fail)}
function shopItem(n){var m=modal(),lack=n.price-me.rubies;add(m.box,picture('/nft/'+n.id,'pic'),el('h1',null,n.title),el('div','price','💎 '+n.price),el('p','mute small','Осталось '+(n.supply-n.sold)+' из '+n.supply));
function ok(){m.close();alert('Готово 🎁');return refresh().then(shop)}
var a=btn('Подарить человеку',function(){pickUser(function(u){if(confirm('Подарить «'+n.title+'» — '+u.name+' за '+n.price+' 💎?'))return api('buy',{id:n.id,to:u.id}).then(ok)})},'main green');
var b=btn(n.kind=='frame'?'Купить себе':'Подарить себе',function(){return api('buy',{id:n.id}).then(ok)},'main gray');
add(m.box,a,b);if(lack>0){a.disabled=b.disabled=true;a.className+=' off';b.className+=' off';add(m.box,el('p','mute','Не хватает '+lack+' рубинов'))}}
function market(){clear();var v=view,box=el('div'),bal=btn('💎 '+me.rubies,function(){},'ruby');add(app,head('Маркет',function(){go('settings')},bal),box);nav();
api('market').then(function(d){if(v!=view)return;me.rubies=d.rubies;bal.textContent='💎 '+d.rubies;if(!d.gifts.length){add(box,el('p','mute mid','На маркете пока пусто. Улучши подарок в профиле и выставь его.'));return}var g=el('div','g3');add(box,g);
d.gifts.forEach(function(x){add(g,tile3(x,'💎 '+x.sale_price,function(){var m=modal(),st=el('div','stage');paint(st,x);add(st,picture(src(x),'pic'));add(m.box,st,el('h2',null,x.title),el('div','mute',x.variant+' · #'+x.serial+' · продаёт '+x.owner));
if(x.user_id==me.id)add(m.box,btn('Снять с продажи',function(){return api('sell',{id:x.id,price:0}).then(function(){m.close();market()})},'main gray'));
else add(m.box,btn('Купить за '+x.sale_price+' 💎',function(){if(confirm('Купить за '+x.sale_price+' 💎?'))return api('mbuy',{id:x.id,price:x.sale_price}).then(function(){m.close();alert('Твоё 🎉');market()})},'main green'))}))})}).catch(fail)}
function userView(id){if(id==me.id)return go('profile');clear();var v=view;add(app,ib('back',function(){go('chats')}));
api('user',{id:id}).then(function(d){if(v!=view)return;var u=d.user;var g=el('div');
add(app,add(el('div','head'+(u.profile_bg?' bg-'+u.profile_bg:'')),framed(ava(u,true),u.id,true),add(el('div','mid'),name(u.name,u.verified,u.id),el('span','pill',u.online?'в сети':(u.seen?'был(а) '+new Date(u.seen).toLocaleString('ru'):'не в сети')))),
group(item('at','#1e88e5',u.username?'@'+u.username:'не задан','Имя пользователя'),item('info','#78858f',u.bio||'—','Описание')),
btn('Написать',function(){return api('open_dm',{id:u.id}).then(function(r){open({id:r.id,type:'dm',title:u.name,username:u.username,verified:u.verified,peer:u.id})})},'main'),el('h2',null,'Подарки'),g);giftGrid(g,d.gifts,false)}).catch(fail)}
var EMB=['👑','💀','⚡','🔥','🐺','🛡'],COL=['#8e44ec','#e5484d','#2b7fff','#1c8a4b','#f59300'];
function clans(){clear();var v=view,box=el('div');add(app,head('Кланы',function(){go('settings')}),box);nav();
function line(c,list){var s=el('div','shield',c.emblem);s.style.borderColor=c.color;s.style.width='52px';s.style.height='58px';s.style.fontSize='22px';s.style.margin='0';
var r=add(el('div','item'),s,add(el('div','grow'),el('b',null,c.name+' ['+c.tag+']'),el('div','small mute',c.members+' / 200 участников')),me.clan_id?null:btn('Вступить',function(){return api('clan_join',{id:c.id}).then(refresh).then(clans)}));add(list,r)}
api('clans').then(function(d){if(v!=view)return;
if(d.mine){var c=d.mine,s=el('div','shield',c.emblem);s.style.borderColor=c.color;add(box,add(el('div','box mid'),s,el('h2',null,c.name+' ['+c.tag+']'),el('div','mute',c.members+' / 200'),btn('Чат клана',function(){open({id:c.chat_id,type:'group',title:'Клан '+c.name})},'main green'),c.owner==me.id?null:btn('Выйти из клана',function(){if(confirm('Выйти из клана?'))return api('clan_leave').then(refresh).then(clans)},'main gray')))}
else{var em=el('div');[['👑','#8e44ec'],['💀','#e5484d'],['⚡','#2b7fff']].forEach(function(x){var s=el('div','shield',x[0]);s.style.borderColor=x[1];add(em,s)});add(box,add(el('div','box mid'),em,el('h2',null,'Создай свой клан'),el('p','mute','Тег и герб у ника, до 200 участников, свой чат и место в рейтинге.'),btn('Создать за 2 000 💎',clanNew,'main green')))}
var q=field('Найти клан'),list=el('div','group');add(box,el('h2',null,'Рейтинг кланов'),q,list);
function fill(top){list.textContent='';if(!top.length)add(list,el('div','item mute','Кланов пока нет'));top.forEach(function(c){line(c,list)})}fill(d.top);
q.oninput=function(){api('clans',{q:q.value}).then(function(r){fill(r.top)}).catch(fail)}}).catch(fail)}
function clanNew(){var m=modal(),n=field('Название клана'),t=field('Тег (2-5 букв)'),emblem=EMB[0],color=COL[0];t.maxLength=5;
function pick(list,set,paintIt){var p=el('div','pick');list.forEach(function(x,i){var b=btn(paintIt?' ':x,function(){set(x);p.querySelectorAll('button').forEach(function(y){y.className=''});b.className='on'},i?'':'on');if(paintIt)b.style.background=x;add(p,b)});return p}
add(m.box,el('h2',null,'Новый клан'),n,t,pick(EMB,function(x){emblem=x}),pick(COL,function(x){color=x},true),btn('Создать за 2 000 💎',function(){return api('clan_create',{name:n.value,tag:t.value,emblem:emblem,color:color}).then(function(){m.close();return refresh().then(clans)})},'main green'))}
function premium(){clear();add(app,ib('back',function(){go('settings')}));
var active=prem();add(app,add(el('div','hero'),el('b','s','★'),el('h1',null,'GrofGram Premium'),el('p',null,active?'Активен до '+new Date(me.premium_until).toLocaleDateString('ru'):'Заметный профиль и больше места'),el('div','price','500 💎 / 30 дней')));
function styles(title,key){var m=modal(),p=el('div','pick');add(m.box,el('h2',null,title),p);[['','Обычный'],['gold','Золото'],['rainbow','Перелив'],['pink','Розовый'],['blue','Синий']].forEach(function(x){add(p,btn(x[1],function(){var body={};body[key]=x[0];return api('style',body).then(refresh).then(function(){m.close();alert('Готово')})},me[key]==x[0]?'on':''))})}
function need(fn){return function(){if(!prem())return alert('Сначала оформи Premium');return fn()}}
add(app,group(item('heart','#e09a1b','Звезда подписчика','Рядом с именем везде'),
item('pen','#e0457b','Своё имя','Цвет и перелив',need(function(){styles('Цвет имени','name_color')})),
item('image','#8a55e8','Фон профиля','Перелив или золото',need(function(){styles('Фон профиля','profile_bg')})),
item('user','#17a89a','Живая аватарка','Гифка до 140 КБ',need(edit))),
group(item('clock','#2f7de1','Время захода других','Видно в профиле человека'),
item('search','#2aa85a','Кто смотрел профиль','Кто открывал твою страницу',need(function(){return api('viewers').then(function(d){var m=modal();add(m.box,el('h2',null,'Смотрели профиль'));if(!d.users.length)add(m.box,el('p','mute','Пока никто'));d.users.forEach(function(u){u.uid=u.id;add(m.box,row(u,u.name,u.username?'@'+u.username:'',function(){m.close();userView(u.id)}))})})})),
item('lock','#e09a1b','Кто может писать',me.pm_premium&&active?'Только Premium':'Все',need(function(){return api('style',{pm_premium:!me.pm_premium}).then(refresh).then(premium)}))),
group(item('horn','#2f7de1','Больше своего','5 каналов и 5 групп вместо 2'),item('send','#2aa85a','20 постов в день вместо 5','Пауза 15 с вместо 30')),
btn((active?'Продлить':'Оформить')+' за 500 💎',function(){if(confirm('Списать 500 💎 за 30 дней?'))return api('premium').then(refresh).then(premium)},'main green'));nav()}
function settings(){var q=field('Поиск');var box=el('div');
var who=add(el('div','item'),ava(me),add(el('div','grow'),name(me.name,me.verified,me.id),el('div','small mute',me.username?'@'+me.username:'')));who.onclick=function(){go('profile')};
function out(){return api('logout').then(function(){T='';localStorage.removeItem('gg');login()})}
add(box,group(item('bell','#e53935','Уведомления','',soon),item('mark','#a24bd0','Магазин','',shop),item('hash','#0a84ff','Маркет','',market),item('group','#5e5bd6','Кланы','',clans),item('heart','#e09a1b','GrofGram Premium','',premium),item('heart','#c62848','Рубины','',shop,String(me.rubies))),
group(item('lock','#0a84ff','Конфиденциальность','',soon),item('devices','#f59300','Выйти со всех устройств','',function(){return api('logout_all').then(function(){T='';localStorage.removeItem('gg');login()})}),item('info','#0a84ff','Поддержка','',function(){go('chats')})),
group(item('out','#b3261e','Выйти','',out)));
q.oninput=function(){var s=q.value.toLowerCase();box.querySelectorAll('.item').forEach(function(x){x.hidden=x.textContent.toLowerCase().indexOf(s)<0})};
add(app,el('h1',null,'Настройки'),q,group(who),box);nav()}
if(T)start().catch(fail);else login();
`;

const page = (title, script) => new Response('<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000"><title>' + title + '</title><style>' + CSS + '</style></head><body><div id="app"></div><script>' + script + '</script></body></html>', { headers: { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" } });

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
      if (m.includes("no_rubies")) e = new Err("Не хватает рубинов");
      else if (m.includes("UNIQUE") && m.includes("clans")) e = new Err("Такое название или тег заняты");
      if (!(e instanceof Err)) console.log(e.stack);
      const res = json({ error: e instanceof Err ? e.message : "Ошибка сервера" }, e.status || 500);
      if (url.pathname.startsWith("/api/admin/")) res.headers.set("access-control-allow-origin", "*");
      return res;
    }
  }
};
