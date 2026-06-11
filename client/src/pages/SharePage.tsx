// ============================================================
// 分享图片生成页 · 小红书风 + 实用信息卡 两种模板
// 使用html2canvas截图生成可分享图片
// ============================================================
import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { mockPlans, mockWeather, mockHoroscope } from "@/lib/mockData";
import { toast } from "sonner";

type Template = "xiaohongshu" | "practical";

export default function SharePage() {
  const [, navigate] = useLocation();
  const planId = sessionStorage.getItem("selected_plan") || "plan-a";
  const plan = mockPlans.find(p => p.id === planId) || mockPlans[0];
  const [template, setTemplate] = useState<Template>("xiaohongshu");
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      // 动态加载html2canvas
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current!, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const link = document.createElement("a");
      link.download = `问溜溜-${plan.title}-${new Date().toLocaleDateString()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("图片已保存到相册 📸", { duration: 2000 });
    } catch {
      // 降级：提示用户截图
      toast.info("请长按图片保存，或截图分享 📱", { duration: 3000 });
    }
    setSaving(false);
  };

  const today = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "short" });

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部 */}
      <div className="hero-gradient px-5 pt-10 pb-5">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate("/plan/" + planId)} className="text-white/80 text-xl">←</button>
          <h1 className="text-white text-xl font-black">生成分享图片</h1>
        </div>
        <p className="text-white/70 text-sm">选择模板，发给家人/朋友确认行程</p>
      </div>

      <div className="px-4 py-4">
        {/* 模板切换 */}
        <div className="flex bg-white rounded-2xl p-1 mb-5 shadow-sm">
          <button
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: template === "xiaohongshu" ? "var(--orange)" : "transparent",
              color: template === "xiaohongshu" ? "white" : "var(--text-muted)"
            }}
            onClick={() => setTemplate("xiaohongshu")}
          >
            🌸 小红书风
          </button>
          <button
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: template === "practical" ? "var(--blue-j)" : "transparent",
              color: template === "practical" ? "white" : "var(--text-muted)"
            }}
            onClick={() => setTemplate("practical")}
          >
            📋 实用信息卡
          </button>
        </div>

        {/* 卡片预览 */}
        <div ref={cardRef} className="rounded-3xl overflow-hidden mb-5" style={{boxShadow: "var(--shadow-float)"}}>
          {template === "xiaohongshu" ? (
            <XiaohongshuCard plan={plan} today={today} />
          ) : (
            <PracticalCard plan={plan} today={today} />
          )}
        </div>

        {/* 操作按钮 */}
        <button
          className="btn-primary mb-3"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "生成中..." : "📥 保存图片"}
        </button>
        <button
          className="w-full py-3 rounded-xl text-sm font-semibold border-2 transition-all"
          style={{borderColor: "var(--orange)", color: "var(--orange)", background: "var(--orange-pale)"}}
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: `问溜溜推荐：${plan.title}`, text: `今天的行程安排：${plan.subtitle}` });
            } else {
              toast.info("请截图后分享 📱");
            }
          }}
        >
          📤 分享给家人/朋友
        </button>

        <p className="text-center text-xs mt-4" style={{color: "var(--text-muted)"}}>
          长按图片可直接保存到相册
        </p>
      </div>
    </div>
  );
}

// ============================================================
// 小红书风卡片
// ============================================================
function XiaohongshuCard({ plan, today }: { plan: typeof mockPlans[0]; today: string }) {
  const gradients: Record<string, string> = {
    "#FF6200": "linear-gradient(160deg, #FF6200 0%, #FF8C42 50%, #FFD580 100%)",
    "#E91E8C": "linear-gradient(160deg, #E91E8C 0%, #FF6B9D 50%, #FFB3D1 100%)",
    "#27AE60": "linear-gradient(160deg, #27AE60 0%, #56D98A 50%, #B8F5D2 100%)",
  };
  const bg = gradients[plan.themeColor] || gradients["#FF6200"];

  return (
    <div style={{background: bg, padding: "28px 24px 24px"}}>
      {/* 头部 */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-white/30 flex items-center justify-center text-xs font-black text-white">道</div>
          <span className="text-white/80 text-xs font-semibold">问溜溜 · 周末去哪</span>
        </div>
        <span className="text-white/70 text-xs">{today}</span>
      </div>

      {/* 主标题 */}
      <div className="mb-5">
        <div className="text-5xl mb-3 text-center">{plan.coverEmoji}</div>
        <h1 className="text-white text-2xl font-black text-center mb-1">{plan.title}</h1>
        <p className="text-white/80 text-sm text-center">{plan.subtitle}</p>
      </div>

      {/* 数据胶囊 */}
      <div className="flex justify-center gap-3 mb-5">
        {[
          { label: "预算", value: `¥${plan.totalBudget}` },
          { label: "时长", value: plan.totalDuration },
          { label: "范围", value: plan.totalDuration },
        ].map((item, i) => (
          <div key={i} className="bg-white/20 rounded-2xl px-3 py-2 text-center">
            <div className="text-white text-base font-black">{item.value}</div>
            <div className="text-white/70 text-xs">{item.label}</div>
          </div>
        ))}
      </div>

      {/* 行程节点 */}
      <div className="flex flex-col gap-2 mb-5">
        {plan.slots.map((slot, i) => (
          <div key={i} className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-3">
            <span className="text-xl">{slot.emoji}</span>
            <div className="flex-1">
              <div className="text-white text-sm font-bold">{slot.activity}</div>
              <div className="text-white/70 text-xs">{slot.time} · {slot.address}</div>
            </div>
            <div className="text-white/80 text-xs font-semibold">¥{slot.price}</div>
          </div>
        ))}
      </div>

      {/* 亮点标签 */}
      <div className="flex flex-wrap gap-2 mb-5">
        {plan.highlights.map((h, i) => (
          <span key={i} className="bg-white/25 text-white text-xs px-3 py-1.5 rounded-full">
            ✨ {h}
          </span>
        ))}
      </div>

      {/* 底部 */}
      <div className="flex items-center justify-between pt-3 border-t border-white/20">
        <span className="text-white/60 text-xs">由 问溜溜 · AI规划生成</span>
        <span className="text-white/60 text-xs">{mockWeather.emoji} {mockWeather.temp}°C {mockWeather.condition}</span>
      </div>
    </div>
  );
}

// ============================================================
// 实用信息卡
// ============================================================
function PracticalCard({ plan, today }: { plan: typeof mockPlans[0]; today: string }) {
  return (
    <div style={{background: "white", padding: "24px"}}>
      {/* 头部 */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b" style={{borderColor: "#E0E0E0"}}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white" style={{background: "var(--orange)"}}>道</div>
            <span className="text-xs font-semibold" style={{color: "var(--text-muted)"}}>问溜溜 · 行程确认单</span>
          </div>
          <h1 className="text-lg font-black" style={{color: "var(--text-primary)"}}>{plan.coverEmoji} {plan.title}</h1>
        </div>
        <div className="text-right">
          <div className="text-xs" style={{color: "var(--text-muted)"}}>{today}</div>
          <div className="text-base font-black" style={{color: "var(--orange)"}}>¥{plan.totalBudget}</div>
        </div>
      </div>

      {/* 行程表格 */}
      <div className="mb-4">
        <div className="text-xs font-bold mb-2" style={{color: "var(--text-muted)"}}>行程安排</div>
        {plan.slots.map((slot, i) => (
          <div key={i} className="flex items-start gap-3 py-2.5 border-b" style={{borderColor: "#F5F5F5"}}>
            <div className="w-12 text-right flex-shrink-0">
              <div className="text-sm font-bold" style={{color: "var(--blue-j)"}}>{slot.time}</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>{slot.duration}</div>
            </div>
            <div className="w-0.5 self-stretch rounded-full flex-shrink-0" style={{background: "var(--blue-j)", opacity: 0.3}} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>{slot.emoji} {slot.activity}</span>
                <span className="text-sm font-bold" style={{color: "var(--orange)"}}>¥{slot.price}</span>
              </div>
              <div className="text-xs mt-0.5" style={{color: "var(--text-secondary)"}}>{slot.address} · {slot.transport}</div>
              {slot.tip && (
                <div className="text-xs mt-1 px-2 py-1 rounded-lg" style={{background: "var(--orange-pale)", color: "var(--orange)"}}>
                  💡 {slot.tip}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 汇总 */}
      <div className="rounded-xl p-3 mb-4" style={{background: "var(--blue-j-pale)"}}>
        <div className="flex justify-between items-center">
          <div className="flex gap-4">
            <div>
              <div className="text-base font-black" style={{color: "var(--blue-j)"}}>¥{plan.totalBudget}</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>总预算</div>
            </div>
            <div>
              <div className="text-base font-black" style={{color: "var(--blue-j)"}}>{plan.totalDuration}</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>总时长</div>
            </div>
            <div>
              <div className="text-base font-black" style={{color: "var(--blue-j)"}}>{plan.totalDuration}</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>活动范围</div>
            </div>
          </div>
          <div className="text-2xl">{plan.coverEmoji}</div>
        </div>
      </div>

      {/* 底部 */}
      <div className="flex items-center justify-between text-xs" style={{color: "var(--text-muted)"}}>
        <span>由 问溜溜 AI 规划生成 · 已完成预约</span>
        <span>{mockWeather.emoji} {mockWeather.temp}°C</span>
      </div>
    </div>
  );
}
