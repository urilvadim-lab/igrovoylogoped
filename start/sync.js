import {openDiskDiary} from './disk-diary.js?v=day34'
import {hasRecords,reconcile} from './reconcile.js?v=31'

export async function openDiary(session,request=fetch,initial){
  if(initial&&initial.rev>0)return openDiskDiary(session,request,initial)
  if(initial){
    let remote
    return {data:initial.data,get revision(){return remote?.revision??0},async save(data){
      if(!remote){
        const current=await openDiary(session,request)
        if(current.revision!==0)throw Object.assign(Error('Обновим записи перед сохранением.'),{status:409})
        remote=current
      }
      return remote.save(data)
    }}
  }
  const disk=await openDiskDiary(session,request)
  if(disk.revision)return disk
  const legacy=await openLegacyDiary(session,request)
  if(!hasRecords(legacy.data))return disk
  try{
    await disk.save(legacy.data)
  }catch(error){
    if(error.status!==409)throw error
    const fresh=await openDiskDiary(session,request)
    const merged=reconcile(fresh.data,legacy.data)
    if(JSON.stringify(merged)!==JSON.stringify(fresh.data))await fresh.save(merged)
  }
  return openDiskDiary(session,request)
}

export async function openLegacyDiary(session,request=fetch) {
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
    if(r.status===409)throw Object.assign(Error('Обновим записи при следующем открытии.'),{status:409})
    if(!r.ok){
      const reason={401:'Войдите в кабинет заново',413:'Дневник превышает лимит размера',429:'Слишком много запросов',507:'На сервере недостаточно места'}
      throw Object.assign(Error((reason[r.status]||'Сервис дневников временно недоступен')+' ('+r.status+')'),{status:r.status})
    }
    return r.json()
  }
  const {rev,data}=await send({})
  return {data,revision:rev}
}
