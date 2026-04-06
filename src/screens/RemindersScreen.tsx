import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// 提醒屏幕
export default function RemindersScreen() {
  const [reminders, setReminders] = useState([
    {
      id: '1',
      content: '给客户打电话',
      time: '2026-04-06T15:00:00',
      enabled: true,
      repeat: 'none',
    },
    {
      id: '2',
      content: '提交周报',
      time: '2026-04-07T17:00:00',
      enabled: true,
      repeat: 'weekly',
    },
    {
      id: '3',
      content: '团队周会',
      time: '2026-04-08T10:00:00',
      enabled: false,
      repeat: 'weekly',
    },
  ]);

  const toggleReminder = (id) => {
    setReminders(prev =>
      prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r)
    );
  };

  const deleteReminder = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRepeatLabel = (repeat) => {
    const labels = {
      none: '仅一次',
      daily: '每天',
      weekly: '每周',
      monthly: '每月',
    };
    return labels[repeat] || repeat;
  };

  const renderItem = ({ item }) => (
    <View style={[styles.reminderCard, !item.enabled && styles.reminderCardDisabled]}>
      <View style={styles.reminderContent}>
        <View style={styles.reminderHeader}>
          <Ionicons 
            name={item.enabled ? "alarm" : "alarm-outline"} 
            size={20} 
            color={item.enabled ? "#00d4ff" : "#8b949e"} 
          />
          <Text style={[styles.reminderTime, !item.enabled && styles.textDisabled]}>
            {formatTime(item.time)}
          </Text>
          {item.repeat !== 'none' && (
            <View style={styles.repeatBadge}>
              <Text style={styles.repeatText}>{getRepeatLabel(item.repeat)}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.reminderContent, !item.enabled && styles.textDisabled]}>
          {item.content}
        </Text>
      </View>
      <View style={styles.reminderActions}>
        <Switch
          value={item.enabled}
          onValueChange={() => toggleReminder(item.id)}
          trackColor={{ false: '#3e3e3e', true: '#00d4ff40' }}
          thumbColor={item.enabled ? '#00d4ff' : '#8b949e'}
        />
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => deleteReminder(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⏰ 提醒事项</Text>
        <Text style={styles.subtitle}>{reminders.filter(r => r.enabled).length} 个活跃提醒</Text>
      </View>

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="alarm-outline" size={64} color="#8b949e" />
            <Text style={styles.emptyText}>暂无提醒</Text>
            <Text style={styles.emptySubtext}>和 Amp 说"提醒我..."来创建</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.addButton}>
        <Ionicons name="add" size={28} color="#ffffff" />
        <Text style={styles.addButtonText}>新建提醒</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#8b949e',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  reminderCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  reminderCardDisabled: {
    opacity: 0.6,
  },
  reminderContent: {
    flex: 1,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  reminderTime: {
    fontSize: 14,
    color: '#00d4ff',
    fontWeight: '600',
  },
  repeatBadge: {
    backgroundColor: 'rgba(139,92,246,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  repeatText: {
    fontSize: 11,
    color: '#8b5cf6',
    fontWeight: '500',
  },
  textDisabled: {
    color: '#8b949e',
  },
  reminderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#8b949e',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00d4ff',
    margin: 16,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#0a0a0f',
    fontSize: 16,
    fontWeight: '600',
  },
});
