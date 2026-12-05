/* script.js —— 《人生当铺》H5 版脚本
   平移自微信小程序原生代码，逻辑 1:1，仅做平台适配：
     - Page({ data })            → state / gameData / resultData 对象
     - this.setData(...)         → render 系列函数
     - wx.setStorageSync / getStorageSync / removeStorageSync → localStorage
     - wx.showToast({ title, icon:'none' }) → showToast()
     - wx.showModal              → showModal()
     - wx.navigateTo / wx.redirectTo → showPage()（div 显示/隐藏）
     - WXML 的 {{ }} 绑定与 wx:for    → render 函数构建 DOM
   覆盖页面：index（开局选牌）/ game（五阶段进行）/ result（人生结算）/ rules（规则说明）
*/

/* ============ 数据源：data/traits.js（原样内联，未做任何改动） ============ */
const TRAITS = [
  { id: 't001', keyword: '勇敢' },
  { id: 't002', keyword: '决断' },
  { id: 't003', keyword: '胆识' },
  { id: 't004', keyword: '担当' },
  { id: 't005', keyword: '坚毅' },
  { id: 't006', keyword: '魄力' },
  { id: 't007', keyword: '敢闯' },
  { id: 't008', keyword: '刚毅' },
  { id: 't009', keyword: '勇毅' },
  { id: 't010', keyword: '气魄' },
  { id: 't011', keyword: '自信' },
  { id: 't012', keyword: '善良' },
  { id: 't013', keyword: '慈悲' },
  { id: 't014', keyword: '仁爱' },
  { id: 't015', keyword: '宽厚' },
  { id: 't016', keyword: '真诚' },
  { id: 't017', keyword: '体贴' },
  { id: 't018', keyword: '温润' },
  { id: 't019', keyword: '包容' },
  { id: 't020', keyword: '赤诚' },
  { id: 't021', keyword: '宽恕' },
  { id: 't022', keyword: '共情' },
  { id: 't023', keyword: '睿智' },
  { id: 't024', keyword: '远见' },
  { id: 't025', keyword: '博学' },
  { id: 't026', keyword: '洞察' },
  { id: 't027', keyword: '机敏' },
  { id: 't028', keyword: '冷静' },
  { id: 't029', keyword: '深思' },
  { id: 't030', keyword: '通达' },
  { id: 't031', keyword: '悟性' },
  { id: 't032', keyword: '慧眼' },
  { id: 't033', keyword: '聪慧' },
  { id: 't034', keyword: '正直' },
  { id: 't035', keyword: '守信' },
  { id: 't036', keyword: '自律' },
  { id: 't037', keyword: '谦逊' },
  { id: 't038', keyword: '坚韧' },
  { id: 't039', keyword: '务实' },
  { id: 't040', keyword: '踏实' },
  { id: 't041', keyword: '廉洁' },
  { id: 't042', keyword: '恒心' },
  { id: 't043', keyword: '自强' },
  { id: 't044', keyword: '坦荡' },
  { id: 't045', keyword: '忠诚' },
  { id: 't046', keyword: '亲和' },
  { id: 't047', keyword: '幽默' },
  { id: 't048', keyword: '热情' },
  { id: 't049', keyword: '豪爽' },
  { id: 't050', keyword: '开朗' },
  { id: 't051', keyword: '圆融' },
  { id: 't052', keyword: '仗义' },
  { id: 't053', keyword: '谦和' },
  { id: 't054', keyword: '大度' },
  { id: 't055', keyword: '友善' },
  { id: 't056', keyword: '合群' },
  { id: 't057', keyword: '乐观' },
  { id: 't058', keyword: '豁达' },
  { id: 't059', keyword: '率真' },
  { id: 't060', keyword: '稳重' },
  { id: 't061', keyword: '勤劳' },
  { id: 't062', keyword: '节俭' },
  { id: 't063', keyword: '独立' },
  { id: 't064', keyword: '知足' },
  { id: 't065', keyword: '温柔' }
];

/* ============ 数据源：data/events.js（原样内联，未做任何改动） ============ */
const STAGES = [
  { key: 'childhood', name: '童年', range: '0-18 岁' },
  { key: 'youth', name: '青年', range: '18-35 岁' },
  { key: 'middle', name: '中年', range: '35-50 岁' },
  { key: 'senior', name: '壮年', range: '50-60 岁' },
  { key: 'old', name: '迟暮', range: '60 岁以上' }
];

const EVENTS = [
  // ================= 童年（0-18 岁） =================
  { id: 'e001', stage: 'childhood', name: '当众受辱', description: '课堂上被老师当众批评，同学们哄堂大笑，你涨红了脸，第一次尝到被注视的刺痛。', refusedPenalty: 2 },
  { id: 'e002', stage: 'childhood', name: '缺少父母陪伴', description: '父母突然离异，家里的空气骤然凝固，你不得不在沉默中学会独自面对空荡的房间。', refusedPenalty: 2 },
  { id: 'e003', stage: 'childhood', name: '朋友决裂', description: '童年最要好的伙伴听信谗言，与你断交，你攥着没送出去的礼物，站在风里很久。', refusedPenalty: 2 },
  { id: 'e004', stage: 'childhood', name: '经常被父母贬低', description: '训斥与贬损充斥着你的童年', refusedPenalty: 2 },
  { id: 'e005', stage: 'childhood', name: '病痛缠身', description: '一场重病让你长时间困在病床，窗外的阳光与欢笑都变得遥不可及。', refusedPenalty: 2 },
  { id: 'e006', stage: 'childhood', name: '被孤立排挤', description: '小团体故意将你排除在外，课间一个人坐在角落，第一次感到被世界遗忘。', refusedPenalty: 2 },
  { id: 'e007', stage: 'childhood', name: '至亲离世', description: '最疼爱你的长辈骤然离世，你第一次直面生死，在灵堂前跪得双膝发麻。', refusedPenalty: 2 },
  { id: 'e008', stage: 'childhood', name: '理想受挫', description: '怀揣的小小梦想被大人一句"不切实际"轻描淡写地否定，你开始怀疑自己。', refusedPenalty: 2 },
  { id: 'e009', stage: 'childhood', name: '家庭经济破产', description: '原本富足的生活如黄粱一梦破散', refusedPenalty: 2 },
  { id: 'e010', stage: 'childhood', name: '被寄养', description: '父母外出谋生，你被托付给亲戚照看，早早学会看人脸色。', refusedPenalty: 2 },
  { id: 'e011', stage: 'childhood', name: '考不上大学', description: '父母的期许破灭', refusedPenalty: 2 },
  { id: 'e012', stage: 'childhood', name: '成绩永远倒数第一', description: '像是诅咒一般', refusedPenalty: 2 },

  // ================= 青年（18-35 岁） =================
  { id: 'e013', stage: 'youth', name: '高考失利', description: '分数公布那一刻，与理想院校擦肩而过，你对着志愿表，第一次感到前路迷茫。', refusedPenalty: 2 },
  { id: 'e014', stage: 'youth', name: '求职碰壁', description: '投出数十份简历石沉大海，面试屡屡被拒，你穿梭在城市间，质疑自己的价值。', refusedPenalty: 2 },
  { id: 'e015', stage: 'youth', name: '创业失败', description: '倾尽积蓄与热情的创业项目宣告失败，账本上只剩赤字，你第一次学会面对亏损。', refusedPenalty: 2 },
  { id: 'e016', stage: 'youth', name: '恋人离去', description: '曾经许诺相伴的人转身离开，留下你一个人，在深夜里反复消化那句告别。', refusedPenalty: 2 },
  { id: 'e017', stage: 'youth', name: '异乡漂泊', description: '独自在陌生城市打拼，出租屋的灯光下，你常常在深夜想起远方的家。', refusedPenalty: 2 },
  { id: 'e018', stage: 'youth', name: '信任被辜负', description: '把后背交给的朋友，却在关键时刻失信于你，你开始重新审视"信任"二字。', refusedPenalty: 2 },
  { id: 'e019', stage: 'youth', name: '理想与现实的落差', description: '曾经描摹的未来与眼前的处境相距甚远，你在妥协与坚持之间反复拉扯。', refusedPenalty: 2 },
  { id: 'e020', stage: 'youth', name: '职场背锅', description: '不属于自己的过错被强加到头上，你据理无力，只能咽下委屈继续埋头干活。', refusedPenalty: 2 },
  { id: 'e021', stage: 'youth', name: '被造谣', description: '关于你的不实传言四处流传，解释也很难让人相信。', refusedPenalty: 2 },
  { id: 'e022', stage: 'youth', name: '持续焦虑导致抑郁', description: '长期焦虑压得人喘不过气，慢慢对很多事提不起兴趣。', refusedPenalty: 2 },
  { id: 'e023', stage: 'youth', name: '被同事边缘化', description: '团队活动和讨论渐渐把你排除在外，工作上的存在感越来越低。', refusedPenalty: 2 },
  { id: 'e024', stage: 'youth', name: '家人重病', description: '亲人身患重病，需要长期治疗，生活和经济都承受不小压力。', refusedPenalty: 2 },
  { id: 'e025', stage: 'youth', name: '创业一直失败', description: '几次创业都没能做成，时间和本钱打了水漂，反复受挫。', refusedPenalty: 2 },

  // ================= 中年（35-50 岁） =================
  { id: 'e026', stage: 'middle', name: '事业触礁', description: '深耕多年的事业遭遇瓶颈，项目停滞、资源流失，你感到力不从心。', refusedPenalty: 2 },
  { id: 'e027', stage: 'middle', name: '健康亮红灯', description: '体检报告上的异常指标，让你不得不重新审视透支多年的身体与作息。', refusedPenalty: 2 },
  { id: 'e028', stage: 'middle', name: '家庭重担', description: '上有老下有小，几份开销同时压来，你精打细算，把疲惫藏进每一个深夜。', refusedPenalty: 2 },
  { id: 'e029', stage: 'middle', name: '离婚', description: '感情在柴米油盐中消磨，冷战与争执不断，婚姻到了尽头。', refusedPenalty: 2 },
  { id: 'e030', stage: 'middle', name: '被后辈超越', description: '昔日的光环被更年轻的面孔取代，你发现自己正被时代悄悄推到边缘。', refusedPenalty: 2 },
  { id: 'e031', stage: 'middle', name: '理想褪色', description: '年少时立下的誓言在现实里渐渐模糊，你望着镜中鬓角的白，感到一阵怅然。', refusedPenalty: 2 },
  { id: 'e032', stage: 'middle', name: '遭人构陷', description: '流言与暗算让你的声誉受损，你在澄清与沉默之间，体会到人情的冷暖。', refusedPenalty: 2 },
  { id: 'e033', stage: 'middle', name: '财务危机', description: '投资失利叠加意外支出，积蓄大幅缩水，你第一次感受到"钱"带来的窒息。', refusedPenalty: 2 },
  { id: 'e034', stage: 'middle', name: '身无分文', description: '积蓄耗尽，手头一分钱都拿不出来，日子过得很拮据。', refusedPenalty: 2 },
  { id: 'e035', stage: 'middle', name: '失去爱宠', description: '陪伴很久的宠物离开了，心里空落落的，很难接受。', refusedPenalty: 2 },
  { id: 'e036', stage: 'middle', name: '背负巨额债务', description: '欠下一大笔钱，还款压力巨大，日子被债务压着走。', refusedPenalty: 2 },
  { id: 'e037', stage: 'middle', name: '无家可归', description: '没有可以落脚的地方，只能四处漂泊，居无定所。', refusedPenalty: 2 },
  { id: 'e038', stage: 'middle', name: '丁克', description: '孩子不是必需品，', refusedPenalty: 2 },
  { id: 'e039', stage: 'middle', name: '不婚', description: '不婚也是一种选择。', refusedPenalty: 2 },
  { id: 'e040', stage: 'middle', name: '被辞退', description: '突然失去工作，生活的重担如何撑起。', refusedPenalty: 2 },

  // ================= 壮年（50-60 岁） =================
  { id: 'e041', stage: 'senior', name: '时代脱节', description: '新事物层出不穷，你举着手机不知如何操作，第一次感到与时代有了距离。', refusedPenalty: 2 },
  { id: 'e042', stage: 'senior', name: '病痛缠身', description: '慢性病缠上身，长夜难眠，你学着与疼痛共处，在每一个清晨努力起身。', refusedPenalty: 2 },
  { id: 'e043', stage: 'senior', name: '身无分文', description: '积蓄耗尽，手头一分钱都拿不出来，日子过得很拮据。', refusedPenalty: 2 },
  { id: 'e044', stage: 'senior', name: '工作被年轻人取代', description: '岗位被年轻人顶替，面临失业，职业优势不再。', refusedPenalty: 2 },
  { id: 'e045', stage: 'senior', name: '不再被子女需要', description: '子女长大独立，不再依赖你，心里会有些失落。', refusedPenalty: 2 },
  { id: 'e046', stage: 'senior', name: '身体急速衰老', description: '身体快速走下坡路，体力和状态大不如前。', refusedPenalty: 2 },

  // ================= 迟暮（60 岁以上） =================
  { id: 'e047', stage: 'old', name: '亲友接连离开', description: '亲人、老友一个接一个地走了，只剩下你独自回忆着旧日时光。', refusedPenalty: 2 },
  { id: 'e048', stage: 'old', name: '遥想当年', description: '腿脚不再灵便，上下楼都要歇上两趟，你不得不接受身体不再听使唤的事实。', refusedPenalty: 2 },
  { id: 'e049', stage: 'old', name: '子孙疏离', description: '孩子们各自忙碌，一年里见不了几面，屋子里的安静，渐渐成了常态。', refusedPenalty: 2 },
  { id: 'e050', stage: 'old', name: '存有遗憾', description: '翻着旧相册，那些没做的选择、没说出口的话，重新涌上心头，百感交集。', refusedPenalty: 2 },
  { id: 'e051', stage: 'old', name: '独守空居', description: '伴侣/宠物离你而去，空荡的屋子里只剩钟摆声，你在安静中咀嚼孤独。', refusedPenalty: 2 },
  { id: 'e052', stage: 'old', name: '患有阿尔茨海默症', description: '刚开始你当是老了，慢慢地身边的人和事你也不认识了。', refusedPenalty: 2 },
  { id: 'e053', stage: 'old', name: '子女拒绝赡养', description: '子女不愿承担赡养责任，晚年生活缺少依靠。', refusedPenalty: 2 },
  { id: 'e054', stage: 'old', name: '子女啃老', description: '子女长期依赖你的经济支持，不断索取。', refusedPenalty: 2 }
];

/* ============ 存储键（原 app.js globalData.STORAGE_KEYS，键名保持一致） ============ */
const KEYS = {
  INITIAL_TRAITS: 'life_pawnshop_initial_traits',
  GAME_STATE: 'life_pawnshop_game_state'
};

/* ============ 页面状态（原 Page 的 data） ============ */
const state = {
  pool: [],        // 随机抽出的 20 张候选牌，每张含 selected 标记
  selectedCount: 0
};

/* ============ 游戏页数据（原 game.js 的 Page data） ============ */
const gameData = {
  stageIndex: 0,          // 当前阶段索引 0~4（共 5 个阶段）
  stageName: '',          // 当前阶段中文名
  stageRange: '',         // 当前阶段年龄段
  stageProgress: '',      // 顶部阶段进度文案
  hand: [],              // 当前底牌（keyword 数组）
  handCount: 0,          // 底牌数量
  currentEvent: null,     // 当前挫折牌
  canRefuse: true,        // 拒绝按钮是否可用（底牌 < 2 时禁用）
  resolved: false,        // 本阶段是否已做出接受/拒绝选择（显示"下一步"按钮）
  acceptedList: [],        // 已留挫折牌（人生历程），接受的整张牌（名称+描述），展示用
  showRefuseModal: false, // 拒绝弹窗相关
  refuseHand: [],        // 拒绝弹窗中的底牌对象数组 [{keyword, chosen}]
  refuseSelectedCount: 0
};

// 进行中的游戏状态（原 game.js 的 this.gameState）
let gameState = null;

/* ============ 结算页数据（原 result.js 的 Page data） ============ */
const resultData = {
  finalHand: [],      // 最终底牌
  initialHand: [],    // 初始底牌
  kept: [],           // 守住的牌（初始中仍在最终里的）
  lost: [],           // 舍弃的牌（初始中已不在最终里的）
  accepted: [],       // 接受并留下的挫折牌（人生历程）
  recap: ''           // 通用复盘文案
};

/* ============ 存储（原 wx.setStorageSync / getStorageSync / removeStorageSync → localStorage） ============ */
function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (e) {
    return null;
  }
}

function removeStorage(key) {
  localStorage.removeItem(key);
}

/* ============ 轻提示（原 wx.showToast({ title, icon: 'none' })） ============ */
let toastTimer = null;

function showToast(title) {
  const toast = document.getElementById('toast');
  toast.textContent = title;
  toast.classList.add('toast--show');
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(function () {
    toast.classList.remove('toast--show');
  }, 1500);
}

/* ============ 导航栏标题（原各页 json 的 navigationBarTitleText） ============ */
const NAV_TITLES = {
  index: '人生当铺 · 开局选牌',
  game: '人生当铺 · 人生进行中',
  result: '人生当铺 · 人生结算',
  rules: '人生当铺 · 规则说明'
};

/* ============ 页面进入初始化（原各页 onLoad，仅动态页需要） ============ */
const pageInitHooks = {
  game: initGamePage,
  result: initResultPage
};

/* ============ 页面路由（原 wx.navigateTo / wx.redirectTo → div 显示/隐藏） ============ */
function showPage(name) {
  const pages = document.querySelectorAll('.page');
  for (let i = 0; i < pages.length; i++) {
    pages[i].classList.remove('page--active');
  }
  const target = document.getElementById('page-' + name);
  if (!target) {
    showToast('「' + name + '」页面不存在');
    return;
  }
  target.classList.add('page--active');

  // 同步顶部导航栏标题（原小程序每页独立的导航栏标题）
  document.querySelector('.nav-bar-title').textContent = NAV_TITLES[name] || '';

  // 进入动态页时执行其 onLoad 逻辑（game 读取进行中状态并抽牌，result 读取结算数据）
  if (pageInitHooks[name]) {
    pageInitHooks[name]();
  }
  window.scrollTo(0, 0);
}

/* ============ 通用确认弹窗（原 wx.showModal 的等价实现） ============ */
function showModal(opts) {
  const mount = document.getElementById('modalMount');
  mount.innerHTML =
    '<div class="modal-mask" id="modalMask">' +
    '<div class="modal-box">' +
    '<div class="modal-title" id="modalTitle"></div>' +
    '<div class="modal-desc" id="modalContent"></div>' +
    '<div class="modal-actions modal-actions--row">' +
    '<button class="btn-secondary" id="modalCancelBtn">取消</button>' +
    '<button class="btn-primary" id="modalConfirmBtn">确定</button>' +
    '</div>' +
    '</div>' +
    '</div>';

  document.getElementById('modalTitle').textContent = opts.title || '';
  document.getElementById('modalContent').textContent = opts.content || '';

  const confirmBtn = document.getElementById('modalConfirmBtn');
  if (opts.confirmColor) {
    confirmBtn.style.background = opts.confirmColor;
  }

  function close(res) {
    mount.innerHTML = '';
    if (opts.success) {
      opts.success(res);
    }
  }

  // 点击遮罩空白处关闭，点击内容区不关闭
  document.getElementById('modalMask').addEventListener('click', function (e) {
    if (e.target.closest('.modal-box')) {
      return;
    }
    close({ confirm: false, cancel: true });
  });
  document.getElementById('modalCancelBtn').addEventListener('click', function () {
    close({ confirm: false, cancel: true });
  });
  document.getElementById('modalConfirmBtn').addEventListener('click', function () {
    close({ confirm: true, cancel: false });
  });
}

/* ============ 渲染（原 WXML 的 {{ }} 绑定与 wx:for） ============ */

// 卡牌网格渲染（原 wx:for="{{pool}}"）
function renderPool() {
  const grid = document.getElementById('cardGrid');
  grid.innerHTML = '';
  state.pool.forEach(function (item) {
    const card = document.createElement('div');
    card.className = 'trait-card' + (item.selected ? ' trait-card--on' : '');
    card.dataset.id = item.id;

    const keyword = document.createElement('div');
    keyword.className = 'trait-keyword';
    keyword.textContent = item.keyword;
    card.appendChild(keyword);

    // 原 wx:if="{{item.selected}}"
    if (item.selected) {
      const mark = document.createElement('div');
      mark.className = 'trait-mark';
      mark.textContent = '已选';
      card.appendChild(mark);
    }

    grid.appendChild(card);
  });
}

// 已选计数与开始按钮渲染（原 {{selectedCount}} 与按钮文案/禁用绑定）
function renderSelected() {
  document.getElementById('selectedCount').textContent = state.selectedCount;
  const startBtn = document.getElementById('startBtn');
  if (state.selectedCount === 10) {
    startBtn.textContent = '开始人生';
    startBtn.disabled = false;
  } else {
    startBtn.textContent = '选满 10 张后开始';
    startBtn.disabled = true;
  }
}

/* ============ 页面方法（原 Page 方法，1:1 平移） ============ */

// 洗牌算法（Fisher-Yates）
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

// 从词库随机抽 20 张作为候选
function drawPool() {
  const shuffled = shuffle(TRAITS);
  state.pool = shuffled.slice(0, 20).map(function (t) {
    return {
      id: t.id,
      keyword: t.keyword,
      selected: false
    };
  });
  state.selectedCount = 0;
  renderPool();
  renderSelected();
}

// 点击卡牌：选中 / 取消（原 onTapCard，事件委托实现 bindtap）
function onTapCard(id) {
  const pool = state.pool.map(function (card) {
    return Object.assign({}, card);
  });
  const card = pool.filter(function (c) { return c.id === id; })[0];

  if (!card) return;

  if (card.selected) {
    // 已选中，取消
    card.selected = false;
  } else {
    // 未选中，加入
    const selectedCount = pool.filter(function (c) { return c.selected; }).length;
    if (selectedCount >= 10) {
      showToast('最多只能选 10 张');
      return;
    }
    card.selected = true;
  }

  const selectedCount = pool.filter(function (c) { return c.selected; }).length;
  state.pool = pool;
  state.selectedCount = selectedCount;
  renderPool();
  renderSelected();
}

// 开始游戏
function onStart() {
  if (state.selectedCount !== 10) {
    showToast('请先选满 10 张底牌');
    return;
  }

  // 取出选中的 keyword 列表
  const selectedKeywords = state.pool
    .filter(function (c) { return c.selected; })
    .map(function (c) { return c.keyword; });

  // 保存初始底牌与初始快照
  setStorage(KEYS.INITIAL_TRAITS, {
    initial: selectedKeywords.slice(),
    snapshot: selectedKeywords.slice()
  });

  // 初始化进行中的游戏状态
  const gameState = {
    stageIndex: 0,
    hand: selectedKeywords.slice(),
    initialHand: selectedKeywords.slice(),
    acceptedRecords: [], // 记录已接受的挫折（含 keyword）
    refusedRecords: []   // 记录已拒绝的挫折
  };
  setStorage(KEYS.GAME_STATE, gameState);

  // 原 wx.navigateTo({ url: '/pages/game/game' })
  showPage('game');
}

// 重新抽牌
function onRedraw() {
  drawPool();
  showToast('已重新抽牌');
}

// 查看规则
function onRules() {
  // 原 wx.navigateTo({ url: '/pages/rules/rules' })
  showPage('rules');
}

/* ============ 游戏页渲染（原 game.wxml 的 {{ }} 绑定与 wx:for / wx:if） ============ */

// 顶部状态栏渲染（原 {{stageName}} / {{stageRange}} / {{stageProgress}} / 底牌 {{handCount}} 张）
function renderGameStatus() {
  document.getElementById('stageName').textContent = gameData.stageName;
  document.getElementById('stageRange').textContent = gameData.stageRange;
  document.getElementById('stageProgress').textContent = gameData.stageProgress;
  document.getElementById('handCount').textContent = '底牌 ' + gameData.handCount + ' 张';
}

// 底牌网格渲染（原 wx:for="{{hand}}" 与 wx:if="{{handCount === 0}}"）
function renderGameHand() {
  const grid = document.getElementById('handGrid');
  grid.innerHTML = '';
  gameData.hand.forEach(function (kw) {
    const card = document.createElement('div');
    card.className = 'hand-card';
    const keyword = document.createElement('div');
    keyword.className = 'hand-keyword';
    keyword.textContent = kw;
    card.appendChild(keyword);
    grid.appendChild(card);
  });
  if (gameData.handCount === 0) {
    const empty = document.createElement('div');
    empty.className = 'hand-empty';
    empty.textContent = '底牌已空，只剩岁月回声';
    grid.appendChild(empty);
  }
}

// 当前挫折牌渲染（原 wx:if="{{currentEvent}}"）
function renderGameEvent() {
  const mount = document.getElementById('gameEventMount');
  mount.innerHTML = '';
  if (!gameData.currentEvent) {
    return;
  }
  const section = document.createElement('div');
  section.className = 'event-section card';

  const badge = document.createElement('div');
  badge.className = 'event-badge';
  badge.textContent = '当前挫折';

  const name = document.createElement('div');
  name.className = 'event-name';
  name.textContent = gameData.currentEvent.name;

  const desc = document.createElement('div');
  desc.className = 'event-desc';
  desc.textContent = gameData.currentEvent.description;

  section.appendChild(badge);
  section.appendChild(name);
  section.appendChild(desc);
  mount.appendChild(section);
}

// 人生历程渲染（原 wx:if="{{acceptedList.length > 0}}" 与 wx:for="{{acceptedList}}"）
function renderGameJourney() {
  const mount = document.getElementById('gameJourneyMount');
  mount.innerHTML = '';
  if (gameData.acceptedList.length === 0) {
    return;
  }
  const section = document.createElement('div');
  section.className = 'section card journey-section';

  const title = document.createElement('div');
  title.className = 'section-title';
  title.textContent = '人生历程 · 已留挫折（' + gameData.acceptedList.length + '）';

  const list = document.createElement('div');
  list.className = 'journey-list';
  gameData.acceptedList.forEach(function (item) {
    const entry = document.createElement('div');
    entry.className = 'journey-item';
    const name = document.createElement('div');
    name.className = 'journey-name';
    name.textContent = item.eventName;
    const desc = document.createElement('div');
    desc.className = 'journey-desc';
    desc.textContent = item.description;
    entry.appendChild(name);
    entry.appendChild(desc);
    list.appendChild(entry);
  });

  section.appendChild(title);
  section.appendChild(list);
  mount.appendChild(section);
}

// 操作区渲染（原 wx:if="{{currentEvent}}" 内的 block wx:if / wx:else）
function renderGameActions() {
  const mount = document.getElementById('gameActionsMount');
  mount.innerHTML = '';
  if (!gameData.currentEvent) {
    return;
  }
  const actions = document.createElement('div');
  actions.className = 'actions';

  if (!gameData.resolved) {
    const acceptBtn = document.createElement('button');
    acceptBtn.className = 'btn-primary';
    acceptBtn.id = 'acceptBtn';
    acceptBtn.textContent = '接受';
    actions.appendChild(acceptBtn);

    const refuseBtn = document.createElement('button');
    refuseBtn.className = 'btn-refuse';
    refuseBtn.id = 'refuseBtn';
    refuseBtn.disabled = !gameData.canRefuse;
    refuseBtn.textContent = gameData.canRefuse ? '拒绝（移除 2 张底牌）' : '底牌不足，无法拒绝';
    actions.appendChild(refuseBtn);
  } else {
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn-primary';
    nextBtn.id = 'nextBtn';
    nextBtn.textContent = '下一步';
    actions.appendChild(nextBtn);
  }
  mount.appendChild(actions);
}

// 拒绝弹窗渲染（原 wx:if="{{showRefuseModal}}"）
function renderRefuseModal() {
  const mount = document.getElementById('refuseModalMount');
  mount.innerHTML = '';
  if (!gameData.showRefuseModal) {
    return;
  }
  const mask = document.createElement('div');
  mask.className = 'modal-mask';

  const box = document.createElement('div');
  box.className = 'modal-box';

  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = '拒绝的代价';

  const desc = document.createElement('div');
  desc.className = 'modal-desc';
  desc.textContent = '请从当前底牌中点选 2 张移除，作为拒绝「' + gameData.currentEvent.name + '」的代价。';

  const count = document.createElement('div');
  count.className = 'modal-count';
  count.textContent = '已选 ' + gameData.refuseSelectedCount + ' / 2';

  const grid = document.createElement('div');
  grid.className = 'modal-hand-grid';
  gameData.refuseHand.forEach(function (item) {
    const card = document.createElement('div');
    card.className = 'hand-card' + (item.chosen ? ' hand-card--on' : '');
    card.dataset.keyword = item.keyword;
    const keyword = document.createElement('div');
    keyword.className = 'hand-keyword';
    keyword.textContent = item.keyword;
    card.appendChild(keyword);
    grid.appendChild(card);
  });

  const actions = document.createElement('div');
  actions.className = 'modal-actions';
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn-secondary';
  cancelBtn.id = 'refuseCancelBtn';
  cancelBtn.textContent = '取消';
  const confirmBtn = document.createElement('button');
  confirmBtn.className = 'btn-primary';
  confirmBtn.id = 'refuseConfirmBtn';
  confirmBtn.disabled = gameData.refuseSelectedCount !== 2;
  confirmBtn.textContent = gameData.refuseSelectedCount === 2 ? '确认移除' : '选满 2 张';
  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  box.appendChild(title);
  box.appendChild(desc);
  box.appendChild(count);
  box.appendChild(grid);
  box.appendChild(actions);
  mask.appendChild(box);
  mount.appendChild(mask);
}

/* ============ 游戏页逻辑（平移自 pages/game/game.js，1:1，仅平台适配） ============ */

// 动态黑名单：历史若已抽到过触发牌（e038/e039），则关联牌永不再参与抽取
// 触发牌：e038（丁克）/ e039（不婚）；关联黑名单：e045/e053/e054
function buildDynamicBlacklist() {
  const usedIds = (gameState && gameState.usedEventIds) || [];
  const triggered = usedIds.some(function (id) { return id === 'e038' || id === 'e039'; });
  return triggered ? ['e045', 'e053', 'e054'] : [];
}

// 加载指定阶段并抽取挫折牌（原 loadStage）
function loadStage(stageIndex) {
  if (stageIndex >= STAGES.length) {
    // 五阶段全部结束，进入结算
    finishGame();
    return;
  }

  const stage = STAGES[stageIndex];

  // 1) 抽牌前获取历史已抽牌，检查是否触发动态黑名单
  const blacklist = buildDynamicBlacklist();

  // 2) 基础牌池：当前阶段的挫折牌，且排除本局已用过的
  const stagePool = EVENTS.filter(function (e) { return e.stage === stage.key; });
  const usedIds = (gameState.usedEventIds) || [];
  const candidates = stagePool.filter(function (e) { return usedIds.indexOf(e.id) === -1; });

  // 3) 动态过滤：在候选池中剔除黑名单里的关联牌
  let finalPool = candidates.filter(function (e) { return blacklist.indexOf(e.id) === -1; });

  // 4) 兜底一：候选池被清空时，退回该阶段完整牌池（同样剔除黑名单）
  if (finalPool.length === 0) {
    finalPool = stagePool.filter(function (e) { return blacklist.indexOf(e.id) === -1; });
  }

  // 5) 兜底二：该阶段已无任何可抽之牌，跳过本阶段进入下一阶段
  if (finalPool.length === 0) {
    console.warn('[人生当铺] 阶段「' + stage.name + '」无可抽挫折牌，跳过该阶段');
    showToast('此阶段无牌可抽，进入下一阶段');
    loadStage(stageIndex + 1);
    return;
  }

  const picked = finalPool[Math.floor(Math.random() * finalPool.length)];

  // 记录已用事件，避免本局重复
  const newUsedIds = (gameState.usedEventIds || []).slice();
  if (newUsedIds.indexOf(picked.id) === -1) {
    newUsedIds.push(picked.id);
  }
  gameState.usedEventIds = newUsedIds;
  gameState.stageIndex = stageIndex;

  gameData.stageIndex = stageIndex;
  gameData.stageName = stage.name;
  gameData.stageRange = stage.range;
  gameData.stageProgress = '阶段 ' + (stageIndex + 1) + ' / ' + STAGES.length;
  gameData.currentEvent = picked;
  gameData.resolved = false;
  gameData.showRefuseModal = false;
  gameData.refuseHand = [];
  gameData.refuseSelectedCount = 0;

  // 原 loadStage 末尾的 this.refreshHand()：刷新底牌展示、拒绝按钮可用性与人生历程
  refreshHand();
  renderGameEvent();
  renderRefuseModal();
}

// 游戏页初始化（原 onLoad）
function initGamePage() {
  const state = getStorage(KEYS.GAME_STATE);

  // 没有进行中的游戏，回到开局页
  if (!state || !state.hand || state.hand.length === 0) {
    showPage('index');
    return;
  }

  gameState = state;
  loadStage(state.stageIndex);
}

// 保存游戏状态到本地缓存（原 saveState）
function saveGameState() {
  setStorage(KEYS.GAME_STATE, gameState);
}

// 刷新顶部底牌展示、拒绝按钮可用性与人生历程列表（原 refreshHand）
function refreshHand() {
  const hand = (gameState.hand || []).slice();
  const acceptedList = (gameState.acceptedRecords || []).slice();
  gameData.hand = hand;
  gameData.handCount = hand.length;
  gameData.canRefuse = hand.length >= 2;
  gameData.acceptedList = acceptedList;
  renderGameStatus();
  renderGameHand();
  renderGameJourney();
  renderGameActions();
}

// ============ 接受挫折：无损失承受，整张牌记入人生历程（原 onAccept） ============
function onAccept() {
  const event = gameData.currentEvent;
  if (!event) return;

  // 接受即"无损失承受"：底牌数量不减少，不需要弃牌
  // 将该张挫折牌（含事件名称、描述与所属阶段）记入"已留挫折牌 / 人生历程"
  gameState.acceptedRecords = (gameState.acceptedRecords || []).concat([{
    eventId: event.id,
    eventName: event.name,
    description: event.description,
    stage: event.stage
  }]);

  saveGameState();
  refreshHand();

  showToast('接受「' + event.name + '」，无损失承受，已记入人生历程。');

  // 进入"已决"状态，等待玩家点击"下一步"
  gameData.resolved = true;
  renderGameActions();
}

// ============ 拒绝挫折（原 onRefuse） ============
function onRefuse() {
  if (!gameData.canRefuse) return;
  gameData.showRefuseModal = true;
  gameData.refuseHand = gameData.hand.slice().map(function (kw) {
    return { keyword: kw, chosen: false };
  });
  gameData.refuseSelectedCount = 0;
  renderRefuseModal();
}

// 关闭拒绝弹窗（原 closeRefuseModal）
function closeRefuseModal() {
  gameData.showRefuseModal = false;
  gameData.refuseHand = [];
  gameData.refuseSelectedCount = 0;
  renderRefuseModal();
}

// 拒绝弹窗中点击底牌，逐张选择要移除的 2 张（原 onTapRefuseCard）
function onTapRefuseCard(keyword) {
  if (!gameData.showRefuseModal) return;
  const refuseHand = gameData.refuseHand.map(function (c) { return Object.assign({}, c); });
  const card = refuseHand.filter(function (c) { return c.keyword === keyword; })[0];
  if (!card) return;

  if (card.chosen) {
    // 已选，取消
    card.chosen = false;
  } else {
    // 未选，加入（最多 2 张）
    const chosenCount = refuseHand.filter(function (c) { return c.chosen; }).length;
    if (chosenCount >= 2) {
      showToast('拒绝代价只需移除 2 张');
      return;
    }
    card.chosen = true;
  }

  gameData.refuseHand = refuseHand;
  gameData.refuseSelectedCount = refuseHand.filter(function (c) { return c.chosen; }).length;
  renderRefuseModal();
}

// 确认拒绝：移除选定的 2 张底牌（原 onConfirmRefuse）
function onConfirmRefuse() {
  if (gameData.refuseSelectedCount !== 2) {
    showToast('请选择 2 张底牌作为代价');
    return;
  }

  const event = gameData.currentEvent;
  const toRemove = gameData.refuseHand
    .filter(function (c) { return c.chosen; })
    .map(function (c) { return c.keyword; });
  const hand = gameState.hand.slice();

  toRemove.forEach(function (kw) {
    const i = hand.indexOf(kw);
    if (i > -1) hand.splice(i, 1);
  });

  gameState.hand = hand;
  gameState.refusedRecords = (gameState.refusedRecords || []).concat([{
    eventId: event.id,
    eventName: event.name,
    removed: toRemove.slice()
  }]);

  saveGameState();

  const removedText = toRemove.join('、');
  closeRefuseModal();
  refreshHand();

  showToast('拒绝「' + event.name + '」，代价是移除「' + removedText + '」。');

  // 进入"已决"状态，等待玩家点击"下一步"
  gameData.resolved = true;
  renderGameActions();
}

// ============ 下一步：进入下一阶段（原 onNextStep） ============
function onNextStep() {
  loadStage(gameState.stageIndex + 1);
}

// ============ 五阶段结束，进入结算（原 finishGame） ============
function finishGame() {
  // 结算数据：最终底牌 + 初始快照 + 已留挫折牌（人生历程）
  const finalHand = (gameState.hand || []).slice();
  const initialHand = gameState.initialHand || [];
  const accepted = (gameState.acceptedRecords || []).slice();

  setStorage(KEYS.INITIAL_TRAITS, {
    initial: initialHand,
    snapshot: initialHand,
    final: finalHand,
    accepted: accepted
  });

  // 原 wx.redirectTo({ url: '/pages/result/result' })
  showPage('result');
}

// 返回开局（放弃本局）（原 onQuit）
function onQuit() {
  showModal({
    title: '放弃本局',
    content: '确定要放弃当前这一局人生吗？已进行的进度将清空。',
    confirmColor: '#b06a2a',
    success: function (res) {
      if (res.confirm) {
        removeStorage(KEYS.GAME_STATE);
        showPage('index');
      }
    }
  });
}

/* ============ 结算页逻辑（平移自 pages/result/result.js，1:1，仅平台适配） ============ */

// 阶段 key -> 时间标签（时期 + 年龄范围，为"承受的苦难"列表展示所属人生阶段）
const STAGE_LABELS = {
  childhood: '童年期 0~18岁',
  youth: '青年期 18~35岁',
  middle: '中年期 35~50岁',
  senior: '壮年期 50~60岁',
  old: '迟暮之年 60岁以上'
};

// 结算页初始化（原 onLoad）
function initResultPage() {
  const saved = getStorage(KEYS.INITIAL_TRAITS);

  if (!saved || !saved.final) {
    // 原 wx.redirectTo({ url: '/pages/index/index' })
    showPage('index');
    return;
  }

  const finalHand = saved.final.slice();
  const initialHand = saved.initial.slice();
  // 接受并留下的挫折牌：为每张牌映射所属阶段的时间标签
  // 优先读取记录中的 stage 字段；旧数据缺失时按 eventId 回查事件库兜底
  const accepted = (saved.accepted || []).map(function (rec) {
    let stageKey = rec.stage;
    if (!stageKey) {
      const ev = EVENTS.filter(function (e) { return e.id === rec.eventId; })[0];
      stageKey = ev ? ev.stage : '';
    }
    return {
      eventId: rec.eventId,
      eventName: rec.eventName,
      description: rec.description,
      stageLabel: STAGE_LABELS[stageKey] || ''
    };
  });

  // 对比：以初始底牌顺序为准
  const kept = [];
  const lost = [];
  initialHand.forEach(function (kw) {
    if (finalHand.indexOf(kw) > -1) {
      kept.push(kw);
    } else {
      lost.push(kw);
    }
  });

  resultData.finalHand = finalHand;
  resultData.initialHand = initialHand;
  resultData.kept = kept;
  resultData.lost = lost;
  resultData.accepted = accepted;
  resultData.recap = buildRecap(kept, lost, finalHand, accepted);

  renderResult();
}

// 生成通用复盘文案：按守住/舍弃/承受苦难情况组织，不区分品质类别（原 buildRecap）
function buildRecap(kept, lost, finalHand, accepted) {
  const keptText = kept.length > 0 ? kept.join('、') : '（无）';
  const lostText = lost.length > 0 ? lost.join('、') : '（无）';
  const finalCount = finalHand.length;

  const opening = '这一局人生，你带着开局时选下的底牌走进岁月，历经五段际遇、数次取舍，走到结算之时。';

  let summary;
  if (lost.length === 0) {
    summary = '守住的是：' + keptText + '；舍弃的是：（无，你寸步未让，将开局底牌原封不动守到了最后）。';
  } else if (kept.length === 0) {
    summary = '守住的是：（无，底牌尽数散去）；舍弃的是：' + lostText + '。';
  } else {
    summary = '守住的是：' + keptText + '；舍弃的是：' + lostText + '。';
  }

  // 承受的苦难：接受并留下的挫折牌，化为人生的重量
  let acceptedLine;
  if (accepted.length > 0) {
    acceptedLine = '这一局，你选择承受了 ' + accepted.length + ' 场苦难，将它们留在人生历程里，化作了人生的重量。';
  } else {
    acceptedLine = '这一局，你未曾接受任何波折，人生历程里暂无苦难的印记。';
  }

  const reflection = '人生没有标准答案，守住的值得珍惜，舍弃的也不必耿耿于怀。愿下一次开局，你更清楚什么值得紧握。';

  return opening + '\n\n' + summary + '\n\n' + acceptedLine + '\n\n最终手中尚余 ' + finalCount + ' 张底牌。\n\n' + reflection;
}

// 底牌网格渲染（原 wx:for + wx:if 空态，game 页与 result 页通用）
function renderHandGrid(gridId, items, emptyText, cardVariant) {
  const grid = document.getElementById(gridId);
  grid.innerHTML = '';
  items.forEach(function (kw) {
    const card = document.createElement('div');
    card.className = 'hand-card' + (cardVariant ? ' ' + cardVariant : '');
    const keyword = document.createElement('div');
    keyword.className = 'hand-keyword';
    keyword.textContent = kw;
    card.appendChild(keyword);
    grid.appendChild(card);
  });
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'hand-empty';
    empty.textContent = emptyText;
    grid.appendChild(empty);
  }
}

// 结算页渲染（原 result.wxml 的 {{ }} 绑定与 wx:for）
function renderResult() {
  document.getElementById('resultSummaryCount').textContent = resultData.finalHand.length;

  renderHandGrid('finalHandGrid', resultData.finalHand, '底牌已尽数散去', '');
  renderHandGrid('keptGrid', resultData.kept, '无', 'kept-card');
  renderHandGrid('lostGrid', resultData.lost, '无', 'lost-card');

  // 承受的苦难：接受并留下的挫折牌（原 wx:if="{{accepted.length > 0}}"）
  const mount = document.getElementById('resultJourneyMount');
  mount.innerHTML = '';
  if (resultData.accepted.length > 0) {
    const section = document.createElement('div');
    section.className = 'section card journey-section';

    const title = document.createElement('div');
    title.className = 'section-title';
    title.textContent = '承受的苦难 · 化为人生的重量';

    const list = document.createElement('div');
    list.className = 'journey-list';
    resultData.accepted.forEach(function (item) {
      const entry = document.createElement('div');
      entry.className = 'journey-item';

      const line = document.createElement('div');
      line.className = 'journey-line';
      const tag = document.createElement('span');
      tag.className = 'stage-tag';
      tag.textContent = item.stageLabel;
      const name = document.createElement('span');
      name.className = 'journey-name';
      name.textContent = item.eventName;
      line.appendChild(tag);
      line.appendChild(name);

      const desc = document.createElement('div');
      desc.className = 'journey-desc';
      desc.textContent = item.description;

      entry.appendChild(line);
      entry.appendChild(desc);
      list.appendChild(entry);
    });

    section.appendChild(title);
    section.appendChild(list);
    mount.appendChild(section);
  }

  document.getElementById('recapText').textContent = resultData.recap;
}

// 重新开局（原 onRestart）
function onRestart() {
  removeStorage(KEYS.GAME_STATE);
  removeStorage(KEYS.INITIAL_TRAITS);
  // 原 wx.redirectTo({ url: '/pages/index/index' })
  showPage('index');
}

/* ============ 事件绑定（原 bindtap） ============ */

// 卡牌网格：事件委托实现 bindtap="onTapCard"（data-id 取自 dataset）
document.getElementById('cardGrid').addEventListener('click', function (e) {
  const card = e.target.closest('.trait-card');
  if (card) {
    onTapCard(card.dataset.id);
  }
});

document.getElementById('redrawBtn').addEventListener('click', onRedraw);
document.getElementById('startBtn').addEventListener('click', onStart);
document.getElementById('rulesBtn').addEventListener('click', onRules);

// 游戏页操作区：接受 / 拒绝 / 下一步（按钮为渲染时动态创建，事件委托实现 bindtap）
document.getElementById('gameActionsMount').addEventListener('click', function (e) {
  if (e.target.closest('#acceptBtn')) {
    onAccept();
    return;
  }
  if (e.target.closest('#refuseBtn')) {
    onRefuse();
    return;
  }
  if (e.target.closest('#nextBtn')) {
    onNextStep();
  }
});

// 放弃本局
document.getElementById('quitLink').addEventListener('click', onQuit);

// 拒绝弹窗：遮罩空白处关闭（bindtap=closeRefuseModal）、盒内点击不冒泡（catchtap=noop）、
// 点选代价牌、取消与确认（bindtap，事件委托实现）
document.getElementById('refuseModalMount').addEventListener('click', function (e) {
  const mask = e.target.closest('.modal-mask');
  if (!mask) return;
  const box = e.target.closest('.modal-box');
  if (!box) {
    closeRefuseModal();
    return;
  }
  const card = e.target.closest('.hand-card');
  if (card) {
    onTapRefuseCard(card.dataset.keyword);
    return;
  }
  if (e.target.closest('#refuseCancelBtn')) {
    closeRefuseModal();
    return;
  }
  if (e.target.closest('#refuseConfirmBtn')) {
    onConfirmRefuse();
  }
});

// 结算页：重新开局 / 查看规则
document.getElementById('restartBtn').addEventListener('click', onRestart);
document.getElementById('resultRulesBtn').addEventListener('click', function () {
  // 原 wx.navigateTo({ url: '/pages/rules/rules' })
  showPage('rules');
});

// 规则页：返回开局（原 navigator open-type="redirect" 跳转 index）
document.getElementById('rulesBackBtn').addEventListener('click', function () {
  showPage('index');
});

/* ============ 页面初始化（原 onLoad） ============ */
drawPool();
