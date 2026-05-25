// Sidebar — 左侧历史会话列表
// 模拟 ChatGPT 风格：新建会话 + 搜索 + 时间分组列表 + 底部用户
import React from "react";
import Icons from "./icons.jsx";

const SIDE_HISTORY = [
  { group: "今天", items: [
    { id: "h1", title: "雪山日出延时摄影", preview: "1080p · 5s · 16:9", state: "success", active: true },
    { id: "h2", title: "未来都市霓虹街景", preview: "720p · 6s · 9:16", state: "generating" },
    { id: "h3", title: "宇航员漂浮在火星上空", preview: "1080p · 4s · 16:9", state: "success" },
  ]},
  { group: "昨天", items: [
    { id: "h4", title: "水墨风格的山水长卷镜头平移", preview: "1080p · 8s · 21:9", state: "success" },
    { id: "h5", title: "咖啡杯里的微缩世界 macro", preview: "720p · 4s · 1:1", state: "success" },
    { id: "h6", title: "失败任务 · 角色一致性差", preview: "重试 2 次", state: "failed" },
  ]},
  { group: "本周", items: [
    { id: "h7", title: "汽车穿越霓虹隧道", preview: "1080p · 6s · 16:9", state: "success" },
    { id: "h8", title: "口型同步演示 · 中文播报", preview: "音频驱动", state: "success" },
    { id: "h9", title: "图生视频 · 静态海报扩展", preview: "首帧 + 尾帧", state: "success" },
  ]},
];

const stateDot = {
  success: "var(--success)",
  generating: "var(--info)",
  failed: "var(--danger)",
  queued: "var(--warning)",
};

export default function Sidebar({ onNew }) {
  const [active, setActive] = React.useState("h1");
  const [query, setQuery] = React.useState("");

  return (
    <aside className="pane sidebar">
      <div className="sb-head">
        <div className="sb-brand">
          <Icons.Logo size={20} />
          <div className="sb-brand-name">
            Seedance <span className="sb-brand-ver">2.0</span>
          </div>
        </div>
        <button className="btn icon ghost" title="折叠侧栏" aria-label="折叠侧栏">
          <Icons.Layers size={15} />
        </button>
      </div>

      <div className="sb-actions">
        <button className="sb-new" onClick={onNew}>
          <span className="sb-new-icon"><Icons.Plus size={14} sw={2}/></span>
          <span>新建生成</span>
          <span className="sb-kbd mono">⌘N</span>
        </button>
      </div>

      <div className="sb-search">
        <Icons.Search size={13} />
        <input
          type="text"
          placeholder="搜索历史任务"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button className="sb-search-x" onClick={() => setQuery("")}>
            <Icons.Close size={12} />
          </button>
        )}
      </div>

      <nav className="sb-list">
        {SIDE_HISTORY.map((grp) => (
          <div key={grp.group} className="sb-group">
            <div className="sb-group-label">{grp.group}</div>
            {grp.items
              .filter((it) => !query || it.title.includes(query))
              .map((it) => (
                <button
                  key={it.id}
                  className={"sb-item" + (active === it.id ? " is-active" : "")}
                  onClick={() => setActive(it.id)}
                >
                  <span
                    className="sb-item-dot"
                    style={{ background: stateDot[it.state] }}
                  />
                  <div className="sb-item-body">
                    <div className="sb-item-title">{it.title}</div>
                    <div className="sb-item-meta mono">{it.preview}</div>
                  </div>
                  {it.state === "generating" && (
                    <span className="spinner" style={{ width: 11, height: 11 }} />
                  )}
                </button>
              ))}
          </div>
        ))}
      </nav>

      <style>{`
        .sb-head { display: flex; align-items: center; justify-content: space-between;
          padding: 14px var(--pane-pad) 10px; }
        .sb-brand { display: flex; align-items: center; gap: 8px; }
        .sb-brand-name { font-size: 15px; font-weight: 600; color: var(--fg-strong);
          letter-spacing: -0.01em; }
        .sb-brand-ver { color: var(--fg-dim); font-weight: 400; font-family: var(--font-mono); font-size: 12px; }
        .sb-brand-pro { padding: 0 6px; height: 18px; font-size: 9.5px; letter-spacing: 0.08em; }

        .sb-actions { padding: 4px var(--pane-pad) 8px; }
        .sb-new { width: 100%; display: flex; align-items: center; gap: 10px;
          height: 34px; padding: 0 12px;
          border: 0.5px solid var(--border);
          background: var(--bg-elev);
          color: var(--fg);
          border-radius: var(--radius);
          font-size: 13px; font-weight: 500;
          letter-spacing: -0.01em;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .sb-new:hover { background: var(--bg-elev-2); border-color: var(--border-strong); }
        .sb-new-icon {
          width: 18px; height: 18px; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          background: var(--bg-action); color: var(--fg-action);
        }
        .sb-kbd { margin-left: auto; font-size: 11px; color: var(--fg-mute); }

        .sb-search { display: flex; align-items: center; gap: 7px;
          margin: 0 var(--pane-pad) 8px; padding: 0 10px; height: 30px;
          border: 0.5px solid var(--border); border-radius: var(--radius-sm);
          background: var(--bg-input);
          color: var(--fg-dim);
        }
        .sb-search:focus-within { border-color: var(--accent); }
        .sb-search input { flex: 1; min-width: 0; border: 0; background: transparent;
          outline: none; font-size: 12.5px; }
        .sb-search input::placeholder { color: var(--fg-mute); }
        .sb-search-x { background: transparent; border: 0; color: var(--fg-mute);
          padding: 2px; display: flex; }
        .sb-search-x:hover { color: var(--fg); }

        .sb-list { flex: 1; overflow-y: auto; padding: 4px var(--pane-pad) 12px; min-height: 0; }
        .sb-group { margin-bottom: 14px; }
        .sb-group-label { font-size: 10.5px; font-weight: 500; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--fg-mute);
          padding: 4px 8px 6px; }

        .sb-item { width: 100%; display: flex; align-items: center; gap: 10px;
          padding: 7px 8px; background: transparent; border: 0; border-radius: var(--radius-sm);
          text-align: left;
          transition: background 0.12s ease;
        }
        .sb-item:hover { background: var(--bg-elev); }
        .sb-item.is-active {
          background: var(--bg-elev);
        }
        .sb-item-dot {
          width: 6px; height: 6px; border-radius: 50%;
          flex-shrink: 0;
          box-shadow: 0 0 0 2px color-mix(in srgb, currentColor 20%, transparent);
        }
        .sb-item-body { flex: 1; min-width: 0; }
        .sb-item-title { font-size: 13px; color: var(--fg);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-item-meta { font-size: 10.5px; color: var(--fg-mute); margin-top: 2px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .sb-foot {
          border-top: 0.5px solid var(--border);
          padding: 12px var(--pane-pad);
          display: flex; flex-direction: column; gap: 10px;
        }
        .sb-quota { display: flex; flex-direction: column; gap: 5px; }
        .sb-quota-head { display: flex; justify-content: space-between;
          font-size: 11px; color: var(--fg-dim); }
        .sb-quota-bar { height: 3px; background: var(--bg-elev); border-radius: 999px; overflow: hidden; }
        .sb-quota-fill { height: 100%; background: var(--accent);
          border-radius: 999px; }

        .sb-user { width: 100%; display: flex; align-items: center; gap: 10px;
          padding: 6px; background: transparent; border: 0; border-radius: var(--radius-sm);
          text-align: left; }
        .sb-user:hover { background: var(--bg-elev); }
        .sb-avatar { width: 28px; height: 28px; border-radius: 50%;
          background: var(--bg-elev-2);
          color: var(--fg); font-weight: 600; font-size: 12.5px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; }
        .sb-user-info { flex: 1; min-width: 0; }
        .sb-user-name { font-size: 12.5px; color: var(--fg); font-weight: 500; }
        .sb-user-team { font-size: 10.5px; color: var(--fg-mute);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      `}</style>
    </aside>
  );
}
