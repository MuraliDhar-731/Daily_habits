import React, { useEffect } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    responseType: 'id_token'
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = (response.params as any).id_token;
      if (idToken) {
        const credential = GoogleAuthProvider.credential(idToken);
        signInWithCredential(auth, credential).catch((e) => {
          console.error(e);
          Alert.alert('Sign-in failed', String(e));
        });
      }
    }
  }, [response]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f8fafc' }}>
      <Text style={{ fontSize: 26, fontWeight: '800', marginBottom: 12 }}>Habit Tracker</Text>
      <Text style={{ color: '#6b7280', textAlign: 'center', marginBottom: 24 }}>Sign in with Google to back up your data and sync across devices.</Text>

      <Pressable
        disabled={!request}
        onPress={() => promptAsync({ useProxy: true })}
        style={{ backgroundColor: '#111827', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12 }}
      >
        <Text style={{ color: 'white', fontWeight: '700' }}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}
