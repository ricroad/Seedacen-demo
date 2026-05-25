// Composer — 底部多模态输入栏
// 模式：文生视频 / 图生视频 / 视频转视频 / 多帧 / 口型同步
// 每个模式动态显示不同的附件槽位
import React from "react";
import Icons from "./icons.jsx";

const MODES = [
  { id: "t2v", label: "文生视频", icon: "Sparkles", slots: [] },
  { id: "i2v", label: "图生视频", icon: "Image",
    slots: [
      { key: "first", label: "首帧", icon: "Image", required: true },
      { key: "last",  label: "尾帧", icon: "Frame", required: false },
    ] },
  { id: "v2v", label: "视频转视频", icon: "Video",
    slots: [
      { key: "ref", label: "参考视频", icon: "Video", required: true },
      { key: "mask", label: "Mask 区域", icon: "Mask", required: false },
    ] },
  { id: "multi", label: "多图一致性", icon: "Layers",
    slots: [
      { key: "char", label: "角色参考", icon: "Image", required: true, multi: true },
    ] },
  { id: "lip", label: "口型同步", icon: "Audio",
    slots: [
      { key: "char", label: "角色图", icon: "Image", required: true },
      { key: "audio", label: "音频", icon: "Audio", required: true },
    ] },
];

const PROMPT_SUGGESTIONS = [
  "电影感长镜头", "微距特写", "运镜推进", "慢动作 120fps",
  "黄昏暖色调", "赛博朋克", "水墨风格", "胶片颗粒",
];

function SlotPreview({ files, onRemove }) {
  if (files.length === 0) return null;
  return (
    <div className="cm-slot-preview">
      {files.map((f, i) => (
        <div key={i} className="cm-slot-thumb">
          <div className="cm-slot-thumb-bg" style={{
            background: `linear-gradient(135deg, hsl(${f.hue}, 60%, 30%), hsl(${(f.hue+60)%360}, 55%, 18%))`
          }} />
          <div className="cm-slot-thumb-label mono">{f.name}</div>
          <button className="cm-slot-thumb-x" onClick={(e) => { e.stopPropagation(); onRemove(i); }}>
            <Icons.Close size={10} sw={2.4} />
          </button>
        </div>
      ))}
    </div>
  );
}

function Slot({ slot, files, onAdd, onRemove }) {
  const Ico = Icons[slot.icon];
  const [drag, setDrag] = React.useState(false);

  return (
    <div
      className={"cm-slot " + (drag ? "is-drag " : "") + (files.length > 0 ? "is-filled" : "")}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); onAdd(); }}
      onClick={onAdd}
    >
      <div className="cm-slot-ico"><Ico size={14} /></div>
      <div className="cm-slot-info">
        <div className="cm-slot-label">
          {slot.label}
          {slot.required && <span className="cm-slot-req">*</span>}
        </div>
        <div className="cm-slot-hint">
          {files.length > 0
            ? `已添加 ${files.length} 项${slot.multi ? "（最多 4 张）" : ""}`
            : `点击或拖拽${slot.icon === "Audio" ? "音频" : slot.icon === "Video" ? "视频" : "图片"}至此`}
        </div>
      </div>
      <SlotPreview files={files} onRemove={onRemove} />
    </div>
  );
}

export default function Composer({ onSubmit }) {
  const [mode, setMode] = React.useState("t2v");
  const [text, setText] = React.useState("一只白色的狐狸在月光下的雪原上行走，缓慢推进的电影镜头，呼出的白气清晰可见");
  const [slotFiles, setSlotFiles] = React.useState({});
  const textareaRef = React.useRef(null);

  React.useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(180, ta.scrollHeight) + "px";
  }, [text]);

  const currentMode = MODES.find((m) => m.id === mode);

  const addToSlot = (key) => {
    setSlotFiles((s) => {
      const list = s[key] || [];
      const hue = Math.floor(Math.random() * 360);
      const name = key === "audio"
        ? `audio_${(list.length+1).toString().padStart(2,"0")}.wav`
        : key.includes("video") || key === "ref"
        ? `clip_${(list.length+1).toString().padStart(2,"0")}.mp4`
        : `img_${(list.length+1).toString().padStart(2,"0")}.png`;
      return { ...s, [key]: [...list, { name, hue }] };
    });
  };
  const removeFromSlot = (key, i) => {
    setSlotFiles((s) => ({ ...s, [key]: (s[key] || []).filter((_, j) => j !== i) }));
  };

  const charCount = text.length;
  const submitDisabled = text.trim().length === 0;

  return (
    <div className="composer">
      <div className="cm-modes-row">
        <div className="cm-modes">
          {MODES.map((m) => {
            const Ico = Icons[m.icon];
            return (
              <button
                key={m.id}
                className={"cm-mode " + (mode === m.id ? "is-active" : "")}
                onClick={() => setMode(m.id)}
              >
                <Ico size={13} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
        <div className="cm-modes-fill" />
      </div>

      {currentMode.slots.length > 0 && (
        <div className="cm-slots">
          {currentMode.slots.map((s) => (
            <Slot
              key={s.key}
              slot={s}
              files={slotFiles[s.key] || []}
              onAdd={() => addToSlot(s.key)}
              onRemove={(i) => removeFromSlot(s.key, i)}
            />
          ))}
        </div>
      )}

      <div className="cm-box">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="描述你想生成的视频画面 — 镜头、主体、动作、光线、风格…&#10;支持中英文，Shift + Enter 换行，Enter 提交"
          rows={2}
        />

        <div className="cm-tools">
          <div className="cm-tools-left">
            <button className="cm-tool" title="反向提示词">
              <Icons.Close size={14} />
              <span>负面词</span>
            </button>
            <div className="cm-tool-sep" />
            <button className="cm-tool" title="附加图片">
              <Icons.Image size={14} />
            </button>
            <button className="cm-tool" title="附加视频">
              <Icons.Video size={14} />
            </button>
            <button className="cm-tool" title="附加音频">
              <Icons.Audio size={14} />
            </button>
          </div>
          <div className="cm-tools-right">
            <span className="cm-count mono">
              <span className={charCount > 800 ? "cm-count-warn" : ""}>{charCount}</span>
              <span className="cm-count-max">/ 1000</span>
            </span>
            <div className="cm-submit-wrap">
              <button
                className={"cm-submit " + (submitDisabled ? "is-disabled" : "")}
                onClick={() => !submitDisabled && onSubmit && onSubmit(text)}
                disabled={submitDisabled}
              >
                <span>生成</span>
                <Icons.Send size={14} sw={2} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="cm-suggest">
        <span className="cm-suggest-label">补充风格</span>
        {PROMPT_SUGGESTIONS.map((s) => (
          <button
            key={s}
            className="cm-suggest-chip"
            onClick={() => setText((t) => t.trim() ? t + "，" + s : s)}
          >
            + {s}
          </button>
        ))}
      </div>

      <style>{`
        .composer {
          padding: 12px var(--pane-pad) 14px;
          display: flex; flex-direction: column; gap: 10px;
          background: var(--bg);
          position: relative;
        }
        .composer::before {
          content: ""; position: absolute; left: 0; right: 0; top: -32px; height: 32px;
          background: linear-gradient(to top, var(--bg), transparent);
          pointer-events: none;
        }

        .cm-modes-row {
          display: flex; align-items: center; gap: 8px;
        }
        .cm-modes {
          display: flex; align-items: center; gap: 2px;
          padding: 3px;
          background: var(--bg-elev);
          border-radius: var(--radius-sm);
        }
        .cm-mode {
          position: relative;
          display: inline-flex; align-items: center; gap: 6px;
          height: 26px; padding: 0 12px;
          background: transparent; border: 0;
          color: var(--fg-dim);
          font-size: 12.5px; font-weight: 500;
          letter-spacing: -0.01em;
          border-radius: 5px;
          transition: color 0.15s ease, background 0.15s ease;
        }
        .cm-mode:hover { color: var(--fg); }
        .cm-mode.is-active {
          color: var(--fg-strong);
          background: var(--bg-panel-2);
          box-shadow: 0 0 0 0.5px var(--border), 0 1px 2px rgba(0,0,0,0.08);
        }
        .cm-modes-fill { flex: 1; }
        .cm-template-btn { height: 26px; font-size: 12px; padding: 0 10px; }
        .cm-modes .btn { height: 26px; font-size: 12px; padding: 0 10px; }

        .cm-slots {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 8px;
        }
        .cm-slot {
          position: relative;
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px;
          background: var(--bg-input);
          border: 0.5px dashed var(--border-strong);
          border-radius: var(--radius);
          cursor: pointer;
          transition: all 0.15s ease;
          min-height: 50px;
        }
        .cm-slot:hover { border-color: var(--accent); background: var(--bg-elev); }
        .cm-slot.is-drag { border-color: var(--accent); background: var(--accent-glow); border-style: solid; }
        .cm-slot.is-filled { border-style: solid; border-color: var(--border); }
        .cm-slot-ico {
          width: 32px; height: 32px; border-radius: var(--radius-sm);
          background: var(--bg-elev); color: var(--accent);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .cm-slot-info { flex: 1; min-width: 0; }
        .cm-slot-label { font-size: 12.5px; color: var(--fg); font-weight: 500; }
        .cm-slot-req { color: var(--danger); margin-left: 3px; }
        .cm-slot-hint { font-size: 11px; color: var(--fg-mute); margin-top: 1px; }
        .cm-slot-preview { display: flex; gap: 6px; }
        .cm-slot-thumb {
          position: relative;
          width: 36px; height: 36px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          border: 0.5px solid var(--border-strong);
          flex-shrink: 0;
        }
        .cm-slot-thumb-bg { position: absolute; inset: 0; }
        .cm-slot-thumb-label {
          position: absolute; left: 0; right: 0; bottom: 0;
          padding: 1px 3px;
          font-size: 8.5px; color: #fff;
          background: rgba(0,0,0,0.6);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .cm-slot-thumb-x {
          position: absolute; top: 2px; right: 2px;
          width: 14px; height: 14px;
          border: 0; border-radius: 50%;
          background: rgba(0,0,0,0.7); color: #fff;
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity 0.15s ease;
        }
        .cm-slot-thumb:hover .cm-slot-thumb-x { opacity: 1; }

        .cm-box {
          background: var(--bg-panel);
          border: 0.5px solid var(--border-strong);
          border-radius: var(--radius-lg);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          overflow: hidden;
        }
        .cm-box:focus-within {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-glow);
        }
        .cm-box textarea {
          width: 100%; min-height: 60px; max-height: 180px;
          padding: 14px 16px 4px;
          border: 0; background: transparent;
          color: var(--fg-strong);
          font-size: 14.5px; line-height: 1.55;
          resize: none; outline: none;
          font-family: inherit;
        }
        .cm-box textarea::placeholder { color: var(--fg-mute); white-space: pre-line; }

        .cm-tools {
          display: flex; align-items: center; justify-content: space-between;
          padding: 6px 8px 8px 8px;
        }
        .cm-tools-left, .cm-tools-right { display: flex; align-items: center; gap: 4px; }
        .cm-tool {
          display: inline-flex; align-items: center; gap: 5px;
          height: 28px; padding: 0 10px;
          border: 0; background: transparent;
          color: var(--fg-dim);
          border-radius: var(--radius-sm);
          font-size: 12px;
        }
        .cm-tool:hover { background: var(--bg-elev); color: var(--fg); }
        .cm-tool-sep { width: 1px; height: 16px; background: var(--border); margin: 0 4px; }

        .cm-count { font-size: 11px; color: var(--fg-mute); margin-right: 8px; }
        .cm-count-warn { color: var(--warning); }
        .cm-count-max { color: var(--fg-mute); margin-left: 2px; }

        .cm-submit-wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .cm-submit {
          display: inline-flex; align-items: center; gap: 8px;
          height: 36px; padding: 0 18px 0 20px;
          border: 0; border-radius: var(--radius);
          background: var(--accent);
          color: var(--accent-fg);
          font-size: 13.5px; font-weight: 500;
          letter-spacing: -0.01em;
          transition: transform 0.12s ease, box-shadow 0.2s ease, filter 0.2s ease;
          box-shadow: 0 1px 2px rgba(0,0,0,0.08), inset 0 0 0 0.5px rgba(255,255,255,0.08);
        }
        .cm-submit:hover { filter: brightness(0.95); }
        .cm-submit:active { transform: scale(0.97); }
        .cm-submit.is-disabled {
          background: var(--bg-elev); color: var(--fg-mute);
          box-shadow: none; cursor: not-allowed;
        }
        .cm-submit-cost { font-size: 10.5px; color: var(--fg-mute); }

        .cm-suggest {
          display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
          padding: 0 4px;
        }
        .cm-suggest-label { font-size: 11px; color: var(--fg-mute); margin-right: 4px; }
        .cm-suggest-chip {
          height: 24px; padding: 0 10px;
          border: 0.5px solid var(--border);
          background: var(--bg-elev);
          color: var(--fg-dim);
          border-radius: 999px;
          font-size: 11.5px;
          transition: all 0.15s ease;
        }
        .cm-suggest-chip:hover {
          color: var(--fg); border-color: var(--border-strong);
          background: var(--bg-elev-2);
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}
