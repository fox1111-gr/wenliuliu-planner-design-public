// ============================================================
// 问溜溜 · 模拟数据层
// 4组场景：亲子家庭 / 朋友聚会 / 独自出行（情绪化）/ 情侣约会
// ============================================================

export interface MeituanTag {
  label: string;
  type: "list" | "review" | "promo"; // 榜单 / 评价标签 / 优惠
}

export interface Merchant {
  name: string;
  rating: number;        // 4.2 - 5.0
  reviewCount: number;
  openHours: string;     // "10:00-22:00"
  pricePerPerson: number; // 人均消费
  distanceKm: number;
  supportDineIn: boolean;
  supportDelivery: boolean;
  meituanTags: MeituanTag[];
  reviewTags: string[];  // 从评价提取的标签
  meituanUrl: string;    // 模拟跳转链接
}

export interface TimeSlot {
  time: string;
  duration: string;
  activity: string;
  merchant: Merchant;
  address: string;
  transport: string;
  transportTime: string; // "步行5分钟"
  price: number;
  pros: string[];
  cons: string[];
  tip?: string;
  emoji: string;
  // 防御塔注入字段
  queue_status?: string;   // J人时间专家注入
  highlight_tag?: string;  // P人体验专家注入
  is_replaced?: boolean;   // 环境感知专家替换标记
}

// 创意二：空间路由注入节点（插入时间轴中）
export interface SupplyNode {
  id: string;
  type: "user_self_prepare" | "meituan_flash_shangou";
  is_airdrop: boolean;  // true = 在外紫色空投卡片
  is_memo: boolean;     // true = 在家绿色备忘录卡片
  title: string;
  time: string;
  content: {
    tips?: string;
    items: string[];
    merchant?: string;
    estimated_delivery?: string;
    delivery_address?: string;
    action_text?: string;
  };
}

// 时间轴节点联合类型（普通节点 or 空间路由注入节点）
export type TimelineNode = (TimeSlot & { nodeType: "slot" }) | (SupplyNode & { nodeType: "supply" });

export interface Plan {
  id: string;
  title: string;
  subtitle: string;
  theme: string;
  themeColor: string;
  coverEmoji: string;
  totalBudget: number;
  totalDuration: string;
  mood: string;
  moodColor: string;
  slots: TimeSlot[];
  highlights: string[];
  pros: string[];
  cons: string[];
  suitableFor: string[];
  rating: number;
  reviews: number;
  isEmotional?: boolean; // 情绪感知路径生成的方案
}

export interface ScenarioData {
  id: string;
  scenarioType: "family" | "friends" | "solo_emotional" | "couple";
  userInput: string;
  emotionDetected?: string; // 情绪词
  emotionType?: "tired" | "stressed" | "sad" | "bored";
  plans: Plan[];
  qianTexts: QianText[];
}

export interface QianText {
  planId: string;
  title: string;
  text: string;
  advice: string;
  level: "上上签" | "中签" | "平安签";
}

// ============================================================
// 场景一：亲子家庭（带娃+老婆减脂）
// ============================================================
const familyPlans: Plan[] = [
  {
    id: "family-a",
    title: "硬核纯遛娃流",
    subtitle: "亲子乐园 → 减脂轻食 → 公园骑行",
    theme: "亲子活力",
    themeColor: "#FF6200",
    coverEmoji: "🎠",
    totalBudget: 380,
    totalDuration: "5小时",
    mood: "活力满满",
    moodColor: "#FF6200",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "亲子乐园",
        merchant: {
          name: "欢乐谷亲子中心",
          rating: 4.8,
          reviewCount: 2341,
          openHours: "09:00-21:00",
          pricePerPerson: 120,
          distanceKm: 1.2,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "亲子榜 TOP3", type: "list" },
            { label: "美团精选", type: "list" }
          ],
          reviewTags: ["儿童友好", "室内空调", "5岁以上适合", "旋转木马超受欢迎"],
          meituanUrl: "#"
        },
        address: "朝阳区欢乐谷路1号",
        transport: "步行",
        transportTime: "步行5分钟",
        price: 120,
        pros: ["孩子最爱的旋转木马和小火车", "室内空调，不怕晒"],
        cons: ["周末人多，排队约20分钟"],
        tip: "建议提前在美团App购票，可省20元",
        emoji: "🎠"
      },
      {
        time: "16:00",
        duration: "1.5小时",
        activity: "减脂轻食午餐",
        merchant: {
          name: "四季民福·健康轻食",
          rating: 4.7,
          reviewCount: 1876,
          openHours: "11:00-22:00",
          pricePerPerson: 90,
          distanceKm: 2.1,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "必吃榜", type: "list" },
            { label: "减脂推荐", type: "list" },
            { label: "有券省18元", type: "promo" }
          ],
          reviewTags: ["低卡套餐", "儿童餐丰富", "环境安静", "出片率高"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路8号",
        transport: "打车",
        transportTime: "打车约8分钟",
        price: 180,
        pros: ["有专属儿童餐，孩子喜欢", "老婆可选低卡套餐，含蔬菜沙拉"],
        cons: ["高峰期排队约40分钟，建议提前取号"],
        tip: "已为你预约16:30的虚拟排队号",
        emoji: "🥗"
      },
      {
        time: "17:30",
        duration: "1.5小时",
        activity: "亲子骑行",
        merchant: {
          name: "朝阳公园·骑行区",
          rating: 4.6,
          reviewCount: 3201,
          openHours: "06:00-21:00",
          pricePerPerson: 40,
          distanceKm: 0.8,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "周末热门榜 TOP5", type: "list" }
          ],
          reviewTags: ["亲子双人车", "傍晚光线好", "适合拍照", "孩子超兴奋"],
          meituanUrl: "#"
        },
        address: "朝阳区朝阳公园路1号",
        transport: "打车",
        transportTime: "打车约5分钟",
        price: 80,
        pros: ["租用亲子双人自行车，孩子超兴奋", "傍晚光线好，适合拍照"],
        cons: ["需自备防晒"],
        emoji: "🚲"
      }
    ],
    highlights: ["儿童乐园含旋转木马", "老婆减脂套餐可选", "傍晚骑行超出片"],
    pros: ["全程儿童友好，5岁孩子完全适合", "老婆减脂需求已考虑", "路线紧凑，不浪费时间"],
    cons: ["餐厅高峰期排队较长", "总预算偏高"],
    suitableFor: ["亲子家庭", "有孩子的周末"],
    rating: 4.8,
    reviews: 2341
  },
  {
    id: "family-b",
    title: "浪漫艺术亲子流",
    subtitle: "网红轻食 → 艺术展览 → 夜市citywalk",
    theme: "文艺治愈",
    themeColor: "#E91E8C",
    coverEmoji: "🎨",
    totalBudget: 290,
    totalDuration: "5小时",
    mood: "浪漫治愈",
    moodColor: "#E91E8C",
    slots: [
      {
        time: "14:00",
        duration: "1小时",
        activity: "网红下午茶",
        merchant: {
          name: "MANNER Coffee × 轻食",
          rating: 4.9,
          reviewCount: 5621,
          openHours: "08:00-22:00",
          pricePerPerson: 45,
          distanceKm: 0.3,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "咖啡榜 TOP1", type: "list" },
            { label: "打卡必去", type: "list" },
            { label: "新人券9.9元", type: "promo" }
          ],
          reviewTags: ["低卡燕麦碗", "窗边位超美", "拍照圣地", "老婆最爱"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯太古里南区",
        transport: "步行",
        transportTime: "步行3分钟",
        price: 90,
        pros: ["老婆最爱的低卡燕麦碗", "孩子有儿童果汁套餐", "环境超美，适合拍照"],
        cons: ["座位紧张，需提前预约"],
        tip: "窗边位已为你预留",
        emoji: "☕"
      },
      {
        time: "15:00",
        duration: "2小时",
        activity: "当代艺术展览",
        merchant: {
          name: "UCCA尤伦斯当代艺术中心",
          rating: 4.7,
          reviewCount: 8932,
          openHours: "10:00-19:00",
          pricePerPerson: 50,
          distanceKm: 4.2,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "文化艺术榜 TOP1", type: "list" },
            { label: "周末热门", type: "list" }
          ],
          reviewTags: ["视觉冲击强", "儿童互动区", "成人向展览", "拍照出片"],
          meituanUrl: "#"
        },
        address: "朝阳区酒仙桥路4号798艺术区",
        transport: "打车",
        transportTime: "打车约12分钟",
        price: 100,
        pros: ["当前在展：《色彩的力量》，视觉冲击强", "孩子有互动装置区，不无聊"],
        cons: ["展览内容偏成人向，需家长陪同讲解"],
        emoji: "🎨"
      },
      {
        time: "17:00",
        duration: "2小时",
        activity: "夜市citywalk",
        merchant: {
          name: "三里屯工体夜市",
          rating: 4.5,
          reviewCount: 12043,
          openHours: "17:00-23:00",
          pricePerPerson: 60,
          distanceKm: 3.1,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "夜生活榜 TOP3", type: "list" }
          ],
          reviewTags: ["氛围感满分", "小吃种类多", "低卡选项有", "人多嘈杂"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路",
        transport: "打车",
        transportTime: "打车约10分钟",
        price: 100,
        pros: ["各种小吃，老婆可选低卡选项", "孩子喜欢的棉花糖和冰淇淋"],
        cons: ["人多嘈杂，孩子可能疲惫"],
        emoji: "🌃"
      }
    ],
    highlights: ["低卡轻食老婆最爱", "艺术展览孩子有互动区", "夜市氛围感拉满"],
    pros: ["完美照顾老婆减脂需求", "艺术文化体验，有格调", "夜市氛围感拉满"],
    cons: ["打车次数较多", "艺术展对孩子吸引力有限"],
    suitableFor: ["注重生活品质", "老婆减脂需求"],
    rating: 4.6,
    reviews: 1876
  },
  {
    id: "family-c",
    title: "极致性价比流",
    subtitle: "公园野餐 → 图书馆 → 簋街小吃",
    theme: "省钱快乐",
    themeColor: "#27AE60",
    coverEmoji: "🌿",
    totalBudget: 150,
    totalDuration: "5小时",
    mood: "轻松惬意",
    moodColor: "#27AE60",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "草坪野餐",
        merchant: {
          name: "朝阳公园·中心草坪",
          rating: 4.5,
          reviewCount: 6782,
          openHours: "06:00-21:00",
          pricePerPerson: 15,
          distanceKm: 0.6,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "亲子户外榜 TOP2", type: "list" }
          ],
          reviewTags: ["草坪超大", "孩子可奔跑", "傍晚光线绝美", "自带野餐更省"],
          meituanUrl: "#"
        },
        address: "朝阳区朝阳公园路1号",
        transport: "步行",
        transportTime: "步行10分钟",
        price: 30,
        pros: ["草坪超大，孩子可以奔跑", "自带野餐垫，成本极低", "傍晚光线绝美"],
        cons: ["需自备食物和野餐垫", "天气热需防晒"],
        tip: "建议美团外卖提前点好野餐食材，配送到公园门口",
        emoji: "🌿"
      },
      {
        time: "16:00",
        duration: "1.5小时",
        activity: "亲子阅读",
        merchant: {
          name: "朝阳区图书馆",
          rating: 4.4,
          reviewCount: 1234,
          openHours: "09:00-20:00",
          pricePerPerson: 0,
          distanceKm: 2.3,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "免费好去处", type: "list" }
          ],
          reviewTags: ["完全免费", "儿童绘本区丰富", "空调舒适", "需保持安静"],
          meituanUrl: "#"
        },
        address: "朝阳区朝阳北路101号",
        transport: "打车",
        transportTime: "打车约8分钟",
        price: 0,
        pros: ["完全免费", "儿童绘本区丰富", "空调舒适"],
        cons: ["需保持安静，孩子可能坐不住"],
        emoji: "📚"
      },
      {
        time: "17:30",
        duration: "1.5小时",
        activity: "夜市觅食",
        merchant: {
          name: "簋街美食一条街",
          rating: 4.6,
          reviewCount: 23401,
          openHours: "11:00-次日02:00",
          pricePerPerson: 80,
          distanceKm: 5.2,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "北京美食榜 TOP10", type: "list" },
            { label: "夜宵榜 TOP1", type: "list" }
          ],
          reviewTags: ["人均50元吃饱", "麻辣小龙虾超好吃", "孩子爱烤串", "辣味较重"],
          meituanUrl: "#"
        },
        address: "东城区东直门内大街",
        transport: "打车",
        transportTime: "打车约15分钟",
        price: 120,
        pros: ["人均50元吃饱喝好", "麻辣小龙虾超好吃", "孩子爱吃烤串"],
        cons: ["辣味较重，老婆减脂需注意选择"],
        emoji: "🦞"
      }
    ],
    highlights: ["公园野餐超惬意", "图书馆完全免费", "簋街性价比超高"],
    pros: ["总预算仅150元，极致省钱", "路线轻松，不累", "孩子和大人都开心"],
    cons: ["体验感相对普通", "需要自己准备野餐物资"],
    suitableFor: ["预算有限", "追求性价比"],
    rating: 4.4,
    reviews: 3201
  }
];

// ============================================================
// 场景二：朋友聚会（4人，2男2女）
// ============================================================
const friendsPlans: Plan[] = [
  {
    id: "friends-a",
    title: "潮玩社交流",
    subtitle: "密室逃脱 → 网红餐厅 → 酒吧小酌",
    theme: "社交活力",
    themeColor: "#7C3AED",
    coverEmoji: "🎭",
    totalBudget: 480,
    totalDuration: "6小时",
    mood: "嗨翻天",
    moodColor: "#7C3AED",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "密室逃脱",
        merchant: {
          name: "谜城密室·旗舰店",
          rating: 4.9,
          reviewCount: 4521,
          openHours: "10:00-23:00",
          pricePerPerson: 120,
          distanceKm: 1.8,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "密室榜 TOP1", type: "list" },
            { label: "团购立减40元", type: "promo" }
          ],
          reviewTags: ["剧情超沉浸", "4人刚好", "NPC演技在线", "惊吓程度适中"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯北街5号",
        transport: "地铁",
        transportTime: "地铁约10分钟",
        price: 480,
        pros: ["4人刚好一组，不用拼场", "剧情沉浸感强，女生超爱"],
        cons: ["需提前预约，周末场次紧张"],
        tip: "已锁定16:00场次，团购价省40元",
        emoji: "🎭"
      },
      {
        time: "16:30",
        duration: "2小时",
        activity: "网红餐厅聚餐",
        merchant: {
          name: "费大厨辣椒炒肉",
          rating: 4.8,
          reviewCount: 18923,
          openHours: "11:00-21:30",
          pricePerPerson: 80,
          distanceKm: 0.5,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "必吃榜", type: "list" },
            { label: "湘菜榜 TOP1", type: "list" },
            { label: "排队约45分钟", type: "review" }
          ],
          reviewTags: ["辣椒炒肉绝了", "分量足", "性价比高", "排队值得"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯太古里北区",
        transport: "步行",
        transportTime: "步行3分钟",
        price: 320,
        pros: ["辣椒炒肉是招牌，4人必点", "分量足，性价比高"],
        cons: ["排队约45分钟，建议提前取号"],
        tip: "已为你取号，预计16:45叫号",
        emoji: "🌶️"
      },
      {
        time: "19:00",
        duration: "2小时",
        activity: "酒吧小酌",
        merchant: {
          name: "Modernista酒吧",
          rating: 4.7,
          reviewCount: 3241,
          openHours: "18:00-次日02:00",
          pricePerPerson: 100,
          distanceKm: 0.8,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "夜生活榜 TOP5", type: "list" },
            { label: "首单立减20元", type: "promo" }
          ],
          reviewTags: ["氛围感超好", "调酒师专业", "4人聚会首选", "音乐不吵"],
          meituanUrl: "#"
        },
        address: "朝阳区工体西路甲2号",
        transport: "步行",
        transportTime: "步行8分钟",
        price: 400,
        pros: ["氛围感超好，适合4人聚会", "调酒师专业，女生爱喝"],
        cons: ["人均消费较高"],
        emoji: "🍹"
      }
    ],
    highlights: ["密室逃脱4人刚好", "必吃榜餐厅", "氛围感酒吧收尾"],
    pros: ["社交感强，4人全程参与度高", "覆盖吃喝玩全场景", "路线集中，不用多跑"],
    cons: ["总预算较高", "密室需提前预约"],
    suitableFor: ["朋友聚会", "社交达人"],
    rating: 4.8,
    reviews: 4521
  },
  {
    id: "friends-b",
    title: "文艺打卡流",
    subtitle: "展览打卡 → 特色餐厅 → 夜市逛街",
    theme: "文艺社交",
    themeColor: "#0EA5E9",
    coverEmoji: "📸",
    totalBudget: 320,
    totalDuration: "5小时",
    mood: "文艺范",
    moodColor: "#0EA5E9",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "沉浸式展览",
        merchant: {
          name: "teamLab无界美术馆",
          rating: 4.9,
          reviewCount: 32109,
          openHours: "10:00-22:00",
          pricePerPerson: 150,
          distanceKm: 3.5,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "打卡榜 TOP1", type: "list" },
            { label: "艺术榜 TOP1", type: "list" },
            { label: "团购立减50元", type: "promo" }
          ],
          reviewTags: ["出片率极高", "沉浸感满分", "女生必去", "人多但值得"],
          meituanUrl: "#"
        },
        address: "朝阳区将台路甲2号",
        transport: "打车",
        transportTime: "打车约15分钟",
        price: 600,
        pros: ["出片率极高，女生必去", "沉浸感满分，4人一起超好玩"],
        cons: ["人多，部分区域需排队"],
        tip: "团购立减50元，4人共省200元",
        emoji: "✨"
      },
      {
        time: "16:30",
        duration: "1.5小时",
        activity: "特色餐厅",
        merchant: {
          name: "云海肴云南菜",
          rating: 4.6,
          reviewCount: 7823,
          openHours: "11:00-22:00",
          pricePerPerson: 70,
          distanceKm: 2.1,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "云南菜榜 TOP1", type: "list" },
            { label: "有券省15元", type: "promo" }
          ],
          reviewTags: ["野生菌火锅绝了", "环境清新", "适合聚餐", "服务好"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路19号",
        transport: "打车",
        transportTime: "打车约10分钟",
        price: 280,
        pros: ["野生菌火锅是特色，4人聚餐刚好", "环境清新，适合拍照"],
        cons: ["菌类过敏者需注意"],
        emoji: "🍲"
      },
      {
        time: "18:30",
        duration: "2小时",
        activity: "夜市逛街",
        merchant: {
          name: "工体北路夜市",
          rating: 4.4,
          reviewCount: 9823,
          openHours: "17:00-次日00:00",
          pricePerPerson: 50,
          distanceKm: 0.6,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "夜市榜 TOP2", type: "list" }
          ],
          reviewTags: ["小吃种类多", "氛围感好", "适合逛街", "价格实惠"],
          meituanUrl: "#"
        },
        address: "朝阳区工体北路",
        transport: "步行",
        transportTime: "步行5分钟",
        price: 200,
        pros: ["小吃种类多，边走边吃", "氛围感好，适合拍照"],
        cons: ["人流量大，周末较挤"],
        emoji: "🌃"
      }
    ],
    highlights: ["teamLab出片率极高", "云南特色菜聚餐", "夜市氛围感收尾"],
    pros: ["出片率高，女生超满意", "特色体验，不走寻常路", "预算适中"],
    cons: ["展览需提前预约", "打车次数较多"],
    suitableFor: ["爱拍照的朋友", "文艺青年"],
    rating: 4.7,
    reviews: 3241
  },
  {
    id: "friends-c",
    title: "运动社交流",
    subtitle: "桌游咖啡 → 烤肉大餐 → KTV嗨唱",
    theme: "欢乐放松",
    themeColor: "#F59E0B",
    coverEmoji: "🎮",
    totalBudget: 560,
    totalDuration: "6小时",
    mood: "欢乐放松",
    moodColor: "#F59E0B",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "桌游咖啡",
        merchant: {
          name: "骰子桌游咖啡馆",
          rating: 4.7,
          reviewCount: 2134,
          openHours: "12:00-23:00",
          pricePerPerson: 60,
          distanceKm: 1.1,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "桌游榜 TOP3", type: "list" },
            { label: "4人套餐立减30元", type: "promo" }
          ],
          reviewTags: ["桌游种类超多", "店员会教", "4人聚会首选", "咖啡好喝"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯北街12号",
        transport: "步行",
        transportTime: "步行8分钟",
        price: 240,
        pros: ["桌游种类超多，4人玩不停", "店员会教新手，零门槛"],
        cons: ["周末座位紧张，建议提前预约"],
        emoji: "🎮"
      },
      {
        time: "16:30",
        duration: "1.5小时",
        activity: "烤肉大餐",
        merchant: {
          name: "汉拿山韩式烤肉",
          rating: 4.8,
          reviewCount: 15632,
          openHours: "11:00-22:00",
          pricePerPerson: 120,
          distanceKm: 0.7,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "烤肉榜 TOP2", type: "list" },
            { label: "必吃榜", type: "list" },
            { label: "4人套餐立减60元", type: "promo" }
          ],
          reviewTags: ["五花肉超嫩", "服务员帮烤", "4人聚餐刚好", "排队值得"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路15号",
        transport: "步行",
        transportTime: "步行3分钟",
        price: 480,
        pros: ["五花肉超嫩，服务员帮烤", "4人套餐性价比高"],
        cons: ["排队约30分钟，需提前取号"],
        tip: "4人套餐立减60元，已为你锁定",
        emoji: "🥩"
      },
      {
        time: "18:30",
        duration: "2小时",
        activity: "KTV嗨唱",
        merchant: {
          name: "钱柜KTV·三里屯店",
          rating: 4.5,
          reviewCount: 8921,
          openHours: "12:00-次日06:00",
          pricePerPerson: 80,
          distanceKm: 0.4,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "KTV榜 TOP3", type: "list" },
            { label: "下午场立减40元", type: "promo" }
          ],
          reviewTags: ["音响效果好", "包厢宽敞", "4人刚好", "下午场超划算"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路8号",
        transport: "步行",
        transportTime: "步行2分钟",
        price: 320,
        pros: ["音响效果好，包厢宽敞", "下午场立减40元，超划算"],
        cons: ["点歌系统偶尔卡顿"],
        emoji: "🎤"
      }
    ],
    highlights: ["桌游零门槛4人同乐", "必吃榜烤肉大餐", "KTV嗨唱收尾"],
    pros: ["全程娱乐感强，4人参与度高", "路线集中，步行可达", "下午场优惠多"],
    cons: ["总预算较高", "KTV可能不适合所有人"],
    suitableFor: ["爱玩的朋友", "聚会party"],
    rating: 4.6,
    reviews: 2891
  }
];

// ============================================================
// 场景三：独自出行（情绪化：压力大/心情不好）
// ============================================================
const soloEmotionalPlans: Plan[] = [
  {
    id: "solo-a",
    title: "独处疗愈流",
    subtitle: "公园漫步 → 独自咖啡 → 书店静读",
    theme: "独处治愈",
    themeColor: "#059669",
    coverEmoji: "🌿",
    totalBudget: 120,
    totalDuration: "4小时",
    mood: "静心治愈",
    moodColor: "#059669",
    isEmotional: true,
    slots: [
      {
        time: "14:00",
        duration: "1.5小时",
        activity: "公园漫步",
        merchant: {
          name: "玉渊潭公园",
          rating: 4.7,
          reviewCount: 18234,
          openHours: "06:00-21:00",
          pricePerPerson: 2,
          distanceKm: 2.1,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "治愈系好去处", type: "list" },
            { label: "周末热门榜", type: "list" }
          ],
          reviewTags: ["湖边超治愈", "人少安静", "适合独自散步", "樱花季必来"],
          meituanUrl: "#"
        },
        address: "海淀区玉渊潭南路1号",
        transport: "地铁",
        transportTime: "地铁约15分钟",
        price: 2,
        pros: ["湖边漫步超治愈，适合放空", "人少安静，不用社交"],
        cons: ["距离稍远"],
        tip: "带上耳机，听点喜欢的音乐，效果翻倍",
        emoji: "🌿"
      },
      {
        time: "15:30",
        duration: "1.5小时",
        activity: "独自咖啡时光",
        merchant: {
          name: "Seesaw Coffee",
          rating: 4.8,
          reviewCount: 6234,
          openHours: "08:00-22:00",
          pricePerPerson: 45,
          distanceKm: 1.2,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "精品咖啡榜 TOP3", type: "list" },
            { label: "独处好去处", type: "list" }
          ],
          reviewTags: ["安静适合独坐", "咖啡品质高", "插座多", "不催人走"],
          meituanUrl: "#"
        },
        address: "海淀区中关村大街27号",
        transport: "步行",
        transportTime: "步行10分钟",
        price: 45,
        pros: ["安静，适合一个人坐着发呆", "咖啡品质高，不催人走"],
        cons: ["周末可能座位紧张"],
        tip: "点一杯手冲，坐在窗边，什么都不用想",
        emoji: "☕"
      },
      {
        time: "17:00",
        duration: "1小时",
        activity: "书店静读",
        merchant: {
          name: "Page One书店",
          rating: 4.9,
          reviewCount: 4521,
          openHours: "10:00-22:00",
          pricePerPerson: 0,
          distanceKm: 0.8,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "书店榜 TOP1", type: "list" },
            { label: "治愈系空间", type: "list" }
          ],
          reviewTags: ["书籍种类丰富", "环境安静", "可以免费翻阅", "治愈感满分"],
          meituanUrl: "#"
        },
        address: "海淀区中关村广场购物中心",
        transport: "步行",
        transportTime: "步行5分钟",
        price: 0,
        pros: ["可以免费翻阅，不用买", "环境安静，治愈感满分"],
        cons: ["不能拍照"],
        tip: "随手翻一本感兴趣的书，不用看完，感受文字的重量就好",
        emoji: "📖"
      }
    ],
    highlights: ["湖边漫步放空", "精品咖啡独处", "书店治愈静读"],
    pros: ["全程安静，不需要社交", "预算极低，不到120元", "每个节点都有治愈感"],
    cons: ["体验较为平静，不适合想要刺激的人"],
    suitableFor: ["需要独处的人", "压力大的打工人"],
    rating: 4.8,
    reviews: 1823
  },
  {
    id: "solo-b",
    title: "自然疗愈流",
    subtitle: "植物园漫步 → 轻食独享 → 夕阳观景",
    theme: "自然治愈",
    themeColor: "#16A34A",
    coverEmoji: "🌸",
    totalBudget: 180,
    totalDuration: "4小时",
    mood: "自然疗愈",
    moodColor: "#16A34A",
    isEmotional: true,
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "植物园漫步",
        merchant: {
          name: "北京植物园",
          rating: 4.8,
          reviewCount: 24521,
          openHours: "08:00-18:00",
          pricePerPerson: 10,
          distanceKm: 8.2,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "自然疗愈榜 TOP1", type: "list" },
            { label: "周末必去", type: "list" }
          ],
          reviewTags: ["绿植超多治愈", "空气清新", "适合独自漫步", "温室值得一看"],
          meituanUrl: "#"
        },
        address: "海淀区香山卧佛寺路",
        transport: "打车",
        transportTime: "打车约25分钟",
        price: 10,
        pros: ["绿植超多，空气清新，治愈感拉满", "适合独自漫步，不用社交"],
        cons: ["距离较远，需打车"],
        tip: "戴上耳机，选一条人少的小路慢慢走",
        emoji: "🌸"
      },
      {
        time: "16:30",
        duration: "1小时",
        activity: "轻食独享",
        merchant: {
          name: "野兽生活·轻食",
          rating: 4.7,
          reviewCount: 3421,
          openHours: "10:00-21:00",
          pricePerPerson: 60,
          distanceKm: 1.5,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "轻食榜 TOP5", type: "list" },
            { label: "独自用餐友好", type: "list" }
          ],
          reviewTags: ["沙拉超新鲜", "一人食友好", "环境安静", "不会尴尬"],
          meituanUrl: "#"
        },
        address: "海淀区颐和园路5号",
        transport: "步行",
        transportTime: "步行10分钟",
        price: 60,
        pros: ["一人食友好，不会尴尬", "沙拉超新鲜，吃完身体轻盈"],
        cons: ["分量偏小"],
        emoji: "🥗"
      },
      {
        time: "17:30",
        duration: "1小时",
        activity: "夕阳观景",
        merchant: {
          name: "香山公园·观景台",
          rating: 4.9,
          reviewCount: 12341,
          openHours: "06:00-19:00",
          pricePerPerson: 10,
          distanceKm: 2.3,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "北京夕阳榜 TOP1", type: "list" }
          ],
          reviewTags: ["夕阳绝美", "俯瞰北京", "治愈感满分", "人少安静"],
          meituanUrl: "#"
        },
        address: "海淀区香山买卖街40号",
        transport: "打车",
        transportTime: "打车约8分钟",
        price: 10,
        pros: ["夕阳绝美，俯瞰北京全景", "治愈感满分，适合放空"],
        cons: ["需要爬坡，体力消耗较大"],
        tip: "傍晚17:30左右光线最好，带上手机拍一张",
        emoji: "🌅"
      }
    ],
    highlights: ["植物园绿意治愈", "一人食友好轻食", "香山夕阳绝美"],
    pros: ["全程亲近自然，治愈感强", "不需要社交，完全独处", "夕阳景色是亮点"],
    cons: ["距离较远，打车费用较高"],
    suitableFor: ["需要自然疗愈的人", "想逃离城市的人"],
    rating: 4.8,
    reviews: 2341
  },
  {
    id: "solo-c",
    title: "美食慰藉流",
    subtitle: "网红甜品 → 独自电影 → 夜市小吃",
    theme: "美食治愈",
    themeColor: "#DB2777",
    coverEmoji: "🍰",
    totalBudget: 200,
    totalDuration: "4小时",
    mood: "甜蜜慰藉",
    moodColor: "#DB2777",
    isEmotional: true,
    slots: [
      {
        time: "14:00",
        duration: "1小时",
        activity: "网红甜品",
        merchant: {
          name: "Lady M蛋糕",
          rating: 4.9,
          reviewCount: 8923,
          openHours: "10:00-21:00",
          pricePerPerson: 80,
          distanceKm: 1.2,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "甜品榜 TOP1", type: "list" },
            { label: "治愈系甜食", type: "list" }
          ],
          reviewTags: ["千层蛋糕绝了", "甜而不腻", "治愈感满分", "一人食友好"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯太古里南区",
        transport: "地铁",
        transportTime: "地铁约12分钟",
        price: 80,
        pros: ["千层蛋糕绝了，甜而不腻", "一人食友好，不尴尬"],
        cons: ["价格偏高"],
        tip: "心情不好就吃甜的，这是科学",
        emoji: "🍰"
      },
      {
        time: "15:30",
        duration: "2小时",
        activity: "独自看电影",
        merchant: {
          name: "CGV影城·三里屯店",
          rating: 4.6,
          reviewCount: 12341,
          openHours: "10:00-23:00",
          pricePerPerson: 60,
          distanceKm: 0.3,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "影院榜 TOP3", type: "list" },
            { label: "独自观影友好", type: "list" },
            { label: "学生票立减20元", type: "promo" }
          ],
          reviewTags: ["音效超好", "座椅舒适", "一人看不尴尬", "爆米花好吃"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯太古里北区",
        transport: "步行",
        transportTime: "步行2分钟",
        price: 60,
        pros: ["一个人看电影完全不尴尬", "音效超好，沉浸感强"],
        cons: ["需要提前选好场次"],
        tip: "选一部你一直想看但没时间看的电影",
        emoji: "🎬"
      },
      {
        time: "18:00",
        duration: "1小时",
        activity: "夜市小吃",
        merchant: {
          name: "三里屯夜市小吃街",
          rating: 4.5,
          reviewCount: 9823,
          openHours: "17:00-次日00:00",
          pricePerPerson: 50,
          distanceKm: 0.2,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "夜市榜 TOP4", type: "list" }
          ],
          reviewTags: ["小吃种类多", "一人逛也自在", "价格实惠", "氛围感好"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路",
        transport: "步行",
        transportTime: "步行1分钟",
        price: 50,
        pros: ["一个人逛也很自在", "小吃种类多，想吃什么买什么"],
        cons: ["人多可能有点嘈杂"],
        emoji: "🌮"
      }
    ],
    highlights: ["甜品治愈心情", "独自电影沉浸", "夜市随心逛"],
    pros: ["全程以自己为中心，想吃什么吃什么", "甜食+电影是最好的治愈方式", "路线集中，不用跑远"],
    cons: ["偏向消费型，没有运动量"],
    suitableFor: ["需要甜食慰藉的人", "想一个人放松的人"],
    rating: 4.7,
    reviews: 1923
  }
];

// ============================================================
// 场景四：情侣约会
// ============================================================
const couplePlans: Plan[] = [
  {
    id: "couple-a",
    title: "浪漫精致流",
    subtitle: "下午茶 → 夕阳游船 → 烛光晚餐",
    theme: "浪漫精致",
    themeColor: "#BE185D",
    coverEmoji: "💑",
    totalBudget: 580,
    totalDuration: "5小时",
    mood: "浪漫满分",
    moodColor: "#BE185D",
    slots: [
      {
        time: "14:00",
        duration: "1.5小时",
        activity: "精致下午茶",
        merchant: {
          name: "The Opposite House·餐厅",
          rating: 4.9,
          reviewCount: 3241,
          openHours: "11:00-22:00",
          pricePerPerson: 150,
          distanceKm: 1.8,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "约会榜 TOP1", type: "list" },
            { label: "情侣必去", type: "list" }
          ],
          reviewTags: ["环境超浪漫", "甜点精致", "情侣首选", "服务贴心"],
          meituanUrl: "#"
        },
        address: "朝阳区三里屯路11号",
        transport: "打车",
        transportTime: "打车约10分钟",
        price: 300,
        pros: ["环境超浪漫，甜点精致", "情侣首选，服务贴心"],
        cons: ["价格偏高，需提前预约"],
        tip: "可以提前告知是约会，店家会有小惊喜",
        emoji: "🫖"
      },
      {
        time: "16:00",
        duration: "1.5小时",
        activity: "什刹海游船",
        merchant: {
          name: "什刹海·夕阳游船",
          rating: 4.8,
          reviewCount: 8923,
          openHours: "09:00-20:00",
          pricePerPerson: 80,
          distanceKm: 4.2,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "约会必去榜", type: "list" },
            { label: "北京浪漫榜 TOP2", type: "list" }
          ],
          reviewTags: ["夕阳下划船绝美", "情侣必体验", "老北京风情", "超出片"],
          meituanUrl: "#"
        },
        address: "西城区什刹海前海北沿",
        transport: "打车",
        transportTime: "打车约15分钟",
        price: 160,
        pros: ["夕阳下划船绝美，情侣必体验", "老北京风情，超出片"],
        cons: ["需提前预约，热门时段容易满"],
        tip: "傍晚16:30-17:30光线最美，抓紧预约",
        emoji: "🚣"
      },
      {
        time: "18:00",
        duration: "2小时",
        activity: "烛光晚餐",
        merchant: {
          name: "大董烤鸭·工体店",
          rating: 4.9,
          reviewCount: 23412,
          openHours: "11:00-22:00",
          pricePerPerson: 200,
          distanceKm: 3.1,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "必吃榜 TOP3", type: "list" },
            { label: "约会晚餐榜 TOP1", type: "list" }
          ],
          reviewTags: ["烤鸭皮脆肉嫩", "环境高档", "情侣约会首选", "服务专业"],
          meituanUrl: "#"
        },
        address: "朝阳区工体北路3号",
        transport: "打车",
        transportTime: "打车约12分钟",
        price: 400,
        pros: ["烤鸭皮脆肉嫩，北京必吃", "环境高档，适合约会"],
        cons: ["价格较高，需提前预约"],
        tip: "已为你预约18:30的靠窗位置",
        emoji: "🦆"
      }
    ],
    highlights: ["精致下午茶浪漫开场", "什刹海夕阳游船", "大董烤鸭收尾"],
    pros: ["全程浪漫感满分", "每个节点都是约会经典场景", "出片率极高"],
    cons: ["总预算较高", "多次打车"],
    suitableFor: ["情侣约会", "纪念日"],
    rating: 4.9,
    reviews: 3241
  },
  {
    id: "couple-b",
    title: "文艺小众流",
    subtitle: "胡同探索 → 特色小馆 → 爵士酒吧",
    theme: "文艺小众",
    themeColor: "#7C3AED",
    coverEmoji: "🎷",
    totalBudget: 380,
    totalDuration: "5小时",
    mood: "文艺浪漫",
    moodColor: "#7C3AED",
    slots: [
      {
        time: "14:00",
        duration: "2小时",
        activity: "胡同探索",
        merchant: {
          name: "南锣鼓巷·胡同漫步",
          rating: 4.7,
          reviewCount: 45231,
          openHours: "全天",
          pricePerPerson: 0,
          distanceKm: 3.8,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "北京必去榜", type: "list" },
            { label: "情侣打卡榜 TOP5", type: "list" }
          ],
          reviewTags: ["老北京风情", "小店有意思", "适合慢慢逛", "情侣拍照圣地"],
          meituanUrl: "#"
        },
        address: "东城区南锣鼓巷",
        transport: "地铁",
        transportTime: "地铁约20分钟",
        price: 0,
        pros: ["老北京风情，情侣拍照圣地", "小店有意思，可以随意逛"],
        cons: ["人多，周末较挤"],
        tip: "避开主街，钻进小胡同，别有洞天",
        emoji: "🏮"
      },
      {
        time: "16:30",
        duration: "1.5小时",
        activity: "特色小馆",
        merchant: {
          name: "胡同里·老北京涮肉",
          rating: 4.8,
          reviewCount: 6234,
          openHours: "11:00-22:00",
          pricePerPerson: 100,
          distanceKm: 0.5,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "老北京榜 TOP2", type: "list" },
            { label: "情侣聚餐榜", type: "list" }
          ],
          reviewTags: ["铜锅涮肉正宗", "环境有老北京味", "情侣2人刚好", "服务热情"],
          meituanUrl: "#"
        },
        address: "东城区南锣鼓巷附近胡同",
        transport: "步行",
        transportTime: "步行5分钟",
        price: 200,
        pros: ["铜锅涮肉正宗，老北京味", "2人刚好一个小锅，很有氛围"],
        cons: ["需提前预约，座位有限"],
        emoji: "🍲"
      },
      {
        time: "18:30",
        duration: "2小时",
        activity: "爵士酒吧",
        merchant: {
          name: "The Jazzbar·爵士酒吧",
          rating: 4.8,
          reviewCount: 2134,
          openHours: "19:00-次日02:00",
          pricePerPerson: 120,
          distanceKm: 5.2,
          supportDineIn: true,
          supportDelivery: false,
          meituanTags: [
            { label: "爵士榜 TOP1", type: "list" },
            { label: "约会夜生活榜 TOP3", type: "list" }
          ],
          reviewTags: ["现场演奏超棒", "氛围浪漫", "情侣约会首选", "调酒精致"],
          meituanUrl: "#"
        },
        address: "朝阳区工体西路",
        transport: "打车",
        transportTime: "打车约20分钟",
        price: 240,
        pros: ["现场爵士演奏，氛围浪漫", "调酒精致，情侣约会首选"],
        cons: ["演出时间较晚，需等到19:00"],
        tip: "提前订好靠近舞台的位置，体验感更好",
        emoji: "🎷"
      }
    ],
    highlights: ["胡同漫步老北京风情", "铜锅涮肉2人小锅", "爵士现场浪漫收尾"],
    pros: ["文艺小众，不走寻常路", "全程有北京特色", "爵士酒吧是亮点"],
    cons: ["爵士酒吧开始时间较晚", "打车费用较高"],
    suitableFor: ["文艺情侣", "想要不同体验"],
    rating: 4.7,
    reviews: 2134
  },
  {
    id: "couple-c",
    title: "轻松休闲流",
    subtitle: "公园野餐 → 电影院 → 网红餐厅",
    theme: "轻松休闲",
    themeColor: "#0EA5E9",
    coverEmoji: "🌈",
    totalBudget: 280,
    totalDuration: "5小时",
    mood: "轻松愉快",
    moodColor: "#0EA5E9",
    slots: [
      {
        time: "14:00",
        duration: "1.5小时",
        activity: "公园野餐",
        merchant: {
          name: "奥林匹克森林公园",
          rating: 4.8,
          reviewCount: 32451,
          openHours: "06:00-22:00",
          pricePerPerson: 0,
          distanceKm: 4.5,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "情侣野餐榜 TOP1", type: "list" },
            { label: "周末必去", type: "list" }
          ],
          reviewTags: ["湖边超美", "野餐圣地", "情侣拍照绝佳", "人少安静"],
          meituanUrl: "#"
        },
        address: "朝阳区科荟路1号",
        transport: "地铁",
        transportTime: "地铁约20分钟",
        price: 0,
        pros: ["湖边超美，野餐圣地", "情侣拍照绝佳，出片率高"],
        cons: ["距离较远"],
        tip: "美团外卖提前点好野餐食材，配送到公园门口",
        emoji: "🧺"
      },
      {
        time: "16:00",
        duration: "2小时",
        activity: "电影院",
        merchant: {
          name: "万达影城·朝阳店",
          rating: 4.6,
          reviewCount: 18923,
          openHours: "10:00-23:00",
          pricePerPerson: 60,
          distanceKm: 2.1,
          supportDineIn: false,
          supportDelivery: false,
          meituanTags: [
            { label: "影院榜 TOP5", type: "list" },
            { label: "情侣观影榜", type: "list" },
            { label: "情侣套餐立减30元", type: "promo" }
          ],
          reviewTags: ["IMAX效果好", "情侣座超舒适", "爆米花好吃", "约会必去"],
          meituanUrl: "#"
        },
        address: "朝阳区朝阳路68号",
        transport: "打车",
        transportTime: "打车约12分钟",
        price: 120,
        pros: ["情侣座超舒适，约会必去", "IMAX效果好"],
        cons: ["周末场次可能较满"],
        tip: "情侣套餐立减30元，含2杯饮料+爆米花",
        emoji: "🎬"
      },
      {
        time: "18:30",
        duration: "1.5小时",
        activity: "网红晚餐",
        merchant: {
          name: "海底捞火锅·朝阳店",
          rating: 4.8,
          reviewCount: 45231,
          openHours: "11:00-次日06:00",
          pricePerPerson: 100,
          distanceKm: 1.8,
          supportDineIn: true,
          supportDelivery: true,
          meituanTags: [
            { label: "火锅榜 TOP1", type: "list" },
            { label: "必吃榜", type: "list" },
            { label: "情侣套餐立减50元", type: "promo" }
          ],
          reviewTags: ["服务超好", "等位有娱乐", "情侣首选", "食材新鲜"],
          meituanUrl: "#"
        },
        address: "朝阳区朝阳路70号",
        transport: "步行",
        transportTime: "步行5分钟",
        price: 200,
        pros: ["服务超好，等位有娱乐", "情侣套餐性价比高"],
        cons: ["周末排队较长"],
        tip: "已为你预约19:00的双人位，情侣套餐立减50元",
        emoji: "🍲"
      }
    ],
    highlights: ["奥森野餐出片率高", "情侣座电影", "海底捞服务超好"],
    pros: ["轻松休闲，不累", "预算适中，性价比高", "每个节点都是经典约会场景"],
    cons: ["体验较为常规，没有特别惊喜"],
    suitableFor: ["普通约会", "轻松休闲"],
    rating: 4.6,
    reviews: 3241
  }
];

// ============================================================
// 摇签文本
// ============================================================
const familyQian: QianText[] = [
  {
    planId: "family-a",
    title: "上上签 · 活力出行",
    level: "上上签",
    text: "签曰：龙腾虎跃，孩童欢笑声中，乃一家和乐之象。此行宜动不宜静，亲子同游，福气自来。",
    advice: "问溜溜建议：就选「硬核纯遛娃流」，孩子笑了，全家都赢了。"
  },
  {
    planId: "family-b",
    title: "中签 · 浪漫治愈",
    level: "中签",
    text: "签曰：花开并蒂，柔情似水，减脂之路亦可诗意。此行宜静不宜躁，慢享生活，情深自现。",
    advice: "问溜溜建议：选「浪漫艺术亲子流」，她开心，你才真的开心。"
  },
  {
    planId: "family-c",
    title: "平安签 · 随心所欲",
    level: "平安签",
    text: "签曰：草木自生，清风徐来，无为而无不为。省钱亦是智慧，快乐不在金多寡。",
    advice: "问溜溜建议：「极致性价比流」，省下的钱，下次再出发。"
  }
];

const friendsQian: QianText[] = [
  {
    planId: "friends-a",
    title: "上上签 · 社交爆发",
    level: "上上签",
    text: "签曰：群星汇聚，欢声笑语，四人同心，其利断金。此行宜动宜闹，热闹非凡，友情深厚。",
    advice: "问溜溜建议：「潮玩社交流」，密室+烤肉+酒吧，这才是朋友聚会的正确打开方式。"
  },
  {
    planId: "friends-b",
    title: "中签 · 文艺雅集",
    level: "中签",
    text: "签曰：墨香飘逸，光影交错，四人共赏，美景入心。此行宜静宜雅，文艺之气，沁人心脾。",
    advice: "问溜溜建议：「文艺打卡流」，出片率高，朋友圈素材拿到手软。"
  },
  {
    planId: "friends-c",
    title: "平安签 · 欢乐无忧",
    level: "平安签",
    text: "签曰：笑声朗朗，桌游欢乐，烤肉飘香，此乃平凡中的幸福。",
    advice: "问溜溜建议：「运动社交流」，桌游+烤肉+KTV，简单直接，快乐加倍。"
  }
];

const soloQian: QianText[] = [
  {
    planId: "solo-a",
    title: "上上签 · 独处疗愈",
    level: "上上签",
    text: "签曰：独木成林，静水流深。一人独行，非孤独，乃自在。此行宜静宜慢，心安即是归处。",
    advice: "问溜溜建议：「独处疗愈流」，公园+咖啡+书店，给自己一个下午的安静。"
  },
  {
    planId: "solo-b",
    title: "中签 · 自然归心",
    level: "中签",
    text: "签曰：山川大地，草木葱茏，自然之力，洗涤心灵。此行宜远宜旷，天地辽阔，心自开朗。",
    advice: "问溜溜建议：「自然疗愈流」，植物园+夕阳，让大自然帮你治愈。"
  },
  {
    planId: "solo-c",
    title: "平安签 · 甜蜜慰藉",
    level: "平安签",
    text: "签曰：甜蜜入口，忧愁化解。美食者，人间治愈之良药也。此行宜甜宜乐，自我犒赏，无需理由。",
    advice: "问溜溜建议：「美食慰藉流」，心情不好就吃甜的，这是科学。"
  }
];

const coupleQian: QianText[] = [
  {
    planId: "couple-a",
    title: "上上签 · 浪漫天成",
    level: "上上签",
    text: "签曰：鸳鸯戏水，月老牵线，此乃天作之合。此行宜精宜贵，浪漫满分，情意绵绵。",
    advice: "问溜溜建议：「浪漫精致流」，下午茶+游船+烛光晚餐，今晚必有好事发生。"
  },
  {
    planId: "couple-b",
    title: "中签 · 文艺相知",
    level: "中签",
    text: "签曰：胡同深处，爵士悠扬，两人相知，不在繁华，在心意相通。",
    advice: "问溜溜建议：「文艺小众流」，胡同+涮肉+爵士，有故事的约会。"
  },
  {
    planId: "couple-c",
    title: "平安签 · 平淡是真",
    level: "平安签",
    text: "签曰：野餐草坪，电影院里，平淡之中，自有真情。不必奢华，相伴即是幸福。",
    advice: "问溜溜建议：「轻松休闲流」，简单的约会，最真实的感情。"
  }
];

// ============================================================
// 所有场景数据
// ============================================================
export const allScenarios: ScenarioData[] = [
  {
    id: "family",
    scenarioType: "family",
    userInput: "今天下午想带老婆孩子出去玩几小时，别离家太远，孩子5岁，老婆在减脂",
    plans: familyPlans,
    qianTexts: familyQian
  },
  {
    id: "friends",
    scenarioType: "friends",
    userInput: "周末和4个朋友（2男2女）下午出去，吃喝玩一条龙，预算每人150左右",
    plans: friendsPlans,
    qianTexts: friendsQian
  },
  {
    id: "solo_emotional",
    scenarioType: "solo_emotional",
    userInput: "最近压力大，想出去走走，一个人，心情不太好",
    emotionDetected: "压力大、心情不好",
    emotionType: "stressed",
    plans: soloEmotionalPlans,
    qianTexts: soloQian
  },
  {
    id: "couple",
    scenarioType: "couple",
    userInput: "和女朋友下午约会，想要浪漫一点，预算400左右",
    plans: couplePlans,
    qianTexts: coupleQian
  }
];

// ============================================================
// 动态场景选择器（根据sessionStorage.scenario_type / is_emotional）
// ============================================================
export function getScenarioData(): { plans: Plan[]; qianTexts: QianText[] } {
  const isEmotional = sessionStorage.getItem("is_emotional") === "1";
  const scenarioType = sessionStorage.getItem("scenario_type") || "family";

  if (isEmotional) {
    return { plans: soloEmotionalPlans, qianTexts: soloQian };
  }
  switch (scenarioType) {
    case "friends": return { plans: friendsPlans, qianTexts: friendsQian };
    case "couple":  return { plans: couplePlans,  qianTexts: coupleQian  };
    case "solo_emotional": return { plans: soloEmotionalPlans, qianTexts: soloQian };
    case "family":
    default:        return { plans: familyPlans,  qianTexts: familyQian  };
  }
}

// ============================================================
// 前端版 wenliuliu_planning_pipeline
// 对应文档：文档二 - 后端核心路由编排补丁代码
// 接在：getScenarioData() 返回的 plans 之后，PlansPage 渲染之前
// ============================================================

/**
 * 创意三：反思防御塔 - 3个专家分身对原始方案进行交叉拷打
 * 严格对应文档中的 ReflectionTower.run_stress_test()
 */
export function runReflectionTower(
  slots: TimeSlot[],
  userTags: string[],
  rainProbability: number
): { logs: ReflectionLog[]; optimizedSlots: TimeSlot[] } {
  const logs: ReflectionLog[] = [];
  const optimized = slots.map(s => ({ ...s }));

  // 【分身1】J人时间专家：检测17:30商圈高峰，触发虚拟排队取号
  const dinnerIdx = optimized.findIndex(s =>
    (s.activity.includes("餐") || s.activity.includes("吃") || s.activity.includes("饭") || s.activity.includes("火锅") || s.activity.includes("烤")) &&
    (s.time.startsWith("17:") || s.time.startsWith("18:"))
  );
  if (dinnerIdx >= 0) {
    optimized[dinnerIdx] = {
      ...optimized[dinnerIdx],
      queue_status: "已通过美团高级智能排队通道自动取号（当前等待12桌，对齐预计到店时间，免排队）"
    };
    logs.push({
      round: 1,
      expert: "J人时间专家",
      icon: "🗂",
      content: "傍晚17:30为商圈就餐极值高峰，已为您提前触发 T8 履约层的'自动虚拟排队取号'，预防行程超时。",
      action: "✅ 已锁定餐厅节点的优先排队资格，前方等待12桌，对齐到店时间"
    });
  } else {
    logs.push({
      round: 1,
      expert: "J人时间专家",
      icon: "🗂",
      content: "行程时间节点扫描完毕，无商圈高峰冲突。所有节点时间窗口合理，无需调整。",
      action: "✅ 时间节点全部通过，行程无超时风险"
    });
  }

  // 【分身2】P人体验专家：扫描NLP评论，检测5岁孩子，置顶儿童友好标签
  if (userTags.includes("5岁孩子") || userTags.includes("带娃") || userTags.includes("亲子")) {
    const parkIdx = optimized.findIndex(s =>
      s.activity.includes("乐园") || s.activity.includes("公园") || s.activity.includes("博物馆") || s.activity.includes("游乐")
    );
    if (parkIdx >= 0) {
      optimized[parkIdx] = {
        ...optimized[parkIdx],
        highlight_tag: "✨ 溜溜独家过滤：馆内含恒温母婴室与儿童低卡专门餐区，放松无负担"
      };
    }
    logs.push({
      round: 2,
      expert: "P人体验专家",
      icon: "🎠",
      content: "检测到同行有5岁宝宝，已深度检索美团评论NLP，为您筛选并置顶了包含儿童托管服务的最佳节点。",
      action: "✅ 已标注'含恒温母婴室与儿童低卡餐区'亮点标签"
    });
  } else {
    logs.push({
      round: 2,
      expert: "P人体验专家",
      icon: "💜",
      content: "已扫描美团评论NLP数据库，过滤差评商户，优先推荐口碑稳定、氛围感强的场所。",
      action: "✅ 已过滤12个'踩雷''无聊'评价商户"
    });
  }

  // 【分身3】环境感知专家：暴雨概率>85%，原子替换「露天夜市」→「室内光影展」
  if (rainProbability > 0.7) {
    const nightMarketIdx = optimized.findIndex(s =>
      s.activity.includes("夜市") || s.activity.includes("露天") || s.activity.includes("夜游") || s.activity.includes("夜晚")
    );
    if (nightMarketIdx >= 0) {
      optimized[nightMarketIdx] = {
        ...optimized[nightMarketIdx],
        activity: "赛博室内光影艺术展",
        emoji: "🎨",
        is_replaced: true,
        tip: "【防御塔熔断替换】替代原定露天夜市方案。室内恒温、视觉震撼，完美避开18:00暴雨点。",
        merchant: {
          ...optimized[nightMarketIdx].merchant,
          name: "赛博光影艺术展（美团黑珍珠推荐室内打卡地）",
          meituanTags: [{ label: "室内艺术打卡TOP1", type: "list" as const }],
          reviewTags: ["室内恒温", "视觉震撼", "完美避雨", "适合拍照"]
        }
      };
      logs.push({
        round: 3,
        expert: "环境感知专家",
        icon: "🌧",
        content: `监测到周六18:00后目的地下雨概率高达${Math.round(rainProbability * 100)}%，已启动应急预案，将'露天夜市'无感原子替换为'室内光影展'。`,
        action: "🔄 已将夜市节点替换为室内光影艺术展，完美避开暴雨时段"
      });
    } else {
      logs.push({
        round: 3,
        expert: "环境感知专家",
        icon: "🌧",
        content: `检测到暴雨概率${Math.round(rainProbability * 100)}%，已扫描所有节点，当前行程均为室内场所，无需替换。`,
        action: "✅ 所有节点已具备避雨能力，行程安全"
      });
    }
  } else {
    logs.push({
      round: 3,
      expert: "环境感知专家",
      icon: "🛡",
      content: "行程风险扫描完毕：天气晴好，无极端天气风险；所有节点营业状态正常；交通路线已优化，避开拥堵路段。",
      action: "✅ 全部节点安全，行程风险评级：低"
    });
  }

  return { logs, optimizedSlots: optimized };
}

export interface ReflectionLog {
  round: number;
  expert: string;
  icon: string;
  content: string;
  action?: string;
}

/**
 * 创意二：SmartSupplyRouter - 根据空间状态注入 is_memo 或 is_airdrop 节点
 * 严格对应文档中的 SmartSupplyRouter.inject_supply_nodes()
 */
export function injectSupplyNode(
  slots: TimeSlot[],
  spatialStatus: "AT_HOME" | "AWAY_ON_THE_GO",
  userTags: string[],
  tempDropWarning: boolean
): TimelineNode[] {
  const result: TimelineNode[] = [];

  for (let i = 0; i < slots.length; i++) {
    result.push({ ...slots[i], nodeType: "slot" });

    // 在第1个节点后插入供给节点（对应文档：i === 0 时注入）
    if (i === 0 && (userTags.includes("5岁孩子") || userTags.includes("带娃")) && tempDropWarning) {
      const nextNode = slots[i + 1];
      const nextName = nextNode ? nextNode.activity : "下一站";
      const nextTime = nextNode ? nextNode.time : "18:00";

      if (spatialStatus === "AT_HOME") {
        // 在家：绿色备忘录卡片（不带任何结算框，纯关怀）
        const memoNode: SupplyNode & { nodeType: "supply" } = {
          id: "context_memo_card",
          type: "user_self_prepare",
          is_airdrop: false,
          is_memo: true,
          nodeType: "supply",
          title: "💡 [问溜溜贴心守卫 - 出门自备清单]",
          time: "现在 (出门前准备)",
          content: {
            tips: "监测到傍晚17:30目的地有气温骤降预警，且同行有5岁宝宝。由于您当前【在家】，溜溜强烈建议您出门前在家里带上以下日常物品，省钱又安心：",
            items: ["🏠 家里的防风小薄毯", "🌂 门后那把雨伞", "🍼 宝宝保温杯与温水"]
          }
        };
        result.push(memoNode);
      } else {
        // 在外：紫色空投卡片（带美团闪购商户、合并结算复选框）
        const airdropNode: SupplyNode & { nodeType: "supply" } = {
          id: "context_airdrop_card",
          type: "meituan_flash_shangou",
          is_airdrop: true,
          is_memo: false,
          nodeType: "supply",
          title: "📦 [智能联动 - 美团闪购跨时空物资空投]",
          time: "17:30 (行程中无感配送)",
          content: {
            merchant: "美团闪购 - 母婴便利连锁（由于您已出门在外，无法回家拿取）",
            items: ["儿童防风便携薄毯 ×1", "全棉时代婴儿纯水湿巾 ×1"],
            estimated_delivery: `${nextTime} 准时送达`,
            delivery_address: `下一站：${nextName} 前台代收`,
            action_text: "已并入主方案，点击勾选一键合并打包支付"
          }
        };
        result.push(airdropNode);
      }
    }
  }

  return result;
}

// 兼容旧导入（保留但不再推荐直接使用）
export const mockPlans = familyPlans;
export const mockQianTexts = familyQian;

export const mockWeather = {
  city: "北京·朝阳区",
  temp: 28,
  condition: "晴转多云",
  emoji: "⛅",
  humidity: 45,
  wind: "东南风3级",
  uvIndex: "中等",
  suggestion: "适合户外活动，记得防晒"
};

export const mockHoroscope = {
  sign: "双子座",
  emoji: "♊",
  luckyScore: 88,
  luckyColor: "橙色",
  luckyNumber: 6,
  todayFortune: "今天双子座的社交运势爆棚，适合带家人出门探索新地方。遇到选择困难时，相信直觉，第一感觉往往是对的。",
  emotionGuide: "今天的你充满活力，把这份能量传递给家人吧。一次说走就走的下午，可能成为孩子记忆里最美好的童年片段。"
};

export const mockLocation = {
  city: "北京",
  district: "朝阳区",
  street: "三里屯附近",
  lat: 39.9334,
  lng: 116.4551,
  isSimulated: true
};

// 热门玩法（冷启动首页展示）
export const hotActivities = [
  {
    id: "hot-1",
    title: "亲子周末游",
    desc: "带娃探索城市乐园",
    emoji: "🎠",
    color: "#FF6200",
    tags: ["儿童友好", "5小时", "¥200起"],
    sampleInput: "今天下午想带老婆孩子出去玩几小时，别离家太远"
  },
  {
    id: "hot-2",
    title: "朋友聚会嗨玩",
    desc: "4人吃喝玩一条龙",
    emoji: "🎭",
    color: "#7C3AED",
    tags: ["社交", "6小时", "¥150/人"],
    sampleInput: "周末和4个朋友（2男2女）下午出去，吃喝玩一条龙"
  },
  {
    id: "hot-3",
    title: "情侣浪漫约会",
    desc: "精致约会路线推荐",
    emoji: "💑",
    color: "#BE185D",
    tags: ["浪漫", "5小时", "¥400/2人"],
    sampleInput: "和女朋友下午约会，想要浪漫一点"
  },
  {
    id: "hot-4",
    title: "一个人的治愈",
    desc: "独处放空，找回自己",
    emoji: "🌿",
    color: "#059669",
    tags: ["独处", "4小时", "¥100起"],
    sampleInput: "最近压力大，想出去走走，一个人"
  }
];

// ============================================================
// 面试官剧本控制台 · wenLiuLiuEngine 状态机
// 严格对应文档 V6 第二章代码规范
// ============================================================

export interface SkuOption {
  skuId: string;
  name: string;
  price: number;
}

// 时间轴节点：标准景点 | MEMO绿色清单 | AIRDROP紫色空投
export interface ScriptTimelineNode {
  id: string | number;
  type?: "MEMO" | "AIRDROP" | "NORMAL";
  time: string;
  name?: string;
  desc?: string;
  // MEMO字段
  title?: string;
  bgColor?: string;
  borderColor?: string;
  content?: string;
  items?: string[];
  // AIRDROP字段
  merchant?: string;
  tips?: string;
  options?: SkuOption[];
  estimatedDelivery?: string;
  deliveryAddress?: string;
  // 防御塔注入字段
  highlightTag?: string;
  queueStatus?: string;
}

export interface EngineEnvironment {
  userLocation: string;
  spatialStatus: "UNKNOWN" | "AT_HOME" | "AWAY_ON_THE_GO";
  weatherCondition: string;
  rainProbability: number;
  tempDropWarning: boolean;
}

export interface EngineState {
  currentScenario: "INITIAL" | "AT_HOME_SCENARIO" | "AWAY_ON_THE_GO_SCENARIO";
  isScanningTower: boolean;
  basePlanPrice: number;
  selectedSkus: Record<string, boolean>;
  environment: EngineEnvironment;
  reflectionLogs: string[];
  timelineData: ScriptTimelineNode[];
}

/** 剧本① 数据：周六上午·宅家规划 */
export function getAtHomeScenarioData(): EngineState {
  return {
    currentScenario: "AT_HOME_SCENARIO",
    isScanningTower: false,
    basePlanPrice: 120.0,
    selectedSkus: {},
    environment: {
      userLocation: "小明家 (当前读取GPS显示在家)",
      spatialStatus: "AT_HOME",
      weatherCondition: "局部多云 (傍晚有突变降温大雨预警)",
      rainProbability: 0.85,
      tempDropWarning: true
    },
    reflectionLogs: [
      "【系统日志】: 当前检测到用户身处住宅区，触发 AT_HOME 克制工具模式，保持零商业打扰。"
    ],
    timelineData: [
      {
        id: "context_memo_card",
        type: "MEMO",
        title: "💡 [问溜溜贴心守卫 - 出门自备清单]",
        time: "现在 (出门前准备)",
        bgColor: "#E8F5E9",
        borderColor: "#2E7D32",
        content: "监测到傍晚 17:30 目的地有气温骤降及强降雨预警，且同行有 5 岁宝宝。由于您当前【在家】，溜溜强烈建议您出门前在家里带上以下日常物品，省钱又安心：",
        items: ["🏠 家里的防风小薄毯", "🌂 门后那把长柄雨伞", "🍼 宝宝日常用的保温杯与温水"]
      },
      {
        id: 1,
        type: "NORMAL",
        time: "14:00",
        name: "绿野仙踪儿童主题乐园",
        desc: "周六带娃首选亲子户外打卡地"
      },
      {
        id: 2,
        type: "NORMAL",
        time: "17:30",
        name: "美团黑珍珠臻选·家庭减脂私房菜餐厅",
        desc: "晚餐卡位，享受惬意周末"
      }
    ]
  };
}

/** 剧本② 数据：在途突发·暴雨骤降（1.2秒延迟后注入） */
export function getAwayScenarioData(): EngineState {
  return {
    currentScenario: "AWAY_ON_THE_GO_SCENARIO",
    isScanningTower: false, // 延迟后关闭
    basePlanPrice: 120.0,
    selectedSkus: {},
    environment: {
      userLocation: "朝阳大悦城附近在途 (GPS判断离家5.2公里)",
      spatialStatus: "AWAY_ON_THE_GO",
      weatherCondition: "乌云密布 (突发暴雨降温物理冲突)",
      rainProbability: 0.95,
      tempDropWarning: true
    },
    reflectionLogs: [
      "【安全防御塔拦截】: 行程交付前拦截成功。正在派出时间、体验、环境三路专家高频拷打原始方案...",
      "【J人时间专家】: 傍晚17:30目的地处于商圈极值就餐高峰。已提前触发T8履约API，在线自动虚拟排队卡位取号（前方12桌），精准对齐预计到店时间。",
      "【P人体验专家】: 深度调用美团NLP历史差评数据库。检测到本次同行有5岁宝宝，已为您自动在乐园节点高亮并置顶「含恒温母婴室与儿童托管」的完美避坑亮点标签。",
      "【环境感知专家】: 物理风险熔断！18:00目的地暴雨概率95%，强制执行「上下文原子平替」，将露天夜市无缝置换为「赛博室内光影艺术展」，开销骤降90%。"
    ],
    timelineData: [
      {
        id: 1,
        type: "NORMAL",
        time: "14:00",
        name: "绿野仙踪儿童主题乐园",
        desc: "周六带娃首选亲子户外打卡地",
        highlightTag: "✨ 溜溜独家过滤：馆内含恒温母婴室与儿童低卡专门餐区，放松无负担"
      },
      {
        id: "context_airdrop_card",
        type: "AIRDROP",
        title: "📦 [智能联动 - 美团闪购跨时空物资空投(弹性选购版)]",
        time: "17:30 (行程中弹性配送)",
        bgColor: "#F3E5F5",
        borderColor: "#7B1FA2",
        merchant: "美团闪购 - 母婴便利连锁朝阳店（由于您已出门在外，无法回家拿取）",
        tips: "已为您匹配附近闪购商户，所需薄毯雨具可空投送往下一站餐厅前台代收。您可在此勾选需要哪些物资，对比性价比后自主决策：",
        options: [
          { skuId: "sku_01", name: "【经济划算款】双面加绒便携保暖小薄毯", price: 19.9 },
          { skuId: "sku_02", name: "【雨具应急款】成人/儿童便携连体加厚雨衣组件", price: 9.9 }
        ],
        estimatedDelivery: "17:30 准时送达",
        deliveryAddress: "下一站：家庭减脂私房菜餐厅前台 代收并保温"
      },
      {
        id: 2,
        type: "NORMAL",
        time: "17:30",
        name: "美团黑珍珠臻选·家庭减脂私房菜餐厅",
        desc: "晚餐卡位，享受惬意周末",
        queueStatus: "已通过美团高级智能排队通道自动取号（前方等待12桌，免现场排队）"
      },
      {
        id: 3,
        type: "NORMAL",
        time: "19:00",
        name: "赛博室内光影艺术展 (美团黑珍珠推荐室内打卡地)",
        desc: "【防御塔熔断替换】替代原定露天夜市方案。室内恒温、视觉震撼，完美避开18:00暴雨点。"
      }
    ]
  };
}
