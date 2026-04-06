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

// 设置屏幕
export default function SettingsScreen() {
  const [settings, setSettings] = useState({
    voiceEnabled: true,
    notifications: true,
    darkMode: true,
    autoSync: false,
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsGroups = [
    {
      title: '通用',
      items: [
        { key: 'voiceEnabled', label: '语音输入', icon: 'mic', description: '启用语音唤醒和输入' },
        { key: 'notifications', label: '推送通知', icon: 'notifications', description: '接收提醒和简报' },
        { key: 'darkMode', label: '深色模式', icon: 'moon', description: '始终使用深色主题' },
      ],
    },
    {
      title: '数据',
      items: [
        { key: 'autoSync', label: '自动同步', icon: 'sync', description: '自动备份到云端' },
      ],
    },
  ];

  const renderSettingItem = (item) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIcon}>
        <Ionicons name={item.icon} size={22} color="#00d4ff" />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{item.label}</Text>
        <Text style={styles.settingDescription}>{item.description}</Text>
      </View>
      <Switch
        value={settings[item.key]}
        onValueChange={() => toggleSetting(item.key)}
        trackColor={{ false: '#3e3e3e', true: '#00d4ff40' }}
        thumbColor={settings[item.key] ? '#00d4ff' : '#8b949e'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚙️ 设置</Text>
      </View>

      <FlatList
        data={settingsGroups}
        keyExtractor={(item) => item.title}
        renderItem={({ item }) => (
          <View style={styles.group}>
            <Text style={styles.groupTitle}>{item.title}</Text>
            <View style={styles.groupContent}>
              {item.items.map((setting) => renderSettingItem(setting))}
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.version}>Hey Amp v1.0.0</Text>
            <Text style={styles.copyright}>© 2026 Amplifies AI</Text>
            <TouchableOpacity style={styles.aboutButton}>
              <Text style={styles.aboutText}>关于我们</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
  group: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8b949e',
    marginBottom: 12,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  groupContent: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(0,212,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 13,
    color: '#8b949e',
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  version: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  copyright: {
    fontSize: 13,
    color: '#8b949e',
    marginTop: 4,
  },
  aboutButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,212,255,0.1)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0,212,255,0.3)',
  },
  aboutText: {
    color: '#00d4ff',
    fontSize: 14,
    fontWeight: '600',
  },
});
