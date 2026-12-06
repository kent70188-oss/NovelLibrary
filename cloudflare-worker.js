const ALLOWED = [
  ["czbooks.net","小說狂人"],["sto9.com","思兔閱讀"],["oop.tw","OOP 小說網"],
  ["readmoo.com","Readmoo 讀墨"],["kobo.com","樂天 Kobo"],
  ["ebook.hyread.com.tw","HyRead"],["pubu.com.tw","Pubu"],
  ["bookwalker.com.tw","BOOK☆WALKER"],["kadokado.com.tw","KadoKado 角角者"],
  ["taaze.tw","TAAZE 讀冊"],["reading.udn.com","udn 讀書吧"]
];
const DOMAINS = ALLOWED.map(([domain]) => domain);
const ALLOWED_ORIGIN = "https://kent70188-oss.github.io";

function headers(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Accept",
    "Vary": "Origin",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {status, headers: headers(origin)});
}
function sourceFor(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return ALLOWED.find(([domain]) => host === domain || host.endsWith("." + domain))?.[1] || null;
  } catch { return null; }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {status: 204, headers: headers(origin)});
    if (origin !== ALLOWED_ORIGIN) return json({error: "Origin not allowed"}, 403, origin);
    if (url.pathname !== "/api/search") return json({error: "Not found"}, 404, origin);
    if (request.method !== "GET") return json({error: "Method not allowed"}, 405, origin);
    if (!env.TAVILY_API_KEY) return json({error: "尚未設定 TAVILY_API_KEY"}, 503, origin);

    const q = (url.searchParams.get("q") || "").trim();
    if (!q || q.length > 180) return json({error: "搜尋文字需為 1 至 180 個字元"}, 400, origin);

    let response;
    try {
      response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.TAVILY_API_KEY,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          query: q + " 小說",
          search_depth: "basic",
          max_results: 20,
          chunks_per_source: 2,
          topic: "general",
          include_domains: DOMAINS,
          include_domains_mode: "restrict",
          language: "zh",
          include_answer: false,
          include_raw_content: false,
          safe_search: true,
          include_usage: true
        })
      });
    } catch {
      return json({error: "Tavily 搜尋服務暫時無法連線，請稍後再試。"}, 502, origin);
    }

    if (!response.ok) {
      if (response.status === 432 || response.status === 433) {
        return json({
          error: "Tavily 免費額度或方案限制已達上限。系統不會自動啟用付費，請等下個月額度重設。",
          code: "FREE_LIMIT_REACHED"
        }, 429, origin);
      }
      if (response.status === 429) {
        return json({error: "搜尋太頻繁，請稍候再試。", code: "RATE_LIMITED"}, 429, origin);
      }
      if (response.status === 401) return json({error: "Tavily API 金鑰無效，請檢查 Cloudflare Secret。"}, 503, origin);
      return json({error: "Tavily 搜尋服務回應錯誤（" + response.status + "）。"}, 502, origin);
    }

    const data = await response.json();
    const results = (data.results || [])
      .map(item => ({
        title: item.title || "",
        url: item.url || "",
        description: item.content || "",
        source: sourceFor(item.url)
      }))
      .filter(item => item.source && /^https?:\/\//i.test(item.url))
      .slice(0, 15);

    return json({
      provider: "Tavily（免費方案）",
      query: q,
      creditsUsed: data.usage?.credits ?? 1,
      results
    }, 200, origin);
  }
};
