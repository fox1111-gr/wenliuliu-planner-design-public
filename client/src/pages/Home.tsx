// ============================================================
// 首页 · 天气+星座+情绪引导+输入框
// 三种状态：首次登录 / 首次使用 / 回访用户
// 情绪感知：检测情绪词，触发治愈系路径
// 设计：温暖生活橙，手机端优先
// ============================================================
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { mockWeather, mockHoroscope, mockLocation, hotActivities } from "@/lib/mockData";

type UserState = "first_login" | "first_use" | "returning";

const SCENARIOS = [
  { icon: "👨‍👩‍👦", text: "今天下午想带老婆孩子出去玩几小时，别离家太远", type: "family" },
  { icon: "👫", text: "周末和4个朋友（2男2女）下午出去，吃喝玩一条龙", type: "friends" },
  { icon: "🧍", text: "最近压力大，想一个人出去走走，心情不好", type: "solo_emotional" },
  { icon: "💑", text: "和女朋友约会，想找个有格调的地方，预算300左右", type: "couple" },
];

// 情绪词检测
const EMOTION_KEYWORDS = ["心情不好", "压力大", "烦", "累", "难受", "焦虑", "郁闷", "低落", "想哭", "崩溃", "emo", "丧"];

function detectEmotion(text: string): boolean {
  return EMOTION_KEYWORDS.some(kw => text.includes(kw));
}

export default function Home() {
  const [, navigate] = useLocation();
  const [userState, setUserState] = useState<UserState>("first_login");
  const [input, setInput] = useState("");
  const [showPJModal, setShowPJModal] = useState(false);
  const [pjChoice, setPjChoice] = useState<"J" | "P" | null>(null);
  const [greeting, setGreeting] = useState("");
  const [isEmotional, setIsEmotional] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);
  const [showFloatMenu, setShowFloatMenu] = useState(false);
  const [floatSpaceMode, setFloatSpaceMode] = useState<"home" | "out">("home");
  const [showHoroscopeModal, setShowHoroscopeModal] = useState(false);
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [apiKey, setApiKey] = useState(sessionStorage.getItem("api_key") || "");
  const [apiProvider, setApiProvider] = useState<"qwen" | "deepseek" | "custom">(
    (sessionStorage.getItem("api_provider") as "qwen" | "deepseek" | "custom") || "qwen"
  );
  const [apiSaved, setApiSaved] = useState(!!sessionStorage.getItem("api_key"));

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("早上好");
    else if (hour < 18) setGreeting("下午好");
    else setGreeting("晚上好");

    const visited = sessionStorage.getItem("visited");
    if (!visited) {
      setUserState("first_login");
    } else if (!sessionStorage.getItem("pj_set")) {
      setUserState("first_use");
    } else {
      setUserState("returning");
    }

    // 返回修改时恢复输入状态（零Token消耗）
    const savedInput = sessionStorage.getItem("user_input");
    if (savedInput) {
      setInput(savedInput);
      setIsEmotional(detectEmotion(savedInput));
    }

    // 方案页悬浮球点击开发者入口跳回首页时，自动弹出开发者弹窗
    if (sessionStorage.getItem("open_dev_modal") === "1") {
      sessionStorage.removeItem("open_dev_modal");
      setTimeout(() => setShowDevModal(true), 300);
    }
  }, []);

  const handleInputChange = (v: string) => {
    setInput(v);
    setIsEmotional(detectEmotion(v));
  };

  // 根据输入内容智能推断场景类型
  const inferScenarioType = (text: string): string => {
    if (/孩子|宝宝|幼幼|亲子|小朋友|带娃|娘娘/.test(text)) return "family";
    if (/朋友|同学|同事|一起|多人|聚会|派对/.test(text)) return "friends";
    if (/女朋友|男朋友|约会|浪漫|两个人|情侣|老公|老婆/.test(text)) return "couple";
    if (isEmotional || /一个人|独自|独处|平静|放空/.test(text)) return "solo_emotional";
    return "family";
  };

  const handleStart = () => {
    if (!input.trim()) return;
    sessionStorage.setItem("visited", "1");
    sessionStorage.setItem("user_input", input);
    sessionStorage.setItem("is_emotional", isEmotional ? "1" : "0");
    // 如果用户没有点击场景模板，则根据输入内容智能推断
    if (!sessionStorage.getItem("scenario_type")) {
      sessionStorage.setItem("scenario_type", inferScenarioType(input));
    }
    if (!pjChoice) {
      setShowPJModal(true);
    } else {
      navigate("/generating");
    }
  };

  const handlePJChoice = (choice: "J" | "P") => {
    setPjChoice(choice);
    sessionStorage.setItem("pj_type", choice);
    sessionStorage.setItem("pj_set", "1");
    setShowPJModal(false);
    navigate("/generating");
  };

  const handleScenario = (text: string, type: string) => {
    setInput(text);
    setIsEmotional(detectEmotion(text));
    // 选择场景模板时立即写入，并清除旧的输入缓存
    sessionStorage.setItem("scenario_type", type);
    sessionStorage.removeItem("user_input"); // 防止返回时恢复旧输入
  };

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      sessionStorage.setItem("api_key", apiKey.trim());
      sessionStorage.setItem("api_provider", apiProvider);
      setApiSaved(true);
    }
    setShowDevModal(false);
  };

  const handleClearApiKey = () => {
    sessionStorage.removeItem("api_key");
    sessionStorage.removeItem("api_provider");
    setApiKey("");
    setApiSaved(false);
  };

  return (
    <div className="phone-container">
      {/* 顶部Hero：天气+星座 */}
      <div className={`px-5 pt-12 pb-8 relative overflow-hidden ${isEmotional ? 'emotional-gradient' : 'hero-gradient'}`}>
        {/* 装饰圆 */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10 bg-white" style={{transform: "translate(30%, -30%)"}} />
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10 bg-white" style={{transform: "translate(-30%, 30%)"}} />

        {/* 状态栏 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-black text-white">溜</div>
            <span className="text-white/80 text-sm font-semibold">问溜溜</span>
          </div>
          <div className="flex items-center gap-2">
            {/* 定位显示 */}
            <div className="flex items-center gap-1 bg-white/15 rounded-full px-2 py-1">
              <span className="text-xs">📍</span>
              <span className="text-white/80 text-xs">{mockLocation.district}</span>
              <span className="text-white/40 text-xs">（模拟）</span>
            </div>

          </div>
        </div>

        {/* 情绪感知提示 */}
        {isEmotional && (
          <div className="mb-3 bg-white/20 rounded-2xl px-4 py-3 fade-in-up">
            <p className="text-white text-sm font-semibold">💜 感知到你今天有点累</p>
            <p className="text-white/80 text-xs mt-0.5">问溜溜已为你切换「治愈系方案」模式，去找回好心情吧</p>
          </div>
        )}

        {/* 问候语 */}
        <div className="mb-4">
          {userState === "first_login" && !isEmotional && (
            <div className="fade-in-up">
              <p className="text-white/70 text-sm mb-1">初次见面 👋</p>
              <h1 className="text-white text-2xl font-black leading-tight">
                {greeting}，欢迎来到问溜溜
              </h1>
              <p className="text-white/80 text-sm mt-2">无论你是J人还是P人，都能满足你</p>
            </div>
          )}
          {userState === "first_use" && !isEmotional && (
            <div className="fade-in-up">
              <p className="text-white/70 text-sm mb-1">今天是个好日子 ✨</p>
              <h1 className="text-white text-2xl font-black leading-tight">
                {greeting}，说说你想去哪？
              </h1>
              <p className="text-white/80 text-sm mt-2">一句话，问溜溜帮你搞定今天的行程</p>
            </div>
          )}
          {userState === "returning" && !isEmotional && (
            <div className="fade-in-up">
              <p className="text-white/70 text-sm mb-1">欢迎回来 🔮</p>
              <h1 className="text-white text-2xl font-black leading-tight">
                {greeting}，又来探索了？
              </h1>
              <p className="text-white/80 text-sm mt-2">上次你去了三里屯，今天换个地方？</p>
            </div>
          )}
          {isEmotional && (
            <div className="fade-in-up">
              <p className="text-white/70 text-sm mb-1">别担心 💜</p>
              <h1 className="text-white text-2xl font-black leading-tight">
                {greeting}，让我来治愈你
              </h1>
              <p className="text-white/80 text-sm mt-2">问溜溜已为你准备了专属治愈系方案</p>
            </div>
          )}
        </div>

        {/* 星座+天气卡片 */}
        <div className="flex gap-3">
          <button className="flex-1 bg-white/15 backdrop-blur-sm rounded-2xl p-3 text-left active:scale-95 transition-transform" onClick={() => setShowHoroscopeModal(true)}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{mockHoroscope.emoji}</span>
              <span className="text-white text-xs font-semibold">{mockHoroscope.sign}</span>
              <span className="text-white/50 text-xs ml-auto">▸</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className={`w-2 h-2 rounded-full ${i <= Math.round(mockHoroscope.luckyScore/20) ? 'bg-yellow-300' : 'bg-white/30'}`} />
                ))}
              </div>
              <span className="text-white/70 text-xs ml-1">运势{mockHoroscope.luckyScore}分</span>
            </div>
            <p className="text-white/80 text-xs mt-1 leading-relaxed line-clamp-2">{mockHoroscope.emotionGuide}</p>
          </button>
          <button className="flex-1 bg-white/15 backdrop-blur-sm rounded-2xl p-3 text-left active:scale-95 transition-transform" onClick={() => setShowWeatherModal(true)}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{mockWeather.emoji}</span>
              <span className="text-white text-xs font-semibold">{mockWeather.condition}</span>
              <span className="text-white/50 text-xs ml-auto">▸</span>
            </div>
            <p className="text-white text-xl font-bold">{mockWeather.temp}°C</p>
            <p className="text-white/70 text-xs mt-1">{mockWeather.suggestion}</p>
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="px-4 py-5">
        {/* 输入框 */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-4" style={{boxShadow: "var(--shadow-card)"}}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold" style={{color: "var(--text-muted)"}}>告诉问溜溜你的需求</p>
            {isEmotional && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background: "#EDE7F6", color: "#7B1FA2"}}>
                💜 治愈模式
              </span>
            )}
          </div>
          <textarea
            className="w-full text-sm resize-none outline-none leading-relaxed"
            style={{color: "var(--text-primary)", minHeight: 72}}
            placeholder="今天下午想带老婆孩子出去玩几小时，别离家太远，帮我安排一下..."
            value={input}
            onChange={e => handleInputChange(e.target.value)}
            rows={3}
          />
          <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{borderColor: "var(--border)"}}>
            <div className="flex items-center gap-2">
              {pjChoice && (
                <span className={pjChoice === "J" ? "tag-j" : "tag-p"}>
                  {pjChoice === "J" ? "🗂 J人严谨模式" : "🎲 P人随性模式"}
                </span>
              )}
              {!pjChoice && (
                <span className="text-xs" style={{color: "var(--text-muted)"}}>模式将在下一步选择</span>
              )}
            </div>
            <button
              className="btn-primary"
              style={{
                width: "auto",
                padding: "10px 20px",
                fontSize: 14,
                background: isEmotional ? "linear-gradient(135deg, #7B1FA2, #9C27B0)" : undefined
              }}
              onClick={handleStart}
              disabled={!input.trim()}
            >
              {isEmotional ? "💜 治愈出发" : "问溜溜出发 →"}
            </button>
          </div>
        </div>

        {/* 场景模板 */}
        <div className="mb-4">
          <p className="text-xs font-semibold mb-2" style={{color: "var(--text-muted)"}}>快速选择场景</p>
          <div className="flex flex-col gap-2">
            {SCENARIOS.map((s, i) => (
              <button
                key={i}
                className="text-left bg-white rounded-xl px-4 py-3 text-sm transition-all active:scale-98"
                style={{
                  color: "var(--text-primary)",
                  boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                  border: input === s.text ? "1.5px solid var(--orange)" : "1.5px solid transparent"
                }}
                onClick={() => handleScenario(s.text, s.type)}
              >
                <span className="mr-2">{s.icon}</span>
                {s.text}
                {s.type === "solo_emotional" && (
                  <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full" style={{background: "#EDE7F6", color: "#7B1FA2"}}>治愈</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 首次登录：今日热门玩法 */}
        {(userState === "first_login" || userState === "first_use") && (
          <div className="mb-4">
            <p className="text-xs font-semibold mb-2" style={{color: "var(--text-muted)"}}>🔥 今日热门玩法</p>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{scrollbarWidth: "none"}}>
              {hotActivities.map((act, i) => (
                <div key={i} className="flex-shrink-0 w-32 bg-white rounded-2xl overflow-hidden" style={{boxShadow: "var(--shadow-card)"}}>
                  <div className="h-20 flex items-center justify-center text-4xl" style={{background: act.color + "22"}}>
                    {act.emoji}
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-bold" style={{color: "var(--text-primary)"}}>{act.title}</p>
                    <p className="text-xs" style={{color: "var(--text-muted)"}}>{act.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 回访用户：历史记录 */}
        {userState === "returning" && (
          <div className="bg-white rounded-2xl p-4 mb-4" style={{boxShadow: "var(--shadow-card)"}}>
            <p className="text-xs font-semibold mb-3" style={{color: "var(--text-muted)"}}>上次标记的地方</p>
            <div className="flex gap-2 flex-wrap">
              {["三里屯太古里 ❤️", "朝阳公园 ❤️", "798艺术区 🔖"].map((tag, i) => (
                <span key={i} className="text-xs px-3 py-1.5 rounded-full" style={{background: "var(--orange-pale)", color: "var(--orange)"}}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 底部提示 */}
        <p className="text-center text-xs" style={{color: "var(--text-muted)"}}>
          🔮 问溜溜已为你实时查询周边商户库存与排队情况
        </p>
      </div>

      {/* P/J选择弹窗 */}
      {showPJModal && (
        <div className="fixed inset-0 z-50 flex items-end" style={{background: "rgba(0,0,0,0.5)"}}>
          <div className="w-full max-w-[480px] mx-auto bg-white rounded-t-3xl p-6 pb-10 fade-in-up">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="text-xl font-black text-center mb-2" style={{color: "var(--text-primary)"}}>
              你今天想要哪种感觉？
            </h2>
            <p className="text-sm text-center mb-6" style={{color: "var(--text-muted)"}}>
              问溜溜会根据你的选择调整方案呈现方式
            </p>
            <div className="flex gap-3">
              <button
                className="flex-1 rounded-2xl p-4 text-left transition-all active:scale-97"
                style={{background: "var(--blue-j-pale)", border: "2px solid var(--blue-j)"}}
                onClick={() => handlePJChoice("J")}
              >
                <div className="text-2xl mb-2">🗂</div>
                <div className="font-bold text-base mb-1" style={{color: "var(--blue-j)"}}>J人严谨模式</div>
                <div className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>
                  甘特图时间轴<br/>优缺点对比<br/>精准数据呈现
                </div>
              </button>
              <button
                className="flex-1 rounded-2xl p-4 text-left transition-all active:scale-97"
                style={{background: "var(--orange-pale)", border: "2px solid var(--orange)"}}
                onClick={() => handlePJChoice("P")}
              >
                <div className="text-2xl mb-2">🎲</div>
                <div className="font-bold text-base mb-1" style={{color: "var(--orange)"}}>P人随性模式</div>
                <div className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>
                  氛围感图片<br/>情绪标签<br/>摇签桶助攻
                </div>
              </button>
            </div>
            <button
              className="w-full mt-4 text-sm py-3 rounded-xl"
              style={{color: "var(--text-muted)", background: "var(--muted)"}}
              onClick={() => { setPjChoice("P"); setShowPJModal(false); navigate("/generating"); }}
            >
              随便，帮我决定
            </button>
          </div>
        </div>
      )}

      {/* 星座详情弹窗 */}
      {showHoroscopeModal && (
        <div className="fixed inset-0 z-50 flex items-end" style={{background: "rgba(0,0,0,0.5)"}} onClick={() => setShowHoroscopeModal(false)}>
          <div className="w-full max-w-[480px] mx-auto bg-white rounded-t-3xl p-6 pb-10 fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{mockHoroscope.emoji}</span>
              <div>
                <h2 className="text-xl font-black" style={{color: "var(--text-primary)"}}>{mockHoroscope.sign}</h2>
                <p className="text-xs" style={{color: "var(--text-muted)"}}>模拟数据 · 真实产品接入星座API</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-1">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className={`w-4 h-4 rounded-full ${i <= Math.round(mockHoroscope.luckyScore/20) ? 'bg-yellow-400' : 'bg-gray-200'}`} />
                ))}
              </div>
              <span className="text-sm font-bold" style={{color: "var(--orange)"}}>今日运势 {mockHoroscope.luckyScore}分</span>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4 mb-4">
              <p className="text-sm leading-relaxed" style={{color: "var(--text-primary)"}}>{mockHoroscope.emotionGuide}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-xs" style={{color: "var(--text-muted)"}}>幸运色</p>
                <p className="text-sm font-bold mt-1" style={{color: "var(--text-primary)"}}>{mockHoroscope.luckyColor}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-xs" style={{color: "var(--text-muted)"}}>幸运数字</p>
                <p className="text-sm font-bold mt-1" style={{color: "var(--text-primary)"}}>{mockHoroscope.luckyNumber}</p>
              </div>
            </div>
            <div className="bg-purple-50 rounded-2xl p-4">
              <p className="text-xs font-semibold mb-1" style={{color: "#7B1FA2"}}>🔮 今日出行建议</p>
              <p className="text-sm" style={{color: "var(--text-primary)"}}>{mockHoroscope.todayFortune}</p>
            </div>
          </div>
        </div>
      )}

      {/* 天气详情弹窗 */}
      {showWeatherModal && (
        <div className="fixed inset-0 z-50 flex items-end" style={{background: "rgba(0,0,0,0.5)"}} onClick={() => setShowWeatherModal(false)}>
          <div className="w-full max-w-[480px] mx-auto bg-white rounded-t-3xl p-6 pb-10 fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{mockWeather.emoji}</span>
              <div>
                <h2 className="text-xl font-black" style={{color: "var(--text-primary)"}}>{mockWeather.temp}°C · {mockWeather.condition}</h2>
                <p className="text-xs" style={{color: "var(--text-muted)"}}>模拟数据 · 真实产品接入实时天气API</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <p className="text-xs" style={{color: "var(--text-muted)"}}>湿度</p>
                <p className="text-sm font-bold mt-1" style={{color: "var(--text-primary)"}}>{mockWeather.humidity}%</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <p className="text-xs" style={{color: "var(--text-muted)"}}>风力</p>
                <p className="text-sm font-bold mt-1" style={{color: "var(--text-primary)"}}>{mockWeather.wind}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <p className="text-xs" style={{color: "var(--text-muted)"}}>紫外线</p>
                <p className="text-sm font-bold mt-1" style={{color: "var(--text-primary)"}}>{mockWeather.uvIndex}</p>
              </div>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4">
              <p className="text-xs font-semibold mb-1" style={{color: "var(--orange)"}}>☀️ 出行建议</p>
              <p className="text-sm" style={{color: "var(--text-primary)"}}>{mockWeather.suggestion}</p>
            </div>
          </div>
        </div>
      )}

      {/* ===== 悬浮球（右下角）===== */}
      <div className="fixed bottom-6 right-4 z-50 flex flex-col items-end gap-2">
        {/* 展开菜单 */}
        {showFloatMenu && (
          <div className="flex flex-col items-end gap-2 fade-in-up">
            {/* 开发者入口 */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "#1E1E1E", color: "#A5D6A7", boxShadow: "0 4px 16px rgba(0,0,0,0.3)"}}
              onClick={() => { setShowFloatMenu(false); setShowDevModal(true); }}
            >
              <span>⚙️</span>
              <span>开发者入口</span>
              {apiSaved && <span className="w-1.5 h-1.5 rounded-full bg-green-400" />}
            </button>

            {/* 分隔线 */}
            <div className="w-32 h-px" style={{background: "rgba(255,255,255,0.2)"}} />

            {/* 剧本②：暴雨骤降 */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "linear-gradient(135deg, #7B1FA2, #9C27B0)", color: "white", boxShadow: "0 4px 16px rgba(123,31,162,0.4)"}}
              onClick={() => {
                setFloatSpaceMode("out");
                sessionStorage.setItem("space_mode", "out");
                sessionStorage.setItem("active_script", "2");
                setShowFloatMenu(false);
                // 已有方案直接跳转，没有则存好剧本标记等用户点出发后自动触发
                if (sessionStorage.getItem("plans_generated")) navigate("/plans");
                else { toast.success("🌧 剧本②已预设，点击「问溥溥出发」后自动激活", { duration: 2500 }); }
              }}
            >
              <span>🌧</span>
              <span>剧本②：暴雨骤降</span>
            </button>

            {/* 剧本①：宅家规划 */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "linear-gradient(135deg, #2E7D32, #43A047)", color: "white", boxShadow: "0 4px 16px rgba(46,125,50,0.4)"}}
              onClick={() => {
                setFloatSpaceMode("home");
                sessionStorage.setItem("space_mode", "home");
                sessionStorage.setItem("active_script", "1");
                setShowFloatMenu(false);
                if (sessionStorage.getItem("plans_generated")) navigate("/plans");
                else { toast.success("🏠 剧本①已预设，点击「问溥溥出发」后自动激活", { duration: 2500 }); }
              }}
            >
              <span>🏠</span>
              <span>剧本①：宅家规划</span>
            </button>

            {/* 定位切换 */}
            <div className="flex gap-2">
              <button
                className="flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
                style={{
                  background: floatSpaceMode === "home" ? "#E8F5E9" : "rgba(255,255,255,0.9)",
                  color: floatSpaceMode === "home" ? "#2E7D32" : "#666",
                  border: floatSpaceMode === "home" ? "2px solid #2E7D32" : "2px solid #ddd"
                }}
                onClick={() => { setFloatSpaceMode("home"); sessionStorage.setItem("space_mode", "home"); }}
              >
                <span>🏠</span>
                <span>在家</span>
              </button>
              <button
                className="flex items-center gap-1 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
                style={{
                  background: floatSpaceMode === "out" ? "#F3E5F5" : "rgba(255,255,255,0.9)",
                  color: floatSpaceMode === "out" ? "#7B1FA2" : "#666",
                  border: floatSpaceMode === "out" ? "2px solid #7B1FA2" : "2px solid #ddd"
                }}
                onClick={() => { setFloatSpaceMode("out"); sessionStorage.setItem("space_mode", "out"); }}
              >
                <span>🎒</span>
                <span>在外</span>
              </button>
            </div>

            {/* 当前定位状态标签 */}
            <div className="px-3 py-1.5 rounded-full text-xs" style={{background: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.8)"}}>
              📍 当前定位：{floatSpaceMode === "home" ? "在家" : "在外"}
            </div>
          </div>
        )}

        {/* 悬浮球主按鈕 */}
        <button
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95"
          style={{
            background: showFloatMenu
              ? "linear-gradient(135deg, #333, #555)"
              : "linear-gradient(135deg, #FF6200, #FF8C42)",
            boxShadow: "0 6px 24px rgba(255,98,0,0.5)",
            transform: showFloatMenu ? "rotate(45deg)" : "rotate(0deg)",
            transition: "all 0.25s cubic-bezier(0.23,1,0.32,1)"
          }}
          onClick={() => setShowFloatMenu(v => !v)}
        >
          <span className="text-white text-2xl" style={{transition: "none"}}>
            {showFloatMenu ? "✕" : "🧧"}
          </span>
        </button>
      </div>

      {/* 开发者入口弹窗 */}
      {showDevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: "rgba(0,0,0,0.5)"}}>
          <div className="w-[340px] bg-white rounded-3xl p-6 mx-4 fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black" style={{color: "var(--text-primary)"}}>⚙️ 开发者入口</h2>
              <button className="text-gray-400 text-xl" onClick={() => setShowDevModal(false)}>✕</button>
            </div>

            {/* 说明 */}
            <div className="rounded-xl p-3 mb-4" style={{background: "var(--orange-pale)"}}>
              <p className="text-xs font-semibold mb-1" style={{color: "var(--orange)"}}>📍 当前演示说明</p>
              <p className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>
                当前使用<strong>模拟定位</strong>（{mockLocation.city} {mockLocation.district}）。真实产品会在首次使用时请求定位权限，并根据实时位置动态计算搜索半径（1-10km）。
              </p>
            </div>

            {/* API Key 填写 */}
            <div className="mb-4">
              <p className="text-xs font-semibold mb-2" style={{color: "var(--text-muted)"}}>接入大模型 API（解锁真实推理）</p>

              {/* 模型选择 */}
              <div className="flex gap-2 mb-3">
                {(["qwen", "deepseek", "custom"] as const).map(p => (
                  <button
                    key={p}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
                    style={{
                      background: apiProvider === p ? "var(--orange)" : "var(--orange-pale)",
                      color: apiProvider === p ? "white" : "var(--text-muted)"
                    }}
                    onClick={() => setApiProvider(p)}
                  >
                    {p === "qwen" ? "通义千问" : p === "deepseek" ? "DeepSeek" : "自定义"}
                  </button>
                ))}
              </div>

              <input
                className="w-full text-sm border rounded-xl px-3 py-2.5 outline-none"
                style={{borderColor: "var(--border)", color: "var(--text-primary)"}}
                placeholder="粘贴你的 API Key..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                type="password"
              />
              <p className="text-xs mt-1" style={{color: "var(--text-muted)"}}>
                填写后将使用真实大模型解析意图、生成方案文案
              </p>
            </div>

            {apiSaved && (
              <div className="flex items-center gap-2 mb-3 p-2 rounded-xl" style={{background: "#E8F5E9"}}>
                <span className="text-green-600 text-xs">✓ 已接入 {apiProvider === "qwen" ? "通义千问" : apiProvider === "deepseek" ? "DeepSeek" : "自定义模型"}</span>
                <button className="text-xs text-red-400 ml-auto" onClick={handleClearApiKey}>清除</button>
              </div>
            )}

            <div className="flex gap-3">
              <button
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white"
                style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)"}}
                onClick={handleSaveApiKey}
              >
                保存并解锁
              </button>
              <button
                className="flex-1 py-3 rounded-xl text-sm"
                style={{background: "var(--muted)", color: "var(--text-muted)"}}
                onClick={() => setShowDevModal(false)}
              >
                继续演示模式
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
