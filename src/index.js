const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, X-Builder-Email"};
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"Content-Type":"application/json; charset=utf-8",...cors}});
export default {async fetch(request,env){const u=new URL(request.url);if(request.method==="OPTIONS")return new Response(null,{headers:cors});if(u.pathname==="/api/health")return json({ok:true,service:"WEB TO APK"});if(u.pathname==="/api/build"&&request.method==="POST"){
const submittedEmail=String(request.headers.get("X-Builder-Email")||"").trim().toLowerCase();
const allowedEmail=String(env.ALLOWED_EMAIL||"injectorbrutality@gmail.com").trim().toLowerCase();
if(!allowedEmail||!submittedEmail||submittedEmail!==allowedEmail)return json({error:"Email tidak diizinkan."},401);
if(!env.GH_TOKEN||!env.GH_OWNER||!env.GH_REPO||!env.GH_WORKFLOW)return json({error:"Konfigurasi GitHub Worker belum lengkap."},500);
let b;try{b=await request.json()}catch{return json({error:"Data tidak valid."},400)}
let site=String(b.url||"").trim(),name=String(b.app_name||"Website App").trim().replace(/[<>]/g,"").slice(0,28),pkg=String(b.package_name||"").trim(),icon=String(b.icon_data||"").trim(),theme=String(b.theme_color||"#2563eb"),splash=String(b.splash_color||"#ffffff");
let parsed;try{parsed=new URL(site)}catch{return json({error:"URL website tidak valid."},400)}if(parsed.protocol!=="https:")return json({error:"Website harus HTTPS."},400);
if(!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*){1,5}$/.test(pkg))return json({error:"Package name tidak valid."},400);
if(icon&&(!/^[A-Za-z0-9+/]+={0,2}$/.test(icon)||icon.length>45000))return json({error:"Data ikon tidak valid atau terlalu besar. Maksimal 10 MB sebelum diproses."},400);
if(!/^#[0-9a-fA-F]{6}$/.test(theme)||!/^#[0-9a-fA-F]{6}$/.test(splash))return json({error:"Kode warna tidak valid."},400);
const endpoint=`https://api.github.com/repos/${env.GH_OWNER}/${env.GH_REPO}/actions/workflows/${env.GH_WORKFLOW}/dispatches`;
const gh=await fetch(endpoint,{method:"POST",headers:{"Authorization":`Bearer ${env.GH_TOKEN}`,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"web-to-apk"},body:JSON.stringify({ref:env.GH_BRANCH||"main",inputs:{website_url:site,app_name:name,package_name:pkg,icon_data:icon,theme_color:theme,splash_color:splash}})});
if(!gh.ok)return json({error:`GitHub menolak permintaan (${gh.status}). Periksa token dan workflow.`},502);
return json({ok:true,actions_url:`https://github.com/${env.GH_OWNER}/${env.GH_REPO}/actions`},202)}
if(u.pathname.startsWith("/api/"))return json({error:"Endpoint tidak ditemukan."},404);return env.ASSETS.fetch(request)}};
