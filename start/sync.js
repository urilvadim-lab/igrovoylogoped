export async function openDiary(session,request=fetch,initial) {
  const {email,token}=session()||{}
  if(!email||!token)throw Error('Войдите в кабинет')
  const same=()=>session()?.email===email&&session()?.token===token
  async function send(change){
    if(!same())throw Error('Аккаунт изменился')
    const r=await request('https://online.igrovoylogoped.ru:8444/diary/v1',{
      method:'POST',redirect:'error',credentials:'omit',cache:'no-store',
      headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(40000),
      body:JSON.stringify({email,token,...change})
    })
    if(!same())throw Error('Аккаунт изменился')
    if(r.status===409)throw Error('Дневник изменён на другом устройстве. Сохраните местную копию и сравните записи.')
    if(!r.ok){
      const reason={401:'Войдите в кабинет заново',413:'Дневник превышает лимит размера',429:'Слишком много запросов',507:'На сервере недостаточно места'}
      throw Object.assign(Error((reason[r.status]||'Сервис дневников временно недоступен')+' ('+r.status+')'),{status:r.status})
    }
    return r.json()
  }
  let {rev,data}=initial??await send({})
  let queue=Promise.resolve()
  return {data,get revision(){return rev},save(snapshot){
    const filtered=Object.fromEntries(Object.entries(snapshot).filter(([k])=>
      ['iglFamily7','iglTeacher10','iglMode19','iglFamily7Last'].includes(k)||/^pupil18:[a-z0-9_-]+$/i.test(k)))
    const copy=structuredClone(filtered)
    queue=queue.catch(()=>{}).then(async()=>{return rev=(await send({rev,data:copy})).rev})
    return queue
  }}
}
