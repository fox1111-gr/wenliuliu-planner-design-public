// ============================================================
// 协作分享页 · 朋友查看固定图片版方案 + 滑动表态
// 发起人视角：实时查看朋友反馈
// ============================================================
import { useState } from "react";
import { useLocation } from "wouter";
import { mockPlans } from "@/lib/mockData";
import { toast } from "sonner";

type Vote = "like" | "skip" | null;

const FRIEND_NAMES = ["老婆", "小张", "阿明", "晓雯"];

export default function CollaboPage() {
  const [, navigate] = useLocation();
  const [view, setView] = useState<"friend" | "host">("host");
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [friendVotes, setFriendVotes] = useState<Record<string, Record<string, Vote>>>({
    "老婆": { "plan-a": "like", "plan-b": null, "plan-c": "skip" },
    "小张": { "plan-a": null, "plan-b": "like", "plan-c": null },
  });
  const [currentIdx, setCurrentIdx] = useState(0);
  const [swipeDir, setSwipeDir] = useState<"left" | "right" | null>(null);
  const [notification, setNotification] = useState<string | null>("老婆 喜欢了「方案A」❤️");

  const handleVote = (planId: string, v: Vote) => {
    setSwipeDir(v === "like" ? "right" : "left");
    setTimeout(() => {
      setVotes(prev => ({ ...prev, [planId]: v }));
      setSwipeDir(null);
      if (currentIdx < mockPlans.length - 1) {
        setCurrentIdx(prev => prev + 1);
      }
      if (v === "like") {
        toast.success("已表态：喜欢 ❤️", { duration: 1000 });
      } else {
        toast("已表态：跳过", { duration: 1000 });
      }
    }, 300);
  };

  const getLikeCount = (planId: string) => {
    let count = 0;
    Object.values(friendVotes).forEach(fv => {
      if (fv[planId] === "like") count++;
    });
    if (votes[planId] === "like") count++;
    return count;
  };

  const allVoted = mockPlans.every(p => votes[p.id] !== undefined);

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部 */}
      <div className="hero-gradient px-5 pt-12 pb-5">
        <button onClick={() => navigate(-1 as never)} className="text-white/80 text-xl mb-3 block">←</button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-black">协作选方案</h1>
            <p className="text-white/70 text-sm">大家一起来决定今天去哪</p>
          </div>
          {/* 视角切换（演示用） */}
          <div className="flex bg-white/20 rounded-xl p-1">
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{background: view === "host" ? "white" : "transparent", color: view === "host" ? "var(--orange)" : "white"}}
              onClick={() => setView("host")}
            >
              发起人
            </button>
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{background: view === "friend" ? "white" : "transparent", color: view === "friend" ? "var(--orange)" : "white"}}
              onClick={() => setView("friend")}
            >
              朋友视角
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* 实时通知（发起人视角） */}
        {view === "host" && notification && (
          <div className="flex items-center gap-3 bg-white rounded-2xl p-3" style={{boxShadow: "var(--shadow-card)"}}>
            <span className="text-xl">🔔</span>
            <span className="text-sm flex-1" style={{color: "var(--text-primary)"}}>{notification}</span>
            <button className="text-gray-400 text-sm" onClick={() => setNotification(null)}>✕</button>
          </div>
        )}

        {/* 发起人视角：汇总投票结果 */}
        {view === "host" && (
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold" style={{color: "var(--text-muted)"}}>
              已邀请 {FRIEND_NAMES.slice(0, 2).join("、")} 参与投票
            </p>
            {mockPlans.map((plan) => {
              const likeCount = getLikeCount(plan.id);
              return (
                <div key={plan.id} className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{background: plan.themeColor + "18"}}>{plan.coverEmoji}</div>
                    <div className="flex-1">
                      <div className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{plan.title}</div>
                      <div className="text-xs" style={{color: "var(--text-muted)"}}>{plan.subtitle}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black" style={{color: likeCount > 0 ? "var(--orange)" : "var(--text-muted)"}}>
                        {likeCount > 0 ? `❤️ ${likeCount}票` : "0票"}
                      </div>
                    </div>
                  </div>
                  {/* 每个人的表态 */}
                  <div className="flex gap-2 flex-wrap">
                    {Object.entries(friendVotes).map(([name, fv]) => (
                      <div key={name} className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
                        style={{
                          background: fv[plan.id] === "like" ? "var(--orange-pale)" : fv[plan.id] === "skip" ? "#FFF3F3" : "var(--muted)",
                          color: fv[plan.id] === "like" ? "var(--orange)" : fv[plan.id] === "skip" ? "#EF5350" : "var(--text-muted)"
                        }}>
                        <span>{name}</span>
                        <span>{fv[plan.id] === "like" ? "❤️" : fv[plan.id] === "skip" ? "✕" : "..."}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* 票数相同时的提示 */}
            {mockPlans.filter(p => getLikeCount(p.id) === Math.max(...mockPlans.map(p => getLikeCount(p.id))) && getLikeCount(p.id) > 0).length > 1 && (
              <div className="bg-white rounded-2xl p-4 text-center" style={{boxShadow: "var(--shadow-card)"}}>
                <p className="text-sm font-bold mb-2" style={{color: "var(--text-primary)"}}>🤔 票数相同，难以决断？</p>
                <p className="text-xs mb-3" style={{color: "var(--text-muted)"}}>建议发起人拍板，或者...</p>
                <button
                  className="text-sm font-bold px-4 py-2 rounded-xl"
                  style={{background: "linear-gradient(135deg, #2D1B00, #5C3A00)", color: "#F2C94C"}}
                  onClick={() => navigate("/plans")}
                >
                  🏮 让溜溜摇签决定
                </button>
              </div>
            )}

            <button
              className="btn-primary"
              onClick={() => navigate("/plan/plan-a")}
            >
              确认方案，去下单 →
            </button>
          </div>
        )}

        {/* 朋友视角：滑动表态 */}
        {view === "friend" && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl p-3 text-center" style={{boxShadow: "var(--shadow-card)"}}>
              <p className="text-xs" style={{color: "var(--text-muted)"}}>
                小明邀请你选择今天的出行方案<br/>
                <span className="font-semibold" style={{color: "var(--orange)"}}>左滑跳过 · 右滑喜欢</span>
              </p>
            </div>

            {!allVoted ? (
              <div className="relative">
                {mockPlans.map((plan, idx) => {
                  if (idx !== currentIdx) return null;
                  return (
                    <div
                      key={plan.id}
                      className="bg-white rounded-3xl overflow-hidden transition-all"
                      style={{
                        boxShadow: "var(--shadow-card)",
                        transform: swipeDir === "right" ? "translateX(120%) rotate(15deg)" : swipeDir === "left" ? "translateX(-120%) rotate(-15deg)" : "none",
                        transition: "transform 0.3s ease"
                      }}
                    >
                      {/* 方案封面图（固定图片，不可点击） */}
                      <div className="h-48 flex flex-col items-center justify-center relative"
                        style={{background: `linear-gradient(135deg, ${plan.themeColor}30, ${plan.themeColor}60)`}}>
                        <div className="text-6xl mb-2">{plan.coverEmoji}</div>
                        <div className="text-white text-xl font-black">{plan.title}</div>
                        <div className="text-white/80 text-sm">{plan.subtitle}</div>
                        {/* 只读标记 */}
                        <div className="absolute top-3 right-3 text-xs px-2 py-1 rounded-full bg-black/20 text-white">
                          仅查看
                        </div>
                      </div>
                      {/* 方案摘要 */}
                      <div className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-sm font-bold" style={{color: "var(--orange)"}}>¥{plan.totalBudget}</span>
                          <span className="text-xs" style={{color: "var(--text-muted)"}}>⏱ {plan.totalDuration}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{background: plan.moodColor + "18", color: plan.moodColor}}>{plan.mood}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          {plan.slots.slice(0, 3).map((slot, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs" style={{color: "var(--text-secondary)"}}>
                              <span>{slot.emoji}</span>
                              <span>{slot.activity}</span>
                              <span style={{color: "var(--text-muted)"}}>{slot.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* 操作按钮 */}
                      <div className="px-4 pb-5 flex gap-4">
                        <button
                          className="flex-1 py-3 rounded-2xl text-base font-bold border-2 transition-all active:scale-95"
                          style={{borderColor: "#EF5350", color: "#EF5350", background: "#FFF3F3"}}
                          onClick={() => handleVote(plan.id, "skip")}
                        >
                          ✕ 跳过
                        </button>
                        <button
                          className="flex-1 py-3 rounded-2xl text-base font-bold text-white transition-all active:scale-95"
                          style={{background: "linear-gradient(135deg, #FF6200, #FF8C42)"}}
                          onClick={() => handleVote(plan.id, "like")}
                        >
                          ❤️ 喜欢
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 text-center" style={{boxShadow: "var(--shadow-card)"}}>
                <div className="text-4xl mb-2">✅</div>
                <h3 className="text-lg font-black mb-1" style={{color: "var(--text-primary)"}}>表态完成！</h3>
                <p className="text-sm" style={{color: "var(--text-secondary)"}}>
                  你的选择已同步给小明，等待最终确认
                </p>
              </div>
            )}

            {/* 进度 */}
            <div className="flex justify-center gap-2">
              {mockPlans.map((p, i) => (
                <div key={i} className="w-2 h-2 rounded-full transition-all"
                  style={{background: i === currentIdx ? "var(--orange)" : i < currentIdx ? "var(--orange)" : "var(--border)", opacity: i < currentIdx ? 0.4 : 1}} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
