// Params — 右侧参数面板
// 包含：分辨率、宽高比、时长、FPS、运镜、Seed、CFG、风格预设、Steps、水印
// 视觉化控件 + 可折叠分组
import React from "react";
import Icons from "./icons.jsx";

const RESOLUTIONS = [
  { v: "480p",  label: "480p",  sub: "极速" },
  { v: "720p",  label: "720p",  sub: "标准" },
  { v: "1080p", label: "1080p", sub: "高清" },
];

const ASPECTS = [
  { v: "16:9", label: "16:9", w: 32, h: 18 },
  { v: "9:16", label: "9:16", w: 18, h: 32 },
  { v: "1:1",  label: "1:1",  w: 26, h: 26 },
  { v: "4:3",  label: "4:3",  w: 28, h: 21 },
  { v: "21:9", label: "21:9", w: 36, h: 16 },
];

const CAMERAS = [
  { v: "push",   label: "推近",   arrow: "M12 4 L12 20 M8 16 L12 20 L16 16" },
  { v: "pull",   label: "拉远",   arrow: "M12 20 L12 4 M8 8 L12 4 L16 8" },
  { v: "pan_l",  label: "向左摇", arrow: "M20 12 L4 12 M8 8 L4 12 L8 16" },
  { v: "pan_r",  label: "向右摇", arrow: "M4 12 L20 12 M16 8 L20 12 L16 16" },
  { v: "tilt_u", label: "上摇",   arrow: "M12 20 L12 4 M16 8 L12 4 L8 8" },
  { v: "tilt_d", label: "下摇",   arrow: "M12 4 L12 20 M16 16 L12 20 L8 16" },
  { v: "static", label: "固定",   arrow: "M8 12h8 M12 8v8 M9 9l6 6 M15 9l-6 6" },
  { v: "orbit",  label: "环绕",   arrow: "M12 3 A9 9 0 1 1 11.99 3 M15 6 L12 3 L15 0" },
];

const STYLES = [
  { v: "cinematic", label: "电影感", hue: 30 },
  { v: "anime",     label: "二次元", hue: 320 },
  { v: "ink",       label: "水墨",   hue: 200 },
  { v: "neon",      label: "霓虹",   hue: 280 },
  { v: "vintage",   label: "胶片",   hue: 20 },
  { v: "3d",        label: "3D",     hue: 150 },
  { v: "realistic", label: "写实",   hue: 0 },
  { v: "doc",       label: "纪录",   hue: 220 },
];

function Section({ label, children, badge, defaultOpen = true }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <section className={"ps-sect " + (open ? "is-open" : "")}>
      <button className="ps-sect-h" onClick={() => setOpen(!open)}>
        <span>{label}</span>
        {badge && <span className="ps-sect-badge mono">{badge}</span>}
        <span className="ps-sect-chevron"><Icons.ChevronDown size={14} /></span>
      </button>
      {open && <div className="ps-sect-body">{children}</div>}
    </section>
  );
}

function FieldRow({ label, value, hint, children }) {
  return (
    <div className="ps-field">
      <div className="ps-field-h">
        <span className="ps-field-label">{label}</span>
        {value !== undefined && <span className="ps-field-value mono tnum">{value}</span>}
      </div>
      {children}
      {hint && <div className="ps-field-hint">{hint}</div>}
    </div>
  );
}

function SegmentedRes({ value, onChange }) {
  return (
    <div className="ps-seg-res">
      {RESOLUTIONS.map((r) => (
        <button
          key={r.v}
          className={"ps-seg-res-btn " + (value === r.v ? "is-on" : "")}
          onClick={() => onChange(r.v)}
        >
          <span className="ps-seg-res-label">{r.label}</span>
          <span className="ps-seg-res-sub">{r.sub}</span>
        </button>
      ))}
    </div>
  );
}

function AspectPicker({ value, onChange }) {
  return (
    <div className="ps-aspect">
      {ASPECTS.map((a) => (
        <button
          key={a.v}
          className={"ps-aspect-btn " + (value === a.v ? "is-on" : "")}
          onClick={() => onChange(a.v)}
        >
          <div className="ps-aspect-frame"
               style={{ width: a.w, height: a.h }} />
          <span className="ps-aspect-label mono">{a.label}</span>
        </button>
      ))}
    </div>
  );
}

function Slider({ value, min, max, step = 1, onChange }) {
  return (
    <input type="range" className="ps-slider"
      min={min} max={max} step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))} />
  );
}

function CameraGrid({ value, onChange }) {
  return (
    <div className="ps-cam">
      {CAMERAS.map((c) => (
        <button
          key={c.v}
          className={"ps-cam-btn " + (value === c.v ? "is-on" : "")}
          onClick={() => onChange(c.v)}
          title={c.label}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
               stroke="currentColor" strokeWidth="1.5"
               strokeLinecap="round" strokeLinejoin="round">
            <path d={c.arrow} />
          </svg>
          <span>{c.label}</span>
        </button>
      ))}
    </div>
  );
}

function SeedField({ value, onChange }) {
  return (
    <div className="ps-seed">
      <input
        className="ps-seed-input mono"
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <button
        className="ps-seed-dice"
        onClick={() => onChange(Math.floor(Math.random() * 999999))}
        title="随机种子"
      >
        <Icons.Dice size={14} />
      </button>
    </div>
  );
}

function StyleChips({ value, onChange }) {
  return (
    <div className="ps-styles">
      {STYLES.map((s) => (
        <button
          key={s.v}
          className={"ps-style " + (value === s.v ? "is-on" : "")}
          onClick={() => onChange(s.v)}
        >
          <span
            className="ps-style-swatch"
            style={{
              background: `linear-gradient(135deg, hsl(${s.hue}, 8%, 32%), hsl(${(s.hue+30)%360}, 6%, 20%))`
            }}
          />
          <span>{s.label}</span>
        </button>
      ))}
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      className={"ps-toggle " + (value ? "is-on" : "")}
      onClick={() => onChange(!value)}
      role="switch"
      aria-checked={value}
    >
      <span className="ps-toggle-track">
        <span className="ps-toggle-thumb" />
      </span>
    </button>
  );
}

export default function Params() {
  const [p, setP] = React.useState({
    resolution: "1080p",
    aspect: "16:9",
    duration: 5,
    fps: 24,
    camera: "push",
    seed: 84123,
    cfg: 7.5,
    style: "cinematic",
    steps: 30,
    watermark: false,
    motion: 0.6,
    loop: false,
  });
  const upd = (k, v) => setP((s) => ({ ...s, [k]: v }));

  return (
    <aside className="pane params">
      <header className="ps-head">
        <div>
          <div className="ps-head-title">生成参数</div>
          <div className="ps-head-sub mono">Seedance v2.0 · vid_gen_v2_240515</div>
        </div>
        <button className="btn icon ghost" title="重置为默认值"><Icons.Refresh size={14} /></button>
      </header>

      <div className="ps-body">
        <Section label="输出规格" badge={`${p.resolution} · ${p.aspect}`}>
          <FieldRow label="分辨率">
            <SegmentedRes value={p.resolution} onChange={(v) => upd("resolution", v)} />
          </FieldRow>
          <FieldRow label="宽高比">
            <AspectPicker value={p.aspect} onChange={(v) => upd("aspect", v)} />
          </FieldRow>
          <FieldRow label="时长" value={`${p.duration}s`} hint="1080p 最长 10s，720p 最长 16s">
            <Slider value={p.duration} min={1} max={10} onChange={(v) => upd("duration", v)} />
            <div className="ps-slider-ticks mono">
              <span>1s</span><span>5s</span><span>10s</span>
            </div>
          </FieldRow>
          <FieldRow label="帧率">
            <div className="ps-radio">
              {[16, 24, 30, 60].map((f) => (
                <button
                  key={f}
                  className={"ps-radio-btn " + (p.fps === f ? "is-on" : "")}
                  onClick={() => upd("fps", f)}
                >
                  <span className="mono">{f}</span>
                  <span className="ps-radio-sub">fps</span>
                </button>
              ))}
            </div>
          </FieldRow>
        </Section>

        <Section label="运镜与动态" badge={CAMERAS.find(c => c.v === p.camera)?.label}>
          <FieldRow label="运镜方式">
            <CameraGrid value={p.camera} onChange={(v) => upd("camera", v)} />
          </FieldRow>
          <FieldRow label="运动强度" value={Math.round(p.motion * 100) + "%"}
            hint="数值越高画面运动幅度越大，0 为静止">
            <Slider value={p.motion} min={0} max={1} step={0.05}
              onChange={(v) => upd("motion", v)} />
          </FieldRow>
        </Section>

        <Section label="风格与采样" badge={STYLES.find(s => s.v === p.style)?.label}>
          <FieldRow label="风格预设">
            <StyleChips value={p.style} onChange={(v) => upd("style", v)} />
          </FieldRow>
          <FieldRow label="提示词遵循度 (CFG)" value={p.cfg.toFixed(1)}
            hint="数值越大越贴合提示词，过高会牺牲多样性">
            <Slider value={p.cfg} min={1} max={15} step={0.5}
              onChange={(v) => upd("cfg", v)} />
            <div className="ps-slider-ticks mono">
              <span>自由</span><span>平衡</span><span>严格</span>
            </div>
          </FieldRow>
          <FieldRow label="采样步数" value={p.steps}
            hint="20 - 40 通常足够，更多步数显著增加耗时">
            <Slider value={p.steps} min={10} max={50} step={1}
              onChange={(v) => upd("steps", v)} />
          </FieldRow>
        </Section>

        <Section label="高级" defaultOpen={false}>
          <FieldRow label="随机种子" hint="相同种子 + 参数可复现完全一致的结果">
            <SeedField value={p.seed} onChange={(v) => upd("seed", v)} />
          </FieldRow>
          <FieldRow label="循环播放">
            <div className="ps-inline">
              <span className="ps-inline-hint">让结尾自然衔接首帧</span>
              <Toggle value={p.loop} onChange={(v) => upd("loop", v)} />
            </div>
          </FieldRow>
          <FieldRow label="添加水印">
            <div className="ps-inline">
              <span className="ps-inline-hint">右下角小型 Seedance 标</span>
              <Toggle value={p.watermark} onChange={(v) => upd("watermark", v)} />
            </div>
          </FieldRow>
        </Section>

        <div className="ps-summary">
          <div className="ps-summary-row">
            <span>预估生成耗时</span>
            <span className="mono tnum">{Math.round(p.duration * p.steps * 0.8 + (p.resolution === "1080p" ? 12 : p.resolution === "720p" ? 6 : 2))}s</span>
          </div>
        </div>
      </div>

      <style>{`
        .ps-head {
          padding: 14px var(--pane-pad) 12px;
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 10px;
          border-bottom: 0.5px solid var(--border);
        }
        .ps-head-title { font-size: 14px; font-weight: 600; color: var(--fg-strong);
          letter-spacing: -0.005em; }
        .ps-head-sub { font-size: 10.5px; color: var(--fg-mute); margin-top: 2px; }

        .ps-body {
          flex: 1; overflow-y: auto; padding: 4px 0 14px;
          min-height: 0;
        }

        .ps-sect { border-bottom: 0.5px solid var(--border); }
        .ps-sect-h {
          width: 100%;
          display: flex; align-items: center; gap: 8px;
          padding: 12px var(--pane-pad);
          background: transparent; border: 0; text-align: left;
          font-size: 11.5px; font-weight: 600;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: var(--fg-dim);
          cursor: pointer;
        }
        .ps-sect-h:hover { color: var(--fg); }
        .ps-sect-badge {
          font-size: 11px; color: var(--fg-mute);
          font-weight: 400; letter-spacing: -0.01em;
          text-transform: none;
        }
        .ps-sect-chevron { margin-left: auto; color: var(--fg-mute);
          transition: transform 0.2s ease; }
        .ps-sect.is-open .ps-sect-chevron { transform: rotate(180deg); }

        .ps-sect-body {
          padding: 0 var(--pane-pad) 14px;
          display: flex; flex-direction: column; gap: 14px;
        }

        .ps-field { display: flex; flex-direction: column; gap: 7px; }
        .ps-field-h {
          display: flex; justify-content: space-between; align-items: baseline;
        }
        .ps-field-label { font-size: 12.5px; color: var(--fg); font-weight: 500; }
        .ps-field-value { font-size: 11.5px; color: var(--accent); font-weight: 500; }
        .ps-field-hint { font-size: 10.5px; color: var(--fg-mute); line-height: 1.5; }

        .ps-seg-res {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
          padding: 3px; background: var(--bg-elev);
          border-radius: var(--radius-sm);
        }
        .ps-seg-res-btn {
          display: flex; flex-direction: column; align-items: center;
          padding: 7px 4px;
          background: transparent; border: 0; border-radius: 5px;
          color: var(--fg-dim);
          transition: all 0.15s ease;
        }
        .ps-seg-res-btn:hover { color: var(--fg); }
        .ps-seg-res-btn.is-on {
          background: var(--bg-panel-2);
          color: var(--fg-strong);
          box-shadow: inset 0 0 0 0.5px var(--border-strong);
        }
        .ps-seg-res-label { font-size: 12.5px; font-weight: 600; font-family: var(--font-mono); }
        .ps-seg-res-sub { font-size: 10px; color: var(--fg-mute); margin-top: 1px; }
        .ps-seg-res-btn.is-on .ps-seg-res-sub { color: var(--accent); }

        .ps-aspect {
          display: flex; gap: 6px;
        }
        .ps-aspect-btn {
          flex: 1;
          display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
          gap: 5px;
          height: 56px; padding: 6px 0;
          background: var(--bg-elev);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--fg-dim);
          transition: all 0.15s ease;
        }
        .ps-aspect-btn:hover { color: var(--fg); border-color: var(--border-strong); }
        .ps-aspect-btn.is-on {
          border-color: var(--accent);
          color: var(--accent);
          background: var(--accent-glow);
        }
        .ps-aspect-frame {
          border: 1.2px solid currentColor;
          border-radius: 2px;
          flex-shrink: 0;
        }
        .ps-aspect-label { font-size: 9.5px; }

        .ps-slider {
          appearance: none; -webkit-appearance: none;
          width: 100%; height: 4px; margin: 6px 0;
          background: var(--bg-elev);
          border-radius: 999px;
          outline: none;
        }
        .ps-slider::-webkit-slider-runnable-track {
          height: 4px; border-radius: 999px;
          background: linear-gradient(to right,
            var(--accent) 0%, var(--accent) calc(var(--p, 50%) * 1%),
            var(--bg-elev) calc(var(--p, 50%) * 1%), var(--bg-elev) 100%);
        }
        .ps-slider::-webkit-slider-thumb {
          -webkit-appearance: none; appearance: none;
          width: 14px; height: 14px;
          margin-top: -5px;
          background: #fff; border-radius: 50%;
          border: 1.5px solid var(--accent);
          box-shadow: 0 0 0 3px transparent, 0 1px 3px rgba(0,0,0,0.4);
          cursor: grab;
          transition: box-shadow 0.15s ease;
        }
        .ps-slider:hover::-webkit-slider-thumb,
        .ps-slider:focus::-webkit-slider-thumb {
          box-shadow: 0 0 0 6px var(--accent-glow), 0 1px 3px rgba(0,0,0,0.4);
        }
        .ps-slider::-moz-range-thumb {
          width: 14px; height: 14px;
          background: #fff; border-radius: 50%;
          border: 1.5px solid var(--accent);
        }
        .ps-slider-ticks {
          display: flex; justify-content: space-between;
          font-size: 10px; color: var(--fg-mute);
          margin-top: -2px;
        }

        .ps-radio { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
          padding: 3px; background: var(--bg-elev); border-radius: var(--radius-sm); }
        .ps-radio-btn {
          display: flex; align-items: baseline; justify-content: center; gap: 3px;
          padding: 7px 4px;
          background: transparent; border: 0; border-radius: 5px;
          color: var(--fg-dim);
        }
        .ps-radio-btn:hover { color: var(--fg); }
        .ps-radio-btn.is-on {
          background: var(--bg-panel-2); color: var(--fg-strong);
          box-shadow: inset 0 0 0 0.5px var(--border-strong);
        }
        .ps-radio-btn .mono { font-size: 13px; font-weight: 600; }
        .ps-radio-sub { font-size: 9.5px; color: var(--fg-mute); }

        .ps-cam {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px;
        }
        .ps-cam-btn {
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          padding: 8px 4px;
          background: var(--bg-elev);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--fg-dim);
          font-size: 10.5px;
          transition: all 0.15s ease;
        }
        .ps-cam-btn:hover { color: var(--fg); border-color: var(--border-strong); }
        .ps-cam-btn.is-on {
          color: var(--accent); border-color: var(--accent);
          background: var(--accent-glow);
        }

        .ps-seed { display: flex; gap: 6px; }
        .ps-seed-input {
          flex: 1; min-width: 0;
          height: 30px; padding: 0 10px;
          background: var(--bg-input);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--fg); font-size: 13px;
          outline: none;
          -moz-appearance: textfield;
        }
        .ps-seed-input::-webkit-inner-spin-button,
        .ps-seed-input::-webkit-outer-spin-button {
          -webkit-appearance: none; margin: 0;
        }
        .ps-seed-input:focus { border-color: var(--accent); }
        .ps-seed-dice {
          width: 30px; height: 30px;
          background: var(--bg-elev);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--accent);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s ease;
        }
        .ps-seed-dice:hover {
          background: var(--accent-glow);
          border-color: var(--accent);
          transform: rotate(15deg);
        }

        .ps-styles {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px;
        }
        .ps-style {
          display: flex; flex-direction: column; align-items: center; gap: 5px;
          padding: 8px 2px;
          background: var(--bg-elev);
          border: 0.5px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--fg-dim);
          font-size: 11px;
          transition: all 0.15s ease;
        }
        .ps-style:hover { color: var(--fg); border-color: var(--border-strong); transform: translateY(-1px); }
        .ps-style.is-on {
          color: var(--fg-strong); border-color: var(--accent);
          background: var(--accent-glow);
        }
        .ps-style-swatch {
          width: 26px; height: 26px; border-radius: 50%;
          box-shadow: 0 0 0 0.5px var(--border-strong), 0 2px 6px rgba(0,0,0,0.3);
        }

        .ps-inline { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .ps-inline-hint { font-size: 11.5px; color: var(--fg-dim); }
        .ps-toggle {
          background: transparent; border: 0; padding: 0;
          flex-shrink: 0;
        }
        .ps-toggle-track {
          display: inline-block; position: relative;
          width: 34px; height: 20px;
          background: var(--bg-elev);
          border: 0.5px solid var(--border-strong);
          border-radius: 999px;
          transition: all 0.2s ease;
        }
        .ps-toggle.is-on .ps-toggle-track {
          background: var(--accent);
          border-color: var(--accent);
        }
        .ps-toggle-thumb {
          position: absolute; left: 2px; top: 1.5px;
          width: 14px; height: 14px;
          background: #fff;
          border-radius: 50%;
          transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px rgba(0,0,0,0.4);
        }
        .ps-toggle.is-on .ps-toggle-thumb { transform: translateX(14px); }

        .ps-summary {
          margin: 14px var(--pane-pad) 0;
          padding: 12px 14px;
          background: var(--bg-elev);
          border-radius: var(--radius);
          display: flex; flex-direction: column; gap: 6px;
          border: 0.5px solid var(--border);
        }
        .ps-summary-row {
          display: flex; justify-content: space-between;
          font-size: 12px; color: var(--fg-dim);
        }
        .ps-summary-row .mono { color: var(--fg-strong); font-weight: 600; }
      `}</style>
    </aside>
  );
}
