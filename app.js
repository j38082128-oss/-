/**
 * 我们的两个人 - 核心业务逻辑
 * 纯原生 ES6 + Supabase JS SDK v2，无第三方构建依赖
 */
(function () {
  'use strict';

  const cfg = window.APP_CONFIG || {};
  const isConfigured =
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !cfg.SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');

  const supabaseClient = isConfigured
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  const BUCKET = cfg.STORAGE_BUCKET || 'couple-media';
  const APP_VERSION = 'v12.1';
  const ADMIN_USER_ID = 'e5bea047-5b09-48cd-b85e-f7527350ea12';
  let deferredInstallPrompt = null;

  const CHANGELOG_ITEMS = [
    {
      version: 'v12.1',
      releasedAt: '2027-01-02 21:10:33',
      title: '精准修复日历格、每日一题历史卡片边界与轻盈质感阴影',
      notes: [
        '修正心情日历单元格（.mood-day-cell）样式，每个日期都有清晰的浅底与细边框，不再是漂浮数字',
        '重构每日一题历史记录（.daily-qa-hist-item）为精致独立小卡片，层次分明',
        '恢复轻量静态环境阴影（零动画、零 GPU 负担），搭配高质感双模式细边框找回高级立体感'
      ]
    },
    {
      version: 'v12.0',
      releasedAt: '2027-01-02 20:35:45',
      title: '清晰边界重绘、Telegram 风格底栏与 SE 极速性能版',
      notes: [
        '全面强化浅色/深色双模式下的卡片、嵌套块、日历格与列表分隔线边界，彻底告别“融成一片”',
        '重构底部导航为 Telegram 风格全宽贴底栏（去掉旧胶囊圆角遗留，改为图标柔和胶囊高亮）',
        '主页首屏外卡片开启 content-visibility 懒渲染并精简阴影模糊，老款 iPhone SE 更省电丝滑',
        '修复心情打卡详情内边距贴边、输入框提示文字截断与返回顶部按钮遮挡问题'
      ]
    },
    {
      version: 'v11.3',
      releasedAt: '2027-01-02 17:17:16',
      title: '加载文案优化、单字头像生成与全站对齐精修',
      notes: [
        '数据未加载完成时，主视觉卡片不再闪现「相伴 0 天」，改为温柔的「美好正在酝酿中...」',
        '设置页新增「单字头像生成」：可输入任意单字（留空自动取昵称首字）+ 4 套色板一键生成上传，管理员也可为伴侣生成',
        '全面修正浅色模式与全站文字、按钮的居中与换行对齐，更新日志精确到秒'
      ]
    },
    {
      version: 'v11.2',
      releasedAt: '2027-01-02 09:33:02',
      title: '日间模式全面修复、顶栏一键切换与 SE 小屏精修',
      notes: [
        '修复日间模式下主视觉卡片、底栏仍为黑色及天气/寄语卡片白字看不清的问题，建立完整日夜双模式色板',
        '顶栏新增日间/暗夜模式一键切换按钮（手机端与电脑端均可随时点击）',
        '修复主视觉弯月在窄屏被裁切的问题，优化 iPhone SE（320px）顶栏、伴侣胶囊与并列卡片间距'
      ]
    },
    {
      version: 'v11.1',
      releasedAt: '2027-01-02 01:23:10',
      title: '严格对齐 Dark Romantic 效果图排版与间距',
      notes: [
        '重构顶栏：双行标题 + 在线状态点 + 右侧重叠双人头像与精简设置图标',
        '重构主视觉卡片：左侧弯月星点、居中横向「相伴天」、简洁倒计时胶囊与双人城市/昵称条',
        '重构双城天气（左右温度 + 斜线分隔）、今日寄语卡片与 2×2 横向统计卡（回忆/日记/本月打卡/想念）',
        '底部导航栏增加当前项玫瑰粉顶部指示线，精准调整间距不挤不散'
      ]
    },
    {
      version: 'v11.0',
      releasedAt: '2027-01-02 01:06:58',
      title: 'Dark Romantic 暗夜浪漫主义全面视觉升级',
      notes: [
        '全新深紫黑底色（#100D18）配玫瑰粉（#E99BAE）与香槟金（#E7C58D）强调色，默认开启暗夜浪漫主题',
        '底部导航精简为「首页 / 心情 / 数据 / 照片 / 我的」五项极简图标栏，完整保留全部 7 大功能模块与子切换',
        '保持零构建原生架构与低核显性能保护，无大面积持续模糊动画'
      ]
    },
    {
      version: 'v10.3.1',
      releasedAt: '2027-01-01 16:51:00',
      title: 'iPhone SE 按钮对齐与周报海报间距修复',
      notes: [
        '修复弹窗关闭 × 与切换周 < > 按钮在 iPhone SE 上变形拉扁/不对齐的问题',
        '修复心情周报海报底部页脚文字贴住「周日」边框的问题',
        '优化周报弹窗在 568px 小屏上的高度与滚动，保证底部保存按钮完整可见'
      ]
    },
    {
      version: 'v10.3',
      releasedAt: '2027-01-01 14:37:00',
      title: '管理员修改伴侣资料与日志实时同步',
      notes: [
        '设置页新增「伴侣资料管理」（仅管理员可见），可直接替对方更换头像、昵称与所在城市',
        '版本号与「更新日志」改为由当前版本动态同步显示'
      ]
    },
    {
      version: 'v10.2',
      releasedAt: '2027-01-01 14:31:00',
      title: 'iPhone SE 状态栏与深色天数卡片修复',
      notes: [
        '修复 iOS 添加到主屏幕后顶部状态栏遮挡导航栏的问题',
        '修复黑夜模式下「已经在一起天数」方框发白低对比度的问题'
      ]
    },
    {
      version: 'v10.1',
      releasedAt: '2027-01-01 14:25:00',
      title: '低功耗 / 核显性能急救',
      notes: [
        '移除持续漂移的模糊极光球与大面积卡片冗余模糊，大幅降低 CPU/GPU 占用'
      ]
    },
    {
      version: 'v10.0',
      releasedAt: '2027-01-01 14:11:00',
      title: '双人回顾海报、PWA 主屏幕与版本号',
      notes: [
        '新增「双人数据回顾墙」，一键生成年度/累计海报图或复制文字版',
        '支持 PWA「添加到主屏幕」，手机端全屏打开像原生双人 App 一样',
        '页脚与设置页新增版本号显示，并支持点击查看历次更新日志'
      ]
    }
  ];

  // 心动盲盒题库（异地线上专版：温柔甜系 & 微醺撩人，无需身体接触）
  const GAME_DECKS = {
    sweet: {
      '真心话': [
        '说出第一次觉得“就是他了”的那一瞬间。',
        '异地最想念对方身上的哪一个细节或声音？',
        '最近一次翻聊天记录或照片偷笑，是因为什么？',
        '下次见面第一天，你最想和对方一起做的第一件事是什么？',
        '对方在视频或语音里做什么动作或语气时，你会觉得他特别可爱？',
        '在你心里，两个人最默契的瞬间是哪一次？'
      ],
      '大冒险': [
        '立刻拍一张你现在所处环境或自拍的照片发给对方。',
        '发一条至少 15 秒的语音，认真夸对方 3 个具体的优点。',
        '挂着语音安静待 3 分钟，什么都不干只听彼此的呼吸和环境音。',
        '用最温柔的声音，发一条平时不好意思打字说的语音情话。',
        '给对方点一杯喜欢喝的奶茶或小零食，或者发一个专属小红包。',
        '打开「我们的回忆」，挑一张最喜欢的合照在留言板写出当时的心情。'
      ]
    },
    spicy: {
      '真心话': [
        '实话实说，你最喜欢对方身材或声音的哪一个特点？',
        '最近一次突然特别想听对方声音、或者想他想得睡不着是什么时候？',
        '见面后的第一个晚上，如果只有你们两个人，你最想做什么？',
        '你觉得对方穿什么衣服（或视频里什么状态）最让你心动？',
        '说一个你一直想在语音或视频里和对方尝试的小互动。',
        '如果现在给你一张“今晚线上完全听我的”特权券，你会怎么用？'
      ],
      '大冒险': [
        '立刻开语音或视频，贴近麦克风用低沉一点的声音叫对方一声“宝贝”。',
        '拍一张锁骨、手腕或者刚洗完澡穿睡衣的局部照发给对方。',
        '语音或视频连麦对视/听声音 20 秒不许笑场，谁先笑谁输。',
        '今晚视频连麦一起泡脚或敷面膜，聊到想睡为止。',
        '在留言板写一句只有你们两个人才能看懂的“暗号情话”。',
        '现在立刻兑现对方最近一次发在「线上申请单」里的要求。'
      ]
    },
    wild: {
      '真心话': [
        '坦白说，对方哪一个动作、表情或低沉的语气最容易让你瞬间上头？',
        '如果今晚你们没有隔着屏幕、就在同一张床上，你最想先做什么？',
        '说出你脑海里幻想过最多次、但还没好意思直接开口的两个人独处场景。',
        '你觉得自己在这段关系里更偏向主导的一方，还是更享受被对方掌控的感觉？',
        '最近一次因为想对方而心里痒痒、睡不着，具体想到了什么画面？',
        '下次见面关上门后的前十分钟，你希望对方怎么对你？',
        '有没有哪一句平时不敢在白天发、只敢在深夜对他说的话？现在说出来。'
      ],
      '大冒险': [
        '贴近麦克风用最贴耳、低沉的声音，慢速叫对方三声昵称，再补一句深夜悄悄话。',
        '拍一张只在今晚发给他的氛围感局部照（锁骨、腹肌线条或刚洗完澡的背影，自愿为前提）。',
        '发起 3 分钟语音连麦，这 3 分钟里完全由对方出题、你负责乖乖照做。',
        '把手机灯调暗开视频 30 秒，不许说话只用眼神盯着镜头看对方，谁先挪开眼算输。',
        '在「线上申请单」里立刻发一条今晚最想兑现的专属请求，不许敷衍。',
        '录一条 20 秒的喘息或贴耳低语晚安语音，用平时绝对不会发给别人的语气。',
        '给对方描述一个今晚视频连麦时的“专属暗号”，以后只要一发出来彼此就懂。'
      ]
    }
  };

  const MOOD_OPTIONS = [
    { key: 'happy', emoji: '😊', label: '开心' },
    { key: 'love', emoji: '🥰', label: '心动' },
    { key: 'calm', emoji: '😌', label: '平静' },
    { key: 'tired', emoji: '🥱', label: '累了' },
    { key: 'missing', emoji: '🥺', label: '想你' },
    { key: 'sad', emoji: '😔', label: '低落' },
    { key: 'spicy', emoji: '🔥', label: '上头' }
  ];

  const STATUS_PRESETS = [
    { emoji: '💭', text: '在想你' },
    { emoji: '💼', text: '搬砖中' },
    { emoji: '🐟', text: '摸鱼中' },
    { emoji: '🚿', text: '刚洗完澡' },
    { emoji: '😴', text: '准备睡了' },
    { emoji: '🎮', text: '打游戏中' },
    { emoji: '🍜', text: '吃饭中' },
    { emoji: '🎧', text: '想听你声音' }
  ];

  const DAILY_QA_QUESTIONS = [
    '你觉得对方做什么小动作最让你心动或破防？',
    '第一次见面对方给你留下最深的印象是什么？',
    '最近一次偷偷想对方想到笑，是因为哪件事？',
    '如果现在有一张瞬间传送券，你最想拉他去哪？',
    '你觉得我们俩最互补的一点是什么？',
    '对方发来的哪句话或语音，你印象最深、甚至舍不得删？',
    '最近一次吃醋或者有点小失落，是因为什么？',
    '下次见面第一件事，你最想先抱多久？',
    '你觉得对方身上最被低估的优点是什么？',
    '异地最难熬的时刻，通常是什么时候？',
    '有什么话你一直想跟他说，但平时不太好意思开口？',
    '对方最像哪一种小动物？为什么？',
    '如果用一首歌形容我们最近的状态，你会选哪首？',
    '你更喜欢白天粘在一起聊天，还是深夜挂着语音？',
    '哪一次吵架或小别扭之后，你反而觉得我们更近了？',
    '你希望十年后的我们，过着什么样的日常？',
    '说出对方一个只有你才知道的小习惯。',
    '你觉得谁在这段关系里更爱撒娇？举个例子！',
    '在对方眼里，你觉得自己最吸引他的地方是什么？',
    '最近有没有哪个瞬间，突然特别感谢能遇到对方？',
    '如果你能偷看对方手机里的一样东西，你最想看什么？',
    '下次一起去旅行，你最期待的城市或景点是哪里？',
    '对方做过哪件小事让你觉得“他真的好在乎我”？',
    '今晚如果只能提一个小要求，你最想让对方做什么？'
  ];

  const WHEEL_PRESETS = {
    boss: {
      topic: '今晚听谁的',
      options: ['今晚听车车的', '今晚听阿琪的', '猜拳三局两胜', '一起打语音商量', '听先发晚安那位的', '明天再算总账']
    },
    movie: {
      topic: '连麦干什么',
      options: ['一起看电影', '纯挂语音聊天', '玩双人游戏', '一起听歌发呆', '互发今日自拍', '真心话大冒险']
    },
    dare: {
      topic: '深夜小惩罚',
      options: ['发语音叫三声宝贝', '拍一张局部氛围照', '立刻兑现申请单', '低声哄对方五分钟', '发个专属小红包', '免死金牌逃过一劫']
    }
  };

  const GREETING_PRESETS = [
    '今天也要一起好好生活呀',
    '隔着屏幕也在想你',
    '早点睡，记得照顾好自己',
    '今天也超喜欢你',
    '忙碌的时候也要记得喝水',
    '等下次见面一定要抱很久',
    '今晚记得连麦呀'
  ];

  // 全局内存状态（退出登录时必须彻底清空）
  const state = {
    session: null,
    user: null,
    coupleId: null,
    couple: null,
    profiles: [],
    memories: [],
    diaries: [],
    anniversaries: [],
    messages: [],
    loveRequests: [],
    gameDraws: [],
    moods: [],
    diaryFilter: 'all',
    drawMode: 'sweet',
    moodMonth: '',
    moodSelectedDate: '',
    moodPickerKey: 'happy',
    moodViewFilter: 'all',
    colorMode: 'light',
    reportWeekOffset: 0,
    missPokes: [],
    dailyQa: [],
    wheelSpins: [],
    wheelTopic: '今晚听谁的',
    wheelOptions: [...WHEEL_PRESETS.boss.options],
    wheelAngle: 0,
    wheelSpinning: false,
    selectedStatusEmoji: '💭',
    weatherCache: new Map(),
    lastWeatherKey: '',
    realtimeChannel: null,
    signedUrlCache: new Map(),
    diaryAutosaveTimer: null
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    bootLoader: $('boot-loader'),
    loginView: $('login-view'),
    appShell: $('app-shell'),
    configWarning: $('config-warning'),
    loginForm: $('login-form'),
    loginEmail: $('login-email'),
    loginPassword: $('login-password'),
    loginError: $('login-error'),
    loginSubmit: $('login-submit'),
    networkBanner: $('network-banner'),
    syncStatus: $('sync-status'),
    toastContainer: $('toast-container')
  };

  // =========================================================================
  // 轻量全屏烟花特效（当申请被对方同意时触发）
  // =========================================================================
  function launchFireworks() {
    if (document.querySelector('.fireworks-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'fireworks-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    document.body.appendChild(canvas);

    const colors = ['#D89A9E', '#F2C6A0', '#E88B95', '#FFD79A', '#A8CBB7', '#F4A28C'];
    const particles = [];

    function spawnBurst(cx, cy) {
      const count = 42;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 4.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          size: 2.5 + Math.random() * 2.5,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.5, h * 0.35);
    setTimeout(() => spawnBurst(w * 0.28, h * 0.42), 260);
    setTimeout(() => spawnBurst(w * 0.72, h * 0.38), 520);
    setTimeout(() => spawnBurst(w * 0.5, h * 0.26), 860);

    let frameId;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085;
        p.vx *= 0.985;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (particles.length > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        canvas.remove();
      }
    }
    frameId = requestAnimationFrame(tick);

    setTimeout(() => {
      if (canvas.parentNode) {
        cancelAnimationFrame(frameId);
        canvas.remove();
      }
    }, 4000);
  }

  // =========================================================================
  // 工具函数
  // =========================================================================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info') {
    const div = document.createElement('div');
    div.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
    div.textContent = message;
    els.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 3400);
  }

  function todayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatChineseDate(isoDate) {
    if (!isoDate) return '-';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${y}年${m}月${d}日 ${weekdays[dt.getDay()]}`;
  }

  function formatTimestamp(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hh}:${mm}`;
  }

  function daysBetween(startIso, endIso) {
    const [sy, sm, sd] = startIso.split('-').map(Number);
    const [ey, em, ed] = endIso.split('-').map(Number);
    const startUtc = Date.UTC(sy, sm - 1, sd);
    const endUtc = Date.UTC(ey, em - 1, ed);
    return Math.floor((endUtc - startUtc) / 86400000);
  }

  function calcNextAnniversaryDays(eventDateIso, isAnnual) {
    const todayStr = todayIsoDate();
    if (!isAnnual) {
      return daysBetween(todayStr, eventDateIso);
    }
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const [, em, ed] = eventDateIso.split('-').map(Number);
    let targetYear = ty;
    if (em < tm || (em === tm && ed < td)) {
      targetYear += 1;
    }
    const nextIso = `${targetYear}-${String(em).padStart(2, '0')}-${String(ed).padStart(2, '0')}`;
    return daysBetween(todayStr, nextIso);
  }

  function updateMetaThemeColor() {
    const theme = document.documentElement.getAttribute('data-theme') || 'cream';
    const isDark = document.documentElement.getAttribute('data-color-mode') === 'dark';
    const themeColorMap = { cream: '#F8F3EB', blush: '#FAF2F2', latte: '#F3ECE3' };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#100D18' : (themeColorMap[theme] || '#F8F3EB'));
  }

  function applyTheme(theme) {
    const valid = ['cream', 'blush', 'latte'].includes(theme) ? theme : 'cream';
    document.documentElement.setAttribute('data-theme', valid);
    updateMetaThemeColor();
  }

  function applyColorMode(mode) {
    const valid = mode === 'dark' ? 'dark' : 'light';
    state.colorMode = valid;
    document.documentElement.setAttribute('data-color-mode', valid);
    try {
      localStorage.setItem('couple_color_mode', valid);
    } catch (_) {}
    const iconEl = $('color-mode-icon');
    const textEl = $('color-mode-text');
    if (iconEl) iconEl.textContent = valid === 'dark' ? '☀️' : '🌙';
    if (textEl) textEl.textContent = valid === 'dark' ? '浅色' : '黑夜';
    document.querySelectorAll('[data-set-color-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setColorMode === valid);
    });
    updateMetaThemeColor();
  }

  function getProfileById(userId) {
    return state.profiles.find((p) => p.id === userId) || null;
  }

  function getNickname(userId) {
    const p = getProfileById(userId);
    if (p && p.nickname) return p.nickname;
    return userId === state.user?.id ? '我' : '伴侣';
  }

  function compressImage(file, maxWidth = 1600, quality = 0.85) {
    return new Promise((resolve, reject) => {
      if (file.type === 'image/gif') {
        resolve(file);
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error('图片解析失败'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) reject(new Error('图片压缩失败'));
              else resolve(blob);
            },
            'image/jpeg',
            quality
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function getSignedUrl(path) {
    if (!path || !supabaseClient) return '';
    const cached = state.signedUrlCache.get(path);
    const now = Date.now();
    if (cached && cached.expiresAt > now + 60_000) {
      return cached.url;
    }
    const { data, error } = await supabaseClient.storage
      .from(BUCKET)
      .createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) {
      return '';
    }
    state.signedUrlCache.set(path, {
      url: data.signedUrl,
      expiresAt: now + 3600 * 1000
    });
    return data.signedUrl;
  }

  function renderAvatarElement(container, profile, fallbackLabel) {
    if (!container) return;
    const label = (profile?.nickname || fallbackLabel || '爱').slice(0, 1);
    container.innerHTML = '';
    if (profile?.avatar_path) {
      const img = document.createElement('img');
      img.alt = `${profile.nickname || fallbackLabel}头像`;
      container.appendChild(img);
      getSignedUrl(profile.avatar_path).then((url) => {
        if (url) img.src = url;
        else container.textContent = label;
      });
    } else {
      container.textContent = label;
    }
  }

  // =========================================================================
  // 认证与空间数据清理
  // =========================================================================
  function clearPrivateState() {
    if (state.realtimeChannel && supabaseClient) {
      supabaseClient.removeChannel(state.realtimeChannel);
      state.realtimeChannel = null;
    }
    clearTimeout(state.diaryAutosaveTimer);
    state.session = null;
    state.user = null;
    state.coupleId = null;
    state.couple = null;
    state.profiles = [];
    state.memories = [];
    state.diaries = [];
    state.anniversaries = [];
    state.messages = [];
    state.loveRequests = [];
    state.gameDraws = [];
    state.moods = [];
    state.missPokes = [];
    state.dailyQa = [];
    state.wheelSpins = [];
    state.signedUrlCache.clear();

    [
      'home-recent-memories',
      'home-recent-diaries',
      'home-requests-list',
      'mood-calendar-grid',
      'mood-day-detail',
      'memories-list',
      'diaries-list',
      'anniversaries-list',
      'messages-list',
      'love-requests-list',
      'game-draws-list',
      'next-anniversary-banner'
    ].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = '';
    });
    const homeReqSection = $('home-requests-section');
    if (homeReqSection) homeReqSection.classList.add('hidden');
    $('home-avatar-me').innerHTML = '';
    $('home-avatar-partner').innerHTML = '';
    $('settings-avatar-preview').innerHTML = '';
    applyTheme('cream');
  }

  function showLoginView() {
    els.bootLoader.classList.add('hidden');
    els.appShell.classList.add('hidden');
    els.loginView.classList.remove('hidden');
  }

  function showAppShell() {
    els.bootLoader.classList.add('hidden');
    els.loginView.classList.add('hidden');
    els.appShell.classList.remove('hidden');
  }

  // =========================================================================
  // 数据加载与 Realtime 实时同步
  // =========================================================================
  async function loadCoupleContextAndData() {
    if (!supabaseClient || !state.user) return;

    const { data: memberRow, error: memberErr } = await supabaseClient
      .from('couple_members')
      .select('couple_id')
      .eq('user_id', state.user.id)
      .maybeSingle();

    if (memberErr || !memberRow) {
      showToast('该账号尚未绑定双人空间，请联系管理员配置。', 'error');
      await supabaseClient.auth.signOut();
      clearPrivateState();
      showLoginView();
      return;
    }

    state.coupleId = memberRow.couple_id;

    const [coupleRes, profilesRes, memoriesRes, diariesRes, annivRes, msgRes, reqRes, drawRes, moodRes, missRes, qaRes, wheelRes] = await Promise.all([
      supabaseClient.from('couples').select('*').eq('id', state.coupleId).single(),
      supabaseClient.from('profiles').select('*').eq('couple_id', state.coupleId),
      supabaseClient
        .from('memories')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('memory_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabaseClient
        .from('diaries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('diary_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabaseClient
        .from('anniversaries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('event_date', { ascending: true }),
      supabaseClient
        .from('messages')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabaseClient
        .from('love_requests')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabaseClient
        .from('game_draws')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(30),
      supabaseClient
        .from('mood_entries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('mood_date', { ascending: false }),
      supabaseClient
        .from('miss_pokes')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(300),
      supabaseClient
        .from('daily_qa')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('question_date', { ascending: false })
        .limit(60),
      supabaseClient
        .from('wheel_spins')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(20)
    ]);

    if (coupleRes.error) {
      showToast('加载空间数据失败，请检查网络后重试', 'error');
      return;
    }

    state.couple = coupleRes.data;
    state.profiles = profilesRes.data || [];
    state.memories = memoriesRes.data || [];
    state.diaries = diariesRes.data || [];
    state.anniversaries = annivRes.data || [];
    state.messages = msgRes.data || [];
    state.loveRequests = reqRes.data || [];
    state.gameDraws = drawRes.data || [];
    state.moods = moodRes?.error ? [] : (moodRes?.data || []);
    state.missPokes = missRes?.error ? [] : (missRes?.data || []);
    state.dailyQa = qaRes?.error ? [] : (qaRes?.data || []);
    state.wheelSpins = wheelRes?.error ? [] : (wheelRes?.data || []);
    const todayNow = todayIsoDate();
    if (!state.moodSelectedDate) state.moodSelectedDate = todayNow;
    if (!state.moodMonth) state.moodMonth = todayNow.slice(0, 7);

    if (!getProfileById(state.user.id)) {
      const defaultName = (state.user.email || '我').split('@')[0];
      const { data: newProfile } = await supabaseClient
        .from('profiles')
        .insert({ id: state.user.id, couple_id: state.coupleId, nickname: defaultName })
        .select()
        .single();
      if (newProfile) state.profiles.push(newProfile);
    }

    renderAll();
    setupRealtimeSubscription();
  }

  function setupRealtimeSubscription() {
    if (!supabaseClient || !state.coupleId) return;
    if (state.realtimeChannel) {
      supabaseClient.removeChannel(state.realtimeChannel);
    }

    const filter = `couple_id=eq.${state.coupleId}`;
    const channel = supabaseClient
      .channel(`couple-space-${state.coupleId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'couples', filter: `id=eq.${state.coupleId}` }, () => refreshSection('couples'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter }, () => refreshSection('profiles'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'memories', filter }, () => refreshSection('memories'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'diaries', filter }, () => refreshSection('diaries'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'anniversaries', filter }, () => refreshSection('anniversaries'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter }, () => refreshSection('messages'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'love_requests', filter }, () => refreshSection('love_requests'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_draws', filter }, () => refreshSection('game_draws'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mood_entries', filter }, () => refreshSection('moods'))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'miss_pokes', filter }, (payload) => handleIncomingPoke(payload?.new))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_qa', filter }, () => refreshSection('daily_qa'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wheel_spins', filter }, () => refreshSection('wheel_spins'))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          els.syncStatus.textContent = '实时同步中';
          els.syncStatus.classList.remove('offline');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          els.syncStatus.textContent = '同步重连中';
          els.syncStatus.classList.add('offline');
        }
      });

    state.realtimeChannel = channel;
  }

  async function refreshSection(section) {
    if (!supabaseClient || !state.coupleId) return;
    if (section === 'couples') {
      const { data } = await supabaseClient.from('couples').select('*').eq('id', state.coupleId).single();
      if (data) state.couple = data;
      renderHome();
      renderSettings();
    } else if (section === 'profiles') {
      const { data } = await supabaseClient.from('profiles').select('*').eq('couple_id', state.coupleId);
      if (data) state.profiles = data;
      renderHome();
      renderMessages();
      renderGames();
      renderSettings();
    } else if (section === 'memories') {
      const { data } = await supabaseClient
        .from('memories')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('memory_date', { ascending: false })
        .order('created_at', { ascending: false });
      if (data) state.memories = data;
      renderHome();
      renderMemories();
    } else if (section === 'diaries') {
      const { data } = await supabaseClient
        .from('diaries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('diary_date', { ascending: false })
        .order('created_at', { ascending: false });
      if (data) state.diaries = data;
      renderHome();
      renderDiaries();
    } else if (section === 'anniversaries') {
      const { data } = await supabaseClient
        .from('anniversaries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('event_date', { ascending: true });
      if (data) state.anniversaries = data;
      renderHome();
      renderAnniversaries();
    } else if (section === 'messages') {
      const { data } = await supabaseClient
        .from('messages')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(100);
      if (data) state.messages = data;
      renderMessages();
    } else if (section === 'love_requests') {
      const { data } = await supabaseClient
        .from('love_requests')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) {
        // 检查申请方是否有请求刚刚被对方同意 -> 放烟花！
        const prevMap = new Map(state.loveRequests.map((r) => [r.id, r]));
        const newlyApproved = data.find((r) => {
          const old = prevMap.get(r.id);
          return r.sender_id === state.user.id && r.status === 'approved' && (!old || old.status !== 'approved');
        });
        state.loveRequests = data;
        if (newlyApproved) {
          launchFireworks();
          showToast(`${getNickname(newlyApproved.responder_id)} 同意了你的「${newlyApproved.title}」！`, 'success');
        }
      }
      renderHome();
      renderGames();
    } else if (section === 'game_draws') {
      const { data } = await supabaseClient
        .from('game_draws')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(30);
      if (data) state.gameDraws = data;
      renderGames();
    } else if (section === 'moods') {
      const { data, error } = await supabaseClient
        .from('mood_entries')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('mood_date', { ascending: false });
      if (!error && data) state.moods = data;
      renderHome();
    } else if (section === 'miss_pokes') {
      const { data, error } = await supabaseClient
        .from('miss_pokes')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(300);
      if (!error && data) state.missPokes = data;
      renderHomeMiss();
    } else if (section === 'daily_qa') {
      const { data, error } = await supabaseClient
        .from('daily_qa')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('question_date', { ascending: false })
        .limit(60);
      if (!error && data) state.dailyQa = data;
      renderDailyQa();
    } else if (section === 'wheel_spins') {
      const { data, error } = await supabaseClient
        .from('wheel_spins')
        .select('*')
        .eq('couple_id', state.coupleId)
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error && data) state.wheelSpins = data;
      renderWheelHistory();
    }
  }

  // =========================================================================
  // 渲染各模块
  // =========================================================================
  function createRequestCardElement(req) {
    const statusMap = {
      pending: { label: '等待回应', cls: 'status-pending' },
      approved: { label: '已同意', cls: 'status-approved' },
      declined: { label: '先婉拒了', cls: 'status-declined' },
      completed: { label: '已兑现', cls: 'status-completed' }
    };
    const isSender = req.sender_id === state.user.id;
    const st = statusMap[req.status] || statusMap.pending;
    const card = document.createElement('article');
    card.className = 'request-card';

    let actionsHtml = '';
    if (!isSender && req.status === 'pending') {
      actionsHtml = `
        <button type="button" class="btn-link" data-req-action="approved">同意</button>
        <button type="button" class="btn-link btn-link-danger" data-req-action="declined">婉拒</button>
      `;
    } else if (req.status === 'approved') {
      actionsHtml = `<button type="button" class="btn-link" data-req-action="completed">标记已兑现</button>`;
    }
    if (isSender) {
      actionsHtml += `<button type="button" class="btn-link btn-link-danger" data-req-action="delete">撤回</button>`;
    }

    card.innerHTML = `
      <div class="request-head">
        <span class="hint-text">${escapeHtml(getNickname(req.sender_id))} 发起 · ${escapeHtml(formatTimestamp(req.created_at))}</span>
        <span class="status-badge ${st.cls}">${st.label}</span>
      </div>
      <h4 class="request-title">${escapeHtml(req.title)}</h4>
      ${req.note ? `<p class="request-note">备注：${escapeHtml(req.note)}</p>` : ''}
      ${req.reply_note ? `<p class="request-note">回应：${escapeHtml(req.reply_note)}</p>` : ''}
      ${actionsHtml ? `<div class="card-actions">${actionsHtml}</div>` : ''}
    `;

    card.querySelectorAll('[data-req-action]').forEach((btn) => {
      btn.addEventListener('click', () => handleRequestAction(req, btn.dataset.reqAction));
    });
    return card;
  }

  function renderAll() {
    renderHome();
    renderMemories();
    renderDiaries();
    renderAnniversaries();
    renderMessages();
    renderGames();
    renderWheelSection();
    renderSettings();
  }

  function renderHome() {
    if (!state.couple) return;
    applyTheme(state.couple.theme);
    $('space-title').textContent = state.couple.name || '我们的两个人';
    if ($('footer-space-name')) $('footer-space-name').textContent = state.couple.name || '我们的两个人';

    const myProfile = getProfileById(state.user.id);
    const partnerProfile = state.profiles.find((p) => p.id !== state.user.id) || null;

    renderAvatarElement($('home-avatar-me'), myProfile, '我');
    renderAvatarElement($('home-avatar-partner'), partnerProfile, '伴');
    if ($('topbar-avatar-me')) renderAvatarElement($('topbar-avatar-me'), myProfile, '我');
    if ($('topbar-avatar-partner')) renderAvatarElement($('topbar-avatar-partner'), partnerProfile, '伴');
    const myCityShort = (myProfile?.city_name || '').trim();
    const partnerCityShort = (partnerProfile?.city_name || '').trim();
    $('home-name-me').textContent = myCityShort || myProfile?.nickname || '我';
    $('home-name-partner').textContent = partnerCityShort || partnerProfile?.nickname || 'TA';

    const myStatusDot = $('home-status-me-text');
    if (myStatusDot) {
      myStatusDot.textContent = myProfile?.status_text ? (myProfile.status_emoji || '💭') : '';
    }
    const partnerStatusEl = $('home-status-partner');
    if (partnerStatusEl) {
      if (partnerProfile?.status_text) {
        partnerStatusEl.textContent = `${partnerProfile.status_emoji || '💭'} ${partnerProfile.status_text}`;
        partnerStatusEl.classList.remove('hidden');
      } else {
        partnerStatusEl.classList.add('hidden');
      }
    }

    const todayStr = todayIsoDate();
    const diff = daysBetween(state.couple.start_date, todayStr);
    const totalDays = diff >= 0 ? diff + 1 : 0;
    $('home-days-count').textContent = totalDays;
    if ($('home-days-loading')) $('home-days-loading').classList.add('hidden');
    if ($('home-days-row')) $('home-days-row').classList.remove('hidden');
    $('home-start-date').textContent = state.couple.start_date;
    $('home-today-date').textContent = formatChineseDate(todayStr);
    $('home-greeting-text').textContent = state.couple.daily_greeting || '今天也要一起好好生活呀';

    const pinnedWrap = $('home-pinned-countdowns');
    if (pinnedWrap) {
      pinnedWrap.innerHTML = '';
      const pinnedItems = state.anniversaries.filter((a) => a.is_pinned).slice(0, 2);
      const displayItems = pinnedItems.length
        ? pinnedItems
        : state.anniversaries
            .map((a) => ({ ...a, _left: calcNextAnniversaryDays(a.event_date, a.is_annual) }))
            .filter((a) => a._left >= 0)
            .sort((a, b) => a._left - b._left)
            .slice(0, 1);

      if (!displayItems.length) {
        const emptyPill = document.createElement('button');
        emptyPill.type = 'button';
        emptyPill.className = 'pinned-countdown-pill';
        emptyPill.textContent = '📌 去恋爱日历添加并置顶倒计时';
        emptyPill.addEventListener('click', () => switchTab('calendar'));
        pinnedWrap.appendChild(emptyPill);
      } else {
        displayItems.forEach((item) => {
          const left = calcNextAnniversaryDays(item.event_date, item.is_annual);
          let dayText = '';
          if (left === 0) dayText = '就是今天 🎉';
          else if (left > 0) dayText = `还有 ${left} 天`;
          else dayText = `已过去 ${Math.abs(left)} 天`;

          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'pinned-countdown-pill';
          const cleanLeft = left > 0 ? `${left}天` : dayText;
          pill.innerHTML = left > 0 ? `<span>距${escapeHtml(item.title)} ${cleanLeft}</span>` : `<span>${escapeHtml(item.title)} ${cleanLeft}</span>`;
          pill.addEventListener('click', () => switchTab('calendar'));
          pinnedWrap.appendChild(pill);
        });
      }
    }

    const currentMonthPrefix = todayStr.slice(0, 7);
    const myMonthMoods = new Set(
      state.moods.filter((m) => m.author_id === state.user.id && m.mood_date.startsWith(currentMonthPrefix)).map((m) => m.mood_date)
    );
    const pendingReqCount = state.loveRequests.filter((r) => r.status === 'pending').length;
    if ($('stat-memories-count')) $('stat-memories-count').textContent = state.memories.length;
    if ($('stat-diaries-count')) $('stat-diaries-count').textContent = state.diaries.length;
    if ($('stat-moods-count')) $('stat-moods-count').textContent = myMonthMoods.size;
    if ($('stat-requests-count')) $('stat-requests-count').textContent = pendingReqCount;
    if ($('stat-miss-count')) $('stat-miss-count').textContent = state.missPokes ? state.missPokes.length : 0;

    renderHomeWeather();
    renderHomeMiss();
    renderHomeMoods();
    renderDailyQa();

    // 首页展示待处理或已同意的最新申请（最多 3 条）
    const homeReqSection = $('home-requests-section');
    const homeReqList = $('home-requests-list');
    if (homeReqSection && homeReqList) {
      const activeReqs = state.loveRequests
        .filter((r) => r.status === 'pending' || r.status === 'approved')
        .slice(0, 3);
      homeReqList.innerHTML = '';
      if (activeReqs.length) {
        homeReqSection.classList.remove('hidden');
        activeReqs.forEach((r) => homeReqList.appendChild(createRequestCardElement(r)));
      } else {
        homeReqSection.classList.add('hidden');
      }
    }

    const recentMemWrap = $('home-recent-memories');
    recentMemWrap.innerHTML = '';
    const recentMems = state.memories.slice(0, 4);
    if (!recentMems.length) {
      recentMemWrap.innerHTML = '<div class="empty-state" style="grid-column: span 2;">还没有照片回忆，去添加第一张吧</div>';
    } else {
      recentMems.forEach((m) => {
        const card = document.createElement('div');
        card.className = 'recent-memory-item';
        const img = document.createElement('img');
        img.alt = m.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        const caption = document.createElement('div');
        caption.className = 'recent-memory-caption';
        caption.textContent = m.title;
        card.appendChild(img);
        card.appendChild(caption);
        card.addEventListener('click', () => openLightbox(m));
        recentMemWrap.appendChild(card);
        getSignedUrl(m.photo_path).then((url) => {
          if (url) img.src = url;
        });
      });
    }

    const recentDiaryWrap = $('home-recent-diaries');
    recentDiaryWrap.innerHTML = '';
    const recentDiaries = state.diaries.slice(0, 3);
    if (!recentDiaries.length) {
      recentDiaryWrap.innerHTML = '<div class="empty-state">还没有写下日记</div>';
    } else {
      recentDiaries.forEach((d) => {
        const item = document.createElement('div');
        item.className = 'recent-diary-item';
        item.innerHTML = `
          <h4>${escapeHtml(d.title)}</h4>
          <p>${escapeHtml(d.content)}</p>
        `;
        item.addEventListener('click', () => switchTab('diaries'));
        recentDiaryWrap.appendChild(item);
      });
    }
  }


  function calcMoodStreak(userId) {
    const dates = new Set(state.moods.filter((m) => m.author_id === userId).map((m) => m.mood_date));
    let streak = 0;
    const today = todayIsoDate();
    let cursor = dates.has(today) ? new Date(today + 'T00:00:00') : new Date(new Date(today + 'T00:00:00').getTime() - 86400000);
    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${d}`;
      if (!dates.has(iso)) break;
      streak += 1;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    return streak;
  }

  function renderHomeMoods() {
    const pickerEl = $('mood-picker');
    const gridEl = $('mood-calendar-grid');
    if (!pickerEl || !gridEl || !state.user) return;

    const todayStr = todayIsoDate();
    if (!state.moodSelectedDate) state.moodSelectedDate = todayStr;
    if (!state.moodMonth) state.moodMonth = todayStr.slice(0, 7);

    const selectedDate = state.moodSelectedDate;
    const mySelectedEntry = state.moods.find(
      (m) => m.author_id === state.user.id && m.mood_date === selectedDate
    );

    if (mySelectedEntry && MOOD_OPTIONS.some((o) => o.key === mySelectedEntry.mood_key)) {
      state.moodPickerKey = mySelectedEntry.mood_key;
    }

    const dateLabelEl = $('mood-checkin-date-label');
    const backTodayBtn = $('mood-back-today-btn');
    if (dateLabelEl) {
      dateLabelEl.textContent = selectedDate === todayStr ? `今天 (${selectedDate})` : selectedDate;
    }
    if (backTodayBtn) {
      backTodayBtn.classList.toggle('hidden', selectedDate === todayStr);
    }

    const submitBtn = $('mood-submit-btn');
    if (submitBtn) {
      submitBtn.textContent = mySelectedEntry
        ? (selectedDate === todayStr ? '更新今日心情' : '更新这天心情')
        : (selectedDate === todayStr ? '今日打卡' : '补卡记录');
    }

    const noteInput = $('mood-note-input');
    if (noteInput && document.activeElement !== noteInput) {
      noteInput.value = mySelectedEntry?.note || '';
    }

    pickerEl.innerHTML = '';
    MOOD_OPTIONS.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mood-chip ${state.moodPickerKey === opt.key ? 'active' : ''}`;
      btn.innerHTML = `<span>${opt.emoji}</span><span>${opt.label}</span>`;
      btn.addEventListener('click', () => {
        state.moodPickerKey = opt.key;
        pickerEl.querySelectorAll('.mood-chip').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
      });
      pickerEl.appendChild(btn);
    });

    const [year, month] = state.moodMonth.split('-').map(Number);
    const monthTitleEl = $('mood-month-title');
    if (monthTitleEl) monthTitleEl.textContent = `${year}年${month}月`;

    const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
    const myMonthCount = new Set(
      state.moods.filter((m) => m.author_id === state.user.id && m.mood_date.startsWith(monthPrefix)).map((m) => m.mood_date)
    ).size;
    const streak = calcMoodStreak(state.user.id);
    const statsEl = $('mood-month-stats');
    if (statsEl) {
      statsEl.textContent = streak > 0 ? `本月 ${myMonthCount} 天 · 连续 ${streak} 天` : `本月已打卡 ${myMonthCount} 天`;
    }

    const firstDay = new Date(year, month - 1, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // 周一为每周第一天
    const daysInMonth = new Date(year, month, 0).getDate();

    const moodsByDate = new Map();
    state.moods.forEach((m) => {
      if (!m.mood_date.startsWith(monthPrefix)) return;
      if (state.moodViewFilter === 'me' && m.author_id !== state.user.id) return;
      if (state.moodViewFilter === 'partner' && m.author_id === state.user.id) return;
      if (!moodsByDate.has(m.mood_date)) moodsByDate.set(m.mood_date, []);
      moodsByDate.get(m.mood_date).push(m);
    });

    gridEl.innerHTML = '';
    for (let i = 0; i < startOffset; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'mood-day-cell empty';
      gridEl.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${monthPrefix}-${String(day).padStart(2, '0')}`;
      const entries = (moodsByDate.get(iso) || []).slice().sort((a, b) => (a.author_id === state.user.id ? -1 : 1));
      const cell = document.createElement('button');
      cell.type = 'button';
      const classes = ['mood-day-cell'];
      if (entries.length) classes.push('has-mood');
      if (iso === todayStr) classes.push('is-today');
      if (iso === selectedDate) classes.push('is-selected');
      if (iso > todayStr) classes.push('is-future');
      cell.className = classes.join(' ');

      const emojisHtml = entries.length
        ? entries.map((e) => `<span title="${escapeHtml(getNickname(e.author_id))}: ${escapeHtml(e.mood_label)}">${escapeHtml(e.mood_emoji)}</span>`).join('')
        : '<span class="mood-dot-empty"></span>';

      cell.innerHTML = `
        <span class="mood-day-num">${day}</span>
        <span class="mood-day-emojis">${emojisHtml}</span>
      `;
      cell.addEventListener('click', () => {
        if (iso > todayStr) {
          showToast('未来的日子还没到哦，先记录今天吧', 'info');
          return;
        }
        state.moodSelectedDate = iso;
        renderHomeMoods();
      });
      gridEl.appendChild(cell);
    }

    renderMoodDayDetail(selectedDate);
  }

  function renderMoodDayDetail(selectedDate) {
    const detailEl = $('mood-day-detail');
    if (!detailEl) return;
    const entries = state.moods
      .filter((m) => m.mood_date === selectedDate)
      .sort((a, b) => (a.author_id === state.user.id ? -1 : 1));

    detailEl.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'mood-detail-head';
    head.innerHTML = `<span>${formatChineseDate(selectedDate)} 的心情记录</span><span>${entries.length ? `共 ${entries.length} 条` : '暂无人打卡'}</span>`;
    detailEl.appendChild(head);

    if (!entries.length) return;

    const list = document.createElement('div');
    list.className = 'mood-detail-list';
    entries.forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'mood-detail-item';
      const isMine = entry.author_id === state.user.id;
      const who = isMine ? `${getNickname(entry.author_id)}（我）` : getNickname(entry.author_id);
      item.innerHTML = `
        <div class="mood-detail-main">
          <span class="mood-detail-emoji">${escapeHtml(entry.mood_emoji)}</span>
          <div>
            <div class="mood-detail-who">${escapeHtml(who)} · ${escapeHtml(entry.mood_label)}</div>
            <p class="mood-detail-note">${escapeHtml(entry.note || '没有写备注，静静记录这一天')}</p>
          </div>
        </div>
        ${isMine ? '<button type="button" class="btn-link btn-link-danger" data-del-mood="1">删除</button>' : ''}
      `;
      if (isMine) {
        item.querySelector('[data-del-mood]').addEventListener('click', async () => {
          const { error } = await supabaseClient.from('mood_entries').delete().eq('id', entry.id);
          if (error) {
            showToast('删除心情记录失败：' + error.message, 'error');
            return;
          }
          showToast('已删除该条心情记录', 'success');
          await refreshSection('moods');
        });
      }
      list.appendChild(item);
    });
    detailEl.appendChild(list);
  }


  function getWeekDates(weekOffset = 0) {
    const today = new Date(todayIsoDate() + 'T00:00:00');
    const dayOfWeek = (today.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(today.getTime() - dayOfWeek * 86400000 + weekOffset * 7 * 86400000);
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getTime() + i * 86400000);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${day}`);
    }
    return dates;
  }

  function buildWeeklyReportData(weekOffset = 0) {
    const dates = getWeekDates(weekOffset);
    const dateSet = new Set(dates);
    const myProfile = getProfileById(state.user?.id);
    const partnerProfile = state.profiles.find((p) => p.id !== state.user?.id) || null;
    const myName = myProfile?.nickname || '我';
    const partnerName = partnerProfile?.nickname || 'TA';

    const weekEntries = state.moods.filter((m) => dateSet.has(m.mood_date));
    const myEntries = weekEntries.filter((m) => m.author_id === state.user?.id);
    const partnerEntries = weekEntries.filter((m) => m.author_id !== state.user?.id);

    const moodCounts = new Map();
    weekEntries.forEach((e) => {
      const key = `${e.mood_emoji} ${e.mood_label}`;
      moodCounts.set(key, (moodCounts.get(key) || 0) + 1);
    });
    const topMoodEntry = Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1])[0] || null;

    const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const rows = dates.map((iso, idx) => ({
      iso,
      weekday: weekdays[idx],
      shortDate: iso.slice(5).replace('-', '/'),
      mine: myEntries.find((e) => e.mood_date === iso) || null,
      partner: partnerEntries.find((e) => e.mood_date === iso) || null
    }));

    const startDate = state.couple?.start_date || todayIsoDate();
    const diff = daysBetween(startDate, todayIsoDate());
    const totalDays = diff >= 0 ? diff + 1 : 0;

    return {
      spaceName: state.couple?.name || '我们的两个人',
      startIso: dates[0],
      endIso: dates[6],
      rangeLabel: `${dates[0].slice(5).replace('-', '.')} - ${dates[6].slice(5).replace('-', '.')}`,
      myName,
      partnerName,
      myCount: myEntries.length,
      partnerCount: partnerEntries.length,
      totalEntries: weekEntries.length,
      topMood: topMoodEntry ? `${topMoodEntry[0]}（${topMoodEntry[1]}次）` : '暂无记录',
      totalDays,
      rows
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function truncateCanvasText(ctx, text, maxWidth) {
    const str = String(text || '');
    if (ctx.measureText(str).width <= maxWidth) return str;
    let out = '';
    for (const ch of str) {
      if (ctx.measureText(out + ch + '…').width > maxWidth) break;
      out += ch;
    }
    return out + '…';
  }

  function renderWeeklyReportCanvas() {
    const canvas = $('weekly-report-canvas');
    if (!canvas || !state.user) return;
    const data = buildWeeklyReportData(state.reportWeekOffset);
    const labelEl = $('report-week-label');
    if (labelEl) labelEl.textContent = `${data.startIso.slice(0, 4)} · ${data.rangeLabel}`;

    const isDark = state.colorMode === 'dark';
    const W = 720;
    const H = 1090;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 背景渐变与氛围光晕
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bgGrad.addColorStop(0, '#141218');
      bgGrad.addColorStop(0.5, '#1D1824');
      bgGrad.addColorStop(1, '#121015');
    } else {
      bgGrad.addColorStop(0, '#FAF4EC');
      bgGrad.addColorStop(0.5, '#F2E7DD');
      bgGrad.addColorStop(1, '#F7EFE8');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const orb1 = ctx.createRadialGradient(140, 140, 20, 140, 140, 280);
    orb1.addColorStop(0, isDark ? 'rgba(200, 140, 130, 0.28)' : 'rgba(235, 194, 184, 0.55)');
    orb1.addColorStop(1, 'transparent');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, W, H);

    const orb2 = ctx.createRadialGradient(580, 860, 20, 580, 860, 320);
    orb2.addColorStop(0, isDark ? 'rgba(130, 108, 168, 0.24)' : 'rgba(220, 204, 184, 0.5)');
    orb2.addColorStop(1, 'transparent');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, W, H);

    const textMain = isDark ? '#F3EDE7' : '#352B24';
    const textMuted = isDark ? '#B1A6A0' : '#78695E';
    const primary = isDark ? '#D4A58E' : '#8C6D5B';
    const cardFill = isDark ? 'rgba(38, 34, 46, 0.68)' : 'rgba(255, 253, 249, 0.72)';
    const cardStroke = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.88)';
    const rowFill = isDark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(255, 255, 255, 0.58)';

    // 主玻璃卡片
    roundRectPath(ctx, 36, 36, W - 72, H - 72, 34);
    ctx.fillStyle = cardFill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cardStroke;
    ctx.stroke();

    // 标题区
    const fontFamily = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = primary;
    ctx.font = `600 20px ${fontFamily}`;
    ctx.fillText(`✦ ${data.spaceName} · 心情周报 ✦`, W / 2, 104);

    ctx.fillStyle = textMain;
    ctx.font = `700 38px ${fontFamily}`;
    ctx.fillText(data.rangeLabel, W / 2, 160);

    ctx.fillStyle = textMuted;
    ctx.font = `400 20px ${fontFamily}`;
    ctx.fillText(`已经在一起第 ${data.totalDays} 天`, W / 2, 198);

    // 3 格概览统计
    const statW = 194;
    const statGap = 14;
    const startX = (W - (statW * 3 + statGap * 2)) / 2;
    const stats = [
      { label: `${data.myName} 打卡`, value: `${data.myCount} / 7` },
      { label: `${data.partnerName} 打卡`, value: `${data.partnerCount} / 7` },
      { label: '本周主旋律', value: data.topMood.replace(/（.*）/, '') }
    ];
    stats.forEach((s, i) => {
      const x = startX + i * (statW + statGap);
      roundRectPath(ctx, x, 228, statW, 92, 20);
      ctx.fillStyle = rowFill;
      ctx.fill();
      ctx.strokeStyle = cardStroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.font = `700 24px ${fontFamily}`;
      ctx.fillText(truncateCanvasText(ctx, s.value, statW - 20), x + statW / 2, 270);

      ctx.fillStyle = textMuted;
      ctx.font = `400 16px ${fontFamily}`;
      ctx.fillText(s.label, x + statW / 2, 300);
    });

    // 7 天双人心情明细行
    ctx.textAlign = 'left';
    let y = 344;
    const rowH = 78;
    const rowGap = 10;
    data.rows.forEach((row) => {
      roundRectPath(ctx, 64, y, W - 128, rowH, 18);
      ctx.fillStyle = rowFill;
      ctx.fill();
      ctx.strokeStyle = cardStroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 日期列
      ctx.fillStyle = textMain;
      ctx.font = `600 19px ${fontFamily}`;
      ctx.fillText(row.weekday, 86, y + 36);
      ctx.fillStyle = textMuted;
      ctx.font = `400 16px ${fontFamily}`;
      ctx.fillText(row.shortDate, 86, y + 60);

      // 我
      const mySummary = row.mine
        ? `${row.mine.mood_emoji} ${row.mine.mood_label}${row.mine.note ? ' · ' + row.mine.note : ''}`
        : '未打卡';
      ctx.fillStyle = row.mine ? textMain : textMuted;
      ctx.font = `500 17px ${fontFamily}`;
      ctx.fillText(truncateCanvasText(ctx, `${data.myName}: ${mySummary}`, 235), 162, y + 48);

      // TA
      const pSummary = row.partner
        ? `${row.partner.mood_emoji} ${row.partner.mood_label}${row.partner.note ? ' · ' + row.partner.note : ''}`
        : '未打卡';
      ctx.fillStyle = row.partner ? textMain : textMuted;
      ctx.font = `500 17px ${fontFamily}`;
      ctx.fillText(truncateCanvasText(ctx, `${data.partnerName}: ${pSummary}`, 235), 408, y + 48);

      y += rowH + rowGap;
    });

    // 页脚
    ctx.textAlign = 'center';
    ctx.fillStyle = textMuted;
    ctx.font = `400 16px ${fontFamily}`;
    ctx.fillText(`只属于我们两个人的安静角落 · mrche.bond · ${APP_VERSION}`, W / 2, H - 62);
  }

  function buildWeeklyReportText() {
    const data = buildWeeklyReportData(state.reportWeekOffset);
    const lines = [
      `【${data.spaceName} · 心情周报】`,
      `日期：${data.startIso} ~ ${data.endIso}`,
      `在一起第 ${data.totalDays} 天`,
      `${data.myName} 打卡 ${data.myCount}/7 天｜${data.partnerName} 打卡 ${data.partnerCount}/7 天`,
      `本周主旋律：${data.topMood}`,
      ''
    ];
    data.rows.forEach((row) => {
      const mText = row.mine ? `${row.mine.mood_emoji}${row.mine.mood_label}${row.mine.note ? `(${row.mine.note})` : ''}` : '未打卡';
      const pText = row.partner ? `${row.partner.mood_emoji}${row.partner.mood_label}${row.partner.note ? `(${row.partner.note})` : ''}` : '未打卡';
      lines.push(`${row.weekday}(${row.shortDate})｜${data.myName}: ${mText}｜${data.partnerName}: ${pText}`);
    });
    return lines.join('\n');
  }


  function launchMissHearts() {
    let layer = document.querySelector('.miss-float-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'miss-float-layer';
      document.body.appendChild(layer);
    }
    const icons = ['💓', '💗', '✨', '💖', '🫶'];
    for (let i = 0; i < 8; i++) {
      const span = document.createElement('span');
      span.className = 'miss-float-item';
      span.textContent = icons[i % icons.length];
      span.style.left = `${16 + Math.random() * 68}vw`;
      span.style.animationDelay = `${i * 70}ms`;
      layer.appendChild(span);
      setTimeout(() => span.remove(), 2200);
    }
  }

  async function handleIncomingPoke(newRow) {
    await refreshSection('miss_pokes');
    if (newRow && newRow.sender_id && newRow.sender_id !== state.user?.id) {
      launchMissHearts();
      if (navigator.vibrate) navigator.vibrate([40, 30, 60]);
      showToast(`💓 ${getNickname(newRow.sender_id)} 刚刚戳了戳你，说想你了`, 'success');
    }
  }

  function renderHomeMiss() {
    const todayPrefix = todayIsoDate();
    const todayCount = state.missPokes.filter((p) => {
      if (!p.created_at) return false;
      const d = new Date(p.created_at);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return iso === todayPrefix;
    }).length;
    const total = state.missPokes.length;
    const badge = $('miss-today-badge');
    const hint = $('miss-total-hint');
    if (badge) badge.textContent = `今日 ${todayCount}`;
    if (hint) hint.textContent = `累计想念 ${total} 次`;
  }

  function getTodayDailyQuestion(isoDate) {
    const num = Number(isoDate.replace(/-/g, '')) || 1;
    const idx = num % DAILY_QA_QUESTIONS.length;
    return DAILY_QA_QUESTIONS[idx];
  }

  function renderDailyQa() {
    const qEl = $('daily-qa-question');
    const ansEl = $('daily-qa-answers');
    const datePill = $('daily-qa-date-pill');
    const hintEl = $('daily-qa-hint');
    const submitBtn = $('daily-qa-submit-btn');
    const inputEl = $('daily-qa-input');
    const histEl = $('daily-qa-history');
    if (!qEl || !ansEl || !state.user) return;

    const todayStr = todayIsoDate();
    const question = getTodayDailyQuestion(todayStr);
    qEl.textContent = `Q：${question}`;
    if (datePill) datePill.textContent = todayStr.slice(5);

    const todayRows = state.dailyQa.filter((r) => r.question_date === todayStr);
    const myRow = todayRows.find((r) => r.author_id === state.user.id) || null;
    const partnerRow = todayRows.find((r) => r.author_id !== state.user.id) || null;
    const partnerProfile = state.profiles.find((p) => p.id !== state.user.id) || null;
    const partnerName = partnerProfile?.nickname || 'TA';
    const unlocked = Boolean(myRow && partnerRow);

    ansEl.innerHTML = '';
    if (myRow) {
      const box = document.createElement('div');
      box.className = 'daily-qa-box';
      box.innerHTML = `<div class="daily-qa-who">${escapeHtml(getNickname(state.user.id))}（我）</div><p class="daily-qa-text">${escapeHtml(myRow.answer)}</p>`;
      ansEl.appendChild(box);
    }
    if (partnerRow) {
      const box = document.createElement('div');
      box.className = unlocked ? 'daily-qa-box' : 'daily-qa-box locked';
      box.innerHTML = unlocked
        ? `<div class="daily-qa-who">${escapeHtml(partnerName)}</div><p class="daily-qa-text">${escapeHtml(partnerRow.answer)}</p>`
        : `<div class="daily-qa-who">${escapeHtml(partnerName)}</div><p class="daily-qa-text">🔒 TA 已作答，提交你的答案即可解锁查看</p>`;
      ansEl.appendChild(box);
    }

    if (inputEl && document.activeElement !== inputEl) {
      inputEl.value = myRow?.answer || '';
    }
    if (submitBtn) submitBtn.textContent = myRow ? '更新我的答案' : '提交答案';
    if (hintEl) {
      hintEl.textContent = unlocked
        ? '✨ 今日双方已解锁'
        : myRow
          ? `已提交，等待 ${partnerName} 作答后解锁`
          : '提交后等待双方解锁';
    }

    if (histEl) {
      histEl.innerHTML = '';
      const pastMap = new Map();
      state.dailyQa.forEach((r) => {
        if (r.question_date === todayStr) return;
        if (!pastMap.has(r.question_date)) pastMap.set(r.question_date, []);
        pastMap.get(r.question_date).push(r);
      });
      const unlockedDates = Array.from(pastMap.entries())
        .filter(([, rows]) => rows.length >= 2)
        .sort((a, b) => b[0].localeCompare(a[0]))
        .slice(0, 3);
      unlockedDates.forEach(([d, rows]) => {
        const item = document.createElement('div');
        item.className = 'daily-qa-hist-item';
        const q = rows[0].question;
        item.innerHTML = `
          <div class="daily-qa-hist-q">${d.slice(5)} · ${escapeHtml(q)}</div>
          ${rows.map((r) => `<div class="daily-qa-hist-a"><strong>${escapeHtml(getNickname(r.author_id))}：</strong>${escapeHtml(r.answer)}</div>`).join('')}
        `;
        histEl.appendChild(item);
      });
    }
  }

  function renderWheelSection() {
    const textarea = $('wheel-options-input');
    if (textarea && !textarea.value.trim()) {
      textarea.value = state.wheelOptions.join('\n');
    }
    drawWheelCanvas();
    renderWheelHistory();
  }

  function drawWheelCanvas() {
    const canvas = $('lucky-wheel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = cx - 8;
    const opts = state.wheelOptions.length >= 2 ? state.wheelOptions : ['选项1', '选项2'];
    const slice = (Math.PI * 2) / opts.length;
    const colors = ['#D69499', '#8C6D5B', '#C7A27C', '#9E7B9B', '#7C9A92', '#C27D73', '#B08968', '#8D86A6'];

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.wheelAngle);

    opts.forEach((label, i) => {
      const start = i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
      const short = label.length > 7 ? label.slice(0, 7) + '…' : label;
      ctx.fillText(short, radius - 14, 5);
      ctx.restore();
    });

    // 中心圆点
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.fillStyle = '#8C6D5B';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('转', 0, 4);

    ctx.restore();
  }

  function renderWheelHistory() {
    const list = $('wheel-history-list');
    if (!list) return;
    list.innerHTML = '';
    if (!state.wheelSpins.length) {
      list.innerHTML = '<div class="hint-text">还没有转动记录</div>';
      return;
    }
    state.wheelSpins.slice(0, 6).forEach((s) => {
      const row = document.createElement('div');
      row.className = 'wheel-hist-item';
      row.innerHTML = `<span><strong>${escapeHtml(getNickname(s.spinner_id))}</strong> 抽中：<strong>${escapeHtml(s.result_text)}</strong></span><span class="hint-text">${formatTimestamp(s.created_at)}</span>`;
      list.appendChild(row);
    });
  }

  function spinLuckyWheel() {
    if (state.wheelSpinning || state.wheelOptions.length < 2) return;
    state.wheelSpinning = true;
    const btn = $('wheel-spin-btn');
    if (btn) btn.disabled = true;

    const opts = state.wheelOptions;
    const winnerIndex = Math.floor(Math.random() * opts.length);
    const slice = (Math.PI * 2) / opts.length;
    // 顶部指针在 -PI/2，计算目标角度
    const targetMod = (-Math.PI / 2 - (winnerIndex + 0.5) * slice) % (Math.PI * 2);
    const currentMod = state.wheelAngle % (Math.PI * 2);
    let delta = targetMod - currentMod;
    if (delta < 0) delta += Math.PI * 2;
    const totalDelta = Math.PI * 2 * 6 + delta;
    const startAngle = state.wheelAngle;
    const duration = 3000;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min((now - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - t, 3);
      state.wheelAngle = startAngle + totalDelta * easeOut;
      drawWheelCanvas();
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        state.wheelSpinning = false;
        if (btn) btn.disabled = false;
        const resultText = opts[winnerIndex];
        const resBox = $('wheel-result-box');
        if (resBox) {
          resBox.textContent = `🎉 抽中：${resultText}`;
          resBox.classList.remove('hidden');
        }
        showToast(`转盘结果：${resultText}`, 'success');
        if (supabaseClient && state.coupleId) {
          supabaseClient.from('wheel_spins').insert({
            couple_id: state.coupleId,
            spinner_id: state.user.id,
            topic: state.wheelTopic,
            options_text: opts.join('\n'),
            result_text: resultText
          }).then(({ error }) => {
            if (error && error.message?.includes('wheel_spins')) {
              showToast('请先在 Supabase 运行 supabase_add_v7.sql 同步转盘记录', 'error');
            } else {
              refreshSection('wheel_spins');
            }
          });
        }
      }
    }
    requestAnimationFrame(frame);
  }


  function mapWmoWeather(code) {
    if (code === 0) return { icon: '☀️', label: '晴朗', rain: false };
    if (code === 1 || code === 2) return { icon: '⛅', label: '多云', rain: false };
    if (code === 3) return { icon: '☁️', label: '阴天', rain: false };
    if (code === 45 || code === 48) return { icon: '🌫️', label: '有雾', rain: false };
    if ([51, 53, 55, 56, 57].includes(code)) return { icon: '🌦️', label: '毛毛雨', rain: true };
    if ([61, 63, 66, 80, 81].includes(code)) return { icon: '🌧️', label: '小中雨', rain: true };
    if ([65, 67, 82].includes(code)) return { icon: '⛈️', label: '大雨', rain: true };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: '❄️', label: '降雪', rain: true };
    if ([95, 96, 99].includes(code)) return { icon: '⛈️', label: '雷阵雨', rain: true };
    return { icon: '🌤️', label: '未知', rain: false };
  }

  function mapAmapWeather(text) {
    const w = String(text || '');
    if (w.includes('雷')) return { icon: '⛈️', rain: true };
    if (w.includes('雪')) return { icon: '❄️', rain: true };
    if (w.includes('暴雨') || w.includes('大雨')) return { icon: '⛈️', rain: true };
    if (w.includes('雨')) return { icon: '🌧️', rain: true };
    if (w.includes('雾') || w.includes('霾')) return { icon: '🌫️', rain: false };
    if (w.includes('阴')) return { icon: '☁️', rain: false };
    if (w.includes('多云')) return { icon: '⛅', rain: false };
    if (w.includes('晴')) return { icon: '☀️', rain: false };
    return { icon: '🌤️', rain: false };
  }

  async function fetchAmapWeather(city, amapKey) {
    let adcode = /^\d{6}$/.test(city) ? city : '';
    if (!adcode) {
      const geoKey = `amap_adcode_${city}`;
      try {
        adcode = localStorage.getItem(geoKey) || '';
      } catch (_) {}
      if (!adcode) {
        const geoRes = await fetch(
          `https://restapi.amap.com/v3/geocode/geo?key=${encodeURIComponent(amapKey)}&address=${encodeURIComponent(city)}`
        );
        const geoJson = await geoRes.json();
        if (geoJson?.status !== '1' || !geoJson?.geocodes?.[0]?.adcode) {
          return { error: geoJson?.info || '未找到该城市' };
        }
        adcode = geoJson.geocodes[0].adcode;
        try {
          localStorage.setItem(geoKey, adcode);
        } catch (_) {}
      }
    }

    const wxRes = await fetch(
      `https://restapi.amap.com/v3/weather/weatherInfo?key=${encodeURIComponent(amapKey)}&city=${encodeURIComponent(adcode)}&extensions=base`
    );
    const wxJson = await wxRes.json();
    const live = wxJson?.lives?.[0];
    if (wxJson?.status !== '1' || !live) {
      return { error: wxJson?.info || '高德天气暂不可用' };
    }
    const mapped = mapAmapWeather(live.weather);
    return {
      city: (live.city || city).replace(/市$/, ''),
      temp: Math.round(Number(live.temperature)),
      humidity: Math.round(Number(live.humidity ?? 0)),
      wind: `${live.winddirection || ''}${live.windpower ? live.windpower + '级' : ''}`,
      icon: mapped.icon,
      label: live.weather || '未知',
      rain: mapped.rain,
      source: 'amap'
    };
  }

  function getCurrentWeatherSlot() {
    const d = new Date();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const half = d.getHours() < 12 ? 'AM' : 'PM'; // 每天固定早晚各刷新 1 次（最多 2 次/城市/天）
    return `${dateStr}_${half}`;
  }

  function getWeatherCacheKey(cityName) {
    const city = String(cityName || '').trim();
    const amapKey = (cfg.AMAP_KEY || '').trim();
    return `weather_v91_${amapKey ? 'amap' : 'om'}_${city}`;
  }

  function readCachedWeatherEntry(cityName) {
    const city = String(cityName || '').trim();
    if (!city) return null;
    const cacheKey = getWeatherCacheKey(city);
    const mem = state.weatherCache.get(cacheKey);
    if (mem && mem.data && !mem.data.error) return mem;
    try {
      const stored = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (stored && stored.data && !stored.data.error) {
        state.weatherCache.set(cacheKey, stored);
        return stored;
      }
    } catch (_) {}
    return null;
  }

  async function fetchCityWeather(cityName, forceRefresh = false) {
    const city = String(cityName || '').trim();
    if (!city) return null;
    const amapKey = (cfg.AMAP_KEY || '').trim();
    const cacheKey = getWeatherCacheKey(city);
    const now = Date.now();
    const currentSlot = getCurrentWeatherSlot();
    const cached = readCachedWeatherEntry(city);

    // 同一半天时段（上午 00:00–11:59 或下午 12:00–23:59）内直接复用缓存，不消耗 API 额度
    if (!forceRefresh && cached && cached.slot === currentSlot) {
      return cached.data;
    }

    if (amapKey) {
      try {
        const amapData = await fetchAmapWeather(city, amapKey);
        if (amapData && !amapData.error) {
          const entry = { ts: now, slot: currentSlot, data: amapData };
          state.weatherCache.set(cacheKey, entry);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(entry));
          } catch (_) {}
          return amapData;
        }
        return cached?.data || amapData;
      } catch (_) {
        return cached?.data || { error: '高德接口超时' };
      }
    }

    try {
      // 1. 先查缓存坐标，减少地理编码请求
      const geoKey = `geo_v8_${city}`;
      let geo = null;
      try {
        geo = JSON.parse(localStorage.getItem(geoKey) || 'null');
      } catch (_) {}

      if (!geo) {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`
        );
        const geoJson = await geoRes.json();
        const hit = geoJson?.results?.[0];
        if (!hit) return { error: '未找到该城市' };
        geo = { lat: hit.latitude, lon: hit.longitude, displayName: hit.name || city };
        try {
          localStorage.setItem(geoKey, JSON.stringify(geo));
        } catch (_) {}
      }

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
      );
      const wxJson = await wxRes.json();
      const cur = wxJson?.current;
      if (!cur) return { error: '天气数据暂不可用' };

      const mapped = mapWmoWeather(Number(cur.weather_code));
      const data = {
        city: geo.displayName || city,
        temp: Math.round(Number(cur.temperature_2m)),
        humidity: Math.round(Number(cur.relative_humidity_2m ?? 0)),
        wind: Math.round(Number(cur.wind_speed_10m ?? 0)),
        icon: mapped.icon,
        label: mapped.label,
        rain: mapped.rain
      };
      const entry = { ts: now, slot: currentSlot, data };
      state.weatherCache.set(cacheKey, entry);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(entry));
      } catch (_) {}
      return data;
    } catch (_) {
      return cached?.data || { error: '网络超时' };
    }
  }

  function renderWeatherTile(whoLabel, cityName, wx, isMine) {
    const tile = document.createElement('div');
    tile.className = `weather-tile ${isMine ? 'clickable' : ''}`;
    if (!cityName) {
      tile.innerHTML = `
        <div class="weather-tile-top">
          <span class="weather-who">${escapeHtml(whoLabel)}</span>
          <span class="weather-city">${isMine ? '点此设置' : '未设置'}</span>
        </div>
        <div class="weather-main">
          <span class="weather-temp">--°</span>
          <span class="weather-icon">📍</span>
        </div>
        <div class="weather-meta">${isMine ? '填写所在城市看天气' : '等待对方设置城市'}</div>
      `;
    } else if (!wx) {
      tile.innerHTML = `
        <div class="weather-tile-top">
          <span class="weather-who">${escapeHtml(whoLabel)}</span>
          <span class="weather-city">${escapeHtml(cityName)}</span>
        </div>
        <div class="weather-main">
          <span class="weather-temp">...</span>
          <span class="weather-icon">🌤️</span>
        </div>
        <div class="weather-meta">正在获取实时天气</div>
      `;
    } else if (wx.error) {
      tile.innerHTML = `
        <div class="weather-tile-top">
          <span class="weather-who">${escapeHtml(whoLabel)}</span>
          <span class="weather-city">${escapeHtml(cityName)}</span>
        </div>
        <div class="weather-main">
          <span class="weather-temp">--°</span>
          <span class="weather-icon">⚠️</span>
        </div>
        <div class="weather-meta">${escapeHtml(wx.error)}</div>
      `;
    } else {
      tile.innerHTML = `
        <span class="weather-icon dr-wx-icon" aria-hidden="true">${wx.icon}</span>
        <span class="weather-temp dr-wx-temp">${wx.temp}°C</span>
        <span class="weather-city dr-wx-city">${escapeHtml(wx.city)}</span>
      `;
    }
    if (isMine) {
      tile.addEventListener('click', openCityModal);
    }
    return tile;
  }

  function openCityModal() {
    const myProfile = getProfileById(state.user?.id);
    const input = $('city-input');
    if (input) input.value = myProfile?.city_name || '';
    $('city-modal')?.classList.remove('hidden');
    setTimeout(() => input?.focus(), 60);
  }

  async function renderHomeWeather(forceRefresh = false) {
    const grid = $('home-weather-grid');
    const tipEl = $('home-weather-tip');
    if (!grid || !state.user) return;

    const myProfile = getProfileById(state.user.id);
    const partnerProfile = state.profiles.find((p) => p.id !== state.user.id) || null;
    const myName = myProfile?.nickname || '我';
    const partnerName = partnerProfile?.nickname || 'TA';
    const myCity = (myProfile?.city_name || '').trim();
    const partnerCity = (partnerProfile?.city_name || '').trim();
    const weatherKey = `${myName}|${myCity}|${partnerName}|${partnerCity}`;
    if (!forceRefresh && state.lastWeatherKey === weatherKey && grid.children.length === 3) {
      return;
    }
    state.lastWeatherKey = weatherKey;

    const myCached = myCity ? readCachedWeatherEntry(myCity)?.data || null : null;
    const partnerCached = partnerCity ? readCachedWeatherEntry(partnerCity)?.data || null : null;

    grid.innerHTML = '';
    grid.appendChild(renderWeatherTile(myName, myCity, myCached, true));
    const csep = document.createElement('span');
    csep.className = 'dr-wx-divider';
    csep.setAttribute('aria-hidden', 'true');
    csep.textContent = '/';
    grid.appendChild(csep);
    grid.appendChild(renderWeatherTile(partnerName, partnerCity, partnerCached, false));

    if (!myCity && !partnerCity) {
      if (tipEl) tipEl.classList.add('hidden');
      return;
    }

    const [myWx, partnerWx] = await Promise.all([
      myCity ? fetchCityWeather(myCity, forceRefresh) : Promise.resolve(null),
      partnerCity ? fetchCityWeather(partnerCity, forceRefresh) : Promise.resolve(null)
    ]);

    grid.innerHTML = '';
    grid.appendChild(renderWeatherTile(myName, myCity, myWx, true));
    const sep = document.createElement('span');
    sep.className = 'dr-wx-divider';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '/';
    grid.appendChild(sep);
    grid.appendChild(renderWeatherTile(partnerName, partnerCity, partnerWx, false));

    if (!tipEl) return;
    const tips = [];
    if (myWx && !myWx.error && partnerWx && !partnerWx.error) {
      const diff = myWx.temp - partnerWx.temp;
      if (diff === 0) {
        tips.push(`两地现在同温（${myWx.temp}°C），像是吹着同一阵风`);
      } else if (diff > 0) {
        tips.push(`两地温差 ${diff}°C，${partnerName}那边更凉一些`);
      } else {
        tips.push(`两地温差 ${Math.abs(diff)}°C，你这边更凉一些`);
      }
    }
    if (partnerWx && !partnerWx.error && partnerWx.rain) {
      tips.push(`记得提醒 ${partnerName} 带伞哦`);
    } else if (partnerWx && !partnerWx.error && partnerWx.temp <= 8) {
      tips.push(`${partnerName}那边偏冷，记得提醒添衣`);
    } else if (partnerWx && !partnerWx.error && partnerWx.temp >= 33) {
      tips.push(`${partnerName}那边很热，提醒多喝水防暑`);
    }

    if (tips.length) {
      tipEl.textContent = tips.join(' · ');
      tipEl.classList.remove('hidden');
    } else {
      tipEl.classList.add('hidden');
    }
  }


  const AVATAR_PALETTES = {
    rose: ['#D97A94', '#A84E68', '#FFF8FA'],
    gold: ['#DFB472', '#A87435', '#FFFBF2'],
    plum: ['#5B4675', '#2E2140', '#F5EFF8'],
    slate: ['#5C7899', '#384D6B', '#F2F6FB']
  };

  function generateLetterAvatarBlob(rawChar, paletteKey = 'rose') {
    return new Promise((resolve, reject) => {
      const charText = (rawChar || '我').trim().slice(0, 2);
      const [c1, c2, fg] = AVATAR_PALETTES[paletteKey] || AVATAR_PALETTES.rose;
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Subtle inner ring for refined finish
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = charText.length > 1
        ? '600 84px "Inter", "PingFang SC", "Microsoft YaHei", sans-serif'
        : '600 116px "Inter", "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(charText, size / 2, size / 2 + 4);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('无法生成头像图片'));
      }, 'image/png');
    });
  }

  async function uploadGeneratedAvatarFor(userId, rawChar, paletteKey, fallbackName, isPartner = false) {
    if (!supabaseClient || !state.coupleId) return;
    const picked = (rawChar || '').trim() || (fallbackName || '我').trim().slice(0, 1) || '我';
    showToast(isPartner ? '正在生成TA的头像...' : '正在生成专属头像...', 'info');
    const blob = await generateLetterAvatarBlob(picked, paletteKey);
    const path = `${state.coupleId}/avatars/${userId}_${Date.now()}.png`;
    const { error: uploadErr } = await supabaseClient.storage
      .from(BUCKET)
      .upload(path, blob, { contentType: 'image/png', upsert: false });
    if (uploadErr) throw uploadErr;

    const oldProfile = getProfileById(userId);
    const { error: updateErr } = await supabaseClient
      .from('profiles')
      .update({ avatar_path: path })
      .eq('id', userId);
    if (updateErr) {
      throw new Error(updateErr.message?.includes('row-level security')
        ? '请先在 Supabase 运行 supabase_add_admin_edit.sql 开启管理员权限'
        : updateErr.message);
    }

    if (oldProfile?.avatar_path) {
      await supabaseClient.storage.from(BUCKET).remove([oldProfile.avatar_path]);
    }
    showToast(isPartner ? 'TA的单字头像已更新' : '单字头像已更新', 'success');
    await refreshSection('profiles');
  }

  function openChangelogModal() {
    const list = $('changelog-list');
    if (list) {
      list.innerHTML = '';
      CHANGELOG_ITEMS.forEach((item) => {
        const div = document.createElement('div');
        div.className = 'changelog-item';
        div.innerHTML = `
          <div class="changelog-head">
            <div class="changelog-head-main">
              <span class="changelog-ver">${escapeHtml(item.version)}</span>
              <span class="changelog-title">${escapeHtml(item.title)}</span>
            </div>
            ${item.releasedAt ? `<span class="changelog-time">${escapeHtml(item.releasedAt)}</span>` : ''}
          </div>
          <ul class="changelog-ul">
            ${item.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
          </ul>
        `;
        list.appendChild(div);
      });
    }
    $('changelog-modal')?.classList.remove('hidden');
  }

  function buildAnnualReportStats() {
    const todayStr = todayIsoDate();
    const startDate = state.couple?.start_date || todayStr;
    const diff = daysBetween(startDate, todayStr);
    const totalDays = diff >= 0 ? diff + 1 : 0;

    const myProfile = getProfileById(state.user?.id);
    const partnerProfile = state.profiles.find((p) => p.id !== state.user?.id) || null;
    const myName = myProfile?.nickname || '我';
    const partnerName = partnerProfile?.nickname || 'TA';

    const diaryChars = state.diaries.reduce((sum, d) => sum + (d.content || '').length, 0);
    const approvedReqs = state.loveRequests.filter((r) => r.status === 'approved' || r.status === 'completed').length;
    const streak = calcMoodStreak(state.user?.id);

    const moodCounts = new Map();
    state.moods.forEach((m) => {
      const k = `${m.mood_emoji} ${m.mood_label}`;
      moodCounts.set(k, (moodCounts.get(k) || 0) + 1);
    });
    const topMoodEntry = Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1])[0] || null;

    return {
      spaceName: state.couple?.name || '我们的两个人',
      myName,
      partnerName,
      startDate,
      todayStr,
      totalDays,
      memoriesCount: state.memories.length,
      diariesCount: state.diaries.length,
      diaryChars,
      messagesCount: state.messages.length,
      missCount: state.missPokes.length,
      moodsCount: state.moods.length,
      streak,
      topMood: topMoodEntry ? `${topMoodEntry[0]}` : '等待记录',
      topMoodTimes: topMoodEntry ? topMoodEntry[1] : 0,
      requestsCount: state.loveRequests.length,
      approvedReqs,
      drawsCount: state.gameDraws.length,
      spinsCount: state.wheelSpins.length
    };
  }

  function renderAnnualReportCanvas() {
    const canvas = $('annual-report-canvas');
    if (!canvas || !state.user) return;
    const d = buildAnnualReportStats();
    const isDark = state.colorMode === 'dark';
    const W = 720;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bgGrad.addColorStop(0, '#121017');
      bgGrad.addColorStop(0.5, '#1F1A28');
      bgGrad.addColorStop(1, '#110F15');
    } else {
      bgGrad.addColorStop(0, '#FAF4EC');
      bgGrad.addColorStop(0.5, '#F2E5DA');
      bgGrad.addColorStop(1, '#F8F1E9');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const orb1 = ctx.createRadialGradient(140, 140, 20, 140, 140, 300);
    orb1.addColorStop(0, isDark ? 'rgba(220, 150, 150, 0.28)' : 'rgba(235, 190, 186, 0.58)');
    orb1.addColorStop(1, 'transparent');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, W, H);

    const orb2 = ctx.createRadialGradient(580, 900, 20, 580, 900, 340);
    orb2.addColorStop(0, isDark ? 'rgba(130, 110, 178, 0.24)' : 'rgba(220, 204, 184, 0.52)');
    orb2.addColorStop(1, 'transparent');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, W, H);

    const textMain = isDark ? '#F3EDE7' : '#352B24';
    const textMuted = isDark ? '#B1A6A0' : '#78695E';
    const primary = isDark ? '#D9AA94' : '#8C6D5B';
    const cardFill = isDark ? 'rgba(38, 34, 46, 0.7)' : 'rgba(255, 253, 249, 0.74)';
    const cardStroke = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.9)';
    const tileFill = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.6)';
    const fontFamily = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

    roundRectPath(ctx, 36, 36, W - 72, H - 72, 34);
    ctx.fillStyle = cardFill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cardStroke;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = primary;
    ctx.font = `600 20px ${fontFamily}`;
    ctx.fillText(`✦ ${d.spaceName} · 数据回顾 ✦`, W / 2, 102);

    ctx.fillStyle = textMain;
    ctx.font = `700 34px ${fontFamily}`;
    ctx.fillText(`${d.myName} & ${d.partnerName}`, W / 2, 152);

    ctx.fillStyle = textMuted;
    ctx.font = `400 18px ${fontFamily}`;
    ctx.fillText(`${d.startDate} — ${d.todayStr}`, W / 2, 186);

    // 大字天数高光卡
    roundRectPath(ctx, 72, 218, W - 144, 156, 26);
    ctx.fillStyle = isDark ? 'rgba(217, 170, 148, 0.14)' : 'rgba(214, 148, 153, 0.18)';
    ctx.fill();
    ctx.strokeStyle = cardStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = textMuted;
    ctx.font = `500 20px ${fontFamily}`;
    ctx.fillText('我们已经一起走过了', W / 2, 262);
    ctx.fillStyle = primary;
    ctx.font = `800 66px ${fontFamily}`;
    ctx.fillText(`${d.totalDays} 天`, W / 2, 336);

    // 2x4 数据网格
    const tiles = [
      { value: `${d.missCount} 次`, label: '累计互点「想你了」' },
      { value: `${d.moodsCount} 条`, label: `心情打卡 · 连续 ${d.streak} 天` },
      { value: `${d.memoriesCount} 张`, label: '珍藏照片回忆' },
      { value: `${d.diariesCount} 篇`, label: `双人日记 · 共 ${d.diaryChars} 字` },
      { value: `${d.messagesCount} 条`, label: '实时留言碎碎念' },
      { value: `${d.requestsCount} 次`, label: `线上申请 · 已同意 ${d.approvedReqs}` },
      { value: `${d.drawsCount + d.spinsCount} 次`, label: '抽卡与转盘互动' },
      { value: d.topMood, label: d.topMoodTimes ? `最常出现心情 (${d.topMoodTimes}次)` : '最常出现心情' }
    ];

    const gridX = 72;
    const gridY = 404;
    const colGap = 16;
    const rowGap = 16;
    const tileW = (W - 144 - colGap) / 2;
    const tileH = 122;

    tiles.forEach((t, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = gridX + col * (tileW + colGap);
      const y = gridY + row * (tileH + rowGap);

      roundRectPath(ctx, x, y, tileW, tileH, 22);
      ctx.fillStyle = tileFill;
      ctx.fill();
      ctx.strokeStyle = cardStroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.font = `700 30px ${fontFamily}`;
      ctx.fillText(truncateCanvasText(ctx, t.value, tileW - 28), x + tileW / 2, y + 58);

      ctx.fillStyle = textMuted;
      ctx.font = `400 16px ${fontFamily}`;
      ctx.fillText(truncateCanvasText(ctx, t.label, tileW - 24), x + tileW / 2, y + 92);
    });

    ctx.fillStyle = textMuted;
    ctx.font = `400 16px ${fontFamily}`;
    ctx.fillText(`只属于我们两个人的安静角落 · mrche.bond · ${APP_VERSION}`, W / 2, H - 56);
  }

  function buildAnnualReportText() {
    const d = buildAnnualReportStats();
    return [
      `【${d.spaceName} · 双人数据回顾 (${APP_VERSION})】`,
      `${d.myName} & ${d.partnerName}｜在一起第 ${d.totalDays} 天`,
      `累计想念：${d.missCount} 次`,
      `心情打卡：${d.moodsCount} 条（当前连续 ${d.streak} 天，最常：${d.topMood}）`,
      `照片回忆：${d.memoriesCount} 张`,
      `双人日记：${d.diariesCount} 篇（共 ${d.diaryChars} 字）`,
      `留言板：${d.messagesCount} 条`,
      `线上申请：${d.requestsCount} 次（已同意/兑现 ${d.approvedReqs} 次）`,
      `小游戏互动：${d.drawsCount + d.spinsCount} 次`
    ].join('\n');
  }

  function renderMemories() {
    const list = $('memories-list');
    list.innerHTML = '';
    if (!state.memories.length) {
      list.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;">还没有回忆记录，点击右上角「+ 添加回忆」留下第一张合照吧。</div>';
      return;
    }

    state.memories.forEach((m) => {
      const card = document.createElement('article');
      card.className = 'memory-card';
      card.innerHTML = `
        <div class="memory-photo-wrap"><img alt="${escapeHtml(m.title)}" loading="lazy" /></div>
        <div class="memory-body">
          <div class="memory-meta">
            <span>${escapeHtml(m.memory_date)}</span>
            <span>由 ${escapeHtml(getNickname(m.author_id))} 记录</span>
          </div>
          <h3 class="memory-title">${escapeHtml(m.title)}</h3>
          ${m.description ? `<p class="memory-desc">${escapeHtml(m.description)}</p>` : ''}
          <div class="card-actions">
            <button type="button" class="btn-link" data-action="edit">编辑</button>
            <button type="button" class="btn-link btn-link-danger" data-action="delete">删除</button>
          </div>
        </div>
      `;
      const imgEl = card.querySelector('img');
      getSignedUrl(m.photo_path).then((url) => {
        if (url) imgEl.src = url;
      });
      card.querySelector('.memory-photo-wrap').addEventListener('click', () => openLightbox(m));
      card.querySelector('[data-action="edit"]').addEventListener('click', () => openMemoryModal(m));
      card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteMemory(m));
      list.appendChild(card);
    });
  }

  function renderDiaries() {
    const list = $('diaries-list');
    list.innerHTML = '';

    const filtered = state.diaries.filter((d) => {
      if (state.diaryFilter === 'shared') return d.is_shared;
      if (state.diaryFilter === 'personal') return !d.is_shared;
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state">这个分类下还没有日记，写下今天的故事吧。</div>';
      return;
    }

    filtered.forEach((d) => {
      const canEdit = d.is_shared || d.author_id === state.user.id;
      const card = document.createElement('article');
      card.className = 'diary-card';
      card.innerHTML = `
        <div class="diary-head">
          <span class="badge ${d.is_shared ? 'badge-shared' : ''}">${d.is_shared ? '共同日记' : '个人日记'}</span>
          <span class="hint-text">${escapeHtml(d.diary_date)} · ${escapeHtml(getNickname(d.author_id))}</span>
        </div>
        <h3 class="diary-title">${escapeHtml(d.title)}</h3>
        <p class="diary-content">${escapeHtml(d.content)}</p>
        ${canEdit ? `
          <div class="card-actions">
            <button type="button" class="btn-link" data-action="edit">编辑</button>
            <button type="button" class="btn-link btn-link-danger" data-action="delete">删除</button>
          </div>` : ''}
      `;
      if (canEdit) {
        card.querySelector('[data-action="edit"]').addEventListener('click', () => openDiaryModal(d));
        card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteDiary(d));
      }
      list.appendChild(card);
    });
  }

  async function toggleAnniversaryPin(anniv) {
    if (!supabaseClient) return;
    const pinnedCount = state.anniversaries.filter((a) => a.is_pinned).length;
    const nextPinned = !anniv.is_pinned;

    if (nextPinned && pinnedCount >= 2) {
      showToast('首页最多只能置顶 2 个倒计时，请先取消其中一个', 'error');
      return;
    }
    if (!nextPinned && pinnedCount <= 1) {
      showToast('首页至少需要保留 1 个置顶倒计时', 'error');
      return;
    }

    const { error } = await supabaseClient
      .from('anniversaries')
      .update({ is_pinned: nextPinned })
      .eq('id', anniv.id);

    if (error) {
      const msg = error.message?.includes('is_pinned')
        ? '请先在 Supabase 运行 supabase_add_pin.sql 开启置顶功能'
        : error.message;
      showToast('设置置顶失败：' + msg, 'error');
      return;
    }
    showToast(nextPinned ? `已将「${anniv.title}」置顶到首页` : `已取消置顶「${anniv.title}」`, 'success');
    await refreshSection('anniversaries');
  }

  function renderAnniversaries() {
    const banner = $('next-anniversary-banner');
    const list = $('anniversaries-list');
    const pinStatusEl = $('calendar-pin-status');
    const pinnedCount = state.anniversaries.filter((a) => a.is_pinned).length;
    if (pinStatusEl) {
      pinStatusEl.textContent = state.anniversaries.length
        ? `首页已置顶 ${pinnedCount}/2 个（支持 1～2 个）`
        : '';
    }
    list.innerHTML = '';

    if (!state.anniversaries.length) {
      banner.classList.add('hidden');
      list.innerHTML = '<div class="empty-state">还没有添加纪念日或重要日期。</div>';
      return;
    }

    const enriched = state.anniversaries
      .map((a) => ({
        ...a,
        daysLeft: calcNextAnniversaryDays(a.event_date, a.is_annual)
      }))
      .sort((a, b) => {
        const aFuture = a.daysLeft >= 0;
        const bFuture = b.daysLeft >= 0;
        if (aFuture && !bFuture) return -1;
        if (!aFuture && bFuture) return 1;
        return a.daysLeft - b.daysLeft;
      });

    const nextUpcoming = enriched.find((a) => a.daysLeft >= 0);
    if (nextUpcoming) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div>
          <div class="hint-text">下一个重要日子</div>
          <strong>${escapeHtml(nextUpcoming.title)}</strong>
          <div class="hint-text">${escapeHtml(nextUpcoming.event_date)}${nextUpcoming.note ? ' · ' + escapeHtml(nextUpcoming.note) : ''}</div>
        </div>
        <div class="next-days">${nextUpcoming.daysLeft === 0 ? '就是今天' : `还有 ${nextUpcoming.daysLeft} 天`}</div>
      `;
    } else {
      banner.classList.add('hidden');
    }

    enriched.forEach((a) => {
      let countdownText = '';
      if (a.daysLeft === 0) countdownText = '就是今天';
      else if (a.daysLeft > 0) countdownText = `还有 ${a.daysLeft} 天`;
      else countdownText = `已过去 ${Math.abs(a.daysLeft)} 天`;

      const card = document.createElement('article');
      card.className = 'anniversary-card';
      card.innerHTML = `
        <div class="anniversary-info">
          <span class="badge">${escapeHtml(a.category)}</span>
          <h3>${escapeHtml(a.title)}</h3>
          <div class="hint-text">${escapeHtml(a.event_date)}${a.is_annual ? ' · 每年重复' : ''}${a.note ? ' · ' + escapeHtml(a.note) : ''}</div>
        </div>
        <div class="anniversary-right">
          <span class="countdown-chip">${countdownText}</span>
          <div class="card-actions" style="border-top:none;padding-top:0;margin-top:0;">
            <button type="button" class="pin-toggle-btn ${a.is_pinned ? 'pinned' : ''}" data-action="pin">${a.is_pinned ? '📌 已置顶' : '📌 首页置顶'}</button>
            <button type="button" class="btn-link" data-action="edit">编辑</button>
            <button type="button" class="btn-link btn-link-danger" data-action="delete">删除</button>
          </div>
        </div>
      `;
      card.querySelector('[data-action="pin"]').addEventListener('click', () => toggleAnniversaryPin(a));
      card.querySelector('[data-action="edit"]').addEventListener('click', () => openAnniversaryModal(a));
      card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteAnniversary(a));
      list.appendChild(card);
    });
  }

  function renderMessages() {
    const list = $('messages-list');
    list.innerHTML = '';
    if (!state.messages.length) {
      list.innerHTML = '<div class="empty-state">留言板还是空的，留下一句温暖的话吧。</div>';
      return;
    }

    state.messages.forEach((msg) => {
      const profile = getProfileById(msg.author_id);
      const isMine = msg.author_id === state.user.id;
      const card = document.createElement('article');
      card.className = 'message-card';
      card.innerHTML = `
        <div class="avatar"></div>
        <div class="message-body">
          <div class="message-head">
            <div>
              <span class="message-author">${escapeHtml(getNickname(msg.author_id))}</span>
              <span class="hint-text"> · ${escapeHtml(formatTimestamp(msg.created_at))}</span>
            </div>
            ${isMine ? '<button type="button" class="btn-link btn-link-danger" data-action="delete">删除</button>' : ''}
          </div>
          <p class="message-text">${escapeHtml(msg.content)}</p>
        </div>
      `;
      renderAvatarElement(card.querySelector('.avatar'), profile, getNickname(msg.author_id));
      if (isMine) {
        card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteMessage(msg));
      }
      list.appendChild(card);
    });
  }

  function renderGames() {
    const reqList = $('love-requests-list');
    const drawList = $('game-draws-list');
    if (!reqList || !drawList) return;

    reqList.innerHTML = '';
    if (!state.loveRequests.length) {
      reqList.innerHTML = '<div class="empty-state">还没有线上申请，点上方标签发一个给对方试试吧。</div>';
    } else {
      state.loveRequests.forEach((req) => reqList.appendChild(createRequestCardElement(req)));
    }

    drawList.innerHTML = '';
    if (!state.gameDraws.length) {
      drawList.innerHTML = '<div class="empty-state">还没有抽卡记录，选好模式抽第一张卡片吧。</div>';
    } else {
      state.gameDraws.forEach((item) => {
        const isDrawer = item.drawer_id === state.user.id;
        const card = document.createElement('article');
        card.className = 'draw-card';
        card.innerHTML = `
          <div class="draw-head">
            <div>
              <span class="badge ${item.mode === 'wild' ? 'badge-wild' : item.mode === 'spicy' ? 'badge-shared' : ''}">${item.mode === 'wild' ? '大胆' : item.mode === 'spicy' ? '微醺' : '甜系'} · ${escapeHtml(item.card_type)}</span>
              <span class="hint-text"> · ${escapeHtml(getNickname(item.drawer_id))}</span>
            </div>
            <span class="status-badge ${item.is_done ? 'status-approved' : 'status-pending'}">${item.is_done ? '已完成' : '进行中'}</span>
          </div>
          <p class="draw-prompt">${escapeHtml(item.prompt)}</p>
          <div class="card-actions">
            <button type="button" class="btn-link" data-draw-action="toggle">${item.is_done ? '取消完成' : '标记已完成'}</button>
            ${isDrawer ? '<button type="button" class="btn-link btn-link-danger" data-draw-action="delete">删除</button>' : ''}
          </div>
        `;
        card.querySelector('[data-draw-action="toggle"]').addEventListener('click', () => toggleDrawDone(item));
        const delBtn = card.querySelector('[data-draw-action="delete"]');
        if (delBtn) delBtn.addEventListener('click', () => deleteDraw(item));
        drawList.appendChild(card);
      });
    }
  }

  function renderSettings() {
    if (!state.user || !state.couple) return;
    const myProfile = getProfileById(state.user.id);
    renderAvatarElement($('settings-avatar-preview'), myProfile, '我');
    $('settings-nickname').value = myProfile?.nickname || '';
    if ($('settings-city')) $('settings-city').value = myProfile?.city_name || '';
    $('settings-space-name').value = state.couple.name || '我们的两个人';
    $('settings-start-date').value = state.couple.start_date || todayIsoDate();
    $('settings-theme').value = state.couple.theme || 'cream';
    $('settings-user-email').textContent = state.user.email || '-';

    const adminCard = $('admin-partner-card');
    if (adminCard) {
      const isAdmin = state.user.id === ADMIN_USER_ID;
      const partnerProfile = state.profiles.find((p) => p.id !== state.user.id) || null;
      if (isAdmin && partnerProfile) {
        adminCard.classList.remove('hidden');
        renderAvatarElement($('settings-partner-avatar-preview'), partnerProfile, 'TA');
        if ($('settings-partner-nickname')) $('settings-partner-nickname').value = partnerProfile.nickname || '';
      if ($('partner-avatar-char-input') && partnerProfile.nickname) $('partner-avatar-char-input').placeholder = partnerProfile.nickname.trim().slice(0, 1);
        if ($('settings-partner-city')) $('settings-partner-city').value = partnerProfile.city_name || '';
      } else {
        adminCard.classList.add('hidden');
      }
    }
  }

  // =========================================================================
  // 交互与弹窗控制
  // =========================================================================
  function switchTab(tabName) {
    const valid = ['home', 'memories', 'diaries', 'calendar', 'messages', 'games', 'settings'];
    const target = valid.includes(tabName) ? tabName : 'home';
    const groupMap = {
      home: 'home',
      diaries: 'mood',
      messages: 'mood',
      calendar: 'data',
      games: 'data',
      memories: 'memories',
      settings: 'settings'
    };
    const activeGroup = groupMap[target] || 'home';
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const btnGroup = btn.dataset.navGroup || btn.dataset.tab;
      btn.classList.toggle('active', btnGroup === activeGroup);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${target}`);
    });
    try {
      sessionStorage.setItem('couple_active_tab', target);
    } catch (_) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  async function openLightbox(memory) {
    $('lightbox-title').textContent = memory.title;
    $('lightbox-date').textContent = memory.memory_date;
    $('lightbox-desc').textContent = memory.description || '';
    $('lightbox-img').src = '';
    openModal('lightbox-modal');
    const url = await getSignedUrl(memory.photo_path);
    if (url) $('lightbox-img').src = url;
  }

  function openMemoryModal(memory = null) {
    $('memory-id').value = memory ? memory.id : '';
    $('memory-modal-title').textContent = memory ? '编辑回忆' : '添加回忆';
    $('memory-photo-hint').textContent = memory ? '(不选则保留原图)' : '(必选)';
    $('memory-photo').value = '';
    $('memory-title').value = memory ? memory.title : '';
    $('memory-date').value = memory ? memory.memory_date : todayIsoDate();
    $('memory-desc').value = memory ? memory.description : '';

    const preview = $('memory-photo-preview');
    preview.classList.add('hidden');
    preview.src = '';
    if (memory?.photo_path) {
      getSignedUrl(memory.photo_path).then((url) => {
        if (url) {
          preview.src = url;
          preview.classList.remove('hidden');
        }
      });
    }
    openModal('memory-modal');
  }

  function openDiaryModal(diary = null) {
    $('diary-id').value = diary ? diary.id : '';
    $('diary-modal-title').textContent = diary ? '编辑日记' : '写日记';
    $('diary-title').value = diary ? diary.title : '';
    $('diary-date').value = diary ? diary.diary_date : todayIsoDate();
    $('diary-type').value = diary ? String(diary.is_shared) : 'false';
    $('diary-content').value = diary ? diary.content : '';
    $('diary-autosave-status').textContent = diary ? '编辑现有日记时将自动保存更改' : '请填写后点击保存日记';
    openModal('diary-modal');
  }

  function openAnniversaryModal(anniv = null) {
    $('anniversary-id').value = anniv ? anniv.id : '';
    $('anniversary-modal-title').textContent = anniv ? '编辑重要日期' : '添加重要日期';
    $('anniversary-title').value = anniv ? anniv.title : '';
    $('anniversary-date').value = anniv ? anniv.event_date : todayIsoDate();
    $('anniversary-category').value = anniv ? anniv.category : '纪念日';
    $('anniversary-annual').checked = anniv ? anniv.is_annual : true;
    $('anniversary-note').value = anniv ? anniv.note : '';
    openModal('anniversary-modal');
  }

  // =========================================================================
  // CRUD 操作
  // =========================================================================
  async function deleteMemory(memory) {
    if (!confirm('确定删除这条回忆吗？照片也会一并从云端删除。')) return;
    const { error } = await supabaseClient.from('memories').delete().eq('id', memory.id);
    if (error) {
      showToast('删除失败：' + error.message, 'error');
      return;
    }
    if (memory.photo_path) {
      await supabaseClient.storage.from(BUCKET).remove([memory.photo_path]);
    }
    showToast('回忆已删除', 'success');
    await refreshSection('memories');
  }

  async function deleteDiary(diary) {
    if (!confirm(`确定删除日记《${diary.title}》吗？`)) return;
    const { error } = await supabaseClient.from('diaries').delete().eq('id', diary.id);
    if (error) {
      showToast('删除失败：' + error.message, 'error');
      return;
    }
    showToast('日记已删除', 'success');
    await refreshSection('diaries');
  }

  async function deleteAnniversary(anniv) {
    if (!confirm(`确定删除「${anniv.title}」吗？`)) return;
    const { error } = await supabaseClient.from('anniversaries').delete().eq('id', anniv.id);
    if (error) {
      showToast('删除失败：' + error.message, 'error');
      return;
    }
    showToast('已删除该日期', 'success');
    await refreshSection('anniversaries');
  }

  async function deleteMessage(msg) {
    if (!confirm('确定撤回这条留言吗？')) return;
    const { error } = await supabaseClient.from('messages').delete().eq('id', msg.id);
    if (error) {
      showToast('删除失败：' + error.message, 'error');
      return;
    }
    showToast('留言已删除', 'success');
    await refreshSection('messages');
  }

  async function handleRequestAction(req, action) {
    if (action === 'delete') {
      if (!confirm('确定撤回这条申请吗？')) return;
      const { error } = await supabaseClient.from('love_requests').delete().eq('id', req.id);
      if (error) {
        showToast('撤回失败：' + error.message, 'error');
        return;
      }
      showToast('已撤回申请', 'success');
      await refreshSection('love_requests');
      return;
    }

    let replyNote = req.reply_note || '';
    if (action === 'approved' || action === 'declined') {
      const input = prompt(action === 'approved' ? '可以留一句回应给对方（可留空直接确定）：' : '写一句婉拒原因或约定下次（可留空）：', '');
      if (input === null) return;
      replyNote = input.trim();
    }

    const { error } = await supabaseClient
      .from('love_requests')
      .update({
        status: action,
        reply_note: replyNote,
        responder_id: state.user.id
      })
      .eq('id', req.id);

    if (error) {
      showToast('操作失败：' + error.message, 'error');
      return;
    }
    showToast('状态已同步给对方', 'success');
    await refreshSection('love_requests');
  }

  async function drawGameCard(cardType) {
    const mode = state.drawMode;
    const pool = GAME_DECKS[mode]?.[cardType] || [];
    if (!pool.length) return;
    const promptText = pool[Math.floor(Math.random() * pool.length)];

    const { error } = await supabaseClient.from('game_draws').insert({
      couple_id: state.coupleId,
      drawer_id: state.user.id,
      mode,
      card_type: cardType,
      prompt: promptText
    });

    if (error) {
      const msg = error.message?.includes('game_draws_mode_check')
        ? '请先在 Supabase 运行 supabase_add_wild_mode.sql 开启「深夜大胆」模式'
        : error.message;
      showToast('抽卡失败：' + msg, 'error');
      return;
    }
    showToast(`抽到了一张${cardType}！`, 'success');
    await refreshSection('game_draws');
  }

  async function toggleDrawDone(item) {
    const { error } = await supabaseClient
      .from('game_draws')
      .update({ is_done: !item.is_done })
      .eq('id', item.id);
    if (error) {
      showToast('更新失败：' + error.message, 'error');
      return;
    }
    await refreshSection('game_draws');
  }

  async function deleteDraw(item) {
    const { error } = await supabaseClient.from('game_draws').delete().eq('id', item.id);
    if (error) {
      showToast('删除失败：' + error.message, 'error');
      return;
    }
    await refreshSection('game_draws');
  }

  async function saveDiaryRecord(isAutoSave = false) {
    const id = $('diary-id').value;
    const title = $('diary-title').value.trim();
    const diaryDate = $('diary-date').value;
    const isShared = $('diary-type').value === 'true';
    const content = $('diary-content').value.trim();

    if (!title || !content || !diaryDate) {
      if (!isAutoSave) showToast('请填写完整标题、日期与正文', 'error');
      return;
    }

    const btn = $('diary-submit-btn');
    if (!isAutoSave) btn.disabled = true;

    let result;
    if (id) {
      result = await supabaseClient
        .from('diaries')
        .update({ title, diary_date: diaryDate, is_shared: isShared, content })
        .eq('id', id)
        .select()
        .single();
    } else {
      result = await supabaseClient
        .from('diaries')
        .insert({
          couple_id: state.coupleId,
          author_id: state.user.id,
          title,
          diary_date: diaryDate,
          is_shared: isShared,
          content
        })
        .select()
        .single();
      if (result.data) $('diary-id').value = result.data.id;
    }

    if (!isAutoSave) btn.disabled = false;

    if (result.error) {
      showToast('保存日记失败：' + result.error.message, 'error');
      return;
    }

    const nowTime = new Date().toTimeString().slice(0, 8);
    $('diary-autosave-status').textContent = `已同步至云端 (${nowTime})`;
    if (!isAutoSave) {
      showToast('日记已保存', 'success');
      closeModal('diary-modal');
    }
    await refreshSection('diaries');
  }

  // =========================================================================
  // 事件绑定
  // =========================================================================
  function bindEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });

    document.querySelectorAll('[data-jump-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab('home');
        requestAnimationFrame(() => {
          const el = $('home-mood-section');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    });

    document.querySelectorAll('[data-trigger-miss]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pokeBtn = $('miss-poke-btn');
        if (pokeBtn) pokeBtn.click();
      });
    });

    document.querySelectorAll('[data-open-annual-report]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trigger = $('open-annual-report-btn');
        if (trigger) trigger.click();
      });
    });

    const colorToggle = $('color-mode-toggle');
    if (colorToggle) {
      colorToggle.addEventListener('click', () => {
        applyColorMode(state.colorMode === 'dark' ? 'light' : 'dark');
      });
    }
    document.querySelectorAll('[data-set-color-mode]').forEach((btn) => {
      btn.addEventListener('click', () => applyColorMode(btn.dataset.setColorMode));
    });

    const statMoodsBtn = $('stat-moods-btn');
    if (statMoodsBtn) {
      statMoodsBtn.addEventListener('click', () => {
        $('home-mood-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const moodForm = $('mood-form');
    if (moodForm) {
      moodForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!supabaseClient || !state.coupleId) return;
        const opt = MOOD_OPTIONS.find((o) => o.key === state.moodPickerKey) || MOOD_OPTIONS[0];
        const note = $('mood-note-input').value.trim();
        const moodDate = state.moodSelectedDate || todayIsoDate();
        const btn = $('mood-submit-btn');
        btn.disabled = true;
        const { error } = await supabaseClient
          .from('mood_entries')
          .upsert(
            {
              couple_id: state.coupleId,
              author_id: state.user.id,
              mood_date: moodDate,
              mood_key: opt.key,
              mood_emoji: opt.emoji,
              mood_label: opt.label,
              note
            },
            { onConflict: 'couple_id,author_id,mood_date' }
          );
        btn.disabled = false;
        if (error) {
          const msg = error.message?.includes('mood_entries')
            ? '请先在 Supabase 运行 supabase_add_moods.sql 开启心情日记表'
            : error.message;
          showToast('打卡失败：' + msg, 'error');
          return;
        }
        showToast(`${opt.emoji} 心情已记录！`, 'success');
        await refreshSection('moods');
      });
    }

    $('mood-prev-month')?.addEventListener('click', () => {
      const [y, m] = (state.moodMonth || todayIsoDate().slice(0, 7)).split('-').map(Number);
      const prev = new Date(y, m - 2, 1);
      state.moodMonth = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
      renderHomeMoods();
    });

    $('mood-next-month')?.addEventListener('click', () => {
      const [y, m] = (state.moodMonth || todayIsoDate().slice(0, 7)).split('-').map(Number);
      const next = new Date(y, m, 1);
      state.moodMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
      renderHomeMoods();
    });

    const jumpToday = () => {
      const t = todayIsoDate();
      state.moodSelectedDate = t;
      state.moodMonth = t.slice(0, 7);
      renderHomeMoods();
    };
    $('mood-today-btn')?.addEventListener('click', jumpToday);
    $('mood-back-today-btn')?.addEventListener('click', jumpToday);

    $('open-weekly-report-btn')?.addEventListener('click', () => {
      state.reportWeekOffset = 0;
      $('weekly-report-modal').classList.remove('hidden');
      renderWeeklyReportCanvas();
    });

    $('report-prev-week')?.addEventListener('click', () => {
      state.reportWeekOffset -= 1;
      renderWeeklyReportCanvas();
    });

    $('report-next-week')?.addEventListener('click', () => {
      if (state.reportWeekOffset >= 0) return;
      state.reportWeekOffset += 1;
      renderWeeklyReportCanvas();
    });

    $('download-weekly-report-btn')?.addEventListener('click', () => {
      const canvas = $('weekly-report-canvas');
      if (!canvas) return;
      const data = buildWeeklyReportData(state.reportWeekOffset);
      const link = document.createElement('a');
      link.download = `心情周报_${data.startIso}_${data.endIso}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('周报图片已保存！', 'success');
    });

    $('copy-weekly-report-btn')?.addEventListener('click', async () => {
      const text = buildWeeklyReportText();
      try {
        await navigator.clipboard.writeText(text);
        showToast('文字版周报已复制，快去发给对方吧', 'success');
      } catch (_) {
        showToast('当前浏览器不支持自动复制，请长按保存图片', 'info');
      }
    });

    // 0. 两地天气
    $('edit-city-btn')?.addEventListener('click', openCityModal);
    $('refresh-weather-btn')?.addEventListener('click', () => {
      renderHomeWeather(true);
      showToast('正在刷新两地天气...', 'info');
    });
    $('city-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cityName = ($('city-input')?.value || '').trim();
      const { error } = await supabaseClient
        .from('profiles')
        .update({ city_name: cityName })
        .eq('id', state.user.id);
      if (error) {
        const msg = error.message?.includes('city_name')
          ? '请先在 Supabase 运行 supabase_add_v8_weather.sql'
          : error.message;
        showToast('保存城市失败：' + msg, 'error');
        return;
      }
      $('city-modal')?.classList.add('hidden');
      showToast(cityName ? `已将城市设为「${cityName}」` : '已清除城市', 'success');
      await refreshSection('profiles');
    });

    // 1. 状态小气泡
    $('home-status-me')?.addEventListener('click', () => {
      const myProfile = getProfileById(state.user?.id);
      state.selectedStatusEmoji = myProfile?.status_emoji || '💭';
      $('status-custom-input').value = myProfile?.status_text || '';
      const presetsWrap = $('status-presets');
      if (presetsWrap) {
        presetsWrap.innerHTML = '';
        STATUS_PRESETS.forEach((p) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `status-preset-chip ${myProfile?.status_text === p.text ? 'active' : ''}`;
          chip.textContent = `${p.emoji} ${p.text}`;
          chip.addEventListener('click', () => {
            state.selectedStatusEmoji = p.emoji;
            $('status-custom-input').value = p.text;
            presetsWrap.querySelectorAll('.status-preset-chip').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
          });
          presetsWrap.appendChild(chip);
        });
      }
      $('status-modal').classList.remove('hidden');
    });

    $('status-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = $('status-custom-input').value.trim();
      const emoji = text ? (state.selectedStatusEmoji || '💭') : '';
      const { error } = await supabaseClient
        .from('profiles')
        .update({ status_emoji: emoji, status_text: text, status_updated_at: new Date().toISOString() })
        .eq('id', state.user.id);
      if (error) {
        const msg = error.message?.includes('status_text')
          ? '请先在 Supabase 运行 supabase_add_v7.sql'
          : error.message;
        showToast('更新状态失败：' + msg, 'error');
        return;
      }
      $('status-modal').classList.add('hidden');
      showToast('状态已同步给对方', 'success');
      await refreshSection('profiles');
    });

    $('clear-status-btn')?.addEventListener('click', async () => {
      const { error } = await supabaseClient
        .from('profiles')
        .update({ status_emoji: '', status_text: '', status_updated_at: null })
        .eq('id', state.user.id);
      if (error) {
        showToast('清除失败：' + error.message, 'error');
        return;
      }
      $('status-modal').classList.add('hidden');
      showToast('已清除状态', 'success');
      await refreshSection('profiles');
    });

    // 2. 「我想你了」一键戳一戳
    $('miss-poke-btn')?.addEventListener('click', async () => {
      launchMissHearts();
      if (navigator.vibrate) navigator.vibrate(35);
      const { error } = await supabaseClient.from('miss_pokes').insert({
        couple_id: state.coupleId,
        sender_id: state.user.id
      });
      if (error) {
        const msg = error.message?.includes('miss_pokes')
          ? '请先在 Supabase 运行 supabase_add_v7.sql'
          : error.message;
        showToast('发送失败：' + msg, 'error');
        return;
      }
      showToast('💓 已把想念发给对方', 'success');
      await refreshSection('miss_pokes');
    });

    // 4. 双人每日一题
    $('daily-qa-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const answer = $('daily-qa-input').value.trim();
      if (!answer) return;
      const todayStr = todayIsoDate();
      const question = getTodayDailyQuestion(todayStr);
      const btn = $('daily-qa-submit-btn');
      btn.disabled = true;
      const { error } = await supabaseClient
        .from('daily_qa')
        .upsert(
          {
            couple_id: state.coupleId,
            question_date: todayStr,
            question,
            author_id: state.user.id,
            answer
          },
          { onConflict: 'couple_id,question_date,author_id' }
        );
      btn.disabled = false;
      if (error) {
        const msg = error.message?.includes('daily_qa')
          ? '请先在 Supabase 运行 supabase_add_v7.sql'
          : error.message;
        showToast('提交失败：' + msg, 'error');
        return;
      }
      showToast('答案已提交！', 'success');
      await refreshSection('daily_qa');
    });

    // 6. 线上大转盘
    document.querySelectorAll('[data-wheel-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.wheelPreset;
        const preset = WHEEL_PRESETS[key];
        if (!preset) return;
        document.querySelectorAll('[data-wheel-preset]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.wheelTopic = preset.topic;
        state.wheelOptions = [...preset.options];
        const ta = $('wheel-options-input');
        if (ta) ta.value = state.wheelOptions.join('\n');
        $('wheel-result-box')?.classList.add('hidden');
        drawWheelCanvas();
      });
    });

    $('wheel-apply-btn')?.addEventListener('click', () => {
      const lines = ($('wheel-options-input')?.value || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);
      if (lines.length < 2) {
        showToast('至少填写 2 个选项哦', 'error');
        return;
      }
      state.wheelOptions = lines;
      drawWheelCanvas();
      showToast('转盘选项已更新', 'success');
    });

    $('wheel-spin-btn')?.addEventListener('click', spinLuckyWheel);

    document.querySelectorAll('[data-mood-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-mood-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.moodViewFilter = btn.dataset.moodFilter;
        renderHomeMoods();
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.dataset.closeModal));
    });

    els.loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) return;
      els.loginError.classList.add('hidden');
      els.loginSubmit.disabled = true;
      els.loginSubmit.textContent = '登录中...';

      const email = els.loginEmail.value.trim();
      const password = els.loginPassword.value;

      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      els.loginSubmit.disabled = false;
      els.loginSubmit.textContent = '进入我们的空间';

      if (error) {
        els.loginError.textContent = '邮箱或密码不正确，请重试。';
        els.loginError.classList.remove('hidden');
        return;
      }

      state.session = data.session;
      state.user = data.user;
      els.loginPassword.value = '';
      showAppShell();
      try {
        const lastTab = sessionStorage.getItem('couple_active_tab');
        if (lastTab && lastTab !== 'home') switchTab(lastTab);
      } catch (_) {}
      await loadCoupleContextAndData();
    });

    $('edit-greeting-btn').addEventListener('click', () => {
      const currentGreeting = state.couple?.daily_greeting || '';
      const inputEl = $('greeting-input');
      inputEl.value = currentGreeting;
      const presetsEl = $('greeting-presets');
      if (presetsEl) {
        presetsEl.innerHTML = '';
        GREETING_PRESETS.forEach((text) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `greeting-preset-chip ${currentGreeting === text ? 'active' : ''}`;
          chip.textContent = text;
          chip.addEventListener('click', () => {
            inputEl.value = text;
            presetsEl.querySelectorAll('.greeting-preset-chip').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
          });
          presetsEl.appendChild(chip);
        });
      }
      $('greeting-form').classList.remove('hidden');
      inputEl.focus();
    });
    $('cancel-greeting-btn').addEventListener('click', () => {
      $('greeting-form').classList.add('hidden');
    });
    $('greeting-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = $('greeting-input').value.trim();
      if (!text) return;
      const { error } = await supabaseClient
        .from('couples')
        .update({ daily_greeting: text })
        .eq('id', state.coupleId);
      if (error) {
        showToast('保存问候失败：' + error.message, 'error');
        return;
      }
      $('greeting-form').classList.add('hidden');
      showToast('今日问候已更新', 'success');
      await refreshSection('couples');
    });

    $('open-memory-modal-btn').addEventListener('click', () => openMemoryModal(null));
    $('memory-photo').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const preview = $('memory-photo-preview');
      preview.src = URL.createObjectURL(file);
      preview.classList.remove('hidden');
    });
    $('memory-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = $('memory-id').value;
      const file = $('memory-photo').files?.[0];
      const title = $('memory-title').value.trim();
      const memoryDate = $('memory-date').value;
      const description = $('memory-desc').value.trim();

      if (!id && !file) {
        showToast('请选择要上传的照片', 'error');
        return;
      }

      const btn = $('memory-submit-btn');
      btn.disabled = true;
      btn.textContent = '上传保存中...';

      try {
        let newPhotoPath = null;
        if (file) {
          const compressed = await compressImage(file);
          const ext = file.type === 'image/gif' ? 'gif' : 'jpg';
          newPhotoPath = `${state.coupleId}/memories/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
          const { error: uploadErr } = await supabaseClient.storage
            .from(BUCKET)
            .upload(newPhotoPath, compressed, { contentType: file.type === 'image/gif' ? 'image/gif' : 'image/jpeg' });
          if (uploadErr) throw uploadErr;
        }

        if (id) {
          const oldMemory = state.memories.find((m) => m.id === id);
          const payload = { title, memory_date: memoryDate, description };
          if (newPhotoPath) payload.photo_path = newPhotoPath;
          const { error } = await supabaseClient.from('memories').update(payload).eq('id', id);
          if (error) throw error;
          if (newPhotoPath && oldMemory?.photo_path) {
            await supabaseClient.storage.from(BUCKET).remove([oldMemory.photo_path]);
          }
          showToast('回忆已更新', 'success');
        } else {
          const { error } = await supabaseClient.from('memories').insert({
            couple_id: state.coupleId,
            author_id: state.user.id,
            title,
            memory_date: memoryDate,
            description,
            photo_path: newPhotoPath
          });
          if (error) throw error;
          showToast('回忆已保存', 'success');
        }
        closeModal('memory-modal');
        await refreshSection('memories');
      } catch (err) {
        showToast('操作失败：' + (err.message || '未知错误'), 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '保存回忆';
      }
    });

    document.querySelectorAll('[data-diary-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-diary-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.diaryFilter = btn.dataset.diaryFilter;
        renderDiaries();
      });
    });
    $('open-diary-modal-btn').addEventListener('click', () => openDiaryModal(null));
    $('diary-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      clearTimeout(state.diaryAutosaveTimer);
      await saveDiaryRecord(false);
    });
    ['diary-title', 'diary-content'].forEach((id) => {
      $(id).addEventListener('input', () => {
        if (!$('diary-id').value) return;
        $('diary-autosave-status').textContent = '正在输入...';
        clearTimeout(state.diaryAutosaveTimer);
        state.diaryAutosaveTimer = setTimeout(() => saveDiaryRecord(true), 1800);
      });
    });

    $('open-anniversary-modal-btn').addEventListener('click', () => openAnniversaryModal(null));
    $('anniversary-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = $('anniversary-id').value;
      const payload = {
        title: $('anniversary-title').value.trim(),
        event_date: $('anniversary-date').value,
        category: $('anniversary-category').value,
        is_annual: $('anniversary-annual').checked,
        note: $('anniversary-note').value.trim()
      };

      const btn = $('anniversary-submit-btn');
      btn.disabled = true;
      let res;
      if (id) {
        res = await supabaseClient.from('anniversaries').update(payload).eq('id', id);
      } else {
        res = await supabaseClient.from('anniversaries').insert({
          ...payload,
          couple_id: state.coupleId,
          author_id: state.user.id
        });
      }
      btn.disabled = false;

      if (res.error) {
        showToast('保存失败：' + res.error.message, 'error');
        return;
      }
      showToast(id ? '日期已更新' : '日期已添加', 'success');
      closeModal('anniversary-modal');
      await refreshSection('anniversaries');
    });

    $('message-input').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        $('message-form').requestSubmit();
      }
    });
    $('message-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = $('message-input').value.trim();
      if (!content) return;
      const { error } = await supabaseClient.from('messages').insert({
        couple_id: state.coupleId,
        author_id: state.user.id,
        content
      });
      if (error) {
        showToast('发送失败：' + error.message, 'error');
        return;
      }
      $('message-input').value = '';
      showToast('留言已发送', 'success');
      await refreshSection('messages');
    });

    // 游戏板块事件绑定
    document.querySelectorAll('[data-quick-req]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-quick-req]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        $('request-title').value = btn.dataset.quickReq;
        $('request-note').focus();
      });
    });

    $('love-request-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = $('request-title').value.trim();
      const note = $('request-note').value.trim();
      if (!title) return;

      const btn = $('request-submit-btn');
      btn.disabled = true;
      const { error } = await supabaseClient.from('love_requests').insert({
        couple_id: state.coupleId,
        sender_id: state.user.id,
        title,
        note
      });
      btn.disabled = false;

      if (error) {
        showToast('发送申请失败：' + error.message, 'error');
        return;
      }
      $('request-title').value = '';
      $('request-note').value = '';
      document.querySelectorAll('[data-quick-req]').forEach((b) => b.classList.remove('active'));
      showToast('申请已发出，已同步到首页和对方屏幕', 'success');
      await refreshSection('love_requests');
    });

    document.querySelectorAll('[data-draw-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-draw-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.drawMode = btn.dataset.drawMode;
      });
    });

    $('draw-truth-btn').addEventListener('click', () => drawGameCard('真心话'));
    $('draw-dare-btn').addEventListener('click', () => drawGameCard('大冒险'));

    $('avatar-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !state.coupleId) return;
      try {
        showToast('正在上传头像...', 'info');
        const compressed = await compressImage(file, 600, 0.85);
        const path = `${state.coupleId}/avatars/${state.user.id}_${Date.now()}.jpg`;
        const { error: uploadErr } = await supabaseClient.storage
          .from(BUCKET)
          .upload(path, compressed, { contentType: 'image/jpeg' });
        if (uploadErr) throw uploadErr;

        const oldProfile = getProfileById(state.user.id);
        const { error: updateErr } = await supabaseClient
          .from('profiles')
          .update({ avatar_path: path })
          .eq('id', state.user.id);
        if (updateErr) throw updateErr;

        if (oldProfile?.avatar_path) {
          await supabaseClient.storage.from(BUCKET).remove([oldProfile.avatar_path]);
        }
        showToast('头像已更新', 'success');
        await refreshSection('profiles');
      } catch (err) {
        showToast('头像更新失败：' + (err.message || '未知错误'), 'error');
      } finally {
        e.target.value = '';
      }
    });


    let selectedMyAvatarPalette = 'rose';
    let selectedPartnerAvatarPalette = 'slate';

    document.querySelectorAll('[data-avatar-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMyAvatarPalette = btn.dataset.avatarPalette;
        document.querySelectorAll('[data-avatar-palette]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    $('generate-avatar-btn')?.addEventListener('click', async () => {
      try {
        const myProfile = getProfileById(state.user.id);
        const charVal = $('avatar-char-input')?.value || '';
        const nickVal = $('settings-nickname')?.value || myProfile?.nickname || '我';
        await uploadGeneratedAvatarFor(state.user.id, charVal, selectedMyAvatarPalette, nickVal, false);
      } catch (err) {
        showToast('生成头像失败：' + (err.message || '未知错误'), 'error');
      }
    });

    document.querySelectorAll('[data-partner-avatar-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPartnerAvatarPalette = btn.dataset.partnerAvatarPalette;
        document.querySelectorAll('[data-partner-avatar-palette]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    $('partner-generate-avatar-btn')?.addEventListener('click', async () => {
      if (state.user?.id !== ADMIN_USER_ID) return;
      const partnerProfile = state.profiles.find((p) => p.id !== state.user.id);
      if (!partnerProfile) return;
      try {
        const charVal = $('partner-avatar-char-input')?.value || '';
        const nickVal = $('settings-partner-nickname')?.value || partnerProfile?.nickname || 'TA';
        await uploadGeneratedAvatarFor(partnerProfile.id, charVal, selectedPartnerAvatarPalette, nickVal, true);
      } catch (err) {
        showToast('生成TA的头像失败：' + (err.message || '未知错误'), 'error');
      }
    });

    $('profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const nickname = $('settings-nickname').value.trim();
      const cityName = ($('settings-city')?.value || '').trim();
      if (!nickname) return;
      const payload = { nickname };
      if ($('settings-city')) payload.city_name = cityName;
      const { error } = await supabaseClient
        .from('profiles')
        .update(payload)
        .eq('id', state.user.id);
      if (error) {
        showToast('保存昵称失败：' + error.message, 'error');
        return;
      }
      showToast('个人资料已保存', 'success');
      await refreshSection('profiles');
    });

    $('partner-avatar-file-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !supabaseClient || state.user?.id !== ADMIN_USER_ID) return;
      const partnerProfile = state.profiles.find((p) => p.id !== state.user.id);
      if (!partnerProfile) return;
      try {
        showToast('正在更新TA的头像...', 'info');
        const compressed = await compressImage(file, 600, 0.85);
        const path = `${state.coupleId}/avatars/${partnerProfile.id}_${Date.now()}.jpg`;
        const { error: uploadErr } = await supabaseClient.storage
          .from(BUCKET)
          .upload(path, compressed, { contentType: 'image/jpeg', upsert: false });
        if (uploadErr) throw uploadErr;

        const { error: updateErr } = await supabaseClient
          .from('profiles')
          .update({ avatar_path: path })
          .eq('id', partnerProfile.id);
        if (updateErr) {
          throw new Error(updateErr.message?.includes('row-level security')
            ? '请先在 Supabase 运行 supabase_add_admin_edit.sql 开启管理员权限'
            : updateErr.message);
        }

        if (partnerProfile.avatar_path) {
          await supabaseClient.storage.from(BUCKET).remove([partnerProfile.avatar_path]);
        }
        showToast('TA的头像已更新', 'success');
        await refreshSection('profiles');
      } catch (err) {
        showToast('更新TA头像失败：' + (err.message || '未知错误'), 'error');
      } finally {
        e.target.value = '';
      }
    });

    $('partner-profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.user?.id !== ADMIN_USER_ID) return;
      const partnerProfile = state.profiles.find((p) => p.id !== state.user.id);
      if (!partnerProfile) return;
      const nickname = ($('settings-partner-nickname')?.value || '').trim();
      const cityName = ($('settings-partner-city')?.value || '').trim();
      if (!nickname) return;
      const payload = { nickname };
      if ($('settings-partner-city')) payload.city_name = cityName;
      const { error } = await supabaseClient
        .from('profiles')
        .update(payload)
        .eq('id', partnerProfile.id);
      if (error) {
        const msg = error.message?.includes('row-level security')
          ? '请先在 Supabase 运行 supabase_add_admin_edit.sql 开启管理员权限'
          : error.message;
        showToast('保存TA资料失败：' + msg, 'error');
        return;
      }
      showToast('TA的资料已保存并实时同步', 'success');
      await refreshSection('profiles');
    });

    $('couple-settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('settings-space-name').value.trim();
      const startDate = $('settings-start-date').value;
      const theme = $('settings-theme').value;
      const { error } = await supabaseClient
        .from('couples')
        .update({ name, start_date: startDate, theme })
        .eq('id', state.coupleId);
      if (error) {
        showToast('保存失败：' + error.message, 'error');
        return;
      }
      showToast('共同空间设置已保存', 'success');
      await refreshSection('couples');
    });

    $('logout-btn').addEventListener('click', async () => {
      if (supabaseClient) await supabaseClient.auth.signOut();
      clearPrivateState();
      showLoginView();
      showToast('已安全退出登录', 'success');
    });

    // 点击顶部标题平滑返回顶部
    $('space-title')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 按 Escape 关闭当前打开的弹窗
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden'));
      }
    });

    // 返回顶部按钮（被动滚动监听 + 节流）
    const backTopBtn = $('back-to-top-btn');
    if (backTopBtn) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          backTopBtn.classList.toggle('hidden', window.scrollY < 380);
          ticking = false;
        });
      }, { passive: true });
      backTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // 版本号与更新日志弹窗
    $('footer-version-btn')?.addEventListener('click', openChangelogModal);
    $('open-changelog-btn')?.addEventListener('click', openChangelogModal);

    // 双人数据回顾海报
    $('open-annual-report-btn')?.addEventListener('click', () => {
      $('annual-report-modal')?.classList.remove('hidden');
      renderAnnualReportCanvas();
    });
    $('download-annual-report-btn')?.addEventListener('click', () => {
      const canvas = $('annual-report-canvas');
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = `双人数据回顾_${todayIsoDate()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('回顾海报已保存！', 'success');
    });
    $('copy-annual-report-btn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildAnnualReportText());
        showToast('文字版数据回顾已复制', 'success');
      } catch (_) {
        showToast('当前浏览器不支持自动复制，请保存海报图片', 'info');
      }
    });

    // PWA 添加到主屏幕
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
    $('install-pwa-btn')?.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          showToast('已添加到主屏幕！', 'success');
        }
        deferredInstallPrompt = null;
      } else {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (isIOS) {
          showToast('iPhone 请点 Safari 底部「分享」→「添加到主屏幕」', 'info');
        } else {
          showToast('请在浏览器右上角菜单中选择「添加到主屏幕 / 安装应用」', 'info');
        }
      }
    });

    window.addEventListener('offline', () => {
      els.networkBanner.classList.remove('hidden');
      els.syncStatus.textContent = '网络已断开';
      els.syncStatus.classList.add('offline');
    });
    window.addEventListener('online', async () => {
      els.networkBanner.classList.add('hidden');
      showToast('网络已恢复，正在重新同步数据...', 'info');
      if (state.user && state.coupleId) {
        await loadCoupleContextAndData();
      }
    });
  }

  async function init() {
    let savedMode = 'light';
    try {
      savedMode = localStorage.getItem('couple_color_mode') || 'dark';
    } catch (_) {}
    applyColorMode(savedMode);
    if ($('settings-version-badge')) $('settings-version-badge').textContent = APP_VERSION;
    if ($('footer-version-btn')) $('footer-version-btn').textContent = `${APP_VERSION} · 更新日志`;
    bindEvents();

    if (!navigator.onLine) {
      els.networkBanner.classList.remove('hidden');
    }

    if (!isConfigured || !supabaseClient) {
      els.configWarning.classList.remove('hidden');
      els.loginSubmit.disabled = true;
      showLoginView();
      return;
    }

    const { data } = await supabaseClient.auth.getSession();
    if (data?.session?.user) {
      state.session = data.session;
      state.user = data.session.user;
      showAppShell();
      await loadCoupleContextAndData();
    } else {
      clearPrivateState();
      showLoginView();
    }

    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        clearPrivateState();
        showLoginView();
      }
    });
  }

  init();
})();
