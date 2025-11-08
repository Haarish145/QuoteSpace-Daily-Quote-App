import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@quotespace:favorites';

type Quote = { text: string; author?: string; id?: string };

export async function getFavorites(): Promise<Quote[]>{
  try{
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ return []; }
}

export async function saveFavorite(q: Quote){
  try{
    const list = await getFavorites();
    const already = list.find(item => item.text === q.text && item.author === q.author);
    if(already) return;
    const withId = {...q, id: String(Date.now())};
    list.unshift(withId);
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  }catch(e){ console.warn(e); }
}

export async function removeFavorite(q: Quote){
  try{
    const list = await getFavorites();
    const filtered = list.filter(item => !(item.text === q.text && item.author === q.author));
    await AsyncStorage.setItem(KEY, JSON.stringify(filtered));
  }catch(e){ console.warn(e); }
}

export async function isFavorite(q: Quote){
  const list = await getFavorites();
  return list.some(item => item.text === q.text && item.author === q.author);
}
