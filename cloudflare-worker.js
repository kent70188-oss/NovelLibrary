const ALLOWED = [
  ["czbooks.net","小說狂人"],["sto9.com","思兔閱讀"],["oop.tw","OOP 小說網"],
  ["readmoo.com","Readmoo 讀墨"],["kobo.com","樂天 Kobo"],
  ["ebook.hyread.com.tw","HyRead"],["pubu.com.tw","Pubu"],
  ["bookwalker.com.tw","BOOK☆WALKER"],["kadokado.com.tw","KadoKado 角角者"],
  ["taaze.tw","TAAZE 讀冊"],["reading.udn.com","udn 讀書吧"]
];
const ALLOWED_ORIGIN = "https://kent70188-oss.github.io";
function headers(origin){return {"Access-Control-Allow-Origin":origin===ALLOWED_ORIGIN?ALLOWED_ORIGIN:"null","Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Accept","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};}
function json(data,status,origin){return new Response(JSON.stringify(data),{status,headers:headers(origin)});}
function sourceFor(value){try{const host=new URL(value).hostname.toLowerCase();return ALLOWED.find(([domain])=>host===domain||host.endsWith("."+domain))?.[1]||null}catch{return null}}
export default {
 async fetch(request,env){
  const origin=request.headers.get("Origin")||"";
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:headers(origin)});
  if(origin!==ALLOWED_ORIGIN)return json({error:"Origin not allowed"},403,origin);
  if(url.pathname!=="/api/search")return json({error:"Not found"},404,origin);
  if(request.method!=="GET")return json({error:"Method not allowed"},405,origin);
  if(!env.BRAVE_API_KEY)return json({error:"Search API key is not configured"},503,origin);
  const q=(url.searchParams.get("q")||"").trim();
  if(!q||q.length>180)return json({error:"Query must be 1-180 characters"},400,origin);
  const upstream=new URL("https://api.search.brave.com/res/v1/web/search");
  upstream.searchParams.set("q",q+" (site:czbooks.net OR site:sto9.com OR site:oop.tw OR site:readmoo.com OR site:kobo.com OR site:ebook.hyread.com.tw OR site:pubu.com.tw OR site:bookwalker.com.tw OR site:kadokado.com.tw OR site:taaze.tw OR site:reading.udn.com)");
  upstream.searchParams.set("count","20");
  upstream.searchParams.set("country","TW");
  upstream.searchParams.set("search_lang","zh-hant");
  upstream.searchParams.set("safesearch","moderate");
  let response;
  try{response=await fetch(upstream,{headers:{"Accept":"application/json","X-Subscription-Token":env.BRAVE_API_KEY}})}catch{return json({error:"Search provider unavailable"},502,origin)}
  if(!response.ok)return json({error:"Search provider returned "+response.status},502,origin);
  const data=await response.json();
  const results=(data.web?.results||[]).map(item=>({title:item.title||"",url:item.url||"",description:item.description||"",source:sourceFor(item.url)})).filter(item=>item.source&&/^https?:\/\//i.test(item.url)).slice(0,15);
  return json({provider:"Brave Search",query:q,results},200,origin);
 }
};
