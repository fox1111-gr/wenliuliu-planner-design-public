// ============================================================
// 方案确认页 · 一键下单 + 履约状态
// AI对话框：增量意图识别 + 原子替换（不重新生成全部方案）
// 返回修改：SessionStorage保持表单状态，零Token消耗
// ============================================================
import { useState, useRef, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { getScenarioData, type TimeSlot } from "@/lib/mockData";
import { toast } from "sonner";

// 意图标签定义
type IntentTag = "too_noisy" | "too_expensive" | "too_crowded" | "change_location" | "too_far" | "bad_rating" | "unknown";

interface IntentResult {
  tag: IntentTag;
  targetSlotIndex: number; // -1 表示全局
  confidence: number;
}

// 意图识别函数（纯前端，零Token消耗）
function recognizeIntent(text: string, slots: TimeSlot[]): IntentResult {
  const t = text.toLowerCase();
  if (/太吵|嘈杂|噪音|吵闹|闹/.test(t)) {
    const idx = slots.findIndex(s => /餐|吃|饭|食|火锅|烤|咖啡/.test(s.activity));
    return { tag: "too_noisy", targetSlotIndex: idx >= 0 ? idx : 0, confidence: 0.92 };
  }
  if (/太贵|贵了|预算|省钱|便宜/.test(t)) {
    const maxPriceIdx = slots.reduce((maxIdx, s, i) => s.price > slots[maxIdx].price ? i : maxIdx, 0);
    return { tag: "too_expensive", targetSlotIndex: maxPriceIdx, confidence: 0.89 };
  }
  if (/排队|等太久|人太多|人流|拥挤/.test(t)) {
    const idx = slots.findIndex(s => /乐园|公园|景区|博物馆/.test(s.activity));
    return { tag: "too_crowded", targetSlotIndex: idx >= 0 ? idx : 0, confidence: 0.87 };
  }
  if (/换个地方|换地点|太远|位置|地点/.test(t)) {
    return { tag: "change_location", targetSlotIndex: -1, confidence: 0.85 };
  }
  if (/太远|远了|近一点|附近/.test(t)) {
    const idx = slots.findIndex(s => s.merchant.distanceKm > 3);
    return { tag: "too_far", targetSlotIndex: idx >= 0 ? idx : 0, confidence: 0.83 };
  }
  if (/评分|口碑|差评|不好吃|踩雷/.test(t)) {
    const minRatingIdx = slots.reduce((minIdx, s, i) => s.merchant.rating < slots[minIdx].merchant.rating ? i : minIdx, 0);
    return { tag: "bad_rating", targetSlotIndex: minRatingIdx, confidence: 0.80 };
  }
  return { tag: "unknown", targetSlotIndex: -1, confidence: 0 };
}

// 原子替换：只修改对应节点，其他节点不变
function atomicReplace(slot: TimeSlot, intent: IntentTag): TimeSlot {
  switch (intent) {
    case "too_noisy":
      return { ...slot, merchant: { ...slot.merchant, name: "静谧花园餐厅", rating: 4.9, reviewTags: ["安静私密", "环境优雅", "适合聊天", "隔音良好"], meituanTags: [{ label: "安静餐厅TOP1", type: "list" as const }] }, tip: "💜 已替换为安静评分最高的同类餐厅，噪音评分 < 40dB" };
    case "too_expensive":
      return { ...slot, price: Math.round(slot.price * 0.65), merchant: { ...slot.merchant, name: slot.merchant.name + "（平价替代）", pricePerPerson: Math.round(slot.merchant.pricePerPerson * 0.65), meituanTags: [{ label: "性价比之王", type: "list" as const }], reviewTags: ["价格实惠", "量大管饱", "性价比高"] }, tip: "💰 已替换为预算内最优选，节省 ¥" + Math.round(slot.price * 0.35) };
    case "too_crowded":
      return { ...slot, time: "16:30", merchant: { ...slot.merchant, reviewTags: ["人少", "排队短", "体验好"], meituanTags: [{ label: "错峰游览推荐", type: "review" as const }] }, tip: "⏰ 已调整为错峰时段（16:30），预计排队 < 5分钟" };
    case "change_location":
    case "too_far":
      return { ...slot, address: slot.address.split("·")[0] + "·附近（已优化）", merchant: { ...slot.merchant, distanceKm: 1.5, name: slot.merchant.name + "（近距离版）" }, transport: "步行/骑行", transportTime: "步行10分钟", tip: "📍 已替换为1.5km内的同类场所，步行可达" };
    case "bad_rating":
      return { ...slot, merchant: { ...slot.merchant, name: slot.merchant.name + "（高口碑替代）", rating: 4.8, reviewCount: slot.merchant.reviewCount + 500, reviewTags: ["口碑极好", "回头客多", "品质稳定"], meituanTags: [{ label: "口碑之选", type: "list" as const }] }, tip: "⭐ 已替换为同类评分最高商户（4.8分）" };
    default:
      return slot;
  }
}

function generateAIReply(intent: IntentResult, slot: TimeSlot | null, newSlot: TimeSlot | null): string {
  if (intent.tag === "unknown") return "收到你的反馈！你可以更具体地告诉我：「太吵了」「太贵了」「排队太久」「换个近一点的」等，我会直接帮你替换对应节点 ⚡";
  const slotName = slot ? `「${slot.activity}·${slot.merchant.name}」` : "对应节点";
  const newName = newSlot ? `「${newSlot.merchant.name}」` : "替代方案";
  const replies: Record<IntentTag, string> = {
    too_noisy: `✅ 已完成原子替换！\n\n${slotName} → ${newName}\n\n新商户安静评分极高，评价标签：安静私密、环境优雅。已更新到你的行程中，无需重新生成整个方案。`,
    too_expensive: `✅ 已完成原子替换！\n\n${slotName} → ${newName}\n\n价格下调约35%，同等品质的平价替代。已更新到你的行程中。`,
    too_crowded: `✅ 已完成原子替换！\n\n${slotName} 时间调整为错峰时段（16:30）\n\n预计排队 < 5分钟，体验更好。已更新到你的行程中。`,
    change_location: `✅ 已完成原子替换！\n\n${slotName} → 距你更近的同类场所\n\n步行可达，无需打车。已更新到你的行程中。`,
    too_far: `✅ 已完成原子替换！\n\n${slotName} → 1.5km内的近距离替代\n\n步行10分钟可达。已更新到你的行程中。`,
    bad_rating: `✅ 已完成原子替换！\n\n${slotName} → ${newName}\n\n评分4.8分，口碑极好。已更新到你的行程中。`,
    unknown: "",
  };
  return replies[intent.tag] || "已处理你的反馈。";
}

const ORDER_STEPS = [
  { icon: "🎫", text: "锁定门票预约..." },
  { icon: "🍜", text: "获取餐厅虚拟排队号..." },
  { icon: "🚲", text: "预约骑行/活动套餐..." },
  { icon: "✅", text: "所有订单已确认，等待支付" },
];

export default function PlanDetailPage() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const planId = params.id || sessionStorage.getItem("selected_plan") || "";

  const { plans } = getScenarioData();
  const basePlan = plans.find(p => p.id === planId) || plans[0];

  const [planSlots, setPlanSlots] = useState<TimeSlot[]>(() => basePlan?.slots || []);
  const [replacedSlots, setReplacedSlots] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (basePlan) {
      setPlanSlots(basePlan.slots);
      setReplacedSlots(new Set());
    }
  }, [planId]);

  const [ordering, setOrdering] = useState(false);
  const [orderStep, setOrderStep] = useState(-1);
  const [orderDone, setOrderDone] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{role: "user"|"ai", text: string}[]>([
    { role: "ai", text: "方案已确认！如果有任何不满意的地方，直接告诉我（如「太吵了」「太贵了」「排队太久」），我会直接替换对应节点，无需重新生成整个方案 ⚡" }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleOrder = () => {
    setOrdering(true);
    let step = 0;
    const interval = setInterval(() => {
      setOrderStep(step);
      step++;
      if (step >= ORDER_STEPS.length) {
        clearInterval(interval);
        setTimeout(() => { setOrderDone(true); toast.success("🎉 所有预约已完成！", { duration: 3000 }); }, 800);
      }
    }, 800);
  };

  const handleChatSend = () => {
    if (!chatInput.trim() || isProcessing) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    setIsProcessing(true);
    const intent = recognizeIntent(userMsg, planSlots);
    setTimeout(() => {
      if (intent.tag !== "unknown" && intent.targetSlotIndex >= 0) {
        const targetSlot = planSlots[intent.targetSlotIndex];
        const newSlot = atomicReplace(targetSlot, intent.tag);
        setPlanSlots(prev => { const updated = [...prev]; updated[intent.targetSlotIndex] = newSlot; return updated; });
        setReplacedSlots(prev => new Set(Array.from(prev).concat(intent.targetSlotIndex)));
        setChatMessages(prev => [...prev, { role: "ai", text: generateAIReply(intent, targetSlot, newSlot) }]);
        toast.success("⚡ 节点已原子替换！", { duration: 2000 });
      } else {
        setChatMessages(prev => [...prev, { role: "ai", text: generateAIReply(intent, null, null) }]);
      }
      setIsProcessing(false);
    }, 800);
  };

  if (!basePlan) return null;

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      <div className="hero-gradient px-5 pt-10 pb-5">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate("/plans")} className="text-white/80 text-xl">←</button>
          <div>
            <h1 className="text-white text-xl font-black">{basePlan.coverEmoji} {basePlan.title}</h1>
            <p className="text-white/70 text-sm">{basePlan.subtitle}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1 bg-white/15 rounded-xl p-3 text-center">
            <div className="text-white text-xl font-black">¥{basePlan.totalBudget}</div>
            <div className="text-white/60 text-xs">预计总费用</div>
          </div>
          <div className="flex-1 bg-white/15 rounded-xl p-3 text-center">
            <div className="text-white text-xl font-black">{basePlan.totalDuration}</div>
            <div className="text-white/60 text-xs">行程时长</div>
          </div>
          <div className="flex-1 bg-white/15 rounded-xl p-3 text-center">
            <div className="text-white text-xl font-black">{planSlots.length}站</div>
            <div className="text-white/60 text-xs">行程节点</div>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {planSlots.map((slot, i) => (
          <div key={i} className="plan-card p-4" style={{ border: replacedSlots.has(i) ? "2px solid #43A047" : undefined, position: "relative" }}>
            {replacedSlots.has(i) && (
              <div className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full font-bold" style={{background: "#E8F5E9", color: "#2E7D32"}}>⚡ 已替换</div>
            )}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{background: basePlan.themeColor + "15"}}>{slot.emoji}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.activity}</span>
                  <span className="text-sm font-bold" style={{color: "var(--orange)"}}>¥{slot.price}</span>
                </div>
                <div className="text-xs mt-0.5" style={{color: "var(--text-muted)"}}>{slot.time} · {slot.duration}</div>
                <div className="text-xs mt-0.5 font-semibold" style={{color: "var(--text-secondary)"}}>{slot.merchant.name}</div>
                <div className="text-xs mt-0.5" style={{color: "var(--text-muted)"}}>{slot.address}</div>
              </div>
            </div>
            {slot.tip && (
              <div className="mt-2 rounded-lg p-2 text-xs" style={{background: "var(--orange-pale)", color: "var(--orange)"}}>💡 {slot.tip}</div>
            )}
          </div>
        ))}

        {!orderDone ? (
          <div className="plan-card p-4">
            <h3 className="text-base font-black mb-3" style={{color: "var(--text-primary)"}}>一键聚合下单</h3>
            {ordering ? (
              <div className="flex flex-col gap-3">
                {ORDER_STEPS.map((step, i) => (
                  <div key={i} className={`flex items-center gap-3 transition-all ${i <= orderStep ? 'opacity-100' : 'opacity-30'}`}>
                    <span className="text-xl">{step.icon}</span>
                    <span className="flex-1 text-sm" style={{color: "var(--text-primary)"}}>{step.text}</span>
                    {i < orderStep && <span className="text-green-500">✓</span>}
                    {i === orderStep && <div className="w-4 h-4 border-2 rounded-full animate-spin" style={{borderColor: "var(--orange)", borderTopColor: "transparent"}} />}
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <p className="text-sm mb-4" style={{color: "var(--text-secondary)"}}>问溜溜将并行完成：锁票预约 + 餐厅排队取号 + 配送安排</p>
                <button className="btn-primary" onClick={handleOrder}>🚀 一键下单，总计 ¥{basePlan.totalBudget}</button>
              </div>
            )}
          </div>
        ) : (
          <div className="plan-card p-4 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <h3 className="text-lg font-black mb-1" style={{color: "var(--text-primary)"}}>全部预约完成！</h3>
            <p className="text-sm mb-4" style={{color: "var(--text-secondary)"}}>{planSlots[0]?.time || "下午"}出发，{planSlots[0]?.activity || "第一站"}见！</p>
            <div className="flex flex-col gap-2 w-full">
              <button className="btn-primary" onClick={() => navigate("/share")}>📸 生成分享图片</button>
              <button className="w-full py-3 rounded-xl text-sm font-bold border-2 transition-all active:scale-97" style={{borderColor: "var(--orange)", color: "var(--orange)", background: "var(--orange-pale)"}} onClick={() => { sessionStorage.setItem("selected_plan", basePlan.id); navigate("/collabo"); }}>👥 发给朋友确认，让大家一起投票</button>
              <button className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all active:scale-97" style={{background: "linear-gradient(135deg, #43A047, #66BB6A)"}} onClick={() => { sessionStorage.setItem("selected_plan", basePlan.id); navigate("/trip"); }}>🚀 出发！开始今日行程</button>
            </div>
            <p className="text-xs mt-1" style={{color: "var(--text-muted)"}}>可发给家人/朋友确认行程</p>
          </div>
        )}

        <div className="rounded-2xl p-4 flex items-center gap-3 cursor-pointer transition-all active:scale-97" style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)"}} onClick={() => navigate("/subscribe")}>
          <span className="text-2xl">👑</span>
          <div className="flex-1">
            <div className="text-white text-sm font-black">解锁会员功能</div>
            <div className="text-white/80 text-xs">无限次数生成 · 摇签桶专属签文 · 美团打车优惠</div>
          </div>
          <span className="text-white text-sm">→</span>
        </div>

        {/* AI对话框：增量原子替换 */}
        <div className="plan-card p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-bold" style={{color: "var(--text-primary)"}}>💬 对方案有意见？</h3>
              <p className="text-xs mt-0.5" style={{color: "var(--text-muted)"}}>直接替换节点，不重新生成全部方案 ⚡</p>
            </div>
            <button className="text-xs px-3 py-1 rounded-full" style={{background: "var(--orange-pale)", color: "var(--orange)"}} onClick={() => setShowChat(!showChat)}>
              {showChat ? "收起" : "告诉问溜溜"}
            </button>
          </div>
          {showChat && (
            <div>
              <div className="flex gap-2 flex-wrap mb-3">
                {[{label:"太吵了",emoji:"🔇"},{label:"太贵了",emoji:"💰"},{label:"排队太久",emoji:"⏰"},{label:"换个近一点的",emoji:"📍"}].map((q,i) => (
                  <button key={i} className="text-xs px-2.5 py-1.5 rounded-full transition-all active:scale-95" style={{background:"var(--orange-pale)",color:"var(--orange)",border:"1px solid rgba(255,98,0,0.2)"}} onClick={() => setChatInput(q.label)}>
                    {q.emoji} {q.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 mb-3 max-h-52 overflow-y-auto">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line" style={{background: msg.role === "user" ? "var(--orange)" : "var(--orange-pale)", color: msg.role === "user" ? "white" : "var(--text-primary)"}}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-3 py-2 text-sm" style={{background:"var(--orange-pale)"}}>
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{background:"var(--orange)",animationDelay:"0ms"}} />
                        <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{background:"var(--orange)",animationDelay:"150ms"}} />
                        <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{background:"var(--orange)",animationDelay:"300ms"}} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div className="flex gap-2">
                <input className="flex-1 text-sm border rounded-xl px-3 py-2 outline-none" style={{borderColor:"var(--border)"}} placeholder="太吵了 / 太贵了 / 排队太久..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChatSend()} />
                <button className="px-3 py-2 rounded-xl text-sm font-bold text-white transition-all active:scale-95" style={{background: isProcessing ? "#ccc" : "var(--orange)"}} onClick={handleChatSend} disabled={isProcessing}>发送</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
