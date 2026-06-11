// ============================================================
// 订阅页 · 免费版 vs 会员版对比 + 模拟订阅动作
// ============================================================
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const FREE_FEATURES = [
  { icon: "🗺", text: "每日3次方案生成" },
  { icon: "📅", text: "历史记录保存7天" },
  { icon: "🎋", text: "摇签桶基础签（不限次）" },
  { icon: "💬", text: "单次会话AI对话" },
  { icon: "📤", text: "单次协作分享链接" },
];

const VIP_FEATURES = [
  { icon: "♾️", text: "无限次方案生成", highlight: true },
  { icon: "🗄", text: "历史记录永久保存", highlight: true },
  { icon: "🔮", text: "专属记忆型签文（结合历史出行+情绪记录）", highlight: true },
  { icon: "🧠", text: "跨会话AI上下文记忆（出行记录永久记忆）", highlight: true },
  { icon: "🔗", text: "永久协作空间（家庭/朋友圈共享）", highlight: true },
  { icon: "📊", text: "J人每周数据报告（出行分析）", highlight: false },
  { icon: "⚡", text: "优先排队取号", highlight: false },
  { icon: "💜", text: "情绪日历（出行情绪轨迹）", highlight: false },
  { icon: "🚖", text: "美团打车优惠券（每月8张）", highlight: false },
  { icon: "🚫", text: "无广告体验", highlight: false },
];

export default function SubscribePage() {
  const [, navigate] = useLocation();
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      setSubscribed(true);
      toast.success("🎉 欢迎加入问溜溜会员！", { duration: 3000 });
    }, 1500);
  };

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部 */}
      <div className="hero-gradient px-5 pt-12 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10 bg-white" style={{transform: "translate(30%, -30%)"}} />
        <button onClick={() => navigate(-1 as never)} className="text-white/80 text-xl mb-4 block">←</button>
        <div className="text-center">
          <div className="text-4xl mb-2">👑</div>
          <h1 className="text-white text-2xl font-black mb-1">问溜溜会员</h1>
          <p className="text-white/80 text-sm">解锁全部功能，让溜溜更懂你</p>
        </div>
      </div>

      <div className="px-4 py-5 flex flex-col gap-4">
        {/* 订阅方案选择 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <p className="text-xs font-semibold mb-3" style={{color: "var(--text-muted)"}}>选择套餐</p>
          <div className="flex gap-3">
            <button
              className="flex-1 rounded-2xl p-4 text-center transition-all"
              style={{
                border: plan === "monthly" ? "2px solid var(--orange)" : "2px solid var(--border)",
                background: plan === "monthly" ? "var(--orange-pale)" : "white"
              }}
              onClick={() => setPlan("monthly")}
            >
              <div className="text-lg font-black" style={{color: plan === "monthly" ? "var(--orange)" : "var(--text-primary)"}}>¥9.9</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>每月</div>
            </button>
            <button
              className="flex-1 rounded-2xl p-4 text-center relative transition-all"
              style={{
                border: plan === "yearly" ? "2px solid var(--orange)" : "2px solid var(--border)",
                background: plan === "yearly" ? "var(--orange-pale)" : "white"
              }}
              onClick={() => setPlan("yearly")}
            >
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs px-2 py-0.5 rounded-full font-bold text-white"
                style={{background: "var(--orange)"}}>省40%</div>
              <div className="text-lg font-black" style={{color: plan === "yearly" ? "var(--orange)" : "var(--text-primary)"}}>¥69</div>
              <div className="text-xs" style={{color: "var(--text-muted)"}}>每年 ≈5.75/月</div>
            </button>
          </div>
        </div>

        {/* 功能对比 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <div className="flex gap-3 mb-4">
            <div className="flex-1 text-center">
              <div className="text-sm font-bold" style={{color: "var(--text-muted)"}}>免费版</div>
            </div>
            <div className="flex-1 text-center">
              <div className="text-sm font-bold" style={{color: "var(--orange)"}}>👑 会员版</div>
            </div>
          </div>

          {/* 免费功能 */}
          <div className="mb-4">
            <p className="text-xs font-semibold mb-2" style={{color: "var(--text-muted)"}}>免费版包含</p>
            <div className="flex flex-col gap-2">
              {FREE_FEATURES.map((f, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-base">{f.icon}</span>
                  <span className="text-sm" style={{color: "var(--text-secondary)"}}>{f.text}</span>
                  <span className="ml-auto text-green-500 text-sm">✓</span>
                </div>
              ))}
            </div>
          </div>

          {/* 分割线 */}
          <div className="border-t my-3" style={{borderColor: "var(--border)"}} />

          {/* 会员专属 */}
          <div>
            <p className="text-xs font-semibold mb-2" style={{color: "var(--orange)"}}>👑 会员专属解锁</p>
            <div className="flex flex-col gap-2">
              {VIP_FEATURES.map((f, i) => (
                <div key={i} className={`flex items-start gap-2 rounded-xl p-2 ${f.highlight ? '' : ''}`}
                  style={{background: f.highlight ? "var(--orange-pale)" : "transparent"}}>
                  <span className="text-base flex-shrink-0">{f.icon}</span>
                  <span className="text-sm flex-1" style={{color: f.highlight ? "var(--orange)" : "var(--text-secondary)", fontWeight: f.highlight ? 600 : 400}}>{f.text}</span>
                  <span className="ml-auto text-orange-400 text-sm flex-shrink-0">✓</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 订阅按钮 */}
        {!subscribed ? (
          <button
            className="btn-primary relative overflow-hidden"
            onClick={handleSubscribe}
            disabled={subscribing}
          >
            {subscribing ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>正在开通...</span>
              </div>
            ) : (
              `👑 立即开通 ${plan === "monthly" ? "¥9.9/月" : "¥69/年"}`
            )}
          </button>
        ) : (
          <div className="bg-white rounded-2xl p-5 text-center" style={{boxShadow: "var(--shadow-card)"}}>
            <div className="text-4xl mb-2">🎉</div>
            <h3 className="text-lg font-black mb-1" style={{color: "var(--text-primary)"}}>已成功开通会员！</h3>
            <p className="text-sm mb-4" style={{color: "var(--text-secondary)"}}>
              {plan === "monthly" ? "有效期至下月同日" : "有效期至明年同日"}
            </p>
            <button className="btn-primary" onClick={() => navigate("/")}>
              回到首页，开始探索 →
            </button>
          </div>
        )}

        {/* 美团打车说明 */}
        <div className="rounded-2xl p-4" style={{background: "linear-gradient(135deg, #FFF3E0, #FFE0B2)"}}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🚖</span>
            <span className="text-sm font-bold" style={{color: "#E65100"}}>美团打车会员专属优惠</span>
          </div>
          <p className="text-xs leading-relaxed" style={{color: "#BF360C"}}>
            每月赠送8张美团打车优惠券，出行更省钱。美团打车为美团旗下出行服务，覆盖全国主要城市。
          </p>
        </div>

        <p className="text-center text-xs" style={{color: "var(--text-muted)"}}>
          订阅自动续费 · 随时可取消 · 仅供演示
        </p>
      </div>
    </div>
  );
}
