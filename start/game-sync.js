import {connect} from './cache.js?v=day30'
export async function saveStep(pending,stamp){
 const session=()=>JSON.parse(localStorage.getItem('igl_cab')||'null')
 if(!session()?.email)return
 const owner=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(session().email.toLowerCase().trim())))).join('-')
 if(pending.owner!==owner)return
 if(localStorage.getItem('diary:v1:'+owner))return false
 const remote=await connect(session,owner,false)
 const child=remote.data?.iglFamily7?.find(row=>row.at(-1)?.run===pending.run)?.at(-1)
 if(!child)return
 const game=child.days?.[pending.date]?.today?.find(x=>x.key===pending.task&&x.id===pending.id)
 if(!game)return
 if(!child.log.some(x=>x.date===pending.date&&x.task===pending.task&&x.n!==3)){
   child.log.push({stamp,date:pending.date,task:pending.task,title:game.title,t:'Игра пройдена',note:'',n:4,how:'task'})
   await remote.save(remote.data)
 }
 localStorage.removeItem('iglOutcome:'+pending.token)
 localStorage.removeItem('iglPending:'+pending.token)
 return true
}
