import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 记录列表屏幕
export default function RecordsScreen() {
  const [records, setRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    // 模拟数据
    const mockRecords = [
      { id: '1', content: '想做一个AI硬件产品', type: 'idea', timestamp: new Date().toISOString(), tags: ['创业', '硬件'] },
      { id: '2', content: '明天下午3点给客户打电话', type: 'reminder', timestamp: new Date().toISOString(), tags: ['工作'] },
      { id: '3', content: '产品团队会议讨论新功能', type: 'meeting', timestamp: new Date(Date.now() - 86400000).toISOString(), tags: ['工作', '会议'] },
    ];
    setRecords(mockRecords);
  };

  const getIcon = (type) => {
    const icons = {
      idea: '💡',
      task: '📝',
      meeting: '📅',
      reminder: '⏰',
      note: '📌',
    };
    return icons[type] || '📌';
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || record.type === filter;
    return matchesSearch && matchesFilter;
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <Text style={styles.recordIcon}>{getIcon(item.type)}</Text>
        <View style={styles.recordMeta}>
          <Text style={styles.recordType}>{item.type.toUpperCase()}</Text>
          <Text style={styles.recordTime}>
            {new Date(item.timestamp).toLocaleDateString()}
          </Text>
        </View>
      </View>
      <Text style={styles.recordContent}>{item.content}</Text>
      <View style={styles.tagsContainer}>
        {item.tags?.map((tag, index) => (
          <View key={index} style={styles.tag}>
            <Text style={styles.tagText}>#{tag}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 我的记录</Text>
        <Text style={styles.subtitle}>{records.length} 条记录</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8b949e" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索记录..."
          placeholderTextColor="#8b949e"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filterContainer}>
        {['all', 'idea', 'task', 'meeting'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? '全部' : f === 'idea' ? '想法' : f === 'task' ? '任务' : '会议'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredRecords}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无记录</Text>
            <Text style={styles.emptySubtext}>去和 Amp 聊聊吧！</Text>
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
  subtitle: {
    fontSize: 14,
    color: '#8b949e',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: '#ffffff',
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(0,212,255,0.2)',
    borderColor: '#00d4ff',
  },
  filterText: {
    color: '#8b949e',
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#00d4ff',
  },
  listContainer: {
    padding: 16,
  },
  recordCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  recordIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  recordMeta: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recordType: {
    fontSize: 12,
    color: '#00d4ff',
    fontWeight: '600',
  },
  recordTime: {
    fontSize: 12,
    color: '#8b949e',
  },
  recordContent: {
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 24,
    marginBottom: 10,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: 'rgba(139,92,246,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    color: '#8b5cf6',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#8b949e',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});
