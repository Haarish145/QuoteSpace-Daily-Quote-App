import React, {useEffect, useState} from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import QuoteCard from '../components/QuoteCard';
import { fetchDailyQuote } from '../services/quotes';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen(){
  const [quote, setQuote] = useState<{text:string; author?:string} | null>(null);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  async function loadQuote(){
    setLoading(true);
    try{
      const q = await fetchDailyQuote();
      setQuote(q);
    }catch(err){
      console.warn('Failed to load quote', err);
    }finally{
      setLoading(false);
    }
  }

  useEffect(()=>{
    loadQuote();
  },[]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>QuoteSpace</Text>
        <Button title="Favorites" onPress={()=>navigation.navigate('Favorites' as never)} />
      </View>

      {loading && <ActivityIndicator size="large" />}

      {quote && (
        <QuoteCard quote={quote} />
      )}

      <View style={styles.controls}>
        <Button title="Refresh" onPress={loadQuote} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex:1, padding:16, justifyContent:'center'},
  header: {flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:20},
  title: {fontSize:28, fontWeight:'700'},
  controls: {marginTop:20}
});
