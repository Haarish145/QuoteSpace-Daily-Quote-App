import React, {useEffect, useState, useRef} from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Animated, Platform, ToastAndroid, Alert } from 'react-native';
import { saveFavorite, removeFavorite, isFavorite as checkIsFavorite } from '../storage/favorites';

type Quote = { text: string; author?: string; id?: string };

type Props = {
  quote: Quote;
  onRemove?: () => void;
  isFavorite?: boolean; // optional override
};

export default function QuoteCard({ quote, onRemove, isFavorite: favProp } : Props){
  const [fav, setFav] = useState<boolean>(!!favProp);

  useEffect(()=>{
    let mounted = true;
    // if parent provided prop, trust it; otherwise check storage
    if(typeof favProp === 'boolean'){
      setFav(favProp);
    }else{
      (async ()=>{
        try{
          const res = await checkIsFavorite(quote);
          if(mounted) setFav(res);
        }catch(e){/* ignore */}
      })();
    }
    return ()=>{ mounted = false };
  }, [favProp, quote]);

  async function toggleFavorite(){
    if(fav){
      await removeFavorite(quote);
      setFav(false);
      onRemove && onRemove();
      // notify user
      if(Platform.OS === 'android') ToastAndroid.show('Removed from favorites', ToastAndroid.SHORT);
      else Alert.alert('Removed', 'Removed from favorites');
    }else{
      await saveFavorite(quote);
      setFav(true);
      if(Platform.OS === 'android') ToastAndroid.show('Added to favorites', ToastAndroid.SHORT);
      else Alert.alert('Saved', 'Added to favorites');
    }
  }

  async function onShare(){
    try{
      await Share.share({message: `"${quote.text}" — ${quote.author ?? 'Unknown'}`});
    }catch(e){ console.warn(e); }
  }

  const fade = useRef(new Animated.Value(0)).current;

  useEffect(()=>{
    Animated.timing(fade, {toValue:1,duration:400,useNativeDriver:true}).start();
  },[fade]);

  return (
    <Animated.View style={[styles.card, {opacity: fade}]}>
      <Text style={styles.text}>"{quote.text}"</Text>
      <Text style={styles.author}>— {quote.author ?? 'Unknown'}</Text>

      <View style={styles.row}>
        <TouchableOpacity accessibilityLabel="favorite" onPress={toggleFavorite} style={styles.button}>
          <Text style={styles.btnText}>{fav ? 'Unfavorite' : 'Favorite'}</Text>
        </TouchableOpacity>

        <TouchableOpacity accessibilityLabel="share" onPress={onShare} style={styles.button}>
          <Text style={styles.btnText}>Share</Text>
        </TouchableOpacity>

        {onRemove && (
          <TouchableOpacity accessibilityLabel="remove" onPress={onRemove} style={styles.buttonSecondary}>
            <Text style={styles.btnText}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:'rgba(255,255,255,0.95)', padding:16, borderRadius:12, marginBottom:12, elevation:2},
  text:{fontSize:18, marginBottom:8},
  author:{fontSize:14, color:'#333', marginBottom:8, fontStyle:'italic'},
  row:{flexDirection:'row', justifyContent:'flex-start'},
  button:{padding:8, backgroundColor:'#66a6ff', borderRadius:8, marginRight:8},
  buttonSecondary:{padding:8, backgroundColor:'#ff7b7b', borderRadius:8},
  btnText:{color:'#fff'}
});
