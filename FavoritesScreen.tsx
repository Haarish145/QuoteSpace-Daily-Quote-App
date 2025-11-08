import React, {useEffect, useState} from 'react';
import { View, Text, StyleSheet, FlatList, Button } from 'react-native';
import QuoteCard from '../components/QuoteCard';
import { getFavorites, removeFavorite } from '../storage/favorites';
import { useNavigation } from '@react-navigation/native';

export default function FavoritesScreen(){
  const [items, setItems] = useState<Array<{text:string; author?:string; id?:string}>>([]);
  const navigation = useNavigation();

  async function load(){
    const fs = await getFavorites();
    setItems(fs);
  }

  useEffect(()=>{ load(); },[]);

  async function handleRemove(item:{text:string; author?:string}){
    await removeFavorite(item);
    load();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Favorites</Text>
        <Button title="Back" onPress={()=>navigation.navigate('Home' as never)} />
      </View>

      {items.length === 0 && <Text style={{textAlign:'center', marginTop:20}}>No favorites yet.</Text>}

      <FlatList
        data={items}
        keyExtractor={(i, idx)=>i.id ?? String(idx)}
        renderItem={({item})=> (
          <QuoteCard quote={item} onRemove={() => handleRemove(item)} isFavorite />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex:1, padding:16, paddingTop:40},
  header:{flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  title:{fontSize:24, fontWeight:'700'}
});
