// ============================================================
// 方案列表页 · J/P双模式 + 标记笔记 + 摇签桶
// 创意二（空间路由）：在家🏠绿色清单 / 在外🎒紫色物资空投
// 创意三（反思防御塔）：顶部展示3轮专家反思日志
// ============================================================
import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { getScenarioData, injectSupplyNode, getAtHomeScenarioData, getAwayScenarioData, type Plan, type QianText, type TimelineNode, type SupplyNode, type TimeSlot, type EngineState, type ScriptTimelineNode } from "@/lib/mockData";
import { toast } from "sonner";

type Mode = "J" | "P";
type SpaceMode = "home" | "out"; // 创意二：空间路由

interface Note {
  planId: string;
  text: string;
  timestamp: string;
}

interface ReflectionLog {
  round: number;
  expert: string;
  icon: string;
  content: string;
  action?: string;
}

// 出门自备清单（在家模式）
const HOME_CHECKLIST = [
  { item: "充电宝", emoji: "🔋", done: false },
  { item: "身份证/学生证", emoji: "🪪", done: false },
  { item: "防晒霜", emoji: "🧴", done: false },
  { item: "雨伞（备用）", emoji: "☂️", done: false },
  { item: "现金/手机支付", emoji: "💳", done: false },
];

// 物资空投卡片（在外模式）
const OUT_SUPPLIES = [
  { name: "便携雨衣", price: 12, platform: "美团闪购", emoji: "🧥", selected: false },
  { name: "防晒喷雾", price: 18, platform: "美团闪购", emoji: "🧴", selected: false },
  { name: "能量棒 × 3", price: 9, platform: "美团外卖", emoji: "🍫", selected: false },
  { name: "矿泉水 × 2", price: 6, platform: "美团外卖", emoji: "💧", selected: false },
];

export default function PlansPage() {
  const [, navigate] = useLocation();
  const savedMode = (sessionStorage.getItem("pj_type") as Mode) || "P";
  const [mode, setMode] = useState<Mode>(savedMode);
  // 创意二：从 sessionStorage 读取定位状态（由首页悬浮球写入）
  const [spaceMode, setSpaceMode] = useState<SpaceMode>(
    (sessionStorage.getItem("space_mode") as SpaceMode) || "home"
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteInput, setNoteInput] = useState("");
  const [noteTargetId, setNoteTargetId] = useState<string | null>(null);
  const [showQian, setShowQian] = useState(false);
  const [qianResult, setQianResult] = useState<QianText | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [switchCount, setSwitchCount] = useState(0);
  const [showReflection, setShowReflection] = useState(true); // 防御塔日志展示
  const [reflectionAutoCollapsed, setReflectionAutoCollapsed] = useState(false); // 是否已自动收起过
  const [reflectionCollapsing, setReflectionCollapsing] = useState(false); // 正在播放退出动画
  // 空投物资勾选状态（对应文档"一键勾选、合并打包结算"）
  const [airdropChecked, setAirdropChecked] = useState<Record<string, boolean>>({});
  const [showFloatMenu, setShowFloatMenu] = useState(false);
  const [floatSpaceMode, setFloatSpaceMode] = useState<SpaceMode>(
    (sessionStorage.getItem("space_mode") as SpaceMode) || "home"
  );
  const qianContainerRef = useRef<HTMLDivElement>(null);

  // ===== 面试官剧本控制台状态机（V6文档）=====
  const [engineState, setEngineState] = useState<EngineState | null>(null);
  const [isScanningTower, setIsScanningTower] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [terminalTypingIdx, setTerminalTypingIdx] = useState(0); // 当前打字机进度
  const terminalRef = useRef<HTMLDivElement>(null);

  // 动态场景数据（核心Bug修复）
  const { plans, qianTexts } = getScenarioData();

  // 读取防御塔优化后的slots（由GeneratingPage写入sessionStorage）
  const getOptimizedSlots = (plan: Plan, planIndex: number) => {
    if (planIndex === 0) {
      try {
        const saved = sessionStorage.getItem("optimized_slots_plan0");
        if (saved) return JSON.parse(saved);
      } catch { /* fallback */ }
    }
    return plan.slots;
  };

  // 读取空间路由参数
  const userTagsRaw = sessionStorage.getItem("user_tags") || "5岁孩子,减脂老婆";
  const userTags = userTagsRaw.split(",");
  const tempDropWarning = true; // 对应文档 session_state.current_weather.temp_drop_warning = True

  // 将 spaceMode 映射为文档中的 UserSpatialStatus
  const spatialStatus = spaceMode === "home" ? "AT_HOME" as const : "AWAY_ON_THE_GO" as const;

  // 读取防御塔反思日志
  const reflectionLogs: ReflectionLog[] = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("reflection_logs") || "[]");
    } catch { return []; }
  })();

  const handleLike = (planId: string) => {
    if (!likedIds.includes(planId)) {
      setLikedIds(prev => [...prev, planId]);
      toast.success("已加入备选 ❤️", { duration: 1500 });
    } else {
      setLikedIds(prev => prev.filter(id => id !== planId));
    }
  };

  const handleAddNote = (planId: string) => {
    if (!noteInput.trim()) return;
    const newNote: Note = {
      planId,
      text: noteInput.trim(),
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    };
    setNotes(prev => [...prev, newNote]);
    setNoteInput("");
    setNoteTargetId(null);
    if (!likedIds.includes(planId)) {
      setLikedIds(prev => [...prev, planId]);
    }
    toast.success("亮点已标记，方案加入备选 ✨", { duration: 2000 });
  };

  // 防御塔日志：进入页面后展示4秒，先播放退出动画(0.5s)，再真正隐藏
  useEffect(() => {
    if (reflectionLogs.length > 0 && !reflectionAutoCollapsed) {
      const collapseTimer = setTimeout(() => {
        setReflectionCollapsing(true); // 开始播放退出动画
        const hideTimer = setTimeout(() => {
          setShowReflection(false);
          setReflectionCollapsing(false);
          setReflectionAutoCollapsed(true);
        }, 500); // 与 reflectionFadeOut 动画时长一致
        return () => clearTimeout(hideTimer);
      }, 4000);
      return () => clearTimeout(collapseTimer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 监听首页悬浮球写入的 active_script，自动触发对应剧本
  useEffect(() => {
    const script = sessionStorage.getItem("active_script");
    const newSpaceMode = (sessionStorage.getItem("space_mode") as SpaceMode) || "home";
    setSpaceMode(newSpaceMode);
    if (script === "1") {
      sessionStorage.removeItem("active_script"); // 消耗后清除
      setTimeout(triggerAtHome, 300);
    } else if (script === "2") {
      sessionStorage.removeItem("active_script");
      setTimeout(triggerAwayOnTheGo, 300);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== 剧本①：周六宅家规划 =====
  const triggerAtHome = () => {
    const data = getAtHomeScenarioData();
    setEngineState(data);
    setIsScanningTower(false);
    setTerminalLogs([]);
    setTerminalTypingIdx(0);
    // 逐条打入终端日志
    data.reflectionLogs.forEach((log, i) => {
      setTimeout(() => {
        setTerminalLogs(prev => [...prev, log]);
        setTerminalTypingIdx(i + 1);
        if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }, i * 600);
    });
  };

  // ===== 剧本②：在途突发·暴雨骤降 =====
  const triggerAwayOnTheGo = () => {
    setIsScanningTower(true);
    setTerminalLogs(["【安全防御塔拦截】: 行程交付前拦截成功。正在派出时间、体验、环境三路专家高频拷打原始方案..."]);
    setTerminalTypingIdx(1);
    setEngineState(null); // 先清空，扫描中
    setTimeout(() => {
      const data = getAwayScenarioData();
      setEngineState(data);
      setIsScanningTower(false);
      // 逐条打入3专家日志（跳过第0条，已显示）
      data.reflectionLogs.slice(1).forEach((log, i) => {
        setTimeout(() => {
          setTerminalLogs(prev => [...prev, log]);
          setTerminalTypingIdx(prev => prev + 1);
          if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }, i * 800);
      });
    }, 1200); // 文档原代码：1.2秒高科技感阻尼延迟
  };

  // SKU勾选切换（文档 toggleSku）
  const toggleSku = (skuId: string) => {
    setEngineState(prev => {
      if (!prev) return prev;
      return { ...prev, selectedSkus: { ...prev.selectedSkus, [skuId]: !prev.selectedSkus[skuId] } };
    });
  };

  const handleModeSwitch = (newMode: Mode) => {
    setMode(newMode);
    sessionStorage.setItem("pj_type", newMode);
    setSwitchCount(prev => {
      const next = prev + 1;
      if (next >= 3 && !showQian) {
        setTimeout(() => setShowQian(true), 500);
      }
      return next;
    });
  };

  const handleShakeQian = () => {
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
      const idx = Math.floor(Math.random() * qianTexts.length);
      setQianResult(qianTexts[idx]);
    }, 700);
  };

  const handleQianConfirm = () => {
    if (qianResult) {
      sessionStorage.setItem("selected_plan", qianResult.planId);
      navigate("/plan/" + qianResult.planId);
    }
  };

  const handleConfirm = (planId: string) => {
    sessionStorage.setItem("selected_plan", planId);
    navigate("/plan/" + planId);
  };

  const getPlanNotes = (planId: string) => notes.filter(n => n.planId === planId);

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部栏 */}
      <div className="sticky top-0 z-30 bg-white border-b" style={{borderColor: "var(--border)"}}>
        <div className="px-4 pt-10 pb-3">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => navigate("/")} className="text-xl p-1">←</button>
            <div className="text-center">
              <h1 className="text-base font-black" style={{color: "var(--text-primary)"}}>问溜溜为你推荐</h1>
              <p className="text-xs" style={{color: "var(--text-muted)"}}>3套完整方案，选一个出发</p>
            </div>
            <div className="w-8" />
          </div>

          {/* J/P 模式切换 */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-2">
            <button
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: mode === "J" ? "var(--blue-j)" : "transparent",
                color: mode === "J" ? "white" : "var(--text-muted)"
              }}
              onClick={() => handleModeSwitch("J")}
            >
              🗂 P人严谨模式
            </button>
            <button
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: mode === "P" ? "var(--orange)" : "transparent",
                color: mode === "P" ? "white" : "var(--text-muted)"
              }}
              onClick={() => handleModeSwitch("P")}
            >
              🎲 J人随性模式
            </button>
          </div>

        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">

        {/* ===== 防御塔反思日志（创意三）===== */}
        {reflectionLogs.length > 0 && showReflection && (
          <div
            className={`rounded-2xl overflow-hidden ${reflectionCollapsing ? 'reflection-fade-out' : ''}`}
            style={{
              border: "1.5px solid rgba(99,102,241,0.2)",
              background: "white",
              boxShadow: "var(--shadow-card)",
              animation: reflectionCollapsing ? undefined : "reflectionFadeIn 0.4s cubic-bezier(0.23,1,0.32,1)"
            }}
          >
            <div className="px-4 pt-3 pb-2 flex items-center justify-between"
              style={{background: "linear-gradient(135deg, #EDE7F6, #F3E5F5)"}}>
              <div className="flex items-center gap-2">
                <span className="text-base">🛡</span>
                <span className="text-sm font-black" style={{color: "#4C1D95"}}>安全防御塔 · 专家反思日志</span>
              </div>
              {/* 自动收起倍数器 */}
              <span className="text-xs" style={{color: "#9C27B0", opacity: 0.7}}>自动收起中...</span>
            </div>
            <div className="px-4 py-3 flex flex-col gap-3">
              {reflectionLogs.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm"
                    style={{background: "rgba(124,58,237,0.1)"}}>
                    {log.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold" style={{color: "#4C1D95"}}>第{log.round}轮 · {log.expert}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>{log.content}</p>
                    {log.action && (
                      <div className="mt-1 text-xs font-semibold" style={{color: "#43A047"}}>{log.action}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 已收起的日志提示 */}
        {reflectionLogs.length > 0 && !showReflection && (
          <button
            className="w-full py-2 rounded-xl text-xs text-center transition-all"
            style={{background: "rgba(124,58,237,0.08)", color: "#7C3AED", border: "1px dashed rgba(124,58,237,0.3)"}}
            onClick={() => setShowReflection(true)}
          >
            🛡 展开安全防御塔反思日志（{reflectionLogs.length}轮）
          </button>
        )}

        {/* 方案列表：每张卡片的时间轴通过 injectSupplyNode 注入 is_memo/is_airdrop 节点 */}
        {plans.map((plan, idx) => {
          // 对应文档前端接入位置：ResultList.jsx 遍历 render_timeline_data
          const optimizedSlots = getOptimizedSlots(plan, idx);
          const timelineNodes = injectSupplyNode(optimizedSlots, spatialStatus, userTags, tempDropWarning);
          return (
            <PlanCard
              key={plan.id}
              plan={plan}
              mode={mode}
              spaceMode={spaceMode}
              timelineNodes={timelineNodes}
              airdropChecked={airdropChecked}
              onAirdropCheck={(itemKey) => setAirdropChecked(prev => ({...prev, [itemKey]: !prev[itemKey]}))}
              isExpanded={expandedId === plan.id}
              isLiked={likedIds.includes(plan.id)}
              notes={getPlanNotes(plan.id)}
              noteInput={noteTargetId === plan.id ? noteInput : ""}
              showNoteInput={noteTargetId === plan.id}
              index={idx}
              onToggle={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
              onLike={() => handleLike(plan.id)}
              onNoteChange={setNoteInput}
              onNoteSubmit={() => handleAddNote(plan.id)}
              onNoteOpen={() => setNoteTargetId(plan.id)}
              onNoteClose={() => setNoteTargetId(null)}
              onConfirm={() => handleConfirm(plan.id)}
            />
          );
        })}

        {/* P人摇签桶入口 */}
        {mode === "P" && (
          <button
            className="w-full rounded-2xl p-4 text-center transition-all active:scale-97"
            style={{
              background: "linear-gradient(135deg, #2D1B00, #5C3A00)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
            }}
            onClick={() => setShowQian(true)}
          >
            <div className="text-2xl mb-1">🏮</div>
            <div className="text-white font-bold text-base">遇事不决问溜溜</div>
            <div className="text-yellow-300/80 text-xs mt-1">摇一签，让命运替你决定</div>
          </button>
        )}

        {/* 已选方案汇总 */}
        {likedIds.length > 0 && (
          <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
            <p className="text-sm font-semibold mb-2" style={{color: "var(--text-primary)"}}>
              ❤️ 你的备选方案 ({likedIds.length})
            </p>
            <div className="flex flex-col gap-2">
              {likedIds.map(id => {
                const plan = plans.find(p => p.id === id)!;
                if (!plan) return null;
                const planNotes = getPlanNotes(id);
                return (
                  <div key={id} className="rounded-xl p-3" style={{background: "var(--orange-pale)"}}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold" style={{color: "var(--orange)"}}>{plan.coverEmoji} {plan.title}</span>
                      <button
                        className="text-xs px-3 py-1 rounded-lg font-bold text-white"
                        style={{background: "var(--orange)"}}
                        onClick={() => handleConfirm(id)}
                      >
                        就选这个
                      </button>
                    </div>
                    {planNotes.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1">
                        {planNotes.map((n, i) => (
                          <div key={i} className="highlight-tag text-xs">
                            📌 {n.text}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 摇签桶浮层 */}
      {showQian && (
        <div className="fixed inset-0 z-50 flex items-center justify-center qian-overlay" onClick={() => !qianResult && setShowQian(false)}>
          <div
            className="w-[320px] rounded-3xl p-6 text-center"
            style={{background: "linear-gradient(180deg, #1A0A00 0%, #2D1500 100%)", border: "1px solid rgba(242,201,76,0.3)"}}
            onClick={e => e.stopPropagation()}
          >
            {/* 标题 */}
            <div className="mb-4">
              <div className="text-yellow-400 text-xs tracking-widest mb-1">问溜溜问卜</div>
              <h2 className="text-white text-xl font-black">遇事不决问溜溜</h2>
              <p className="text-yellow-300/60 text-xs mt-1">摇一摇，求一签</p>
            </div>

            {/* 签桶 */}
            <div className="relative flex justify-center mb-5">
              <div
                ref={qianContainerRef}
                className={`relative ${isShaking ? 'shake-anim' : ''}`}
                style={{cursor: "pointer"}}
                onClick={handleShakeQian}
              >
                <div className="w-20 h-28 rounded-b-full rounded-t-lg mx-auto relative"
                  style={{background: "linear-gradient(180deg, #8B4513, #5C2E00)", border: "2px solid #F2C94C"}}>
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bottom-2 w-1.5 rounded-t-sm"
                      style={{
                        height: `${50 + Math.random() * 20}px`,
                        background: "#F5DEB3",
                        left: `${10 + i * 10}px`,
                        transform: `rotate(${-15 + i * 5}deg)`,
                        transformOrigin: "bottom center"
                      }}
                    />
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-yellow-300 text-xs font-bold" style={{writingMode: "vertical-rl"}}>溜溜</span>
                  </div>
                </div>
                <p className="text-yellow-300/70 text-xs mt-2">点击摇签</p>
              </div>
            </div>

            {/* 签文结果 */}
            {qianResult && (
              <div className="sign-fly-in mb-4">
                <div className="rounded-2xl p-4" style={{background: "rgba(242,201,76,0.1)", border: "1px solid rgba(242,201,76,0.3)"}}>
                  <div className="text-yellow-400 font-bold text-base mb-2">{qianResult.title}</div>
                  <p className="text-yellow-100/80 text-xs leading-relaxed mb-3">{qianResult.text}</p>
                  <p className="text-yellow-300 text-xs font-semibold">{qianResult.advice}</p>
                </div>
                <button
                  className="w-full mt-3 py-3 rounded-xl font-bold text-sm"
                  style={{background: "linear-gradient(135deg, #F2C94C, #F2994A)", color: "#1A0A00"}}
                  onClick={handleQianConfirm}
                >
                  就按此签，出发！
                </button>
              </div>
            )}

            {!qianResult && (
              <button
                className="w-full py-3 rounded-xl font-bold text-sm mb-3"
                style={{background: "linear-gradient(135deg, #F2C94C, #F2994A)", color: "#1A0A00"}}
                onClick={handleShakeQian}
              >
                🎋 摇一签
              </button>
            )}

            <button
              className="text-yellow-300/50 text-xs"
              onClick={() => { setShowQian(false); setQianResult(null); }}
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* ===== 悬浮球（方案页）===== */}
      <div className="fixed bottom-6 right-4 z-50 flex flex-col items-end gap-2">
        {showFloatMenu && (
          <div className="flex flex-col items-end gap-2 fade-in-up">
            {/* 开发者入口 */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "#1E1E1E", color: "#A5D6A7", boxShadow: "0 4px 16px rgba(0,0,0,0.3)"}}
              onClick={() => { setShowFloatMenu(false); /* 开发者弹窗在PlansPage暂无，跳回首页打开 */ navigate("/"); sessionStorage.setItem("open_dev_modal", "1"); }}
            >
              <span>⚙️</span>
              <span>开发者入口</span>
            </button>

            <div className="w-32 h-px" style={{background: "rgba(0,0,0,0.1)"}} />

            {/* 剧本② */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "linear-gradient(135deg, #7B1FA2, #9C27B0)", color: "white", boxShadow: "0 4px 16px rgba(123,31,162,0.4)"}}
              onClick={() => {
                setFloatSpaceMode("out");
                setSpaceMode("out");
                sessionStorage.setItem("space_mode", "out");
                setShowFloatMenu(false);
                triggerAwayOnTheGo();
                toast.success("🌧 剧本②已激活，正在模拟暴雨场景...", { duration: 2000 });
              }}
            >
              <span>🌧</span>
              <span>剧本②：暴雨骤降</span>
            </button>

            {/* 剧本① */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold shadow-lg transition-all active:scale-95"
              style={{background: "linear-gradient(135deg, #2E7D32, #43A047)", color: "white", boxShadow: "0 4px 16px rgba(46,125,50,0.4)"}}
              onClick={() => {
                setFloatSpaceMode("home");
                setSpaceMode("home");
                sessionStorage.setItem("space_mode", "home");
                setShowFloatMenu(false);
                triggerAtHome();
                toast.success("🏠 剧本①已激活，正在模拟宅家规划...", { duration: 2000 });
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
                onClick={() => { setFloatSpaceMode("home"); setSpaceMode("home"); sessionStorage.setItem("space_mode", "home"); }}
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
                onClick={() => { setFloatSpaceMode("out"); setSpaceMode("out"); sessionStorage.setItem("space_mode", "out"); }}
              >
                <span>🎒</span>
                <span>在外</span>
              </button>
            </div>

            <div className="px-3 py-1.5 rounded-full text-xs" style={{background: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.8)"}}>
              📍 当前：{floatSpaceMode === "home" ? "在家" : "在外"}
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

    </div>
  );
}

// ============================================================
// 方案卡片组件
// ============================================================
interface PlanCardProps {
  plan: Plan;
  mode: Mode;
  spaceMode: SpaceMode;
  // 创意二：对应文档前端 render_timeline_data，包含 is_memo/is_airdrop 节点
  timelineNodes: TimelineNode[];
  airdropChecked: Record<string, boolean>;
  onAirdropCheck: (itemKey: string) => void;
  isExpanded: boolean;
  isLiked: boolean;
  notes: Note[];
  noteInput: string;
  showNoteInput: boolean;
  index: number;
  onToggle: () => void;
  onLike: () => void;
  onNoteChange: (v: string) => void;
  onNoteSubmit: () => void;
  onNoteOpen: () => void;
  onNoteClose: () => void;
  onConfirm: () => void;
}

function PlanCard({ plan, mode, spaceMode, timelineNodes, airdropChecked, onAirdropCheck, isExpanded, isLiked, notes, noteInput, showNoteInput, index, onToggle, onLike, onNoteChange, onNoteSubmit, onNoteOpen, onNoteClose, onConfirm }: PlanCardProps) {
  const PLAN_LABELS = ["方案A", "方案B", "方案C"];

  return (
    <div className="plan-card fade-in-up" style={{animationDelay: `${index * 0.1}s`}}>
      {/* 卡片头部 */}
      <div
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          {/* 方案标签+emoji */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
              style={{background: plan.themeColor + "18"}}>
              {plan.coverEmoji}
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{background: plan.themeColor + "20", color: plan.themeColor}}>
              {PLAN_LABELS[index]}
            </span>
          </div>

          {/* 标题+信息 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-black" style={{color: "var(--text-primary)"}}>{plan.title}</h3>
              {isLiked && <span className="text-red-500 text-sm">❤️</span>}
            </div>
            <p className="text-xs mb-2" style={{color: "var(--text-secondary)"}}>{plan.subtitle}</p>

            {/* 关键数据 */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-bold" style={{color: "var(--orange)"}}>¥{plan.totalBudget}</span>
              <span className="text-xs" style={{color: "var(--text-muted)"}}>⏱ {plan.totalDuration}</span>
              <span className="text-xs" style={{color: "var(--text-muted)"}}>📍 {plan.slots.length}个节点</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{background: plan.moodColor + "18", color: plan.moodColor}}>
                {plan.mood}
              </span>
            </div>

            {/* 已标记笔记 */}
            {notes.length > 0 && (
              <div className="mt-2 flex flex-col gap-1">
                {notes.slice(0, 2).map((n, i) => (
                  <div key={i} className="highlight-tag text-xs">📌 {n.text}</div>
                ))}
              </div>
            )}
          </div>

          {/* 展开箭头 */}
          <div className="text-gray-400 text-sm transition-transform" style={{transform: isExpanded ? "rotate(180deg)" : "rotate(0)"}}>
            ▼
          </div>
        </div>

        {/* P人模式：适合人群标签 */}
        {mode === "P" && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {plan.suitableFor.map((tag, i) => (
              <span key={i} className="tag-p text-xs">{tag}</span>
            ))}
            <span className="text-xs px-2 py-0.5 rounded-full" style={{background: "#FFF8E1", color: "#F57C00"}}>
              ⭐ {plan.rating} ({plan.reviews}条评价)
            </span>
          </div>
        )}

        {/* J人模式：关键数据行 */}
        {mode === "J" && (
          <div className="mt-3 rounded-xl p-3" style={{background: "var(--blue-j-pale)"}}>
            <div className="flex gap-4 flex-wrap">
              <div className="text-center">
                <div className="text-base font-black" style={{color: "var(--blue-j)"}}>¥{plan.totalBudget}</div>
                <div className="text-xs" style={{color: "var(--text-muted)"}}>总预算</div>
              </div>
              <div className="text-center">
                <div className="text-base font-black" style={{color: "var(--blue-j)"}}>{plan.totalDuration}</div>
                <div className="text-xs" style={{color: "var(--text-muted)"}}>总时长</div>
              </div>
              <div className="text-center">
                <div className="text-base font-black" style={{color: "var(--blue-j)"}}>{plan.slots.length}个</div>
                <div className="text-xs" style={{color: "var(--text-muted)"}}>节点</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 展开内容 */}
      {isExpanded && (
        <div className="expand-card border-t" style={{borderColor: "var(--border)"}}>
          {/* J人：甘特图时间轴 */}
          {mode === "J" && (
            <div className="px-4 py-4">
              <p className="text-xs font-bold mb-3" style={{color: "var(--blue-j)"}}>📋 行程时间轴</p>
              <div className="relative">
                {/* 时间轴线（空间路由：在家绿色/在外紫色） */}
                <div className="absolute left-[52px] top-0 bottom-0 w-0.5"
                  style={{background: spaceMode === "home" ? "#43A047" : "#7C3AED", opacity: 0.3}} />
                {/* 对应文档前端接入位置：v-for="node in render_timeline_data" */}
              <div className="flex flex-col gap-4">
                  {timelineNodes.map((node, i) => {
                    // 分支一：node.is_memo === true → 绿色备忘录卡片（在家自备，不带任何结算框）
                    if (node.nodeType === "supply" && node.is_memo) {
                      return (
                        <div key={node.id} className="flex gap-3">
                          <div className="w-12 text-right flex-shrink-0">
                            <span className="text-xs font-bold" style={{color: "#43A047"}}>{node.time}</span>
                          </div>
                          <div className="flex-shrink-0 w-4 h-4 rounded-full mt-0.5 flex items-center justify-center z-10" style={{background: "#43A047"}}>
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                          <div className="flex-1 rounded-2xl overflow-hidden mb-1" style={{border: "1.5px solid #A5D6A7", background: "white"}}>
                            <div className="px-3 pt-2.5 pb-2" style={{background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)"}}>
                              <div className="text-xs font-black" style={{color: "#2E7D32"}}>{node.title}</div>
                              <p className="text-xs mt-0.5 leading-relaxed" style={{color: "#388E3C"}}>{node.content.tips}</p>
                            </div>
                            <div className="px-3 py-2 flex flex-col gap-1">
                              {node.content.items.map((item, j) => (
                                <div key={j} className="flex items-center gap-2 text-xs" style={{color: "var(--text-primary)"}}>
                                  <span className="text-green-500">✓</span>{item}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    // 分支二：node.is_airdrop === true → 紫色渐变空投卡片（带闪购、合并结算复选框）
                    if (node.nodeType === "supply" && node.is_airdrop) {
                      const itemKeys = node.content.items.map((_, j) => `${node.id}_${j}`);
                      const anyChecked = itemKeys.some(k => airdropChecked[k]);
                      const totalPrice = anyChecked ? 38 : 0; // 模拟合并总价
                      return (
                        <div key={node.id} className="flex gap-3">
                          <div className="w-12 text-right flex-shrink-0">
                            <span className="text-xs font-bold" style={{color: "#7C3AED"}}>{node.time}</span>
                          </div>
                          <div className="flex-shrink-0 w-4 h-4 rounded-full mt-0.5 flex items-center justify-center z-10" style={{background: "#7C3AED"}}>
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                          <div className="flex-1 rounded-2xl overflow-hidden mb-1" style={{border: "1.5px solid #B39DDB", background: "white"}}>
                            <div className="px-3 pt-2.5 pb-2" style={{background: "linear-gradient(135deg, #EDE7F6, #D1C4E9)"}}>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black" style={{color: "#4527A0"}}>{node.title}</span>
                                <span className="text-xs px-1.5 py-0.5 rounded-full" style={{background: "#7C3AED", color: "white"}}>闪购</span>
                              </div>
                              <p className="text-xs mt-0.5" style={{color: "#7E57C2"}}>{node.content.merchant}</p>
                            </div>
                            <div className="px-3 py-2 flex flex-col gap-1.5">
                              {node.content.items.map((item, j) => (
                                <button
                                  key={j}
                                  className="flex items-center gap-2 py-1.5 rounded-lg px-2 transition-all"
                                  style={{background: airdropChecked[itemKeys[j]] ? "rgba(124,58,237,0.08)" : "transparent", border: airdropChecked[itemKeys[j]] ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent"}}
                                  onClick={() => onAirdropCheck(itemKeys[j])}
                                >
                                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${airdropChecked[itemKeys[j]] ? 'border-purple-600 bg-purple-600' : 'border-gray-300'}`}>
                                    {airdropChecked[itemKeys[j]] && <span className="text-white" style={{fontSize: "9px"}}>✓</span>}
                                  </div>
                                  <span className="text-xs flex-1 text-left" style={{color: "var(--text-primary)"}}>{item}</span>
                                </button>
                              ))}
                              <div className="text-xs mt-1" style={{color: "#7E57C2"}}>
                                📦 {node.content.estimated_delivery} · {node.content.delivery_address}
                              </div>
                            </div>
                            {anyChecked && (
                              <div className="px-3 pb-2.5">
                                <button
                                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all active:scale-97"
                                  style={{background: "linear-gradient(135deg, #7C3AED, #9C27B0)"}}
                                  onClick={() => toast.success(`🚀 已提交合并支付 ¥${totalPrice}，预计30分钟内送达！`, { duration: 3000 })}
                                >
                                  📦 {node.content.action_text}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                    // 普通节点：nodeType === "slot"
                    const slot = node as TimeSlot & { nodeType: "slot" };
                    return (
                    <div key={i} className="flex gap-3">
                      {/* 时间 */}
                      <div className="w-12 text-right flex-shrink-0">
                        <span className="text-xs font-bold" style={{color: spaceMode === "home" ? "#43A047" : "#7C3AED"}}>{slot.time}</span>
                        <div className="text-xs" style={{color: "var(--text-muted)"}}>{slot.duration}</div>
                      </div>
                      {/* 节点圆 */}
                      <div className="flex-shrink-0 w-4 h-4 rounded-full mt-0.5 flex items-center justify-center z-10"
                        style={{background: spaceMode === "home" ? "#43A047" : "#7C3AED"}}>
                        <div className="w-2 h-2 rounded-full bg-white" />
                      </div>
                      {/* 内容 */}
                      <div className="flex-1 rounded-xl p-3 mb-1"
                        style={{background: spaceMode === "home" ? "#E8F5E9" : "#EDE7F6"}}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{slot.emoji}</span>
                          <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.activity}</span>
                          {/* 防御塔注入标签 */}
                          {slot.is_replaced && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{background: "#E3F2FD", color: "#1565C0"}}>🛡已替换</span>}
                        </div>
                        <p className="text-xs mb-1" style={{color: "var(--text-secondary)"}}>{slot.address}</p>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xs font-bold" style={{color: "var(--orange)"}}>¥{slot.price}</span>
                          <span className="text-xs" style={{color: "var(--text-muted)"}}>{slot.transport}</span>
                        </div>
                        {/* J人时间专家注入：排队状态 */}
                        {slot.queue_status && (
                          <div className="mb-2 rounded-lg p-2 text-xs" style={{background: "rgba(21,101,192,0.08)", color: "#1565C0"}}>
                            🎟️ {slot.queue_status}
                          </div>
                        )}
                        {/* P人体验专家注入：儿童友好标签 */}
                        {slot.highlight_tag && (
                          <div className="mb-2 rounded-lg p-2 text-xs" style={{background: "rgba(255,98,0,0.08)", color: "var(--orange)"}}>
                            {slot.highlight_tag}
                          </div>
                        )}
                        {/* 优缺点 */}
                        <div className="flex flex-col gap-1">
                          {(slot.pros as string[]).map((pro: string, j: number) => (
                            <div key={j} className="flex items-start gap-1">
                              <span className="text-green-500 text-xs flex-shrink-0">✓</span>
                              <span className="text-xs" style={{color: "var(--text-secondary)"}}>{pro}</span>
                            </div>
                          ))}
                          {(slot.cons as string[]).map((con: string, j: number) => (
                            <div key={j} className="flex items-start gap-1">
                              <span className="text-red-400 text-xs flex-shrink-0">⚠</span>
                              <span className="text-xs" style={{color: "var(--text-secondary)"}}>{con}</span>
                            </div>
                          ))}
                        </div>
                        {slot.tip && (
                          <div className="mt-2 rounded-lg p-2 text-xs" style={{background: "rgba(255,98,0,0.08)", color: "var(--orange)"}}>
                            💡 {slot.tip}
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              {/* J人优缺点总结 */}
              <div className="mt-4 rounded-xl p-3" style={{background: "var(--blue-j-pale)"}}>
                <p className="text-xs font-bold mb-2" style={{color: "var(--blue-j)"}}>方案综合评估</p>
                <div className="flex flex-col gap-1">
                  {plan.pros.map((pro, i) => (
                    <div key={i} className="flex items-start gap-1">
                      <span className="text-green-500 text-xs flex-shrink-0 mt-0.5">✓</span>
                      <span className="text-xs" style={{color: "var(--text-primary)"}}>{pro}</span>
                    </div>
                  ))}
                  {plan.cons.map((con, i) => (
                    <div key={i} className="flex items-start gap-1">
                      <span className="text-red-400 text-xs flex-shrink-0 mt-0.5">⚠</span>
                      <span className="text-xs" style={{color: "var(--text-secondary)"}}>{con}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* P人：氛围感展示 */}
          {mode === "P" && (
            <div className="px-4 py-4">
              {/* 情绪标签 */}
              <div className="flex gap-2 flex-wrap mb-4">
                {plan.highlights.map((h, i) => (
                  <span key={i} className="text-xs px-3 py-1.5 rounded-full font-medium"
                    style={{background: plan.themeColor + "15", color: plan.themeColor, border: `1px solid ${plan.themeColor}30`}}>
                    ✨ {h}
                  </span>
                ))}
              </div>

              {/* 行程节点（P人简化版+完整商家信息）对应文档前端 v-for="node in render_timeline_data" */}
              <div className="flex flex-col gap-3">
                {timelineNodes.map((node, i) => {
                  // 分支一：is_memo → 绿色备忘录（P人模式下也嵌入时间轴）
                  if (node.nodeType === "supply" && node.is_memo) {
                    return (
                      <div key={node.id} className="rounded-2xl overflow-hidden" style={{border: "1.5px solid #A5D6A7", background: "white"}}>
                        <div className="px-4 pt-3 pb-2" style={{background: "linear-gradient(135deg, #E8F5E9, #F1F8E9)"}}>
                          <div className="text-xs font-black" style={{color: "#2E7D32"}}>{node.title}</div>
                          <p className="text-xs mt-0.5 leading-relaxed" style={{color: "#388E3C"}}>{node.content.tips}</p>
                        </div>
                        <div className="px-4 py-2 flex flex-col gap-1">
                          {node.content.items.map((item: string, j: number) => (
                            <div key={j} className="flex items-center gap-2 text-xs" style={{color: "var(--text-primary)"}}>
                              <span className="text-green-500">✓</span>{item}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  // 分支二：is_airdrop → 紫色空投卡片
                  if (node.nodeType === "supply" && node.is_airdrop) {
                    const itemKeys = node.content.items.map((_: string, j: number) => `${node.id}_${j}`);
                    const anyChecked = itemKeys.some((k: string) => airdropChecked[k]);
                    return (
                      <div key={node.id} className="rounded-2xl overflow-hidden" style={{border: "1.5px solid #B39DDB", background: "white"}}>
                        <div className="px-4 pt-3 pb-2" style={{background: "linear-gradient(135deg, #EDE7F6, #D1C4E9)"}}>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black" style={{color: "#4527A0"}}>{node.title}</span>
                            <span className="text-xs px-1.5 py-0.5 rounded-full" style={{background: "#7C3AED", color: "white"}}>闪购</span>
                          </div>
                          <p className="text-xs mt-0.5" style={{color: "#7E57C2"}}>{node.content.merchant}</p>
                        </div>
                        <div className="px-4 py-2 flex flex-col gap-1.5">
                          {node.content.items.map((item: string, j: number) => (
                            <button
                              key={j}
                              className="flex items-center gap-2 py-1.5 rounded-lg px-2 transition-all"
                              style={{background: airdropChecked[itemKeys[j]] ? "rgba(124,58,237,0.08)" : "transparent"}}
                              onClick={() => onAirdropCheck(itemKeys[j])}
                            >
                              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${airdropChecked[itemKeys[j]] ? 'border-purple-600 bg-purple-600' : 'border-gray-300'}`}>
                                {airdropChecked[itemKeys[j]] && <span className="text-white" style={{fontSize: "9px"}}>✓</span>}
                              </div>
                              <span className="text-xs flex-1 text-left" style={{color: "var(--text-primary)"}}>{item}</span>
                            </button>
                          ))}
                          <div className="text-xs mt-1" style={{color: "#7E57C2"}}>📦 {node.content.estimated_delivery} · {node.content.delivery_address}</div>
                        </div>
                        {anyChecked && (
                          <div className="px-4 pb-3">
                            <button
                              className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all active:scale-97"
                              style={{background: "linear-gradient(135deg, #7C3AED, #9C27B0)"}}
                              onClick={() => toast.success(`🚀 已提交合并支付，预计30分钟内送达！`, { duration: 3000 })}
                            >
                              📦 {node.content.action_text}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  // 普通节点
                  const slot = node as TimeSlot & { nodeType: "slot" };
                  return (
                  <div key={i} className="rounded-2xl p-4"
                    style={{background: `linear-gradient(135deg, ${plan.themeColor}08, ${plan.themeColor}15)`}}>
                    {/* 时间+活动 */}
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{slot.emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.activity}</div>
                          {slot.is_replaced && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{background: "#E3F2FD", color: "#1565C0"}}>🛡已替换</span>}
                        </div>
                        <div className="text-xs" style={{color: "var(--text-muted)"}}>{slot.time} · 约{slot.duration}</div>
                      </div>
                    </div>
                    {/* P人体验专家注入：儿童友好标签 */}
                    {slot.highlight_tag && (
                      <div className="mb-2 rounded-lg p-2 text-xs" style={{background: "rgba(255,98,0,0.08)", color: "var(--orange)"}}>{slot.highlight_tag}</div>
                    )}
                    {/* J人时间专家注入：排队状态 */}
                    {slot.queue_status && (
                      <div className="mb-2 rounded-lg p-2 text-xs" style={{background: "rgba(21,101,192,0.08)", color: "#1565C0"}}>🎟️ {slot.queue_status}</div>
                    )}
                    {/* 商家名称（稍大）+ 榜单标签 */}
                    <div className="mb-2">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.merchant.name}</span>
                        {slot.merchant.meituanTags.map((t, j: number) => (
                          <span key={j} className="text-xs px-1.5 py-0.5 rounded font-semibold"
                            style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)", color: "white"}}>
                            🏅 {t.label}
                          </span>
                        ))}
                      </div>
                      {/* 评价标签 */}
                      <div className="flex gap-1.5 flex-wrap mb-2">
                        {slot.merchant.reviewTags.map((tag: string, j: number) => (
                          <span key={j} className="text-xs px-2 py-0.5 rounded-full"
                            style={{background: "rgba(255,255,255,0.7)", color: "var(--text-secondary)", border: "1px solid rgba(0,0,0,0.06)"}}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      {/* 评分+营业时间 */}
                      <div className="flex items-center gap-3 text-xs mb-1">
                        <span style={{color: "var(--orange)"}}>⭐ {slot.merchant.rating}</span>
                        <span style={{color: "var(--text-muted)"}}>·</span>
                        <span style={{color: "var(--text-muted)"}}>🕐 {slot.merchant.openHours}</span>
                      </div>
                      {/* 人均+距离+堂食/外卖 */}
                      <div className="flex items-center gap-3 text-xs">
                        <span style={{color: "var(--text-muted)"}}>人均 ¥{slot.merchant.pricePerPerson}</span>
                        <span style={{color: "var(--text-muted)"}}>·</span>
                        <span style={{color: "var(--text-muted)"}}>📍 {slot.merchant.distanceKm}km</span>
                        <span style={{color: "var(--text-muted)"}}>·</span>
                        {slot.merchant.supportDineIn && <span style={{color: "#4CAF50"}}>堂食</span>}
                        {slot.merchant.supportDelivery && <span style={{color: "var(--orange)"}}>外卖</span>}
                        {!slot.merchant.supportDineIn && !slot.merchant.supportDelivery && <span style={{color: "var(--text-muted)"}}>门票入场</span>}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 标记笔记区 */}
          <div className="px-4 pb-4">
            <p className="text-xs font-bold mb-2" style={{color: "var(--text-muted)"}}>📌 标记打动你的亮点</p>
            {notes.length > 0 && (
              <div className="flex flex-col gap-1 mb-3">
                {notes.map((n, i) => (
                  <div key={i} className="highlight-tag">{n.text} <span className="text-gray-400 text-xs ml-1">{n.timestamp}</span></div>
                ))}
              </div>
            )}
            {showNoteInput ? (
              <div className="flex gap-2">
                <input
                  className="flex-1 text-sm border rounded-xl px-3 py-2 outline-none"
                  style={{borderColor: "var(--orange)", background: "var(--orange-pale)"}}
                  placeholder="写下打动你的理由..."
                  value={noteInput}
                  onChange={e => onNoteChange(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && onNoteSubmit()}
                  autoFocus
                />
                <button
                  className="px-3 py-2 rounded-xl text-sm font-bold text-white"
                  style={{background: "var(--orange)"}}
                  onClick={onNoteSubmit}
                >
                  标记
                </button>
                <button className="px-2 py-2 text-sm" style={{color: "var(--text-muted)"}} onClick={onNoteClose}>✕</button>
              </div>
            ) : (
              <button
                className="w-full py-2.5 rounded-xl text-sm border-dashed border-2 transition-all"
                style={{borderColor: "var(--orange)", color: "var(--orange)", background: "var(--orange-pale)"}}
                onClick={onNoteOpen}
              >
                + 添加文字笔记标记
              </button>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="px-4 pb-4 flex gap-3">
            <button
              className="flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all active:scale-97"
              style={{
                borderColor: isLiked ? "var(--orange)" : "var(--border)",
                color: isLiked ? "var(--orange)" : "var(--text-muted)",
                background: isLiked ? "var(--orange-pale)" : "white"
              }}
              onClick={onLike}
            >
              {isLiked ? "❤️ 已喜欢" : "🤍 喜欢"}
            </button>
            <button
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all active:scale-97"
              style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)"}}
              onClick={onConfirm}
            >
              就选这个 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
