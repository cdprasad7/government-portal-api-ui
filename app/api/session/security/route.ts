import { NextRequest, NextResponse } from 'next/server';
import { isSameOrigin } from '@/lib/same-origin';
const secure=process.env.NODE_ENV==='production';
const access=secure?'__Host-aambu-gov-access':'aambu-gov-access';
async function handle(req:NextRequest){
 const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{'cache-control':'no-store'}});
 const base=process.env.AAMBU_FASTAPI_URL;
 if(!base||(secure&&!base.startsWith('https://')))return reply({error:'Backend configuration unavailable'},503);
 const token=req.cookies.get(access)?.value;if(!token)return reply({error:'Unauthorized'},401);
 if(req.method!=='GET'&&(!isSameOrigin(req)||!req.cookies.get('aambu-gov-csrf')?.value||req.headers.get('x-csrf-token')!==req.cookies.get('aambu-gov-csrf')?.value))return reply({error:'CSRF check failed'},403);
 let path='/api/v1/auth/sessions',body:string|undefined;
 try{
 if(req.method==='POST'){const raw=await req.text();if(raw.length>4096)return reply({error:'Invalid input'},400);const p=JSON.parse(raw);if(typeof p.current_password!=='string'||typeof p.new_password!=='string'||p.current_password.length>256||p.new_password.length<12||p.new_password.length>256)return reply({error:'Invalid password length'},422);path='/api/v1/auth/password/change';body=JSON.stringify({current_password:p.current_password,new_password:p.new_password});}
 if(req.method==='DELETE'){const id=req.nextUrl.searchParams.get('id');if(!id||!/^[a-zA-Z0-9_-]{1,128}$/.test(id))return reply({error:'Invalid session ID'},400);path+='/'+encodeURIComponent(id);}
 const r=await fetch(new URL(path,base),{method:req.method,cache:'no-store',signal:AbortSignal.timeout(10000),headers:{authorization:'Bearer '+token,...(body?{'content-type':'application/json'}:{})},body});
 if(!r.ok)return reply({error:'Security request failed'},r.status);
 return reply(await r.json());
 }catch{return reply({error:'Request failed; verify outcome before retrying'},502);}
}
export const GET=handle;export const POST=handle;export const DELETE=handle;
