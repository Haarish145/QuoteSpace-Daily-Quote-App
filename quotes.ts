import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = '@quotespace:daily';

export async function fetchDailyQuote(){
  // Try cache first (one per calendar day)
  try{
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      const today = new Date().toISOString().slice(0,10);
      if(parsed?.date === today){
        return parsed.quote;
      }
    }
  }catch(e){/* ignore */}

  // Primary: public API (no-key) fallback to type.fit
  try{
    // type.fit returns a big array
    const res = await axios.get('https://type.fit/api/quotes');
    const arr = Array.isArray(res.data) ? res.data : [];
    const pick = arr[Math.floor(Math.random()*arr.length)];
    const quote = { text: pick?.text ?? 'Be the change.', author: pick?.author ?? 'Unknown' };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({date: new Date().toISOString().slice(0,10), quote}));
    return quote;
  }catch(e){
    console.warn('quotes fetch failed', e);
    return { text: 'Keep going — small progress counts.', author: 'QuoteSpace' };
  }
}
