import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

// 消息气泡组件
export default function MessageBubble({ message, onQuickReply }) {
  const isUser = message.type === 'user';
  const isBrief = message.isBrief;

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.ampContainer]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
      )}
      
      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.ampBubble,
        isBrief && styles.briefBubble
      ]}>
        <Text style={[styles.text, isUser ? styles.userText : styles.ampText]}>
          {message.text}
        </Text>
        
        {/* 快捷回复按钮 */}
        {message.quickReplies && message.quickReplies.length > 0 && (
          <View style={styles.quickReplies}>
            {message.quickReplies.map((reply, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickReplyButton}
                onPress={() => onQuickReply(reply)}
              >
                <Text style={styles.quickReplyText}>{reply}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
      
      {isUser && (
        <View style={[styles.avatar, styles.userAvatar]}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 8,
    alignItems: 'flex-end',
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  ampContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,212,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  userAvatar: {
    backgroundColor: 'rgba(139,92,246,0.2)',
  },
  avatarText: {
    fontSize: 18,
  },
  bubble: {
    maxWidth: '75%',
    padding: 14,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: '#8b5cf6',
    borderBottomRightRadius: 4,
  },
  ampBubble: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  briefBubble: {
    backgroundColor: 'rgba(0,212,255,0.1)',
    borderColor: 'rgba(0,212,255,0.3)',
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },
  ampText: {
    color: '#ffffff',
  },
  quickReplies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  quickReplyButton: {
    backgroundColor: 'rgba(0,212,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,212,255,0.3)',
  },
  quickReplyText: {
    color: '#00d4ff',
    fontSize: 13,
    fontWeight: '500',
  },
});
