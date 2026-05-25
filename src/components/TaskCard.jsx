// TaskCard — 任务卡：每次生成一张卡片，包含 prompt、参数 chips、状态可视化、操作栏
// 4 种状态：queued / generating / success / failed
import React from "react";
import Icons from "./icons.jsx";

const STATE_META = {
  queued:     { label: "排队中",   color: "var(--warning)", icon: "Clock" },
  generating: { label: "生成中",   color: "var(--info)",    icon: "Bolt" },
  success:    { label: "已完成",   color: "var(--success)", icon: "Check" },
  failed:     { label: "生成失败", color: "var(--danger)",  icon: "Warning" },
};

const PARAM_CHIPS = (p) => [
  p.resolution, p.aspect, `${p.duration}s`, `${p.fps}fps`,
  p.camera, `seed ${p.seed}`,
];

function VideoPoster({ idx = 0, prompt }) {
  const seed = (idx * 47 + prompt.length * 13) % 360;
  return (
    <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"
         style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`g-${idx}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${seed}, 50%, 35%)`}/>
          <stop offset="60%" stopColor={`hsl(${(seed + 40) % 360}, 45%, 18%)`}/>
          <stop offset="100%" stopColor={`hsl(${(seed + 80) % 360}, 60%, 10%)`}/>
        </linearGradient>
        <radialGradient id={`r-${idx}`} cx="0.3" cy="0.3" r="0.8">
          <stop offset="0%" stopColor={`hsl(${seed}, 90%, 70%)`} stopOpacity="0.4"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
      </defs>
      <rect width="800" height="450" fill={`url(#g-${idx})`}/>
      <rect width="800" height="450" fill={`url(#r-${idx})`}/>
      <circle cx="580" cy="120" r="60" fill={`hsl(${seed}, 80%, 65%)`} fillOpacity="0.6"/>
      <path d="M0 320 Q200 260 400 300 T800 280 L800 450 L0 450 Z"
            fill={`hsl(${(seed + 30) % 360}, 30%, 8%)`} fillOpacity="0.7"/>
      <path d="M0 380 Q200 340 400 360 T800 340 L800 450 L0 450 Z"
            fill={`hsl(${(seed + 60) % 360}, 40%, 5%)`} fillOpacity="0.85"/>
    </svg>
  );
}

function StateBadge({ state }) {
  const m = STATE_META[state];
  const Ico = Icons[m.icon];
  return (
    <span className="tc-state" style={{ "--state": m.color }}>
      <span className="tc-state-dot" />
      <Ico size={12} sw={2} />
      <span>{m.label}</span>
    </span>
  );
}

function QueuedBody() {
  return (
    <div className="tc-queued">
      <div className="tc-queue-orbit">
        <div className="tc-queue-orbit-ring"/>
        <div className="tc-queue-orbit-ring tc-queue-orbit-ring-2"/>
        <div className="tc-queue-num mono tnum">#3</div>
      </div>
      <div className="tc-queued-info">
        <div className="tc-queued-title">前面还有 <b className="mono tnum">2</b> 个任务</div>
        <div className="tc-queued-sub">预计等待 <span className="mono">12 - 18</span> 秒</div>
      </div>
    </div>
  );
}

function GeneratingBody({ prompt, idx }) {
  const [progress, setProgress] = React.useState(12);
  const [eta, setEta] = React.useState(38);
  const [phase, setPhase] = React.useState("初始化潜空间");
  React.useEffect(() => {
    const t = setInterval(() => {
      setProgress((p) => {
        const next = p + (Math.random() * 2.5);
        if (next > 96) return 12;
        return next;
      });
      setEta((e) => Math.max(2, e - 1));
    }, 600);
    return () => clearInterval(t);
  }, []);
  React.useEffect(() => {
    if (progress < 20) setPhase("初始化潜空间");
    else if (progress < 45) setPhase("生成关键帧 · 4 / 24");
    else if (progress < 75) setPhase("时序扩散采样");
    else setPhase("超分辨率重建");
  }, [progress]);

  return (
    <div className="tc-gen">
      <div className="tc-gen-stage">
        <VideoPoster idx={idx} prompt={prompt} />
        <div className="tc-gen-veil" />
        <div className="tc-gen-overlay">
          <div className="tc-gen-phase">
            <span className="spinner" />
            <span>{phase}</span>
          </div>
        </div>
      </div>
      <div className="tc-gen-progress">
        <div className="tc-gen-bar">
          <div className="tc-gen-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="tc-gen-meta">
          <span className="mono tnum tc-gen-pct">{progress.toFixed(0)}%</span>
          <span className="tc-gen-eta">预计还需 <span className="mono tnum">{eta}</span>s</span>
          <button className="btn ghost tc-gen-cancel">
            <Icons.Stop size={11} /> 取消
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessBody({ prompt, idx }) {
  const [playing, setPlaying] = React.useState(false);
  const [pos, setPos] = React.useState(0.18);
  React.useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setPos((p) => (p + 0.008) % 1);
    }, 80);
    return () => clearInterval(t);
  }, [playing]);
  return (
    <div className="tc-success" onMouseEnter={() => setPlaying(true)} onMouseLeave={() => setPlaying(false)}>
      <div className="tc-video">
        <VideoPoster idx={idx} prompt={prompt} />
        <div className={"tc-video-play " + (playing ? "is-playing" : "")}>
          {playing ? <Icons.Pause size={22} /> : <Icons.Play size={22} />}
        </div>
        <div className="tc-video-hint mono">悬停预览 · 点击全屏</div>
        <div className="tc-video-time mono tnum">
          {(pos * 5).toFixed(1)}s / 5.0s
        </div>
      </div>
      <div className="tc-video-scrub">
        <div className="tc-video-track">
          <div className="tc-video-track-fill" style={{ width: `${pos * 100}%` }} />
          <div className="tc-video-track-thumb" style={{ left: `${pos * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function FailedBody() {
  return (
    <div className="tc-failed">
      <div className="tc-fail-icon">
        <Icons.Warning size={20} />
      </div>
      <div className="tc-fail-body">
        <div className="tc-fail-title">生成失败 · CONTENT_POLICY_VIOLATION</div>
        <div className="tc-fail-msg">
          提示词中包含暂不支持的人物特征描述（明星姓名）。请编辑后重试，或参考
          <a href="#" className="tc-link">提示词规范 ↗</a>
        </div>
        <div className="tc-fail-trace mono">
          <div className="tc-trace-row">
            <span className="tc-trace-k">request_id</span>
            <span className="tc-trace-v">req_7f3a9c12-bd44-4e1a-9c80-a8b1d5e3</span>
          </div>
          <div className="tc-trace-row">
            <span className="tc-trace-k">error_code</span>
            <span className="tc-trace-v">40031</span>
          </div>
          <div className="tc-trace-row">
            <span className="tc-trace-k">duration</span>
            <span className="tc-trace-v">2.4s</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TaskCard({ task, idx, isLatest = false, demoState = null }) {
  const state = (isLatest && demoState) || task.state;

  return (
    <article className={`tc tc-${state}`} style={{ animation: "sd-card-in 0.4s ease both" }}>
      <header className="tc-head">
        <div className="tc-head-left">
          <StateBadge state={state} />
          <span className="tc-id mono">#{task.id}</span>
        </div>
        <div className="tc-head-right">
          <span className="tc-time mono">{task.time}</span>
          <button className="btn icon ghost"><Icons.More size={14} /></button>
        </div>
      </header>

      <div className="tc-prompt">
        <div className="tc-prompt-text">{task.prompt}</div>
        {task.attachments && task.attachments.length > 0 && (
          <div className="tc-attach-row">
            {task.attachments.map((a, i) => (
              <div key={i} className="tc-attach">
                <span className="tc-attach-ico">{a.icon === "image"
                  ? <Icons.Image size={11} /> : a.icon === "video"
                  ? <Icons.Video size={11} /> : <Icons.Audio size={11} />}</span>
                <span className="tc-attach-name">{a.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {state === "queued"     && <QueuedBody />}
      {state === "generating" && <GeneratingBody prompt={task.prompt} idx={idx} />}
      {state === "success"    && <SuccessBody    prompt={task.prompt} idx={idx} />}
      {state === "failed"     && <FailedBody />}

      <footer className="tc-foot">
        <div className="tc-chips">
          {PARAM_CHIPS(task.params).map((c, i) => (
            <span key={i} className="chip">{c}</span>
          ))}
        </div>
        <div className="tc-actions">
          {state === "success" && (
            <>
              <button className="btn ghost"><Icons.Download size={13} /> 下载</button>
              <button className="btn"><Icons.Refresh size={13} /> 重新生成</button>
            </>
          )}
          {state === "failed" && (
            <>
              <button className="btn ghost"><Icons.Edit size={13} /> 编辑提示词</button>
              <button className="btn primary"><Icons.Refresh size={13} /> 重试</button>
            </>
          )}
          {state === "generating" && (
            <div className="tc-foot-hint">生成时长约 30 - 60s，可同时排队 5 个任务</div>
          )}
          {state === "queued" && (
            <div className="tc-foot-hint">系统会自动在前序任务完成后启动</div>
          )}
        </div>
      </footer>

      <style>{`
        .tc {
          background: var(--bg-panel);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-card);
          transition: border-color 0.2s ease, transform 0.2s ease;
        }
        .tc:hover { border-color: var(--border-strong); }

        .tc-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 14px 8px;
        }
        .tc-head-left, .tc-head-right { display: flex; align-items: center; gap: 10px; }
        .tc-id { font-size: 11px; color: var(--fg-mute); }
        .tc-time { font-size: 11px; color: var(--fg-mute); }

        .tc-state {
          display: inline-flex; align-items: center; gap: 6px;
          height: 20px; padding: 0 2px;
          color: var(--state);
          font-size: 12px; font-weight: 500;
          letter-spacing: -0.01em;
        }
        .tc-state-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--state);
        }
        .tc-state svg { display: none; }
        .tc-generating .tc-state-dot { animation: sd-pulse-glow 1.2s ease-in-out infinite; }

        .tc-prompt {
          padding: 4px 14px 12px;
        }
        .tc-prompt-text {
          font-size: 14.5px; color: var(--fg-strong); line-height: 1.55;
          font-weight: 500;
          text-wrap: pretty;
        }
        .tc-attach-row { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
        .tc-attach {
          display: inline-flex; align-items: center; gap: 5px;
          height: 22px; padding: 0 8px 0 6px;
          background: var(--bg-elev);
          border-radius: 6px;
          font-size: 11px; color: var(--fg-dim);
          font-family: var(--font-mono);
        }
        .tc-attach-ico { color: var(--fg); display: inline-flex; }

        .tc-success { padding: 0 14px 12px; }
        .tc-video {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: var(--radius);
          overflow: hidden;
          background: #000;
          cursor: pointer;
        }
        .tc-video-play {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(0,0,0,0.0);
          transition: background 0.3s ease;
          color: #fff;
        }
        .tc-video:hover .tc-video-play,
        .tc-video-play.is-playing { background: rgba(0,0,0,0.25); }
        .tc-video-play > svg {
          background: rgba(255,255,255,0.95); color: #000;
          width: 48px; height: 48px; padding: 12px;
          border-radius: 50%;
          opacity: 0; transform: scale(0.85);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .tc-video:hover .tc-video-play > svg { opacity: 1; transform: scale(1); }
        .tc-video-hint {
          position: absolute; left: 10px; bottom: 10px;
          color: rgba(255,255,255,0.8);
          font-size: 10.5px; letter-spacing: 0.04em;
          background: rgba(0,0,0,0.4);
          padding: 3px 8px; border-radius: 999px;
          backdrop-filter: blur(6px);
        }
        .tc-video-time {
          position: absolute; right: 10px; bottom: 10px;
          color: rgba(255,255,255,0.9);
          font-size: 10.5px;
          background: rgba(0,0,0,0.4);
          padding: 3px 8px; border-radius: 999px;
          backdrop-filter: blur(6px);
        }
        .tc-video-scrub { padding: 8px 4px 0; }
        .tc-video-track {
          position: relative;
          height: 3px; background: var(--bg-elev); border-radius: 999px;
          cursor: pointer;
        }
        .tc-video-track-fill {
          position: absolute; left: 0; top: 0; bottom: 0;
          background: var(--accent); border-radius: 999px;
        }
        .tc-video-track-thumb {
          position: absolute; top: 50%;
          width: 10px; height: 10px; margin-left: -5px;
          background: #fff; border-radius: 50%;
          transform: translateY(-50%);
          box-shadow: 0 0 0 2px var(--bg-panel);
        }

        .tc-gen { padding: 0 14px 12px; }
        .tc-gen-stage {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: var(--radius);
          overflow: hidden;
          background: var(--bg-elev);
        }
        .tc-gen-stage > svg { filter: blur(28px) saturate(1.1); transform: scale(1.1); }
        .tc-gen-veil {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0.25);
        }
        .tc-gen-overlay {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .tc-gen-phase {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 8px 14px 8px 12px;
          background: rgba(0,0,0,0.55);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          backdrop-filter: blur(20px) saturate(180%);
          color: #fff; font-size: 12.5px; font-weight: 500;
          border-radius: 999px;
          border: 0.5px solid rgba(255,255,255,0.18);
        }
        .tc-gen-phase .spinner {
          border-color: rgba(255,255,255,0.25);
          border-top-color: #fff;
        }

        .tc-gen-progress { display: flex; flex-direction: column; gap: 10px; padding: 14px 4px 0; }
        .tc-gen-bar {
          height: 4px; background: var(--bg-elev);
          border-radius: 999px; overflow: hidden;
          position: relative;
        }
        .tc-gen-fill {
          height: 100%; border-radius: 999px;
          background: var(--accent);
          transition: width 0.5s ease;
        }
        .tc-gen-meta {
          display: flex; align-items: center; gap: 14px;
          font-size: 12.5px; color: var(--fg-dim);
        }
        .tc-gen-pct { color: var(--fg-strong); font-weight: 600; min-width: 38px; }
        .tc-gen-cancel { margin-left: auto; height: 26px; padding: 0 10px; font-size: 12px; }

        .tc-queued {
          display: flex; align-items: center; gap: 16px;
          padding: 18px;
          margin: 0 14px 12px;
          background: var(--bg-elev);
          border-radius: var(--radius);
        }
        .tc-queue-orbit {
          position: relative; width: 44px; height: 44px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          background: var(--bg-panel);
          border-radius: 50%;
        }
        .tc-queue-orbit-ring,
        .tc-queue-orbit-ring-2 { display: none; }
        .tc-queue-num {
          font-size: 15px; font-weight: 600;
          color: var(--warning);
        }
        .tc-queued-title { font-size: 14px; color: var(--fg); }
        .tc-queued-title b { color: var(--fg-strong); font-weight: 600; }
        .tc-queued-sub { font-size: 12.5px; color: var(--fg-dim); margin-top: 2px; }

        .tc-failed {
          display: flex; gap: 14px;
          padding: 16px 18px;
          margin: 0 14px 12px;
          background: var(--bg-elev);
          border-radius: var(--radius);
        }
        .tc-fail-icon {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(255, 69, 58, 0.15);
          color: var(--danger);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .tc-fail-body { flex: 1; min-width: 0; }
        .tc-fail-title { font-size: 13.5px; color: var(--fg-strong); font-weight: 600;
          margin-bottom: 4px; letter-spacing: -0.01em; }
        .tc-fail-msg { font-size: 13px; color: var(--fg-dim); line-height: 1.55; }
        .tc-link { color: var(--accent); text-decoration: none; margin-left: 4px; }
        .tc-link:hover { text-decoration: underline; }
        .tc-fail-trace {
          margin-top: 10px;
          padding: 10px 12px;
          background: var(--bg-panel);
          border-radius: var(--radius-sm);
          font-size: 11px;
          display: flex; flex-direction: column; gap: 4px;
        }
        .tc-trace-row { display: flex; gap: 10px; }
        .tc-trace-k { color: var(--fg-mute); min-width: 80px; }
        .tc-trace-v { color: var(--fg-dim); }

        .tc-foot {
          padding: 12px 14px 14px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; flex-wrap: wrap;
        }
        .tc-chips { display: flex; gap: 5px; flex-wrap: wrap; }
        .tc-actions { display: flex; align-items: center; gap: 2px; }
        .tc-actions .btn { height: 26px; padding: 0 9px; font-size: 12px; }
        .tc-foot-hint { font-size: 11.5px; color: var(--fg-mute); }
      `}</style>
    </article>
  );
}
