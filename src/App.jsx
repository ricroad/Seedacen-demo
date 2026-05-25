// App — 根组件 + Tweaks 接入
// 两个轴：mode（深/浅）+ accent（无色/蓝），加任务状态、布局演示
import React from "react";
import Sidebar from "./components/Sidebar.jsx";
import Chat from "./components/Chat.jsx";
import Composer from "./components/Composer.jsx";
import Params from "./components/Params.jsx";
import Icons from "./components/icons.jsx";
import {
  TweaksPanel, TweakSection, TweakRadio, TweakSelect, useTweaks,
} from "./components/TweaksPanel.jsx";

const TWEAK_DEFAULTS = {
  mode: "dark",
  accent: "mono",
  layout: "three",
  demoState: "generating",
};

export default function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-mode", t.mode);
    document.documentElement.setAttribute("data-accent", t.accent);
  }, [t.mode, t.accent]);

  return (
    <div className="app" data-mode={t.mode} data-accent={t.accent} data-layout={t.layout}>
      <Sidebar />
      <div className="chat-wrap">
        <Chat demoState={t.demoState} />
        <Composer />
      </div>
      {t.layout !== "centered" && <Params />}

      {t.layout !== "three" && (
        <button
          className="floating-params-btn"
          onClick={() => setTweak("layout", "three")}
          title="展开参数面板"
        >
          <Icons.Settings size={14} />
          <span>参数</span>
        </button>
      )}

      <TweaksPanel title="演示控制">
        <TweakSection label="外观" />
        <TweakRadio
          label="色彩模式"
          value={t.mode}
          options={[
            { value: "dark",  label: "深色" },
            { value: "light", label: "浅色" },
          ]}
          onChange={(v) => setTweak("mode", v)}
        />
        <TweakRadio
          label="点睛色"
          value={t.accent}
          options={[
            { value: "mono", label: "无色" },
            { value: "blue", label: "系统蓝" },
          ]}
          onChange={(v) => setTweak("accent", v)}
        />

        <TweakSection label="任务状态演示" />
        <TweakSelect
          label="最新任务"
          value={t.demoState}
          options={[
            { value: "queued",     label: "排队中" },
            { value: "generating", label: "生成中" },
            { value: "success",    label: "已完成" },
            { value: "failed",     label: "失败" },
          ]}
          onChange={(v) => setTweak("demoState", v)}
        />

        <TweakSection label="布局" />
        <TweakSelect
          label="结构"
          value={t.layout}
          options={[
            { value: "three", label: "三栏" },
            { value: "two",   label: "二栏（无参数）" },
            { value: "centered", label: "极简（仅对话）" },
          ]}
          onChange={(v) => setTweak("layout", v)}
        />
      </TweaksPanel>

      <style>{`
        .chat-wrap {
          display: flex; flex-direction: column;
          min-width: 0; min-height: 0;
          background: var(--bg);
          position: relative;
        }
        [data-layout="centered"] .chat-wrap { max-width: 880px; margin: 0 auto; }

        .floating-params-btn {
          position: fixed; right: 20px; top: 18px;
          z-index: 5;
          display: inline-flex; align-items: center; gap: 6px;
          height: 30px; padding: 0 12px;
          background: var(--bg-panel-2);
          border: 0.5px solid var(--border);
          color: var(--fg);
          border-radius: 999px;
          font-size: 12.5px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.18);
          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);
        }
        .floating-params-btn:hover { color: var(--accent); }
      `}</style>
    </div>
  );
}
