const rows=x=>Array.isArray(x)?x:[]
const safe=s=>s&&typeof s==='object'&&!Array.isArray(s)
const families=d=>rows(d?.iglFamily7).filter(p=>Array.isArray(p)&&p.length&&p.every(s=>safe(s)&&s.id&&s.run))
const pupils=d=>rows(d?.iglTeacher10).filter(p=>safe(p)&&p.id)
const pupilKey=k=>/^pupil18:[a-z0-9_-]+$/i.test(k)
export const hasRecords=d=>!!(families(d).length||pupils(d).length||Object.keys(d||{}).some(k=>pupilKey(k)&&rows(d[k]).length))
function union(a,b,key,both=x=>x){
 const map=new Map()
 for(const x of [...rows(a),...rows(b)]){
  if(!safe(x))continue
  const k=key(x)??JSON.stringify(x)
  map.set(k,map.has(k)?both(map.get(k),x):x)
 }
 return [...map.values()]
}
function observation(a,b){
 const score=x=>[0,1,2].includes(x.n)?2+(x.note?1:0):x.n===4?1:0
 if(score(a)!==score(b))return score(a)>score(b)?a:b
 return (b.editedAt||0)>(a.editedAt||0)?b:a
}
function run(a,b){
 const log=union(a.log,b.log,x=>x.date&&x.task?JSON.stringify([x.date,x.task,x.n===3]):undefined,observation)
 const days={...a.days}
 for(const [date,day] of Object.entries(b.days||{})){
  if(!/^(?:\d{4}-\d{2}-\d{2}|\d{1,2}\.\d{1,2}\.\d{4})$/.test(date)||!Array.isArray(day?.today))continue
  if(!days[date]?.today?.length){days[date]=day;continue}
  const picked=days[date].today.slice()
  const done=new Set(log.filter(x=>x.date===date&&x.n!==3).map(x=>x.task))
  for(const task of day.today){
   if(!done.has(task.key)||picked.some(x=>x.key===task.key||x.id===task.id))continue
   const i=picked.findIndex(x=>!done.has(x.key))
   if(i<0)picked.push(task);else picked[i]=task
  }
  days[date]={...days[date],today:picked,later:rows(days[date].later).filter(x=>!picked.some(t=>t.key===x.key||t.id===x.id))}
 }
 return {...a,days,log:log.sort((x,y)=>x.stamp-y.stamp)}
}
// Only inputs already scoped to the current signed-in account reach this function.
export function reconcile(preferred,other){
 if(!hasRecords(other))return preferred||{}
 if(!hasRecords(preferred))return other
 const out={...preferred}
 const profiles=new Map()
 for(const p of [...families(preferred),...families(other)]){
  const id=p.at(-1).id
  const old=profiles.get(id)
  profiles.set(id,old?union(old,p,x=>x.run,run).sort((a,b)=>(a.start||0)-(b.start||0)):p)
 }
 if(profiles.size){
  out.iglFamily7=[...profiles.values()]
  if(!profiles.has(out.iglFamily7Last)&&profiles.has(other.iglFamily7Last))out.iglFamily7Last=other.iglFamily7Last
 }
 const list=union(pupils(preferred),pupils(other),x=>x.id)
 if(list.length)out.iglTeacher10=list
 for(const k of Object.keys(other))if(pupilKey(k)&&rows(other[k]).length){
  out[k]=union(preferred[k],other[k],x=>x.id??x.stamp??JSON.stringify(x)).sort((a,b)=>(a.stamp||0)-(b.stamp||0))
 }
 return out
}

