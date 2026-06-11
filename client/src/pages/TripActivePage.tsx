// ============================================================
// 出行中状态页 · 手动触发 · 行程进度 + 智能情绪化提醒
// ============================================================
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { mockPlans } from "@/lib/mockData";
import { toast } from "sonner";

const SMART_REMINDERS = [
  "不担心，慢慢来，今天是属于你的时间 ☀️",
  "又超时啦？你想做P人还是J人呀 😄",
  "小小超时没关系，生活就是要随性一点",
  "下一站还在等你，不过不急，享受当下",
];

export default function TripActivePage() {
  const [, navigate] = useLocation();
  const planId = sessionStorage.getItem("selected_plan") || "plan-a";
  const plan = mockPlans.find(p => p.id === planId) || mockPlans[0];

  const [currentSlot, setCurrentSlot] = useState(0);
  const [started, setStarted] = useState(false);
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [reminderText, setReminderText] = useState<string | null>(null);
  const [isFirstUser] = useState(() => !localStorage.getItem("wll_visited"));
  const [elapsedMin, setElapsedMin] = useState(0);
  const [showAiChat, setShowAiChat] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{role: "user"|"ai", text: string}[]>([]);

  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      setElapsedMin(prev => {
        const next = prev + 1;
        // 模拟超时提醒
        if (next === 5) {
          if (isFirstUser) {
            setReminderText(`下一站建议${plan.slots[currentSlot]?.duration || "30分钟"}后出发，是否需要调整后续安排？`);
          } else {
            const idx = Math.floor(Math.random() * SMART_REMINDERS.length);
            setReminderText(SMART_REMINDERS[idx]);
          }
        }
        return next;
      });
    }, 8000); // 演示用8秒=1分钟
    return () => clearInterval(timer);
  }, [started, currentSlot, isFirstUser, plan.slots]);

  const handleNextSlot = () => {
    if (currentSlot < plan.slots.length - 1) {
      setCurrentSlot(prev => prev + 1);
      setReminderText(null);
      setElapsedMin(0);
      toast.success(`✅ 已到达 ${plan.slots[currentSlot + 1]?.activity || "下一站"}`, { duration: 2000 });
    } else {
      toast.success("🎉 今日行程圆满完成！", { duration: 3000 });
      navigate("/");
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    // 模拟AI回复
    setTimeout(() => {
      let reply = "好的，我已记录下来。下次规划时会避开这类情况 😊";
      if (userMsg.includes("太吵") || userMsg.includes("吵")) {
        reply = "明白了，这里有点吵。已记录「环境嘈杂」，下次会优先推荐安静的场所 🤫";
      } else if (userMsg.includes("排队") || userMsg.includes("等")) {
        reply = "排队确实让人烦躁。已记录「排队较长」，下次会提前查实时排队情况并优先推荐可预约的地方 ⏰";
      } else if (userMsg.includes("贵") || userMsg.includes("价格")) {
        reply = "价格超预期了吗？已记录你的消费偏好，下次会更精准地匹配预算范围 💰";
      } else if (userMsg.includes("换") || userMsg.includes("不想去")) {
        reply = "没问题！我来帮你找附近的替代方案，稍等一下... 🔍";
      }
      setChatMessages(prev => [...prev, { role: "ai", text: reply }]);
    }, 800);
  };

  const slot = plan.slots[currentSlot];
  const progress = ((currentSlot) / plan.slots.length) * 100;

  if (!started) {
    return (
      <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
        <div className="hero-gradient px-5 pt-12 pb-8">
          <button onClick={() => navigate(-1 as never)} className="text-white/80 text-xl mb-4 block">←</button>
          <div className="text-center">
            <div className="text-5xl mb-3">🗺</div>
            <h1 className="text-white text-2xl font-black mb-2">{plan.title}</h1>
            <p className="text-white/80 text-sm">{plan.totalDuration} · {plan.slots.length}个节点 · ¥{plan.totalBudget}</p>
          </div>
        </div>
        <div className="px-4 py-6 flex flex-col gap-4">
          {/* 行程预览 */}
          <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
            <p className="text-xs font-semibold mb-3" style={{color: "var(--text-muted)"}}>今日行程</p>
            <div className="flex flex-col gap-3">
              {plan.slots.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg"
                    style={{background: plan.themeColor + "18"}}>{s.emoji}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold" style={{color: "var(--text-primary)"}}>{s.activity}</div>
                    <div className="text-xs" style={{color: "var(--text-muted)"}}>{s.time} · {s.duration}</div>
                  </div>
                  <div className="text-xs font-bold" style={{color: "var(--orange)"}}>¥{s.price}</div>
                </div>
              ))}
            </div>
          </div>
          <button
            className="btn-primary text-lg py-4"
            onClick={() => {
              setStarted(true);
              localStorage.setItem("wll_visited", "true");
              toast.success("出发！今天一定很棒 🚀", { duration: 2000 });
            }}
          >
            🚀 出发！开始今日行程
          </button>
          <button
            className="text-center text-sm py-2"
            style={{color: "var(--text-muted)"}}
            onClick={() => navigate(-1 as never)}
          >
            再想想，返回修改
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部进度 */}
      <div className="hero-gradient px-5 pt-12 pb-5">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-white text-lg font-black">出行中</h1>
          <span className="text-white/70 text-sm">{currentSlot + 1}/{plan.slots.length}</span>
        </div>
        {/* 进度条 */}
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500"
            style={{width: `${progress}%`, background: "white"}} />
        </div>
        <div className="flex justify-between mt-1">
          {plan.slots.map((s, i) => (
            <div key={i} className="text-xs" style={{color: i <= currentSlot ? "white" : "rgba(255,255,255,0.4)"}}>
              {s.emoji}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* 智能情绪化提醒 */}
        {reminderText && (
          <div className="bg-white rounded-2xl p-4 flex gap-3 items-start" style={{boxShadow: "var(--shadow-card)"}}>
            <span className="text-2xl flex-shrink-0">🤖</span>
            <div className="flex-1">
              <p className="text-sm" style={{color: "var(--text-primary)"}}>{reminderText}</p>
              <div className="flex gap-2 mt-2">
                <button
                  className="text-xs px-3 py-1.5 rounded-lg font-semibold"
                  style={{background: "var(--orange-pale)", color: "var(--orange)"}}
                  onClick={() => { setReminderText(null); handleNextSlot(); }}
                >
                  调整后续
                </button>
                <button
                  className="text-xs px-3 py-1.5 rounded-lg"
                  style={{background: "var(--muted)", color: "var(--text-muted)"}}
                  onClick={() => setReminderText(null)}
                >
                  没事，继续
                </button>
              </div>
            </div>
            <button className="text-gray-400 text-sm flex-shrink-0" onClick={() => setReminderText(null)}>✕</button>
          </div>
        )}

        {/* 当前节点 */}
        <div className="bg-white rounded-2xl overflow-hidden" style={{boxShadow: "var(--shadow-card)"}}>
          <div className="p-4" style={{background: `linear-gradient(135deg, ${plan.themeColor}10, ${plan.themeColor}20)`}}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{slot.emoji}</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{color: plan.themeColor}}>当前节点</div>
                <div className="text-lg font-black" style={{color: "var(--text-primary)"}}>{slot.activity}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs mb-3">
              <span style={{color: "var(--text-muted)"}}>{slot.time}</span>
              <span style={{color: "var(--text-muted)"}}>·</span>
              <span style={{color: "var(--text-muted)"}}>约{slot.duration}</span>
              <span style={{color: "var(--text-muted)"}}>·</span>
              <span style={{color: "var(--orange)"}}>¥{slot.price}</span>
            </div>
            {/* 商家信息 */}
            <div className="rounded-xl p-3 bg-white/60">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.merchant.name}</span>
                {slot.merchant.meituanTags.map((t, j) => (
                  <span key={j} className="text-xs px-1.5 py-0.5 rounded font-semibold"
                    style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)", color: "white"}}>
                    🏅 {t.label}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span style={{color: "var(--orange)"}}>⭐ {slot.merchant.rating}</span>
                <span style={{color: "var(--text-muted)"}}>📍 {slot.merchant.distanceKm}km</span>
                <span style={{color: "var(--text-muted)"}}>🕐 {slot.merchant.openHours}</span>
              </div>
            </div>
          </div>
          <div className="px-4 py-3 flex gap-3">
            <button
              className="flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all"
              style={{borderColor: "var(--border)", color: "var(--text-muted)"}}
              onClick={() => setShowChangeModal(true)}
            >
              🔄 临时换地方
            </button>
            <button
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all active:scale-97"
              style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)"}}
              onClick={handleNextSlot}
            >
              ✅ 完成，下一站
            </button>
          </div>
        </div>

        {/* 后续节点预览 */}
        {currentSlot < plan.slots.length - 1 && (
          <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
            <p className="text-xs font-semibold mb-2" style={{color: "var(--text-muted)"}}>后续安排</p>
            <div className="flex flex-col gap-2">
              {plan.slots.slice(currentSlot + 1).map((s, i) => (
                <div key={i} className="flex items-center gap-2 opacity-60">
                  <span className="text-base">{s.emoji}</span>
                  <span className="text-sm" style={{color: "var(--text-secondary)"}}>{s.activity}</span>
                  <span className="text-xs ml-auto" style={{color: "var(--text-muted)"}}>{s.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI对话入口 */}
        <button
          className="w-full rounded-2xl p-4 flex items-center gap-3 bg-white transition-all active:scale-97"
          style={{boxShadow: "var(--shadow-card)"}}
          onClick={() => setShowAiChat(true)}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{background: "var(--orange-pale)"}}>🤖</div>
          <div className="flex-1 text-left">
            <div className="text-sm font-bold" style={{color: "var(--text-primary)"}}>告诉溜溜你的感受</div>
            <div className="text-xs" style={{color: "var(--text-muted)"}}>太吵/太贵/排队长？说出来，我来记录</div>
          </div>
          <span style={{color: "var(--text-muted)"}}>→</span>
        </button>
      </div>

      {/* AI对话浮层 */}
      {showAiChat && (
        <div className="fixed inset-0 z-50 flex flex-col" style={{background: "rgba(0,0,0,0.5)"}}>
          <div className="flex-1" onClick={() => setShowAiChat(false)} />
          <div className="bg-white rounded-t-3xl p-5" style={{maxHeight: "70vh"}}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black" style={{color: "var(--text-primary)"}}>和溜溜说说</h3>
              <button className="text-gray-400" onClick={() => setShowAiChat(false)}>✕</button>
            </div>
            <div className="flex flex-col gap-3 mb-4 overflow-y-auto" style={{maxHeight: "40vh"}}>
              {chatMessages.length === 0 && (
                <div className="text-center py-4">
                  <div className="text-3xl mb-2">🤖</div>
                  <p className="text-sm" style={{color: "var(--text-muted)"}}>遇到什么问题了吗？告诉我，我来记录和分析</p>
                  <div className="flex flex-wrap gap-2 justify-center mt-3">
                    {["太吵了", "排队太长", "价格有点贵", "想换个地方"].map(q => (
                      <button key={q} className="text-xs px-3 py-1.5 rounded-full"
                        style={{background: "var(--orange-pale)", color: "var(--orange)"}}
                        onClick={() => { setChatInput(q); }}>
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[80%] rounded-2xl px-4 py-2.5 text-sm"
                    style={{
                      background: m.role === "user" ? "var(--orange)" : "var(--orange-pale)",
                      color: m.role === "user" ? "white" : "var(--text-primary)"
                    }}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="flex-1 text-sm border rounded-xl px-3 py-2.5 outline-none"
                style={{borderColor: "var(--orange)", background: "var(--orange-pale)"}}
                placeholder="说说你的感受..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSendChat()}
              />
              <button
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{background: "var(--orange)"}}
                onClick={handleSendChat}
              >
                发送
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 临时变更浮层 */}
      {showChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: "rgba(0,0,0,0.5)"}}>
          <div className="bg-white rounded-3xl p-6 mx-4 w-full max-w-sm">
            <h3 className="text-lg font-black mb-2" style={{color: "var(--text-primary)"}}>临时换地方</h3>
            <p className="text-sm mb-4" style={{color: "var(--text-secondary)"}}>
              遇到什么情况了？溜溜来帮你找替代方案
            </p>
            <div className="flex flex-col gap-2 mb-4">
              {["下雨了，换室内", "太热了，找空调", "孩子累了，找休息区", "想换个餐厅"].map(reason => (
                <button key={reason}
                  className="text-left px-4 py-3 rounded-xl text-sm transition-all"
                  style={{background: "var(--orange-pale)", color: "var(--orange)"}}
                  onClick={() => {
                    setShowChangeModal(false);
                    toast.success("正在为你寻找替代方案... 🔍", { duration: 2000 });
                  }}>
                  {reason}
                </button>
              ))}
            </div>
            <button className="w-full py-2 text-sm" style={{color: "var(--text-muted)"}}
              onClick={() => setShowChangeModal(false)}>
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
