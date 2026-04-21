import { io } from 'socket.io-client';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

let chatSocket = null;
let mainSocket = null;

// Main socket — for ping:new broadcasts and ping:accepted notifications
export async function connectMainSocket(onNewPing, onPingAccepted, onPingResolved) {
  const token = await SecureStore.getItemAsync('firebase_token');
  mainSocket = io(BASE_URL, { auth: { token } });

  mainSocket.on('ping:new', onNewPing);
  if (onPingAccepted) mainSocket.on('ping:accepted', onPingAccepted);
  if (onPingResolved) mainSocket.on('ping:resolved', onPingResolved);

  return mainSocket;
}

export function disconnectMainSocket() {
  mainSocket?.disconnect();
  mainSocket = null;
}

// Chat namespace — for ephemeral room messaging
export async function connectChatSocket() {
  const token = await SecureStore.getItemAsync('firebase_token');
  chatSocket = io(`${BASE_URL}/chat`, { auth: { token } });
  return chatSocket;
}

export function getChatSocket() {
  return chatSocket;
}

export function disconnectChatSocket() {
  chatSocket?.disconnect();
  chatSocket = null;
}
