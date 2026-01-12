const STORAGE_KEY = 'bloombuddy_data_v1'
const defaultData = {cycles:[], moods:[], notes:[], settings:{privacy:'local'}}

export function loadData(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : defaultData
  }catch(e){
    console.error('Failed to load data', e)
    return defaultData
  }
}

export function saveData(data){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }catch(e){ console.error('Failed to save', e) }
}
