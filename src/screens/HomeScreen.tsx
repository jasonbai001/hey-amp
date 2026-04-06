import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeyAmp from '../core/HeyAmp';
import VoiceInput from '../components/VoiceInput';
import MessageBubble from '../components/MessageBubble';
import QuickActions from '../components/QuickActions';

const { width, height } = Dimensions.get('window');

// 主屏幕组件
export default function HomeScreen() {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [amp] = useState(() => new HeyAmp('user-001'));
  const flatListRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 欢迎消息
  useEffect(() => {
    const welcomeMessage = {
      id: 'welcome',
      type: 'amp',
      text: amp.wakeUp(),
      timestamp: new Date().toISOString(),
      quickReplies: ['记录想法', '设置提醒', '查看今日安排']
    };
    setMessages([welcomeMessage]);
    loadChatHistory();
  }, []);

  // 脉冲动画
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // 加载聊天记录
  const loadChatHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('chatHistory');
      if (history) {
        setMessages(JSON.parse(history));
      }
    } catch (error) {
      console.log('加载历史记录失败:', error);
    }
  };

  // 保存聊天记录
  const saveChatHistory = async (newMessages) => {
    try {
      await AsyncStorage.setItem('chatHistory', JSON.stringify(newMessages));
    } catch (error) {
      console.log('保存历史记录失败:', error);
    }
  };

  // 发送消息
  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;

    // 用户消息
    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');
    saveChatHistory(updatedMessages);

    // 模拟 Amp 思考
    setTimeout(async () => {
      let ampResponse;

      // 检测唤醒词
      if (text.toLowerCase().includes('hey amp') || text.toLowerCase().includes('heyamp')) {
        ampResponse = {
          id: (Date.now() + 1).toString(),
          type: 'amp',
          text: amp.wakeUp(),
          timestamp: new Date().toISOString(),
          quickReplies: ['记录想法', '设置提醒', '查看今日安排']
        };
      }
      // 检测提醒设置
      else if (text.includes('提醒') || text.includes('记得')) {
        const result = amp.setReminder(new Date().toISOString(), text);
        ampResponse = {
          id: (Date.now() + 1).toString(),
          type: 'amp',
          text: result.reply,
          timestamp: new Date().toISOString(),
          quickReplies: ['查看所有提醒', '设置另一个提醒']
        };
      }
      // 检测记录请求
      else {
        const result = amp.record(text);
        ampResponse = {
          id: (Date.now() + 1).toString(),
          type: 'amp',
          text: result.reply,
          timestamp: new Date().toISOString(),
          suggestions: result.suggestions,
          quickReplies: result.suggestions
        };
      }

      const finalMessages = [...updatedMessages, ampResponse];
      setMessages(finalMessages);
      saveChatHistory(finalMessages);
    }, 500);
  }, [messages, amp]);

  // 语音输入
  const handleVoiceResult = (text) => {
    sendMessage(text);
  };

  // 快速回复
  const handleQuickReply = (reply) => {
    if (reply === '记录想法') {
      sendMessage('我想记录一个想法');
    } else if (reply === '设置提醒') {
      sendMessage('帮我设置一个提醒');
    } else if (reply === '查看今日安排') {
      const brief = amp.generateDailyBrief('morning');
      const ampMessage = {
        id: Date.now().toString(),
        type: 'amp',
        text: brief,
        timestamp: new Date().toISOString(),
        isBrief: true
      };
      const updatedMessages = [...messages, ampMessage];
      setMessages(updatedMessages);
      saveChatHistory(updatedMessages);
    } else {
      sendMessage(reply);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* 背景渐变 */}
      <LinearGradient
        colors={['#0a0a0f', '#12121a', '#0f0f1a']}
        style={styles.background}
      />

      {/* 头部 */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>🚀</Text>
          <Text style={styles.brand}>Hey Amp</Text>
        </View>
        <View style={styles.headerRight}>
          <Animated.View style={[styles.pulseDot, { transform: [{ scale: pulseAnim }] }]} />
          <Text style={styles.statusText}>在线</Text>
        </View>
      </View>

      {/* 聊天区域 */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble 
            message={item} 
            onQuickReply={handleQuickReply}
          />
        )}
        contentContainerStyle={styles.chatContainer}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* 快捷操作 */}
      <QuickActions onAction={handleQuickReply} />

      {/* 输入区域 */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inputContainer}
      >
        <VoiceInput 
          onResult={handleVoiceResult}
          isListening={isListening}
          setIsListening={setIsListening}
        />
        
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="说点什么..."
            placeholderTextColor="#8b949e"
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    fontSize: 24,
  },
  brand: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  pulseDot: {
    width: 8,
    height: 8,
    backgroundColor: '#00ff88',
    borderRadius: 4,
  },
  statusText: {
    color: '#8b949e',
    fontSize: 13,
    fontWeight: '500',
  },
  chatContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10,10,15,0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    backgroundColor: '#00d4ff',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
});
