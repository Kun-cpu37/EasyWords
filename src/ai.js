// 易背单词 - AI 小助手主进程模块（OpenAI 兼容接口）
const fs = require('fs');
const path = require('path');
const { app, ipcMain } = require('electron');

const AI_FILE = () => path.join(app.getPath('userData'), 'ai-config.json');

const AI_PROVIDERS = {
  deepseek: { base: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  doubao: { base: 'https://ark.cn-beijing.volces.com/api/v3', model: '' },
  qwen: { base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  zhipu: { base: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
  kimi: { base: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  openai: { base: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  custom: { base: '', model: '' }
};

function readAiCfg() {
  const def = { provider: 'deepseek', key: '', model: '', baseUrl: '' };
  try {
    const raw = fs.readFileSync(AI_FILE(), 'utf8');
    const o = JSON.parse(raw);
    return Object.assign(def, o || {});
  } catch (e) {
    return def;
  }
}

function writeAiCfg(o) {
  const cfg = {
    provider: String(o.provider || 'deepseek'),
    key: String(o.key || '').trim(),
    model: String(o.model || '').trim(),
    baseUrl: String(o.baseUrl || '').trim()
  };
  fs.mkdirSync(path.dirname(AI_FILE()), { recursive: true });
  fs.writeFileSync(AI_FILE(), JSON.stringify(cfg, null, 2), 'utf8');
  return cfg;
}

function resolveCfg(input) {
  const stored = readAiCfg();
  const cfg = Object.assign({}, stored, input || {});
  const prov = AI_PROVIDERS[cfg.provider] || AI_PROVIDERS.custom;
  const base = String(cfg.baseUrl || prov.base || '').replace(/\/+$/, '');
  const model = String(cfg.model || prov.model || '').trim();
  let key = String(cfg.key || '').trim();
  if (!key || key === '****') key = String(stored.key || '').trim();
  return { provider: cfg.provider, key: key, base, model };
}

async function aiRequest(cfg, messages, timeoutMs, maxTokens) {
  if (!cfg.key) throw new Error('还没填 API Key');
  if (!cfg.base) throw new Error('接口地址为空');
  if (!cfg.model) throw new Error('模型名为空');
  const ctl = new AbortController();
  const tid = setTimeout(function () { ctl.abort(); }, timeoutMs || 60000);
  try {
    const res = await fetch(cfg.base + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + cfg.key
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: messages,
        temperature: 0.6,
        max_tokens: maxTokens || 900,
        stream: false
      }),
      signal: ctl.signal
    });
    const txt = await res.text();
    let j = null;
    try { j = JSON.parse(txt); } catch (e) { j = null; }
    if (!res.ok) {
      let msg = '';
      if (j && j.error) msg = j.error.message || j.error.code || '';
      if (!msg && j && j.message) msg = j.message;
      if (!msg) msg = txt.slice(0, 300);
      throw new Error('接口返回 ' + res.status + '：' + msg);
    }
    if (!j) throw new Error('返回内容无法解析：' + txt.slice(0, 200));
    const c = j.choices && j.choices[0];
    const out = c && ((c.message && c.message.content) || c.text) || '';
    if (!out) throw new Error('模型没有返回内容');
    return out;
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('请求超时（60 秒），网络或接口太慢');
    throw e;
  } finally {
    clearTimeout(tid);
  }
}

function registerAI() {
  ipcMain.removeHandler('ai:get');
  ipcMain.removeHandler('ai:set');
  ipcMain.removeHandler('ai:test');
  ipcMain.removeHandler('ai:chat');

  ipcMain.handle('ai:get', function () {
    const c = readAiCfg();
    c.hasKey = !!c.key;
    c.key = c.key ? '****' : '';
    return c;
  });

  ipcMain.handle('ai:set', function (e, o) {
    try {
      const prev = readAiCfg();
      const next = Object.assign({}, o || {});
      if (!next.key || next.key === '****') next.key = prev.key;
      const saved = writeAiCfg(next);
      return { ok: true, hasKey: !!saved.key };
    } catch (err) {
      return { ok: false, msg: String(err && err.message || err) };
    }
  });

  ipcMain.handle('ai:test', async function (e, o) {
    try {
      const prev = readAiCfg();
      const input = Object.assign({}, o || {});
      if (input.key === '****') input.key = prev.key;
      const cfg = resolveCfg(input);
      const out = await aiRequest(cfg, [{ role: 'user', content: 'ping' }], 25000, 12);
      return { ok: true, text: out };
    } catch (err) {
      return { ok: false, msg: String(err && err.message || err) };
    }
  });

  ipcMain.handle('ai:chat', async function (e, messages, o) {
    try {
      const cfg = resolveCfg(o);
      const out = await aiRequest(cfg, Array.isArray(messages) ? messages : [], 60000, 1000);
      return { ok: true, text: out };
    } catch (err) {
      return { ok: false, msg: String(err && err.message || err) };
    }
  });
}

module.exports = { registerAI, readAiCfg, AI_PROVIDERS };
