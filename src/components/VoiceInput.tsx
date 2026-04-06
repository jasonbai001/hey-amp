import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

// 语音输入组件
export default function VoiceInput({ onResult, isListening, setIsListening }) {
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const startListening = async () => {
    setIsListening(true);
    
    // 播放提示音
    Speech.speak('我在听', {
      language: 'zh-CN',
      rate: 1.2,
    });

    // 模拟语音识别（实际项目中使用 react-native-voice）
    setTimeout(() => {
      setIsListening(false);
      onResult('Hey Amp，帮我记录一个想法');
    }, 3000);
  };

  const stopListening = () => {
    setIsListening(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, isListening && styles.buttonActive]}
        onPressIn={startListening}
        onPressOut={stopListening}
        activeOpacity={0.8}
      >
        <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]} />
        <View style={styles.iconContainer}>
          <Ionicons 
            name={isListening ? "mic" : "mic-outline"} 
            size={28} 
            color={isListening ? "#00ff88" : "#ffffff"} 
          />
        </View>
      </TouchableOpacity>
      <Text style={styles.hint}>
        {isListening ? '松开结束' : '按住说话'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 12,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,212,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,212,255,0.5)',
  },
  buttonActive: {
    backgroundColor: 'rgba(0,255,136,0.2)',
    borderColor: '#00ff88',
  },
  pulseRing: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,212,255,0.3)',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hint: {
    color: '#8b949e',
    fontSize: 12,
    marginTop: 8,
  },
});
