// Chat — 中间任务流区域
// 顶部标题栏 + 滚动任务卡列表（最新在底部）
import React from "react";
import Icons from "./icons.jsx";
import TaskCard from "./TaskCard.jsx";

const MOCK_TASKS = [
  {
    id: "8f3a21",
    state: "success",
    time: "14:02",
    prompt: "宇航员在火星表面行走，红色沙尘扬起，远景是双月当空，戏剧性的逆光剪影，电影级镜头质感",
    attachments: [
      { name: "mars_ref.png", icon: "image" },
    ],
    params: {
      resolution: "1080p", aspect: "16:9", duration: 5, fps: 24,
      camera: "推进", seed: 84123,
    },
  },
  {
    id: "8f3a55",
    state: "success",
    time: "14:11",
    prompt: "微缩咖啡杯里的城市，一辆迷你火车绕着杯沿行驶，蒸汽与咖啡热气交织，浅景深 macro 镜头",
    params: {
      resolution: "1080p", aspect: "1:1", duration: 4, fps: 30,
      camera: "环绕", seed: 51902,
    },
  },
  {
    id: "8f3a82",
    state: "generating",
    time: "刚刚",
    prompt: "一只白色的狐狸在月光下的雪原上行走，缓慢推进的电影镜头，呼出的白气清晰可见",
    attachments: [
      { name: "fox_pose.png", icon: "image" },
      { name: "snow_ref.png", icon: "image" },
    ],
    params: {
      resolution: "1080p", aspect: "16:9", duration: 5, fps: 24,
      camera: "推进", seed: 84123,
    },
  },
];

function ChatHeader({ onToggleParams }) {
  return (
    <header className="ch-head">
      <div className="ch-head-l">
        <div className="ch-title-row">
          <h1 className="ch-title">雪山日出延时摄影</h1>
          <span className="chip">{MOCK_TASKS.length} 个任务</span>
        </div>
        <div className="ch-sub">
          <span className="mono">vid_gen_v2</span>
          <span className="ch-dot" />
          <span>共 12 分 23 秒生成时长</span>
        </div>
      </div>
      <div className="ch-head-r">
        <button className="btn ghost" onClick={onToggleParams}>
          <Icons.Settings size={14} />
          <span>参数</span>
        </button>
        <button className="btn icon ghost"><Icons.More size={15} /></button>
      </div>

      <style>{`
        .ch-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 22px; gap: 14px;
          border-bottom: 0.5px solid var(--border);
          background: var(--bg);
          position: sticky; top: 0; z-index: 2;
        }
        .ch-head-l { min-width: 0; }
        .ch-title-row { display: flex; align-items: center; gap: 10px; }
        .ch-title {
          font-size: 18px; font-weight: 600; margin: 0;
          color: var(--fg-strong);
          letter-spacing: -0.01em;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ch-sub {
          display: flex; align-items: center; gap: 8px;
          font-size: 11.5px; color: var(--fg-mute); margin-top: 4px;
        }
        .ch-dot { width: 3px; height: 3px; background: var(--fg-mute); border-radius: 50%; }
        .ch-head-r { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
        .ch-head-r .btn { height: 30px; padding: 0 10px; font-size: 12.5px; }
      `}</style>
    </header>
  );
}

export default function Chat({ demoState }) {
  const latestIdx = MOCK_TASKS.length - 1;
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [demoState]);

  return (
    <main className="pane chat">
      <ChatHeader />
      <div ref={scrollRef} className="ch-scroll">
        <div className="ch-day">
          <span className="ch-day-line" />
          <span className="ch-day-label mono">今天 · 5月25日</span>
          <span className="ch-day-line" />
        </div>
        {MOCK_TASKS.map((t, i) => (
          <TaskCard
            key={t.id + (i === latestIdx ? demoState : "")}
            task={t}
            idx={i}
            isLatest={i === latestIdx}
            demoState={i === latestIdx ? demoState : null}
          />
        ))}
        <div className="ch-tip">
          <Icons.Sparkles size={12} />
          <span>提示：所有生成都基于历史任务的上下文，可以追加描述来微调画面</span>
        </div>
      </div>

      <style>{`
        .ch-scroll {
          flex: 1; min-height: 0;
          overflow-y: auto;
          padding: 18px 22px 18px;
          display: flex; flex-direction: column; gap: 16px;
        }
        .ch-scroll > * { flex-shrink: 0; }
        .ch-day {
          display: flex; align-items: center; gap: 12px;
          padding: 4px 0;
        }
        .ch-day-line { flex: 1; height: 0.5px; background: var(--border); }
        .ch-day-label { font-size: 10.5px; color: var(--fg-mute); letter-spacing: 0.04em; }

        .ch-empty {
          padding: 60px 20px;
          text-align: center;
          color: var(--fg-dim);
        }
        .ch-empty-orb {
          width: 56px; height: 56px; border-radius: 50%;
          background: var(--bg-elev);
          color: var(--fg-dim);
          display: inline-flex; align-items: center; justify-content: center;
          margin-bottom: 16px;
        }
        .ch-empty-title { font-size: 18px; color: var(--fg-strong); font-weight: 500; margin-bottom: 6px; }
        .ch-empty-sub { font-size: 13px; color: var(--fg-dim); }

        .ch-tip {
          display: inline-flex; align-self: center; align-items: center; gap: 6px;
          padding: 5px 12px;
          background: var(--bg-elev);
          border: 0.5px solid var(--border);
          border-radius: 999px;
          font-size: 11px; color: var(--fg-mute);
          margin: 4px 0 8px;
        }
        .ch-tip svg { color: var(--accent); }
      `}</style>
    </main>
  );
}
