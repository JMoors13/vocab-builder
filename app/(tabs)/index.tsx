import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type WordItem = {
  id: string;
  word: string;
  meaning: string;
};

export default function Home() {
  const [word, setWord] = useState<string>('');
  const [words, setWords] = useState<WordItem[]>([]);

  // Load saved words on app start
  useEffect(() => {
    const loadWords = async () => {
      try {
        const stored = await AsyncStorage.getItem('vocabWords');
        if (stored) setWords(JSON.parse(stored));
      } catch (e) {
        console.log('Error loading words', e);
      }
    };
    loadWords();
  }, []);

  // Save words whenever they change
  const saveWords = async (updatedWords: WordItem[]) => {
    try {
      await AsyncStorage.setItem('vocabWords', JSON.stringify(updatedWords));
    } catch (e) {
      console.log('Error saving words', e);
    }
  };

  const fetchDefinition = async () => {
    if (!word.trim()) return;

    try {
      const res = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
      );
      const meaning = res.data[0].meanings[0].definitions[0].definition;

      const newWord: WordItem = { id: Date.now().toString(), word, meaning };
      const updatedWords = [newWord, ...words];

      setWords(updatedWords);
      saveWords(updatedWords);
      setWord('');
    } catch (err) {
      Alert.alert('Not Found', 'Could not find a definition for this word.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📚 Vocabulary Builder</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter a word"
          value={word}
          onChangeText={setWord}
        />
        <Button title="Add" onPress={fetchDefinition} />
      </View>

      <FlatList
        data={words}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.wordCard}>
            <Text style={styles.word}>{item.word}</Text>
            <Text style={styles.meaning}>{item.meaning}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  inputContainer: { flexDirection: 'row', marginBottom: 15 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  wordCard: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
  word: { fontWeight: 'bold', fontSize: 18 },
  meaning: { color: '#555', marginTop: 5 },
});
