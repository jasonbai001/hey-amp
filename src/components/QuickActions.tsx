import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// 快捷操作组件
export default function QuickActions({ onAction }) {
  const actions = [
    { id: 'record', icon: 'create-outline', label: '记录', color: '#00d4ff' },
    { id: 'remind', icon: 'alarm-outline', label: '提醒', color: '#00ff88' },
    { id: 'brief', icon: 'sunny-outline', label: '简报', color: '#ff9500' },
    { id: 'search', icon: 'search-outline', label: '搜索', color: '#8b5cf6' },
  ];

  const handlePress = (id) => {
    switch (id) {
      case 'record':
        onAction('我想记录一个想法');
        break;
      case 'remind':
        onAction('帮我设置一个提醒');
        break;
      case 'brief':
        onAction('查看今日安排');
        break;
      case 'search':
        onAction('搜索我的记录');
        break;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.actionButton}
            onPress={() => handlePress(action.id)}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${action.color}20` }]}>
              <Ionicons name={action.icon} size={22} color={action.color} />
            </View>
            <Text style={styles.label}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  actionButton: {
    alignItems: 'center',
    gap: 6,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: '#8b949e',
    fontSize: 12,
    fontWeight: '500',
  },
});
