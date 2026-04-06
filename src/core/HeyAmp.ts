/**
 * Hey Amp Core - 复用之前的 Agent 逻辑
 * React Native 版本
 */

class HeyAmp {
  constructor(userId) {
    this.userId = userId;
    this.memory = new Map();
    this.reminders = [];
  }

  wakeUp() {
    const greetings = [
      "在呢老板！有什么吩咐？",
      "Hey！准备好改变世界了吗？",
      "随时待命！今天又有什么大计划？",
      "哟，终于想起我啦？😏",
      "在听呢，说吧！"
    ];
    return this.random(greetings);
  }

  record(userInput) {
    const timestamp = new Date().toISOString();
    const record = {
      id: this.generateId(),
      content: userInput,
      timestamp,
      type: this.classifyContent(userInput),
      tags: this.extractTags(userInput),
    };

    this.memory.set(record.id, record);

    const confirmations = {
      idea: [
        `💡 又一个改变世界的想法！已记录`,
        `收到！这个点子我给9分，还有1分等您实现 😏`,
        `Stark 也是从车库开始的！已保存`
      ],
      task: [
        `📝 任务get！我会盯着您的...我是说，提醒您 😅`,
        `交给我吧！保证不拖到最后一刻...大概 🤞`,
        `收到！已加入您的"待办清单豪华套餐"`
      ],
      meeting: [
        `📅 会议记录模式启动！我会像贾维斯一样全程陪护`,
        `好的，准备录音！希望这次会议不会太长...`,
        `会议记录已就绪。需要我顺便准备咖啡吗？☕`
      ],
      reminder: [
        `⏰ 提醒设置成功！我会准时 nag... 提醒您的 😇`,
        `收到！到时候我会像闹钟一样温柔地提醒您`,
        `好的，已设置。放心，我不会像您前任助理那样忘事的`
      ],
      note: [
        `📝 记下了！我会好好保管的`,
        `收到！这事儿我记下了`,
        `好的，已记录。要不要再加点标签？`
      ]
    };

    const type = record.type;
    const responses = confirmations[type] || confirmations.note;
    
    return {
      reply: this.random(responses),
      record,
      suggestions: this.generateSuggestions(type, userInput)
    };
  }

  setReminder(time, content, options = {}) {
    const reminder = {
      id: this.generateId(),
      time,
      content,
      location: options.location,
      repeat: options.repeat,
      createdAt: new Date().toISOString()
    };

    this.reminders.push(reminder);

    const responses = [
      `⏰ 提醒设置成功！我会准时 nag... 提醒您的 😇`,
      `收到！到时候我会像闹钟一样温柔地提醒您`,
      `好的，已设置。放心，我不会像您前任助理那样忘事的 🤫`
    ];

    if (options.location) {
      responses.push(`📍 位置提醒已设置！到达 ${options.location} 时我会提醒您`);
    }

    return {
      reply: this.random(responses),
      reminder
    };
  }

  generateDailyBrief(type = 'morning') {
    const records = Array.from(this.memory.values())
      .filter(r => this.isToday(r.timestamp))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (type === 'morning') {
      return this.generateMorningBrief(records);
    } else {
      return this.generateEveningBrief(records);
    }
  }

  generateMorningBrief(records) {
    const pendingTasks = records.filter(r => r.type === 'task');
    const todayMeetings = records.filter(r => r.type === 'meeting');
    const newIdeas = records.filter(r => r.type === 'idea');

    let brief = `🌅 早上好老板！\n\n`;
    
    if (pendingTasks.length === 0 && todayMeetings.length === 0) {
      brief += `今天看起来比较清闲呢，要不要搞点大事情？😏\n\n`;
    } else {
      brief += `今天您有 ${pendingTasks.length} 个待办事项`;
      if (todayMeetings.length > 0) {
        brief += `，${todayMeetings.length} 个会议`;
      }
      brief += `。\n\n`;
    }

    if (pendingTasks.length > 0) {
      brief += `🔥 优先级最高:\n`;
      brief += pendingTasks.slice(0, 3).map((t, i) => `${i + 1}. ${this.truncate(t.content, 30)}`).join('\n');
      brief += `\n\n`;
    }

    if (newIdeas.length > 0) {
      brief += `💡 您昨天还有 ${newIdeas.length} 个想法没实现呢，Stark 可不会拖延哦~\n\n`;
    }

    brief += `💪 加油！今天又是改变世界的一天！`;

    return brief;
  }

  generateEveningBrief(records) {
    const newIdeas = records.filter(r => r.type === 'idea');
    const completedTasks = records.filter(r => r.type === 'task');

    let brief = `🌙 今天辛苦了！\n\n`;
    brief += `📊 今日成就:\n`;
    brief += `• 记录了 ${records.length} 条笔记\n`;
    brief += `• 产生了 ${newIdeas.length} 个新想法\n`;
    brief += `• 设置了 ${this.reminders.length} 个提醒\n\n`;

    if (newIdeas.length > 0) {
      brief += `💡 今天的灵感:\n`;
      brief += newIdeas.map(i => `• "${this.truncate(i.content, 25)}"`).join('\n');
      brief += `\n\n`;
    }

    brief += `🌟 休息好了明天继续征服世界！`;

    return brief;
  }

  // 辅助方法
  classifyContent(input) {
    const lower = input.toLowerCase();
    if (lower.includes('会议') || lower.includes('开会') || lower.includes('讨论')) return 'meeting';
    if (lower.includes('提醒') || lower.includes('记得') || lower.includes('别忘了')) return 'reminder';
    if (lower.includes('做') || lower.includes('完成') || lower.includes('任务') || lower.includes('搞定')) return 'task';
    if (lower.includes('想法') || lower.includes('点子') || lower.includes('创意') || lower.includes('灵感')) return 'idea';
    return 'note';
  }

  extractTags(input) {
    const tags = [];
    const keywords = {
      '工作': ['会议', '客户', '项目', '报告', '老板'],
      '生活': ['购物', '家庭', '健康', '运动', '吃饭'],
      '学习': ['读书', '课程', '技能', '知识', '学习'],
      '创意': ['想法', '设计', '产品', '创业', '发明']
    };

    Object.entries(keywords).forEach(([tag, words]) => {
      if (words.some(w => input.includes(w))) tags.push(tag);
    });

    return tags;
  }

  generateSuggestions(type, content) {
    const suggestions = {
      idea: ['创建项目计划', '搜索相关资料', '设置跟进提醒'],
      task: ['分解子任务', '设置截止时间', '关联相关文档'],
      meeting: ['准备会议议程', '邀请参会人员', '预订会议室'],
      reminder: ['添加详细说明', '设置提前提醒', '关联位置'],
      note: ['添加标签', '设置提醒', '分享给团队']
    };

    return suggestions[type] || ['设置提醒', '添加标签', '分享'];
  }

  truncate(str, maxLength = 50) {
    return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
  }

  random(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  isToday(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }
}

export default HeyAmp;
