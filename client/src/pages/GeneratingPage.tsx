// ============================================================
// AI生成加载页 · 防御塔扫描动画
// 创意三：严格按文档 ReflectionTower.run_stress_test() 逻辑
// 3个固定专家分身：J人时间专家 / P人体验专家 / 环境感知专家
// 暴雨概率85%时真实触发夜市→室内光影展原子替换
// ============================================================
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { getScenarioData, runReflectionTower } from "@/lib/mockData";

const STEPS = [
  { icon: "📍", text: "定位周边3公里内的商户...", duration: 700 },
  { icon: "🔍", text: "查询实时库存与排队情况...", duration: 800 },
  { icon: "🧠", text: "根据你的画像生成个性化方案...", duration: 900 },
  { icon: "⚡", text: "并行调用美团API锁定最优资源...", duration: 700 },
  { icon: "✨", text: "方案生成完毕，正在渲染...", duration: 500 },
];

export default function GeneratingPage() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [showTower, setShowTower] = useState(false);
  const [towerDone, setTowerDone] = useState(false);
  const [scanLine, setScanLine] = useState(0);
  // 逐条播放的专家日志
  const [visibleLogs, setVisibleLogs] = useState<number>(0);

  const userInput = sessionStorage.getItem("user_input") || "今天下午想带老婆孩子出去玩";
  const scenarioType = sessionStorage.getItem("scenario_type") || "family";

  // 从sessionStorage读取用户标签（对应文档 session_state.user_profile.tags）
  const userTagsRaw = sessionStorage.getItem("user_tags") || "";
  const userTags = userTagsRaw ? userTagsRaw.split(",") : ["5岁孩子", "减脂老婆", "周六下午出行"];

  // 模拟气象API：暴雨概率85%（对应文档 session_state.current_weather.rain_probability = 0.85）
  const rainProbability = 0.85;

  useEffect(() => {
    setShowTower(true);
    let scanPos = 0;

    // 第一阶段：防御塔扫描（2秒，40ms × 50次）
    const scanInterval = setInterval(() => {
      scanPos += 2;
      setScanLine(scanPos);
      if (scanPos >= 100) {
        clearInterval(scanInterval);

        // ============================================================
        // 严格按文档 wenliuliu_planning_pipeline 执行：
        // 1. ReflectionTower.run_stress_test() → 生成反思日志 + 优化方案
        // 2. 将 reflection_logs 写入 sessionStorage 供 PlansPage 读取
        // 3. 将 optimized_slots 写入 sessionStorage 供 PlansPage 渲染
        // ============================================================
        const { plans } = getScenarioData();
        const firstPlanSlots = plans[0]?.slots || [];

        const { logs, optimizedSlots } = runReflectionTower(
          firstPlanSlots,
          userTags,
          rainProbability
        );

        // 写入 sessionStorage（对应文档"最后把丰富后的完整JSON返回给前端渲染"）
        sessionStorage.setItem("reflection_logs", JSON.stringify(logs));
        sessionStorage.setItem("optimized_slots_plan0", JSON.stringify(optimizedSlots));
        sessionStorage.setItem("rain_probability", String(rainProbability));
        sessionStorage.setItem("user_tags", userTags.join(","));

        setTowerDone(true);

        // 逐条播放专家日志（每条间隔500ms，体现"专家在跑"的感觉）
        logs.forEach((_, i) => {
          setTimeout(() => setVisibleLogs(i + 1), (i + 1) * 500);
        });

        // 第二阶段：步骤进度（日志播放完后开始）
        const logDelay = logs.length * 500 + 300;
        let totalTime = logDelay;
        STEPS.forEach((step, i) => {
          setTimeout(() => {
            setCurrentStep(i);
            setProgress(Math.round(((i + 1) / STEPS.length) * 100));
            if (i === STEPS.length - 1) {
              setTimeout(() => {
                setDone(true);
                setTimeout(() => navigate("/plans"), 600);
              }, step.duration);
            }
          }, totalTime);
          totalTime += step.duration;
        });
      }
    }, 40);

    return () => clearInterval(scanInterval);
  }, [navigate, scenarioType]);

  // 从sessionStorage读取已生成的日志（用于渲染）
  const allLogs: { round: number; expert: string; icon: string; content: string; action?: string }[] = (() => {
    try { return JSON.parse(sessionStorage.getItem("reflection_logs") || "[]"); } catch { return []; }
  })();

  return (
    <div className="phone-container flex flex-col" style={{minHeight: "100vh", background: "var(--orange-bg)"}}>
      {/* 顶部 */}
      <div className="hero-gradient px-5 pt-10 pb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold text-white">溜</div>
          <span className="text-white/80 text-sm">问溜溜</span>
        </div>
        <h1 className="text-white text-xl font-black mb-1">正在为你规划...</h1>
        <p className="text-white/70 text-sm line-clamp-2">"{userInput}"</p>
      </div>

      <div className="px-5 py-5 flex-1 flex flex-col gap-4">

        {/* ===== 防御塔扫描区 ===== */}
        <div
          className="bg-white rounded-2xl overflow-hidden relative"
          style={{boxShadow: "var(--shadow-card)", border: "1.5px solid rgba(99,102,241,0.2)"}}
        >
          {/* 扫描头部 */}
          <div className="px-4 pt-4 pb-3 flex items-center gap-3"
            style={{background: towerDone ? "linear-gradient(135deg, #E8F5E9, #F1F8E9)" : "linear-gradient(135deg, #EDE7F6, #F3E5F5)"}}>
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl ${!towerDone ? "animate-pulse" : ""}`}
              style={{background: towerDone ? "#43A047" : "#7C3AED", color: "white"}}>
              {towerDone ? "✅" : "🛡"}
            </div>
            <div className="flex-1">
              <div className="text-sm font-black" style={{color: towerDone ? "#2E7D32" : "#4C1D95"}}>
                {towerDone ? "安全防御塔扫描完毕" : "问溜溜安全防御塔正在扫描行程风险..."}
              </div>
              <div className="text-xs mt-0.5" style={{color: towerDone ? "#388E3C" : "#6D28D9"}}>
                {towerDone ? "3轮专家交叉拷打完成，行程已优化" : "正在检测天气/排队/儿童友好度风险..."}
              </div>
            </div>
          </div>

          {/* 扫描进度条（带光效） */}
          {!towerDone && (
            <div className="relative h-1.5 overflow-hidden" style={{background: "#EDE7F6"}}>
              <div
                className="absolute top-0 left-0 h-full"
                style={{
                  width: `${scanLine}%`,
                  background: "linear-gradient(90deg, #7C3AED, #A78BFA)",
                  boxShadow: "0 0 8px rgba(124,58,237,0.6)",
                  transition: "width 40ms linear"
                }}
              />
              <div
                className="absolute top-0 h-full w-6"
                style={{
                  left: `calc(${scanLine}% - 12px)`,
                  background: "linear-gradient(90deg, transparent, rgba(167,139,250,0.8), transparent)",
                  transition: "left 40ms linear"
                }}
              />
            </div>
          )}
          {towerDone && (
            <div className="h-1.5" style={{background: "linear-gradient(90deg, #43A047, #66BB6A)"}} />
          )}

          {/* 专家反思日志：逐条播放（扫描完成后） */}
          {towerDone && allLogs.length > 0 && (
            <div className="px-4 py-3 flex flex-col gap-3">
              {allLogs.slice(0, visibleLogs).map((log, i) => (
                <div key={i} className="flex gap-3 fade-in-up" style={{animationDelay: `${i * 0.1}s`}}>
                  <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm"
                    style={{background: "rgba(124,58,237,0.1)"}}>
                    {log.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-black" style={{color: "#4C1D95"}}>第{log.round}轮 · {log.expert}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{color: "var(--text-secondary)"}}>{log.content}</p>
                    {log.action && (
                      <div className="mt-1 text-xs font-semibold" style={{color: "#43A047"}}>{log.action}</div>
                    )}
                  </div>
                </div>
              ))}
              {/* 正在跑的专家指示器 */}
              {visibleLogs < allLogs.length && (
                <div className="flex items-center gap-2 text-xs" style={{color: "#7C3AED"}}>
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                        style={{background: "#7C3AED", animationDelay: `${i * 150}ms`}} />
                    ))}
                  </div>
                  <span>专家正在分析...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 防御塔扫描时的占位骨架 */}
        {!towerDone && (
          <div className="flex flex-col gap-3">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)", opacity: 0.5}}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="skeleton w-10 h-10 rounded-xl" />
                  <div className="flex-1">
                    <div className="skeleton h-4 w-3/4 mb-2" />
                    <div className="skeleton h-3 w-1/2" />
                  </div>
                </div>
                <div className="skeleton h-3 w-full mb-2" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* 步骤进度（防御塔完成且日志播放完后显示） */}
        {towerDone && visibleLogs >= allLogs.length && (
          <>
            <div className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold" style={{color: "var(--text-primary)"}}>生成进度</span>
                <span className="text-sm font-bold" style={{color: "var(--orange)"}}>{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full" style={{background: "var(--orange-pale)"}}>
                <div
                  className="h-2 rounded-full transition-all duration-500"
                  style={{width: `${progress}%`, background: "linear-gradient(90deg, #FF6200, #FF8C42)"}}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {STEPS.map((step, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3 bg-white rounded-xl px-4 py-3 transition-all duration-300 ${i <= currentStep ? 'opacity-100' : 'opacity-30'}`}
                  style={{boxShadow: i === currentStep ? "0 2px 12px rgba(255,98,0,0.15)" : "0 1px 4px rgba(0,0,0,0.05)"}}
                >
                  <span className="text-xl">{step.icon}</span>
                  <span className="text-sm flex-1" style={{color: "var(--text-primary)"}}>{step.text}</span>
                  {i < currentStep && <span className="text-green-500 text-base">✓</span>}
                  {i === currentStep && !done && (
                    <div className="w-4 h-4 border-2 rounded-full animate-spin"
                      style={{borderColor: "var(--orange)", borderTopColor: "transparent"}} />
                  )}
                </div>
              ))}
            </div>

            {/* 骨架屏预览 */}
            <div>
              <p className="text-xs mb-3 font-semibold" style={{color: "var(--text-muted)"}}>方案预览</p>
              <div className="flex flex-col gap-3">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-white rounded-2xl p-4" style={{boxShadow: "var(--shadow-card)"}}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="skeleton w-10 h-10 rounded-xl" />
                      <div className="flex-1">
                        <div className="skeleton h-4 w-3/4 mb-2" />
                        <div className="skeleton h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="skeleton h-3 w-full mb-2" />
                    <div className="skeleton h-3 w-2/3" />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="px-5 pb-8 text-center">
        <p className="text-xs" style={{color: "var(--text-muted)"}}>
          🔮 问溜溜正在并行调用 5 个工具为你锁定最优资源
        </p>
      </div>
    </div>
  );
}
