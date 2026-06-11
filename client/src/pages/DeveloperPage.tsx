// ============================================================
// 开发者入口 · API Key填写 · 解锁真实模型
// ============================================================
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

type ModelType = "qwen" | "deepseek" | "custom";

export default function DeveloperPage() {
  const [, navigate] = useLocation();
  const [model, setModel] = useState<ModelType>("qwen");
  const [apiKey, setApiKey] = useState(localStorage.getItem("wll_api_key") || "");
  const [customEndpoint, setCustomEndpoint] = useState(localStorage.getItem("wll_endpoint") || "");
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const isUnlocked = !!localStorage.getItem("wll_api_key");

  const handleSave = () => {
    if (!apiKey.trim()) {
      toast.error("请填写 API Key");
      return;
    }
    localStorage.setItem("wll_api_key", apiKey.trim());
    localStorage.setItem("wll_model", model);
    if (customEndpoint) localStorage.setItem("wll_endpoint", customEndpoint);
    setSaved(true);
    toast.success("✅ 已保存，真实模型已解锁！", { duration: 2000 });
  };

  const handleClear = () => {
    localStorage.removeItem("wll_api_key");
    localStorage.removeItem("wll_model");
    localStorage.removeItem("wll_endpoint");
    setApiKey("");
    setSaved(false);
    toast("已清除 API Key，切换回演示模式", { duration: 2000 });
  };

  return (
    <div className="phone-container" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部 */}
      <div className="px-5 pt-12 pb-5 bg-white border-b" style={{borderColor: "var(--border)"}}>
        <button onClick={() => navigate(-1 as never)} className="text-xl p-1 mb-3 block" style={{color: "var(--text-primary)"}}>←</button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{background: "var(--orange-pale)"}}>⚙️</div>
          <div>
            <h1 className="text-lg font-black" style={{color: "var(--text-primary)"}}>开发者入口</h1>
            <p className="text-xs" style={{color: "var(--text-muted)"}}>配置 API Key，解锁真实 AI 推理</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-5 flex flex-col gap-4">
        {/* 当前状态说明 */}
        <div className="rounded-2xl p-4" style={{
          background: isUnlocked ? "linear-gradient(135deg, #E8F5E9, #C8E6C9)" : "linear-gradient(135deg, #FFF3E0, #FFE0B2)"
        }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{isUnlocked ? "🟢" : "🟡"}</span>
            <span className="text-sm font-bold" style={{color: isUnlocked ? "#2E7D32" : "#E65100"}}>
              {isUnlocked ? "真实模型已解锁" : "当前：演示模式（模拟数据）"}
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{color: isUnlocked ? "#388E3C" : "#BF360C"}}>
            {isUnlocked
              ? "问溜溜正在使用真实大模型进行意图解析和方案生成。情绪识别、个性化推荐均已启用。"
              : "当前使用预设模拟数据演示产品功能。填写 API Key 后，将接入真实大模型，实现真实的情绪识别、意图解析和个性化方案生成。"}
          </p>
        </div>

        {/* 定位说明 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">📍</span>
            <span className="text-sm font-bold" style={{color: "var(--text-primary)"}}>定位功能说明</span>
          </div>
          <p className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>
            当前版本模拟用户定位（北京朝阳区）。真实产品中，系统将请求浏览器定位权限，基于用户实时位置 + 交通方式 + 时间约束动态计算搜索半径（1-10km），并触发位置权限提醒。
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl p-2" style={{background: "var(--orange-pale)"}}>
            <span className="text-base">🗺</span>
            <span className="text-xs font-semibold" style={{color: "var(--orange)"}}>模拟位置：北京市朝阳区（距您1.2km）</span>
          </div>
        </div>

        {/* 模型选择 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <p className="text-sm font-bold mb-3" style={{color: "var(--text-primary)"}}>选择模型</p>
          <div className="flex flex-col gap-2">
            {[
              { id: "qwen" as ModelType, name: "通义千问（阿里云）", desc: "Qwen-Max · 推荐，中文理解最佳", icon: "🟠" },
              { id: "deepseek" as ModelType, name: "DeepSeek", desc: "DeepSeek-V3 · 推理能力强", icon: "🔵" },
              { id: "custom" as ModelType, name: "自定义接口", desc: "兼容 OpenAI 格式的任意模型", icon: "⚙️" },
            ].map(m => (
              <button
                key={m.id}
                className="flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                style={{
                  border: model === m.id ? "2px solid var(--orange)" : "2px solid var(--border)",
                  background: model === m.id ? "var(--orange-pale)" : "white"
                }}
                onClick={() => setModel(m.id)}
              >
                <span className="text-xl">{m.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-semibold" style={{color: "var(--text-primary)"}}>{m.name}</div>
                  <div className="text-xs" style={{color: "var(--text-muted)"}}>{m.desc}</div>
                </div>
                {model === m.id && <span style={{color: "var(--orange)"}}>✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* API Key 输入 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <p className="text-sm font-bold mb-3" style={{color: "var(--text-primary)"}}>
            {model === "qwen" ? "通义千问 API Key" : model === "deepseek" ? "DeepSeek API Key" : "API Key"}
          </p>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              className="w-full text-sm border rounded-xl px-3 py-3 pr-10 outline-none"
              style={{borderColor: "var(--border)", background: "var(--orange-bg)"}}
              placeholder={`sk-...`}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
            />
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
              style={{color: "var(--text-muted)"}}
              onClick={() => setShowKey(!showKey)}
            >
              {showKey ? "🙈" : "👁"}
            </button>
          </div>

          {model === "custom" && (
            <div className="mt-3">
              <p className="text-xs font-semibold mb-1" style={{color: "var(--text-muted)"}}>自定义接口地址</p>
              <input
                type="text"
                className="w-full text-sm border rounded-xl px-3 py-3 outline-none"
                style={{borderColor: "var(--border)", background: "var(--orange-bg)"}}
                placeholder="https://api.example.com/v1"
                value={customEndpoint}
                onChange={e => setCustomEndpoint(e.target.value)}
              />
            </div>
          )}

          <p className="text-xs mt-2" style={{color: "var(--text-muted)"}}>
            Key 仅存储在本地浏览器，不会上传服务器
          </p>
        </div>

        {/* 解锁后的功能说明 */}
        <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
          <p className="text-sm font-bold mb-3" style={{color: "var(--text-primary)"}}>解锁后可用的真实能力</p>
          <div className="flex flex-col gap-2">
            {[
              { icon: "🧠", text: "真实意图解析（四层需求识别）" },
              { icon: "💜", text: "情绪感知路径（识别「心情不好」→治愈系方案）" },
              { icon: "🔮", text: "摇签桶专属记忆型签文（结合历史数据）" },
              { icon: "💬", text: "AI对话记忆（跨会话上下文）" },
              { icon: "📊", text: "J人个性化数据分析报告" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="text-base">{f.icon}</span>
                <span style={{color: "var(--text-secondary)"}}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <button className="btn-primary" onClick={handleSave}>
          {saved ? "✅ 已保存，真实模型已启用" : "保存并解锁真实模型"}
        </button>

        {isUnlocked && (
          <button
            className="w-full py-3 rounded-xl text-sm font-semibold border-2 transition-all"
            style={{borderColor: "#EF5350", color: "#EF5350"}}
            onClick={handleClear}
          >
            清除 Key，切换回演示模式
          </button>
        )}
      </div>
    </div>
  );
}
