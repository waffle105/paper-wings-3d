// Forward only the two existing game services. Accounts and room data stay
// with the existing backend; the gateway does not store request bodies.
const upstream='https://paper-wings-scores-105.netlify.app/.netlify/functions/';
const origins=new Set([
  'https://paper-wings-3d.pages.dev',
  'https://paper-wings-3d-test.pages.dev',
  'https://waffle105.github.io'
]);
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname;
    const name=path==='/api/account'?'account':path==='/api/race'?'race':null;
    if(!name)return env.ASSETS.fetch(request);
    const origin=request.headers.get('Origin');
    if(origin&&!origins.has(origin))return new Response('Forbidden',{status:403});
    const headers={'Cache-Control':'no-store','Vary':'Origin'};
    if(origin)headers['Access-Control-Allow-Origin']=origin;
    if(request.method==='OPTIONS'){
      headers['Access-Control-Allow-Methods']='POST, OPTIONS';
      headers['Access-Control-Allow-Headers']='Content-Type';
      return new Response(null,{status:204,headers});
    }
    if(request.method!=='POST')return new Response('Method not allowed',{status:405,headers});
    try{
      const incoming={'Content-Type':'text/plain;charset=UTF-8'};
      if(origin)incoming.Origin=origin;
      const response=await fetch(upstream+name,{
        method:'POST',headers:incoming,body:request.body,redirect:'error'
      });
      headers['Content-Type']=response.headers.get('Content-Type')||'application/json';
      // These endpoints use 400/401 for invalid requests or accounts. A 404
      // is a temporary upstream routing failure, not a missing game account.
      if(response.status===404)return new Response(JSON.stringify({error:'upstream_unavailable'}),{
        status:503,headers:{...headers,'Content-Type':'application/json'}
      });
      return new Response(response.body,{status:response.status,headers});
    }catch{
      return new Response(JSON.stringify({error:'upstream_unavailable'}),{
        status:503,headers:{...headers,'Content-Type':'application/json'}
      });
    }
  }
};
