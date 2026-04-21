// ChatScreen — wired to real /chat socket namespace.
// Events per backend chat.handler.js:
//   client → server: join:room { room_id }, message:send { room_id, text }, quickreply:send { room_id, reply_key }
//   server → client: room:joined { room_id }, message:new { from, text, timestamp, is_quick_reply }, message:blocked { reason }

import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeroAvatar from '../../components/HeroAvatar';
import { StatusStrip, Tag, Eyebrow } from '../../components/hud';
import { Icon } from '../../components/icons';
import { connectChatSocket, getChatSocket, disconnectChatSocket } from '../../services/socket';
import useAuthStore from '../../store/useAuthStore';
import { colors, fonts, spacing, URGENCY } from '../../theme';

const QUICK_REPLIES = [
  { key: 'im_here',       label: "I'm here" },
  { key: 'on_my_way',     label: 'On my way' },
  { key: 'task_finished', label: 'Task finished' },
  { key: 'need_5_min',    label: 'Need 5 more minutes' },
];

export default function ChatScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { ping_id, ping_title, is_requester } = route.params || {};
  const myAlias = useAuthStore((s) => s.alias);

  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [joined, setJoined] = useState(false);
  const [sysError, setSysError] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    let socket;
    (async () => {
      try {
        socket = await connectChatSocket();
        socket.emit('join:room', { room_id: ping_id });

        socket.on('room:joined', () => setJoined(true));
        socket.on('message:new', (msg) => {
          setMessages((m) => [...m, { id: `${Date.now()}-${Math.random()}`, ...msg }]);
        });
        socket.on('message:blocked', (e) => {
          setMessages((m) => [...m, { id: `sys-${Date.now()}`, system: true, text: e.reason || 'Message blocked.' }]);
        });
        socket.on('error', (e) => {
          setSysError(e.message || 'Channel error');
        });
        socket.on('connect_error', () => setSysError('Cannot reach chat server'));
      } catch {
        setSysError('Cannot connect to chat');
      }
    })();
    return () => disconnectChatSocket();
  }, [ping_id]);

  function send() {
    const text = draft.trim();
    if (!text) return;
    const socket = getChatSocket();
    if (!socket) return;
    socket.emit('message:send', { room_id: ping_id, text });
    setDraft('');
  }

  function quick(reply_key) {
    const socket = getChatSocket();
    if (!socket) return;
    socket.emit('quickreply:send', { room_id: ping_id, reply_key });
  }

  const u = URGENCY.urgent; // visual accent only

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.headerWrap}>
        <StatusStrip district={joined ? 'ENCRYPTED · LIVE' : 'CONNECTING...'} />
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Text style={{ color: colors.fgMuted, fontSize: 18 }}>←</Text>
          </Pressable>
          <HeroAvatar size={32} color={u.color} alias={is_requester ? 'Responder' : 'Requester'} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.alias}>{ping_title || 'Channel'}</Text>
            <Text style={styles.sub}>
              {sysError ? sysError.toUpperCase() : 'SESSION EXPIRES ON RESOLVE +30m'}
            </Text>
          </View>
          <Tag color={sysError ? colors.amber : colors.jade}>{sysError ? 'OFFLINE' : 'GUARDED'}</Tag>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top + 20}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <Bubble m={item} myAlias={myAlias} />}
          contentContainerStyle={{ padding: 14, paddingBottom: 20, flexGrow: 1 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd?.({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>
                {joined ? 'NO MESSAGES YET · SAY HI' : 'ESTABLISHING CHANNEL...'}
              </Text>
            </View>
          }
        />

        <View style={styles.quickWrap}>
          <Eyebrow color={colors.fgDim}>QUICK REPLY</Eyebrow>
          <View style={styles.quickRow}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={QUICK_REPLIES}
              keyExtractor={(q) => q.key}
              renderItem={({ item }) => (
                <Pressable style={styles.quickChip} onPress={() => quick(item.key)}>
                  <Text style={styles.quickText}>▸ {item.label}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>

        <View style={[styles.composerBar, { paddingBottom: insets.bottom + 10 }]}>
          <View style={styles.inputWrap}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Type... (PII auto-masked)"
              placeholderTextColor={colors.fgDim}
              style={styles.input}
              onSubmitEditing={send}
            />
            <Pressable onPress={send} style={{ padding: 4 }}>
              <Icon.send size={16} color={colors.crimson} />
            </Pressable>
          </View>
          <Pressable style={styles.qrBtn} onPress={() => navigation.navigate('QRGenerate', { ping_id })}>
            <Icon.qr size={14} color={colors.bg0} />
            <Text style={styles.qrBtnText}>QR</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Bubble({ m, myAlias }) {
  if (m.system) {
    return (
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <View style={styles.sysBubble}>
          <Text style={styles.sysText}>⚠  {m.text}</Text>
        </View>
      </View>
    );
  }
  const mine = m.from === myAlias;
  const time = m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <View style={{ alignItems: mine ? 'flex-end' : 'flex-start', marginBottom: 6 }}>
      <View
        style={[
          styles.bubble,
          mine
            ? { backgroundColor: colors.crimson + '22', borderColor: colors.crimson + '44' }
            : { backgroundColor: colors.bg2, borderColor: colors.line2 },
        ]}
      >
        <Text style={styles.bubbleText}>{m.text}</Text>
        {m.is_quick_reply && (
          <View style={styles.quickTag}>
            <Text style={styles.quickTagText}>QUICK</Text>
          </View>
        )}
      </View>
      <Text style={[styles.time, { textAlign: mine ? 'right' : 'left' }]}>
        {mine ? 'you' : `@${m.from}`} · {time}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg0 },
  headerWrap: { backgroundColor: colors.bg1, borderBottomWidth: 1, borderBottomColor: colors.line },
  headerRow: { flexDirection: 'row', alignItems: 'center', padding: 10, gap: 8 },
  alias: { fontFamily: fonts.serifItalic, fontSize: 15, color: colors.fg },
  sub: { fontFamily: fonts.mono, fontSize: 9, color: colors.fgDim, letterSpacing: 1.2, marginTop: 1 },

  bubble: { maxWidth: '78%', paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, position: 'relative' },
  bubbleText: { fontSize: 13, lineHeight: 18, fontFamily: fonts.sans, color: colors.fg },
  quickTag: { position: 'absolute', top: -8, right: 6, backgroundColor: colors.bg0, paddingHorizontal: 4 },
  quickTagText: { fontFamily: fonts.mono, fontSize: 8, color: colors.cobalt, letterSpacing: 0.8 },
  time: { fontFamily: fonts.mono, fontSize: 8, color: colors.fgDim, letterSpacing: 0.6, marginTop: 2 },

  sysBubble: {
    borderWidth: 1, borderStyle: 'dashed', borderColor: colors.amber + '66',
    backgroundColor: colors.amber + '10',
    paddingHorizontal: 10, paddingVertical: 6, maxWidth: '92%',
  },
  sysText: { fontFamily: fonts.mono, fontSize: 10, color: colors.amber, letterSpacing: 0.6 },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.fgDim, letterSpacing: 2 },

  quickWrap: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderTopWidth: 1, borderTopColor: colors.line,
    backgroundColor: colors.bg1,
  },
  quickRow: { marginTop: 6 },
  quickChip: {
    borderWidth: 1, borderColor: colors.cobalt + '66',
    paddingHorizontal: 10, paddingVertical: 6, marginRight: 6,
  },
  quickText: { fontFamily: fonts.mono, fontSize: 10, color: colors.fg, letterSpacing: 0.6 },

  composerBar: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: colors.line,
    backgroundColor: colors.bg0,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: colors.line2,
    backgroundColor: colors.bg1,
    paddingHorizontal: 12, paddingVertical: 8, gap: 8,
  },
  input: { flex: 1, color: colors.fg, fontFamily: fonts.sans, fontSize: 13, padding: 0 },
  qrBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.jade, paddingHorizontal: 12, paddingVertical: 9,
  },
  qrBtnText: { fontFamily: fonts.monoBold, fontSize: 10, color: colors.bg0, letterSpacing: 1.6 },
});
