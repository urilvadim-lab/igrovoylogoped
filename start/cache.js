import {openDiary} from './sync.js?v=day34'
const utf=new TextEncoder()
const encode=bytes=>{
 let s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s)
}
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
export async function connect(session,id,allowFallback,first=false){
 const {token,email}=session()
 const same=()=>session()?.token===token&&session()?.email===email
 const oldName='igl:plan:'+id
 const name='igl:plan:disk:'+id
 const aes=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',utf.encode('igl:plan:v1:'+id+':'+token)),'AES-GCM',false,['encrypt','decrypt'])
 async function cache(data,rev){
  try{
   if(!same())return
   if(!data?.iglFamily7?.length||data.iglTeacher10?.length||data.iglMode19==='teacher'||Object.keys(data).some(k=>k.startsWith('pupil18:'))){localStorage.removeItem(name);return}
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,utf.encode(JSON.stringify({data,rev,at:Date.now()})))
   if(same())localStorage.setItem(name,encode(iv)+encode(new Uint8Array(body)))
  }catch{}
 }
 let cached
 try{
  const current=localStorage.getItem(name)
  const blob=current||localStorage.getItem(oldName)
  if(blob&&allowFallback){
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(blob.slice(0,16))},aes,decode(blob.slice(16)))
   const value=JSON.parse(new TextDecoder().decode(raw))
   if(Date.now()-value.at<7*86400000&&value.data?.iglFamily7?.length)cached=current?value:{...value,rev:0}
  }
 }catch{}
 if(!cached&&first)cached={data:{},rev:0}
 let remote,offline=!!cached,writing=false
 if(cached)remote=await openDiary(session,fetch,cached)
 else{
  try{remote=await openDiary(session)}
  catch(e){if(e.status===401)localStorage.removeItem(name);throw e}
  await cache(remote.data,remote.revision)
 }
 async function refresh(apply,fail){
  if(!cached||first||writing)return
  try{
   const fresh=await openDiary(session)
   if(!same()||writing)return
   if(fresh.revision<remote.revision)return fail()
   if(!apply(fresh.data||{},fresh.revision))return
   remote=fresh
   offline=false
   await cache(fresh.data,fresh.revision)
  }catch(e){
   if(!same()||writing)return
   if(e.status===401){localStorage.removeItem(name);location.reload();return}
   fail()
  }
 }
 return {data:remote.data,refresh,rememberDraft(data){
   if(offline&&first&&remote.revision===0)return cache(data,0)
  },get offline(){return offline},get revision(){return remote.revision},
  async save(data){
   writing=true
   const copy=structuredClone(data)
   const rev=await remote.save(copy)
   offline=false
   await cache(copy,rev)
  }}
}
