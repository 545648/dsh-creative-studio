/* DeepSeek Harness 智能体自主创作工具组 V1.4beta — Client UI (WSA web research + in-panel scheduling + creation, changelog viewer, sidebar workbench, cleanup prompt). */
window.__ModuleLoader__.load({
  id: "dsh-creative-studio",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;

    const API = "/creative-studio/api";
    const NS = "creative-studio";

    const CSS = `
.cs-root{height:100%;overflow:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;padding:26px 30px 48px;box-sizing:border-box}
.cs-root *{box-sizing:border-box}
.cs-wrap{max-width:1220px;margin:0 auto}
.cs-hero{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin-bottom:20px}
.cs-title{font-size:24px;font-weight:700;letter-spacing:.2px;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cs-sub{font-size:13px;color:var(--dsw-alias-label-secondary);margin:0;line-height:1.6}
.cs-badge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent)}
.cs-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);white-space:nowrap}
a.cs-pill{text-decoration:none;color:var(--dsw-alias-brand-primary);cursor:pointer}
a.cs-pill:hover{filter:brightness(1.12);border-color:var(--dsw-alias-brand-primary)}
.cs-local-url{font:600 12px/1.5 Consolas,ui-monospace,monospace;color:var(--dsw-alias-brand-primary);word-break:break-all}
.cs-local-endpoints{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.cs-local-endpoints code{font-size:11px;padding:2px 6px;border-radius:6px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}
.cs-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none}
.cs-dot.on{background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 18%,transparent)}
.cs-dot.err{background:var(--dsw-alias-state-error-primary)}
.cs-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.cs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 13px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,opacity .15s}
.cs-btn:hover{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.cs-btn:disabled{opacity:.45;cursor:not-allowed}
.cs-btn.primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
.cs-btn.primary:hover{filter:brightness(1.06)}
.cs-btn.ghost{background:transparent}
.cs-btn.small{height:28px;padding:0 10px;font-size:12px;border-radius:7px}
.cs-btn.danger{color:var(--dsw-alias-state-error-primary)}
.cs-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
.cs-stat{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:14px;padding:13px 15px;min-width:0}
.cs-stat .k{font-size:11px;color:var(--dsw-alias-label-secondary);letter-spacing:.3px;margin-bottom:6px}
.cs-stat .v{font-size:20px;font-weight:700;line-height:1.2;display:flex;align-items:baseline;gap:4px}
.cs-stat .v small{font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary)}
.cs-stat .m{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cs-stat-open{display:inline-flex;align-items:center;gap:5px;margin-top:8px;padding:0;border:0;background:none;color:var(--dsw-alias-brand-primary);font-size:11px;font-weight:600;cursor:pointer;font-family:inherit}
.cs-stat-open:hover{text-decoration:underline}
.cs-stat-open:disabled{opacity:.45;cursor:not-allowed;text-decoration:none}
.cs-announce{border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,var(--dsw-alias-border-l2));background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1));border-radius:14px;padding:13px 16px;margin-bottom:16px}
.cs-announce-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;margin-bottom:6px}
.cs-announce-h strong{font-size:13px;font-weight:700}
.cs-announce-ver{font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:var(--dsw-alias-brand-primary);color:#fff}
.cs-announce-date{font-size:11px;color:var(--dsw-alias-label-secondary)}
.cs-announce-sum{font-size:12px;line-height:1.65;color:var(--dsw-alias-label-primary);margin-bottom:5px}
.cs-announce-list{margin:0;padding-left:18px;font-size:12px;line-height:1.75;color:var(--dsw-alias-label-secondary)}
.cs-announce-list li::marker{color:var(--dsw-alias-brand-primary)}
.cs-announce-foot{font-size:10px;color:var(--dsw-alias-label-secondary);opacity:.85;margin-top:5px}
.cs-grid{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:16px;align-items:start}
@media(max-width:1020px){.cs-grid{grid-template-columns:1fr}.cs-stats{grid-template-columns:repeat(2,1fr)}}
.cs-card{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:16px;padding:17px 18px;margin-bottom:16px}
.cs-card-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.cs-card-t{font-size:14px;font-weight:650;margin:0;display:flex;align-items:center;gap:7px}
.cs-card-s{font-size:11px;color:var(--dsw-alias-label-secondary);margin:0}
.cs-textarea{width:100%;min-height:92px;resize:vertical;border:1px solid var(--dsw-alias-border-l2);border-radius:11px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:11px 12px;font-size:13px;line-height:1.65;font-family:inherit;outline:none}
.cs-textarea:focus{border-color:var(--dsw-alias-brand-primary)}
.cs-chips{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
.cs-chip{font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);cursor:pointer;transition:all .15s}
.cs-chip:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.cs-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cs-hint{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.6;margin-top:8px}
.cs-notice{border-radius:11px;padding:10px 12px;font-size:12px;line-height:1.6;margin-bottom:14px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);display:flex;gap:8px;align-items:flex-start}
.cs-notice.ok{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,var(--dsw-alias-bg-layer-1))}
.cs-notice.warn{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,var(--dsw-alias-bg-layer-1))}
.cs-notice.err{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,var(--dsw-alias-bg-layer-1))}
.cs-apps{display:flex;flex-direction:column;gap:7px}
.cs-app{display:flex;align-items:center;gap:10px;padding:8px 9px;border-radius:10px;border:1px solid transparent;transition:background .15s}
.cs-app:hover{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.cs-app-ico{width:32px;height:32px;border-radius:9px;flex:none;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-base));color:var(--dsw-alias-brand-primary)}
.cs-app-main{min-width:0;flex:1}
.cs-app-name{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:6px}
.cs-app-role{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.cs-app-ops{display:flex;gap:5px;flex:none}
.cs-tag{font-size:10px;padding:1px 5px;border-radius:5px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);font-weight:500}
.cs-kv{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;font-size:12px}
.cs-kv .k{color:var(--dsw-alias-label-secondary)}
.cs-kv .v{font-weight:500;word-break:break-all}
.cs-files{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow:auto}
.cs-file{display:flex;align-items:center;gap:9px;padding:7px 6px;border-radius:8px;font-size:12px}
.cs-file:hover{background:var(--dsw-alias-bg-layer-2)}
.cs-file-ico{width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);flex:none}
.cs-file-main{min-width:0;flex:1}
.cs-file-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500}
.cs-file-meta{font-size:10px;color:var(--dsw-alias-label-secondary);margin-top:1px}
.cs-tabs{display:flex;gap:4px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:9px;padding:3px}
.cs-tab{font-size:12px;padding:4px 10px;border-radius:6px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cs-tab.on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}
.cs-drop{border:1px dashed var(--dsw-alias-border-l2);border-radius:11px;padding:13px;text-align:center;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:all .15s;margin-bottom:10px}
.cs-drop:hover,.cs-drop.over{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,transparent);color:var(--dsw-alias-label-primary)}
.cs-empty{font-size:12px;color:var(--dsw-alias-label-secondary);padding:16px 6px;text-align:center}
.cs-foot{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.8;margin-top:4px;text-align:center}
.cs-link{color:var(--dsw-alias-brand-primary);cursor:pointer;background:none;border:0;padding:0;font-size:11px}
.cs-svg{display:block;flex:none}
.cs-sidebar-ico{display:flex;align-items:center;justify-content:center}
.cs-run{margin-top:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-base);overflow:hidden}
.cs-run-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 11px;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:12px}
.cs-run-title{display:flex;align-items:center;gap:6px;font-weight:650}
.cs-run-status{font-size:11px;color:var(--dsw-alias-label-secondary);flex:1;min-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-run-plan{padding:8px 11px;border-bottom:1px dashed var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:6px}
.cs-run-plan-h{font-size:11px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cs-run-plan-list{display:flex;flex-wrap:wrap;gap:6px}
.cs-run-step{font-size:11px;line-height:1.45;padding:4px 7px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);max-width:100%}
.cs-run-step b{color:var(--dsw-alias-label-primary);font-weight:600}
.cs-feed{max-height:390px;overflow:auto;padding:10px 11px;display:flex;flex-direction:column;gap:8px}
.cs-msg{font-size:12px;line-height:1.68;border-radius:10px;padding:8px 10px;white-space:pre-wrap;word-break:break-word}
.cs-msg.user{align-self:flex-end;max-width:92%;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-layer-1));border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary)}
.cs-msg.assistant{align-self:stretch;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}
.cs-msg.assistant .cs-msg-k{display:block;font-size:10px;color:var(--dsw-alias-label-secondary);margin-bottom:3px}
.cs-msg.error{align-self:stretch;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary)}
.cs-tool{align-self:stretch;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:7px 9px;font-size:11px}
.cs-tool-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cs-tool-name{font-weight:650;font-size:11px;color:var(--dsw-alias-label-primary)}
.cs-tool-arg{color:var(--dsw-alias-label-secondary);line-height:1.5;word-break:break-word;flex:1;min-width:120px}
.cs-tool-state{font-size:10px;padding:1px 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}
.cs-tool-state.done{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,var(--dsw-alias-border-l2))}
.cs-tool-state.err{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l2))}
.cs-tool-out{font-size:10px;color:var(--dsw-alias-label-secondary);line-height:1.55;margin-top:4px;white-space:pre-wrap;word-break:break-word;max-height:70px;overflow:hidden}
.cs-msg .cs-dots{display:inline-flex;gap:3px;vertical-align:middle;margin-left:4px}
.cs-msg .cs-dots i{width:4px;height:4px;border-radius:50%;background:var(--dsw-alias-brand-primary);display:inline-block;animation:cs-blink 1.1s infinite ease-in-out}
.cs-msg .cs-dots i:nth-child(2){animation-delay:.18s}.cs-msg .cs-dots i:nth-child(3){animation-delay:.36s}
@keyframes cs-blink{0%,80%,100%{opacity:.25}40%{opacity:1}}
      .cs-run-empty{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.6;padding:8px 2px}
      .cs-run-err{margin:8px 0 2px;padding:8px 10px;border-radius:8px;font-size:11px;line-height:1.6;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent)}
.cs-wsa{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:9px 0 2px;font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.6}
.cs-switch{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);cursor:pointer;user-select:none;font-size:11px;color:var(--dsw-alias-label-primary)}
.cs-switch input{accent-color:var(--dsw-alias-brand-primary);width:14px;height:14px;margin:0;flex:none}
.cs-switch.on{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-base))}
.cs-wsa-badge{font-size:10px;padding:1px 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}
.cs-research{border-bottom:1px dashed var(--dsw-alias-border-l1);padding:8px 11px;display:flex;flex-direction:column;gap:6px;font-size:11px;line-height:1.6}
.cs-research-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--dsw-alias-label-secondary)}
.cs-research-h b{font-size:11px;color:var(--dsw-alias-label-primary)}
.cs-research-sum{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.cs-research-src{display:flex;flex-direction:column;gap:2px}
.cs-research-src a{font-size:10px;color:var(--dsw-alias-brand-primary);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-research-src a:hover{text-decoration:underline}
.cs-log-root{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(8,12,20,.48);backdrop-filter:blur(2px);font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif}
.cs-log-card{width:min(980px,100%);max-height:88vh;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.38);padding:20px 22px;box-sizing:border-box}
.cs-log-card *{box-sizing:border-box}
.cs-log-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
.cs-log-title{font-size:17px;font-weight:700;display:flex;align-items:center;gap:8px}
.cs-log-sub{font-size:11px;color:var(--dsw-alias-label-secondary);margin:0 0 12px}
.cs-log-body{display:flex;gap:14px;min-height:260px;overflow:hidden;flex:1}
.cs-log-nav{width:210px;flex:none;display:flex;flex-direction:column;gap:5px;overflow:auto;max-height:60vh;padding-right:4px}
.cs-log-tab{text-align:left;font-size:12px;line-height:1.4;padding:7px 9px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-family:inherit}
.cs-log-tab:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cs-log-tab.on{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-base));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary);font-weight:650}
.cs-log-pane{flex:1;min-width:0;overflow:auto;max-height:60vh;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:12px 15px}
.cs-log-pre{font-family:inherit;font-size:12px;line-height:1.75;white-space:pre-wrap;word-break:break-word;margin:0;color:var(--dsw-alias-label-primary)}
@media(max-width:780px){.cs-log-body{flex-direction:column}.cs-log-nav{width:100%;flex-direction:row;flex-wrap:wrap;max-height:none}.cs-log-pane{max-height:48vh}}

/* ===== V1.4beta · Enterprise Creative Operations Console ===== */
.cs-root{position:relative;overflow-x:hidden;padding:22px 26px 56px;background:radial-gradient(1100px 480px at 8% -10%,color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent),transparent 62%),radial-gradient(900px 420px at 100% 0%,color-mix(in srgb,#d8b56a 10%,transparent),transparent 60%),var(--dsw-alias-bg-base);animation:csPageIn .55s cubic-bezier(.2,.8,.2,1) both}
.cs-root::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent) 1px,transparent 1px);background-size:36px 36px;mask-image:linear-gradient(180deg,rgba(0,0,0,.45),transparent 58%);-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.45),transparent 58%);opacity:.55}
.cs-wrap{max-width:1280px;position:relative;z-index:1}
.cs-hero{position:relative;overflow:hidden;display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:18px;padding:24px 26px 22px;border-radius:22px;border:1px solid rgba(132,198,255,.24);background:linear-gradient(118deg,#07162d 0%,#0b2547 38%,#103965 68%,#0a203c 100%);color:#eef7ff;box-shadow:0 22px 60px rgba(5,22,48,.34),inset 0 1px 0 rgba(255,255,255,.12);animation:csHeroIn .7s cubic-bezier(.16,.9,.24,1) both}
.cs-hero::before{content:"";position:absolute;width:540px;height:540px;right:-120px;top:-280px;border-radius:50%;background:radial-gradient(circle,rgba(73,184,255,.4),rgba(60,130,255,0) 66%);animation:csAura 9s ease-in-out infinite alternate;pointer-events:none}
.cs-hero::after{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(130,215,255,.9),rgba(216,181,106,.85),transparent);animation:csScan 5.5s linear infinite;opacity:.85;pointer-events:none}
.cs-hero-main{display:flex;gap:16px;align-items:flex-start;min-width:0;flex:1;position:relative;z-index:2}
.cs-hero-copy{min-width:0;flex:1;position:relative;z-index:2}
.cs-brand-mark{width:52px;height:52px;flex:none;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#0b1d35;background:linear-gradient(140deg,#8fe6ff,#4cb9ff 45%,#e3be7c);box-shadow:0 10px 28px rgba(63,180,255,.38),inset 0 1px 0 rgba(255,255,255,.6);animation:csMarkPulse 3.8s ease-in-out infinite}
.cs-hero-copy{min-width:0;flex:1}
.cs-eyebrow{font-size:9.5px;font-weight:700;letter-spacing:2.2px;color:#8fc8f4;text-transform:uppercase;margin-bottom:7px}
.cs-hero .cs-title{color:#f4fbff;font-size:25px;letter-spacing:.3px;text-shadow:0 2px 18px rgba(84,176,255,.28)}
.cs-hero .cs-title>svg{display:none}
.cs-hero .cs-sub{color:#a9c8e6;font-size:12.5px;max-width:860px}
.cs-hero .cs-badge{background:linear-gradient(120deg,#ffd78a,#c99a4b);color:#1d1608;border-color:rgba(255,224,160,.6);box-shadow:0 4px 14px rgba(215,174,96,.28);letter-spacing:.4px;font-weight:800}
.cs-hero .cs-pill{background:rgba(132,198,255,.09);border-color:rgba(132,198,255,.23);color:#d2e8ff;transition:all .18s}
.cs-hero .cs-pill:hover{border-color:rgba(140,225,255,.6);background:rgba(132,198,255,.15)}
.cs-hero .cs-pill .cs-dot.on{background:#4ff0bb;box-shadow:0 0 0 3px rgba(79,240,187,.18),0 0 12px rgba(79,240,187,.7)}
.cs-hero .cs-btn.ghost{background:rgba(255,255,255,.055);border-color:rgba(140,205,255,.26);color:#e9f6ff}
.cs-hero .cs-btn.ghost:hover{background:rgba(255,255,255,.13);border-color:rgba(150,225,255,.55)}
.cs-hero .cs-actions{max-width:600px;position:relative;z-index:2}
.cs-hero-ribbon{display:flex;flex-wrap:wrap;gap:7px;margin-top:11px}
.cs-hero-ribbon span{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;color:#c2dff8;border:1px solid rgba(132,198,255,.18);background:rgba(8,25,50,.42);border-radius:7px;padding:4px 8px;backdrop-filter:blur(4px)}
.cs-hero-ribbon b{color:#fff;font-weight:650}
.cs-hero-ribbon i{width:5px;height:5px;border-radius:50%;background:#6fe0ff;box-shadow:0 0 8px #6fe0ff;font-style:normal}
.cs-stat{position:relative;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,#5fb7ff 4%),var(--dsw-alias-bg-layer-1));transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;animation:csRise .55s cubic-bezier(.2,.8,.2,1) both}
.cs-stat::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 4px 4px 0;background:linear-gradient(180deg,#43b8ff,#d8b56a);opacity:.9}
.cs-stat::after{content:"";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,rgba(67,184,255,.11),transparent 68%);pointer-events:none}
.cs-stat:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,var(--dsw-alias-border-l2));box-shadow:0 14px 34px rgba(15,70,130,.13)}
.cs-stat:nth-child(1){animation-delay:.06s}.cs-stat:nth-child(2){animation-delay:.12s}.cs-stat:nth-child(3){animation-delay:.18s}.cs-stat:nth-child(4){animation-delay:.24s}
.cs-card{background:linear-gradient(165deg,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 94%,#4dacff 3%),var(--dsw-alias-bg-layer-1));box-shadow:0 1px 0 rgba(255,255,255,.02),0 12px 32px rgba(12,45,85,.06);animation:csRise .6s cubic-bezier(.2,.8,.2,1) both;transition:border-color .22s ease,box-shadow .22s ease}
.cs-card:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--dsw-alias-border-l1));box-shadow:0 16px 38px rgba(12,55,110,.10)}
.cs-grid>div>.cs-card:nth-child(1){animation-delay:.18s}.cs-grid>div>.cs-card:nth-child(2){animation-delay:.24s}.cs-grid>div>.cs-card:nth-child(3){animation-delay:.3s}
.cs-announce{animation:csRise .55s cubic-bezier(.2,.8,.2,1) both;animation-delay:.1s}
.cs-ai-console{position:relative;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,var(--dsw-alias-border-l2));border-radius:16px;background:linear-gradient(175deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-base)),var(--dsw-alias-bg-base));padding:12px 13px 13px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.cs-ai-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.cs-ai-brand{display:flex;align-items:center;gap:9px;min-width:0}
.cs-ai-avatar{width:32px;height:32px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(140deg,#1a6fd4,#4bb8ff 55%,#d8b56a);box-shadow:0 6px 18px rgba(45,135,230,.3);animation:csMarkPulse 4s ease-in-out infinite}
.cs-ai-name{font-size:13px;font-weight:700;line-height:1.25;display:flex;align-items:center;gap:6px}
.cs-ai-name em{font-style:normal;font-size:9.5px;font-weight:650;letter-spacing:.6px;color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent);border-radius:999px;padding:1px 6px}
.cs-ai-sub{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.cs-model-bar{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.cs-select-wrap{display:inline-flex;align-items:center;gap:5px;height:31px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);transition:border-color .18s,box-shadow .18s}
.cs-select-wrap:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.cs-select{border:0;outline:0;background:transparent;color:var(--dsw-alias-label-primary);font:600 11.5px/1.4 "Segoe UI","Microsoft YaHei",sans-serif;max-width:190px;cursor:pointer;padding:0 2px}
.cs-select:disabled{opacity:.55;cursor:not-allowed}
.cs-model-note{font-size:10.5px;color:var(--dsw-alias-label-secondary);line-height:1.5;margin:7px 0 2px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cs-model-note b{color:var(--dsw-alias-label-primary);font-weight:650}
.cs-model-err{font-size:10.5px;color:var(--dsw-alias-state-error-primary);line-height:1.5;margin-top:5px}
.cs-ai-console .cs-textarea{border-radius:12px;background:var(--dsw-alias-bg-layer-1);min-height:96px;font-size:13px;transition:border-color .18s,box-shadow .18s}
.cs-ai-console .cs-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent)}
.cs-btn.primary{background:linear-gradient(120deg,#1669c9,#2f9ce6 55%,#38b3e8);border-color:transparent;box-shadow:0 6px 18px rgba(35,125,210,.22);transition:transform .16s ease,filter .16s ease,box-shadow .16s ease}
.cs-btn.primary:hover{transform:translateY(-1px);filter:brightness(1.06);box-shadow:0 9px 24px rgba(35,125,210,.3)}
.cs-btn.primary:active{transform:translateY(0)}
.cs-tool{border-left:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 50%,transparent)}
.cs-msg.assistant{background:linear-gradient(160deg,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 94%,#5fb7ff 3%),var(--dsw-alias-bg-layer-1))}
@media(max-width:1100px){.cs-hero{flex-direction:column;align-items:stretch}.cs-hero .cs-actions{justify-content:flex-start;max-width:none}}
@media(prefers-reduced-motion:reduce){.cs-root,.cs-hero,.cs-hero::before,.cs-hero::after,.cs-stat,.cs-card,.cs-announce,.cs-ai-avatar,.cs-brand-mark,.cs-msg .cs-dots i{animation:none!important;transition:none!important}}
@keyframes csPageIn{from{opacity:0}to{opacity:1}}
@keyframes csHeroIn{from{opacity:0;transform:translateY(14px) scale(.992)}to{opacity:1;transform:none}}
@keyframes csRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes csAura{0%{transform:translate(0,0) scale(1);opacity:.75}100%{transform:translate(-70px,50px) scale(1.18);opacity:1}}
@keyframes csScan{0%{transform:translateX(-60%);opacity:0}12%{opacity:.9}50%{transform:translateX(55%);opacity:.6}100%{transform:translateX(120%);opacity:0}}
@keyframes csMarkPulse{0%,100%{box-shadow:0 8px 24px rgba(63,180,255,.26)}50%{box-shadow:0 10px 34px rgba(80,200,255,.5)}}
`;

    const CLEANUP_CSS = `
.cs-clean-root{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:auto;background:rgba(8,12,20,.48);backdrop-filter:blur(2px);font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif}
.cs-clean-card{width:min(640px,100%);max-height:88vh;overflow:auto;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.38);padding:22px 24px;box-sizing:border-box}
.cs-clean-card *{box-sizing:border-box}
.cs-clean-h{display:flex;align-items:flex-start;gap:10px;margin-bottom:8px}
.cs-clean-title{font-size:17px;font-weight:700;margin:0;line-height:1.4;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cs-clean-sub{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.65;margin:0 0 12px}
.cs-clean-note{font-size:12px;line-height:1.65;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:10px;padding:9px 11px;margin-bottom:12px;white-space:pre-wrap}
.cs-clean-sec{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:11px 13px;margin-bottom:10px;background:var(--dsw-alias-bg-base)}
.cs-clean-sec-h{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;font-weight:650;margin-bottom:7px}
.cs-clean-count{font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary)}
.cs-clean-files{display:flex;flex-direction:column;gap:4px;max-height:150px;overflow:auto}
.cs-clean-file{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;padding:5px 7px;border-radius:7px;background:var(--dsw-alias-bg-layer-1)}
.cs-clean-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-clean-size{font-size:11px;color:var(--dsw-alias-label-secondary);flex:none}
.cs-clean-empty{font-size:12px;color:var(--dsw-alias-label-secondary);padding:6px 2px}
.cs-clean-check{display:flex;align-items:center;gap:8px;margin-top:9px;font-size:12px;line-height:1.5;cursor:pointer;user-select:none}
.cs-clean-check input{accent-color:var(--dsw-alias-brand-primary);width:15px;height:15px;flex:none;margin:0}
.cs-clean-check.disabled{opacity:.5;cursor:not-allowed}
.cs-clean-warn{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.6;margin:8px 0 12px}
.cs-clean-err{font-size:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1));border-radius:9px;padding:8px 10px;margin-bottom:10px;line-height:1.6}
.cs-clean-actions{display:flex;align-items:center;justify-content:flex-end;gap:9px;flex-wrap:wrap;margin-top:14px}
.cs-clean-btn{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 15px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
.cs-clean-btn:hover{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.cs-clean-btn:disabled{opacity:.45;cursor:not-allowed}
.cs-clean-btn.primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
.cs-clean-btn.danger{background:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);color:#fff}
.cs-clean-btn.danger:hover{filter:brightness(1.06)}
.cs-clean-result{font-size:13px;line-height:1.75;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:12px;padding:12px 14px;margin-bottom:10px;white-space:pre-wrap}
.cs-clean-res-list{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.7;margin-top:6px;word-break:break-all}
`;

    const ICONS = {
      spark: "M12 2.6 14.3 8.6 20.5 11 14.3 13.4 12 19.4 9.7 13.4 3.5 11 9.7 8.6 12 2.6Z",
      film: "M4 5.5h16v13H4zM8 5.5v13M16 5.5v13M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4",
      play: "M8 5.6v12.8l10-6.4L8 5.6Z",
      refresh: "M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5",
      folder: "M3.5 6.5h6l2 2h9v10.5h-17V6.5Z",
      upload: "M12 16V4M7.5 8.5 12 4l4.5 4.5M4 16.5V20h16v-3.5",
      chat: "M4 5.5h16v11H9l-5 4v-15Z",
      close: "M6 6l12 12M18 6 6 18",
      power: "M12 3v9M6.3 6.6a8 8 0 1 0 11.4 0",
      focus: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
      check: "M4.5 12.5 9.5 17.5 19.5 7",
      folderOpen: "M3.5 7h6l2 2h9v2M3.5 7v11h17l1.5-7H6.5l-3 7",
      image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.2a1.2 1.2 0 1 0 .01 0Z",
      music: "M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3h3M19 16a3 3 0 1 1-3-3h3",
      monitor: "M3.5 5h17v11h-17zM8 20h8M12 16v4",
      chip: "M8 8h8v8H8zM5 9V6h3M16 6h3v3M19 15v3h-3M8 18H5v-3M9.5 2.5V5M14.5 2.5V5M9.5 19v2.5M14.5 19v2.5M2.5 9.5H5M2.5 14.5H5M19 9.5h2.5M19 14.5h2.5",
      rocket: "M12 3c3 1 5.5 4 6 8l-3 2-4-4-2 3-3-3 2-4c1.5-1 2.5-2 4-2ZM8.5 13.5 5 17M13 15l3 3M5.5 18.5 4 20",
      link: "M10 14a4 4 0 0 1 0-5.7l2-2a4 4 0 0 1 5.7 5.7l-1.2 1.2M14 10a4 4 0 0 1 0 5.7l-2 2a4 4 0 0 1-5.7-5.7l1.2-1.2",
      clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2",
      search: "M10.8 17.2a6.4 6.4 0 1 0 0-12.8 6.4 6.4 0 0 0 0 12.8ZM15.6 15.6 21 21",
      book: "M4 5.5c2.8-.8 5.4-.5 8 1.2v12c-2.6-1.7-5.2-2-8-1.2v-12ZM20 5.5c-2.8-.8-5.4-.5-8 1.2v12c2.6-1.7 5.2-2 8-1.2v-12Z",
      copy: "M9 9h10v11H9zM5 15V4h10",
    };

    function Icon({ name, size = 16, className }) {
      const d = ICONS[name] || ICONS.spark;
      return h("svg", {
        className: "cs-svg " + (className || ""),
        width: size, height: size, viewBox: "0 0 24 24", fill: "none",
        stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
        "aria-hidden": "true",
      }, h("path", { d }));
    }

    function fmtBytes(n) {
      const v = Number(n) || 0;
      if (v < 1024) return v + " B";
      if (v < 1024 * 1024) return (v / 1024).toFixed(1) + " KB";
      if (v < 1024 * 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + " MB";
      return (v / 1024 / 1024 / 1024).toFixed(2) + " GB";
    }

    function fmtTime(ms) {
      try {
        const d = new Date(Number(ms));
        const now = new Date();
        const pad = (x) => String(x).padStart(2, "0");
        if (d.toDateString() === now.toDateString()) return `今天 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
        return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      } catch { return ""; }
    }

    async function apiPost(url, body) {
      const r = await fetch(API + url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body || {}),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.ok === false) throw new Error(d?.error || d?.message || `请求失败 (${r.status})`);
      return d;
    }

    function CleanupPrompt() {
      const [pending, setPending] = useState(null);
      const [result, setResult] = useState(null);
      const [sel, setSel] = useState({ assets: false, outputs: false });
      const [busy, setBusy] = useState("");
      const [err, setErr] = useState("");
      const lastId = useRef("");

      useEffect(() => {
        let alive = true;
        const tick = async () => {
          try {
            const r = await fetch(API + "/status", { cache: "no-store" });
            const d = await r.json();
            if (alive && d && d.ok) setPending(d.cleanup || null);
          } catch { /* ignore */ }
        };
        tick();
        const timer = setInterval(tick, 4500);
        return () => { alive = false; clearInterval(timer); };
      }, []);

      useEffect(() => {
        if (pending?.id && pending.id !== lastId.current) {
          lastId.current = pending.id;
          setSel({ assets: false, outputs: false });
          setResult(null);
          setErr("");
        }
      }, [pending?.id]);

      const decide = async (deleteAssets, deleteOutputs) => {
        if (busy || !pending) return;
        setBusy(deleteAssets ? "delete" : "keep");
        setErr("");
        try {
          const d = await apiPost("/cleanup/resolve", {
            id: pending.id,
            deleteAssets: !!deleteAssets,
            deleteOutputs: !!deleteOutputs,
          });
          setResult({ text: d.message || "已处理", deleted: d.deleted || [], failed: d.failed || [] });
          setPending(null);
        } catch (e) {
          setErr(String(e?.message || e));
        } finally {
          setBusy("");
        }
      };

      if (!pending && !result) return null;

      if (result) {
        return h(React.Fragment, null,
          h("style", null, CLEANUP_CSS),
          h("div", { className: "cs-clean-root", role: "dialog", "aria-modal": "true" },
            h("div", { className: "cs-clean-card" },
              h("div", { className: "cs-clean-h" },
                h("h2", { className: "cs-clean-title" }, h(Icon, { name: "check", size: 17 }), "素材 / 作品处理完成")),
              h("div", { className: "cs-clean-result" }, result.text),
              result.deleted?.length ? h("div", { className: "cs-clean-res-list" },
                "已移入回收站：" + result.deleted.map((x) => x.name).join("、")) : null,
              result.failed?.length ? h("div", { className: "cs-clean-res-list", style: { color: "var(--dsw-alias-state-error-primary)" } },
                "未处理成功：" + result.failed.map((x) => `${x.name}（${x.error}）`).join("、")) : null,
              h("div", { className: "cs-clean-actions" },
                h("button", { className: "cs-clean-btn primary", onClick: () => setResult(null) }, "关闭")))));
      }

      const assets = pending.assets || [];
      const outputs = pending.outputs || [];
      const selected = (sel.assets ? assets.length : 0) + (sel.outputs ? outputs.length : 0);

      const section = (title, list, key, hint) => h("div", { className: "cs-clean-sec" },
        h("div", { className: "cs-clean-sec-h" },
          h("span", null, title),
          h("span", { className: "cs-clean-count" }, `${list.length} 个`)),
        list.length
          ? h("div", { className: "cs-clean-files" },
            list.map((f) => h("div", { className: "cs-clean-file", key: f.name },
              h("span", { className: "cs-clean-name", title: f.name }, f.name),
              h("span", { className: "cs-clean-size" }, fmtBytes(f.size)))))
          : h("div", { className: "cs-clean-empty" }, "本次没有涉及此类文件"),
        h("label", { className: "cs-clean-check" + (list.length ? "" : " disabled") },
          h("input", {
            type: "checkbox",
            checked: !!sel[key],
            disabled: !!busy || !list.length,
            onChange: (e) => setSel((s) => ({ ...s, [key]: e.target.checked })),
          }),
          h("span", null, hint)));

      return h(React.Fragment, null,
        h("style", null, CLEANUP_CSS),
        h("div", { className: "cs-clean-root", role: "dialog", "aria-modal": "true" },
          h("div", { className: "cs-clean-card" },
            h("div", { className: "cs-clean-h" },
              h("h2", { className: "cs-clean-title" },
                h(Icon, { name: "spark", size: 18 }),
                pending.title || "创作完成 · 素材与作品处理")),
            h("p", { className: "cs-clean-sub" },
              "作品已保存到 D:\\作品集。请选择如何处理本次创作使用的素材与生成的作品；未勾选的类别会被保留。删除的文件将移入 Windows 回收站，可从回收站恢复。"),
            pending.note ? h("div", { className: "cs-clean-note" }, pending.note) : null,
            section("本次使用的素材", assets, "assets", `删除本次使用的素材（${assets.length} 个，移入回收站）`),
            section("本次生成的作品", outputs, "outputs", `删除完整作品（${outputs.length} 个，移入回收站）`),
            err ? h("div", { className: "cs-clean-err" }, err) : null,
            h("div", { className: "cs-clean-warn" },
              selected
                ? `已选择 ${selected} 个文件；确认后将移入回收站。`
                : "尚未勾选任何文件：点「保留全部」会保留素材与作品；要删除请先勾选要删除的类别。"),
            h("div", { className: "cs-clean-actions" },
              h("button", { className: "cs-clean-btn", disabled: !!busy, onClick: () => decide(false, false) },
                busy === "keep" ? "正在保留…" : "保留全部"),
              h("button", { className: "cs-clean-btn danger", disabled: !!busy || !selected, onClick: () => decide(sel.assets, sel.outputs) },
                busy === "delete" ? "正在移入回收站…" : "删除所选")))));
    }

    const APP_ICON = {
      resolve: "film", capcut: "play", cakewalk: "music", proxy: "chip",
      remote_monitor: "monitor", raw_player: "image", raw_speed: "clock",
      control_panels: "focus", fairlight_utility: "music", product_center: "folder",
      deepseek: "spark",
    };
    const KIND_LABEL = { heavy: "重载", medium: "中载", light: "轻量", self: "宿主" };
    const WB_SESSION_KEY = "creative-studio.workbench.session";
    const WB_PRESET_KEY = "creative-studio.workbench.preset";
    const WB_MODEL_KEY = "creative-studio.workbench.model";
    const WEB_SEARCH_KEY = "creative-studio.wsa.websearch";
    const EFFORT_LABELS = {
      off: "关闭", none: "关闭", minimal: "极低", min: "极低", low: "低", medium: "中",
      high: "高", xhigh: "极高", max: "最高", auto: "自动",
    };

    function parseChangelog(text) {
      const raw = String(text || "");
      const chunks = raw.split(/\n##\s+/).slice(1);
      return chunks.map((chunk) => {
        const lines = chunk.split("\n");
        return { title: (lines[0] || "").trim(), body: lines.slice(1).join("\n").trim() };
      }).filter((x) => x.title);
    }
    const WORKBENCH_AGENT_PRESET = "cordis";

    function shortText(value, max = 220) {
      const s = String(value == null ? "" : value).replace(/\r/g, "").trim();
      return s.length > max ? s.slice(0, max) + "…" : s;
    }

    function summarizeTool(name, rawArgs) {
      let a = rawArgs;
      if (typeof a === "string") {
        try { a = JSON.parse(a); } catch { return shortText(a, 180); }
      }
      if (!a || typeof a !== "object") return "";
      if (name === "creative_studio") {
        const parts = [a.action || ""];
        if (a.action === "resolve_eval") parts.push(shortText(a.code || "", 110));
        else if (a.action === "resolve_op") parts.push(a.op || "");
        else if (a.id) parts.push(a.id);
        else if (a.folder) parts.push(a.folder);
        else if (a.text) parts.push(shortText(a.text, 90));
        else if (a.note) parts.push(shortText(a.note, 80));
        return parts.filter(Boolean).join(" · ");
      }
      return shortText(JSON.stringify(a), 180);
    }

    function toolResultText(data) {
      const msg = data?.message;
      if (msg && Array.isArray(msg.content)) {
        const texts = msg.content.filter((b) => b && b.type === "text" && b.text).map((b) => b.text);
        if (texts.length) return shortText(texts.join("\n"), 320);
      }
      if (data?.error) {
        const e = data.error;
        return shortText(typeof e === "string" ? e : (e.message || JSON.stringify(e)), 320);
      }
      return "";
    }

    function assistantMessageText(msg) {
      if (!msg || !Array.isArray(msg.content)) return "";
      return msg.content
        .filter((b) => b && b.type === "text" && b.text)
        .map((b) => b.text)
        .join("\n");
    }

    function entryKey(entry) {
      const ev = entry && entry.event ? entry.event : {};
      if (entry && entry.type === "transient" || ev.type === "assistant/live-chunk") {
        const d = ev.data || {};
        const c = d.chunk || {};
        return "live:" + (d.attemptId || "") + ":" + Number(ev.seq) + ":" + (c.index ?? "") + ":" + (c.type || "");
      }
      return "evt:" + Number(ev.seq) + ":" + (ev.type || "");
    }

    function Workbench({ ctx, isActive, ownerProps }) {
      const [status, setStatus] = useState(null);
      const [loading, setLoading] = useState(true);
      const [busy, setBusy] = useState("");
      const [notice, setNotice] = useState(null);
      const [draft, setDraft] = useState("");
      const [listTab, setListTab] = useState("assets");
      const [dragOver, setDragOver] = useState(false);
      const [announcementOpen, setAnnouncementOpen] = useState(true);
      const [researchOn, setResearchOn] = useState(() => {
        try { const v = window.localStorage.getItem(WEB_SEARCH_KEY); return v === null ? true : v === "1"; } catch { return true; }
      });
      const [logOpen, setLogOpen] = useState(false);
      const [logLoading, setLogLoading] = useState(false);
      const [logErr, setLogErr] = useState("");
      const [logSections, setLogSections] = useState([]);
      const [logIdx, setLogIdx] = useState(0);
      const [run, setRun] = useState(null);
      const [starting, setStarting] = useState(false);
      const [modelState, setModelState] = useState(null);
      const [modelBusy, setModelBusy] = useState("");
      const [modelErr, setModelErr] = useState("");
      const fileRef = useRef(null);
      const feedRef = useRef(null);
      const runRef = useRef(null);
      const liveRef = useRef(null);
      const modelDirRef = useRef(null);
      const modelSidRef = useRef("");
      const modelUnsubRef = useRef(null);
      const modelBootRef = useRef(null);
      const mounted = useRef(true);
      const wsSnapshot = ownerProps && typeof ownerProps.useWorkspaces === "function"
        ? ownerProps.useWorkspaces((s) => s)
        : null;

      const setMsg = useCallback((kind, text) => {
        if (mounted.current) setNotice({ kind, text });
      }, []);

      const releaseLive = useCallback(() => {
        const live = liveRef.current;
        liveRef.current = null;
        if (!live) return;
        try { if (live.unsub) live.unsub(); } catch { /* ignore */ }
        try { if (live.ref && live.ref.release) live.ref.release(); } catch { /* ignore */ }
      }, []);

      const load = useCallback(async (silent) => {
        try {
          const r = await fetch(API + "/status", { cache: "no-store" });
          const d = await r.json();
          if (!mounted.current) return;
          if (d && d.ok) setStatus(d);
          else if (!silent) setMsg("err", d?.error || "状态读取失败");
        } catch (e) {
          if (!silent && mounted.current) setMsg("err", "无法连接插件后端：" + String(e?.message || e));
        } finally {
          if (mounted.current) setLoading(false);
        }
      }, [setMsg]);

      useEffect(() => {
        mounted.current = true;
        load(false);
        const timer = setInterval(() => load(true), 8000);
        return () => { mounted.current = false; clearInterval(timer); };
      }, [load]);

      useEffect(() => {
        try { window.localStorage.setItem(WEB_SEARCH_KEY, researchOn ? "1" : "0"); } catch { /* ignore */ }
      }, [researchOn]);

      const openChangelog = useCallback(async () => {
        setLogOpen(true);
        setLogLoading(true);
        setLogErr("");
        try {
          const r = await fetch(API + "/changelog", { cache: "no-store" });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || d.ok === false) throw new Error(d?.error || `读取更新日志失败 (${r.status})`);
          const sections = parseChangelog(d.text || "");
          if (!sections.length) throw new Error("更新日志为空或格式无法解析");
          setLogSections(sections);
          setLogIdx(0);
        } catch (e) {
          setLogErr(String(e?.message || e));
        } finally {
          setLogLoading(false);
        }
      }, []);

      useEffect(() => {
        if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
      }, [run?.items]);

      useEffect(() => () => {
        const live = liveRef.current;
        liveRef.current = null;
        try { if (live && live.unsub) live.unsub(); } catch { /* ignore */ }
        try { if (live && live.ref && live.ref.release) live.ref.release(); } catch { /* ignore */ }
      }, []);

      const post = useCallback(async (url, body, opts = {}) => {
        const r = await fetch(API + url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body || {}),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || d.ok === false) {
          throw new Error(d?.error || d?.message || `请求失败 (${r.status})`);
        }
        return d;
      }, []);

      const runAction = useCallback(async (key, fn) => {
        if (busy) return;
        setBusy(key);
        setNotice(null);
        try {
          await fn();
        } catch (e) {
          setMsg("err", String(e?.message || e));
        } finally {
          if (mounted.current) setBusy("");
          load(true);
        }
      }, [busy, load, setMsg]);

      const launch = useCallback((app) => runAction("launch:" + app.id, async () => {
        const d = await post("/apps/launch", { id: app.id });
        setMsg("ok", `${app.name} ${d.already ? "已在运行" : "已启动"}`);
      }), [post, runAction, setMsg]);

      const closeApp = useCallback((app) => {
        if (app.id === "deepseek") { setMsg("warn", "DeepSeek Harness 是宿主，不能从这里关闭。"); return; }
        if (!window.confirm(`确定关闭 ${app.name}？未保存的内容可能丢失。`)) return;
        runAction("close:" + app.id, async () => {
          const d = await post("/apps/close", { id: app.id });
          setMsg("ok", d.closed ? `${app.name} 已关闭` : `${app.name} 未在运行`);
        });
      }, [post, runAction, setMsg]);

      const activate = useCallback((app) => runAction("activate:" + app.id, async () => {
        const d = await post("/apps/activate", { id: app.id });
        setMsg("ok", d.ok ? `${app.name} 已聚焦` : (d.error || "聚焦失败"));
      }), [post, runAction, setMsg]);

      const commitRun = useCallback((next) => {
        runRef.current = next;
        if (mounted.current) setRun(next);
      }, []);

      const ensureWorkbenchSession = useCallback(async () => {
        const sessions = ctx?.sessions;
        if (!sessions || !sessions.create || !sessions.retain) {
          throw new Error("当前客户端未提供 sessions 服务，无法在面板内运行智能体");
        }
        let wsId = "";
        try {
          const items = (wsSnapshot && Array.isArray(wsSnapshot.items)) ? wsSnapshot.items : [];
          const norm = (s) => String(s || "").replace(/[\\/]+$/g, "").toLowerCase();
          const cwd = norm(status?.cwd);
          const hit = cwd ? items.find((w) => norm(w.path) === cwd) : null;
          wsId = (hit || items[0] || {}).workspaceId || "";
        } catch { /* ignore */ }
        let sid = "";
        try { sid = window.localStorage.getItem(WB_SESSION_KEY) || ""; } catch { /* ignore */ }
        let presetFlag = "";
        try { presetFlag = window.localStorage.getItem(WB_PRESET_KEY) || ""; } catch { /* ignore */ }
        let ref = null;
        let binding = null;
        if (sid) {
          try {
            ref = await sessions.retain(sid, { source: "controllerOperation" });
            binding = await ref.ready;
          } catch {
            try { if (ref && ref.release) ref.release(); } catch { /* ignore */ }
            ref = null;
            binding = null;
            sid = "";
          }
        }
        // V1.2 PRO TMST: the workbench must run in Creator mode (`cordis`). Older
        // workbench sessions were created under Standard mode and cannot switch
        // preset after their first turn; keep their history under a legacy name
        // and create the new Creator-mode session once.
        if (binding && binding.session && binding.session.prompt && presetFlag !== WORKBENCH_AGENT_PRESET) {
          let preset = "";
          try { preset = String(binding.session.projections?.get?.("agentPreset") || ""); } catch { /* ignore */ }
          if (!preset) {
            try { preset = String(sessions.list?.getSnapshot?.()?.byId?.[sid]?.projectionValues?.agentPreset || ""); } catch { /* ignore */ }
          }
          if (!preset) {
            try { await sessions.refreshProjections?.(sid); } catch { /* ignore */ }
            try { preset = String(sessions.list?.getSnapshot?.()?.byId?.[sid]?.projectionValues?.agentPreset || ""); } catch { /* ignore */ }
          }
          if (preset !== WORKBENCH_AGENT_PRESET) {
            try { await binding.session.rename("创作工作台（历史）"); } catch { /* ignore */ }
            try { if (ref && ref.release) ref.release(); } catch { /* ignore */ }
            ref = null;
            binding = null;
            sid = "";
            try { window.localStorage.removeItem(WB_SESSION_KEY); } catch { /* ignore */ }
          }
        }
        if (!binding || !binding.session || !binding.session.prompt) {
          const createOptions = wsId
            ? { workspaceId: wsId, agentPreset: WORKBENCH_AGENT_PRESET }
            : { agentPreset: WORKBENCH_AGENT_PRESET };
          sid = await sessions.create(createOptions);
          if (!sid) throw new Error("未能创建创作工作台会话");
          ref = await sessions.retain(sid, { source: "controllerOperation" });
          binding = await ref.ready;
          try { window.localStorage.setItem(WB_SESSION_KEY, sid); } catch { /* ignore */ }
          try { window.localStorage.setItem(WB_PRESET_KEY, WORKBENCH_AGENT_PRESET); } catch { /* ignore */ }
          try { await binding.session.rename("创作工作台"); } catch { /* ignore */ }
        } else {
          try { window.localStorage.setItem(WB_PRESET_KEY, WORKBENCH_AGENT_PRESET); } catch { /* ignore */ }
        }
        // A workbench session can be archived outside this panel (for example
        // by the user or by an older build). DSH's archived-session gate then
        // rejects every agent turn with `blocked`, so restore it before the
        // next prompt instead of failing silently.
        if (sid) {
          try {
            const ws = ctx && ctx.uiWorkspace;
            if (ws && typeof ws.unarchiveSession === "function") {
              await ws.unarchiveSession(sid);
            }
          } catch { /* ignore: a failed restore will surface through the run error */ }
        }
        return { sid, ref, binding };
      }, [ctx, status, wsSnapshot]);

      /* ===== V1.4beta: per-session model & reasoning-effort directory ===== */
      const detachModelDirectory = useCallback(() => {
        try { if (modelUnsubRef.current) modelUnsubRef.current(); } catch { /* ignore */ }
        modelUnsubRef.current = null;
        modelDirRef.current = null;
        modelSidRef.current = "";
        if (mounted.current) setModelState((prev) => (prev ? { ...prev, status: "idle" } : prev));
      }, []);

      const attachModelDirectory = useCallback(async (sid) => {
        const md = ctx && ctx.modelDirectories;
        if (!md || typeof md.directoryFor !== "function") {
          if (mounted.current) setModelErr("当前 DSH 未提供模型目录服务（modelDirectories），将继续使用会话默认模型。");
          return null;
        }
        if (!sid) return null;
        if (modelDirRef.current && modelSidRef.current === sid) return modelDirRef.current;
        try {
          const dir = md.directoryFor(sid);
          if (!dir || !dir.store) throw new Error("模型目录未返回有效实例");
          try { if (modelUnsubRef.current) modelUnsubRef.current(); } catch { /* ignore */ }
          modelDirRef.current = dir;
          modelSidRef.current = sid;
          const sync = () => {
            if (modelDirRef.current !== dir) return;
            try { if (mounted.current) setModelState(dir.store.getSnapshot()); } catch { /* ignore */ }
          };
          modelUnsubRef.current = dir.store.subscribe(sync);
          sync();
          if (mounted.current) setModelErr("");
          const snap = await dir.load();
          sync();
          // Restore the user's last model/effort choice on a fresh workbench session.
          let saved = null;
          try { saved = JSON.parse(window.localStorage.getItem(WB_MODEL_KEY) || "null"); } catch { /* ignore */ }
          if (saved && saved.provider && saved.model) {
            const groups = (snap && snap.groups) || [];
            const g = groups.find((x) => x.id === saved.provider);
            const m = g && (g.models || []).find((x) => x.id === saved.model);
            if (m) {
              const efforts = (m.reasoning && m.reasoning.efforts) || [];
              let eff = saved.reasoningEffort;
              if (eff && efforts.length && !efforts.some((e) => e.id === eff)) eff = m.reasoning && m.reasoning.defaultEffort;
              if (!eff && m.reasoning) eff = m.reasoning.defaultEffort;
              const cur = (snap && snap.current) || null;
              const same = cur && cur.provider === saved.provider && cur.model === saved.model && (cur.reasoningEffort || "") === (eff || "");
              if (!same) {
                const sel = { provider: saved.provider, model: saved.model };
                if (eff) sel.reasoningEffort = eff;
                const res = await dir.select(sel);
                if (res && res.ok === false) {
                  if (mounted.current) setModelErr("恢复上次模型选择失败：" + String((res.error && (res.error.message || res.error)) || "未知原因"));
                }
              }
            }
          }
          return dir;
        } catch (e) {
          if (mounted.current) setModelErr("读取模型目录失败：" + String((e && e.message) || e));
          return null;
        }
      }, [ctx]);

      const ensureModelDirectory = useCallback(async () => {
        if (modelDirRef.current) return modelDirRef.current;
        if (modelBootRef.current) { try { await modelBootRef.current; } catch { /* ignore */ } }
        if (modelDirRef.current) return modelDirRef.current;
        const handle = await ensureWorkbenchSession();
        return attachModelDirectory(handle.sid);
      }, [ensureWorkbenchSession, attachModelDirectory]);

      const applyModelSelection = useCallback(async (selection, note) => {
        setModelBusy("selecting");
        setModelErr("");
        try {
          const dir = await ensureModelDirectory();
          if (!dir) throw new Error("模型目录尚未就绪，请稍后重试");
          const res = await dir.select(selection);
          if (res && res.ok === false) {
            throw new Error(String((res.error && (res.error.message || res.error)) || res.message || "模型选择失败"));
          }
          try { window.localStorage.setItem(WB_MODEL_KEY, JSON.stringify(selection)); } catch { /* ignore */ }
          if (mounted.current) setModelState(dir.store.getSnapshot());
          if (note) setMsg("ok", note);
          return true;
        } catch (e) {
          const msg = String((e && e.message) || e);
          if (mounted.current) setModelErr("模型/强度切换失败：" + msg);
          setMsg("err", "模型/强度切换失败：" + msg);
          return false;
        } finally {
          if (mounted.current) setModelBusy("");
        }
      }, [ensureModelDirectory, setMsg]);

      const chooseModel = useCallback(async (key) => {
        if (!key || modelBusy) return;
        const snap = (modelDirRef.current && modelDirRef.current.store.getSnapshot()) || modelState || {};
        const groups = snap.groups || [];
        let provider = "";
        let modelId = "";
        let modelObj = null;
        for (const g of groups) {
          for (const m of (g.models || [])) {
            if (g.id + "::" + m.id === key) { provider = g.id; modelId = m.id; modelObj = m; break; }
          }
          if (modelObj) break;
        }
        if (!modelObj) { setModelErr("未找到所选模型"); return; }
        const cur = snap.current || null;
        const keepEff = cur && cur.provider === provider && cur.model === modelId ? cur.reasoningEffort : "";
        const defEff = modelObj.reasoning && modelObj.reasoning.defaultEffort;
        const sel = { provider, model: modelId };
        if (keepEff || defEff) sel.reasoningEffort = keepEff || defEff;
        await applyModelSelection(sel, "已切换模型：" + (modelObj.name || modelId));
      }, [modelBusy, modelState, applyModelSelection]);

      const chooseEffort = useCallback(async (effortId) => {
        if (modelBusy) return;
        const snap = (modelDirRef.current && modelDirRef.current.store.getSnapshot()) || modelState || {};
        const cur = snap.current || null;
        if (!cur) { setModelErr("请先选择模型"); return; }
        const sel = { provider: cur.provider, model: cur.model };
        if (effortId) sel.reasoningEffort = effortId;
        await applyModelSelection(sel, "已切换推理强度：" + (effortId ? (EFFORT_LABELS[effortId] || effortId) : "默认"));
      }, [modelBusy, modelState, applyModelSelection]);

      // V1.4beta: after the workbench status arrives, prepare the workbench
      // session and bind its per-session model directory (models + efforts).
      useEffect(() => {
        if (loading) return;
        if (modelBootRef.current) return;
        modelBootRef.current = (async () => {
          try {
            const handle = await ensureWorkbenchSession();
            if (handle && handle.sid) await attachModelDirectory(handle.sid);
          } catch (e) {
            if (mounted.current) setModelErr("初始化模型目录失败：" + String((e && e.message) || e));
          }
        })();
      }, [loading, ensureWorkbenchSession, attachModelDirectory]);

      /**
       * V1.3P WSA: remove the generated workbench conversation from the
       * sidebar after a terminal turn. DSH offers archive (not hard delete)
       * for a live session; archiveSession also stops activity, and the
       * session stays recoverable under "已归档会话". Clearing the stored
       * key makes the next creation open a fresh workbench session.
       */
      const archiveWorkbenchSession = useCallback(async (sid) => {
        if (!sid) return false;
        let done = false;
        try {
          const ws = ctx && ctx.uiWorkspace;
          if (ws && typeof ws.archiveSession === "function") {
            await ws.archiveSession(sid, { stopActivity: true });
            done = true;
          }
        } catch { done = false; }
        if (done) {
          try {
            if ((window.localStorage.getItem(WB_SESSION_KEY) || "") === sid) {
              window.localStorage.removeItem(WB_SESSION_KEY);
              window.localStorage.removeItem(WB_PRESET_KEY);
            }
          } catch { /* ignore */ }
          if (modelSidRef.current === sid) detachModelDirectory();
        }
        return done;
      }, [ctx, detachModelDirectory]);

      const applyEntries = useCallback((fresh) => {
        const cur = runRef.current;
        if (!cur) return;
        const items = Array.isArray(cur.items) ? cur.items.slice() : [];
        let active = cur.active;
        let status = cur.status;
        let error = cur.error || "";
        let awaitingInput = !!cur.awaitingInput;
        let autoArchived = !!cur.autoArchived;
        const upsertAssistant = (key, text, streaming) => {
          const i = items.findIndex((x) => x.kind === "assistant" && x.key === key);
          if (i >= 0) items[i] = { ...items[i], text, streaming };
          else items.push({ kind: "assistant", key, text, streaming, time: Date.now() });
        };
        const patchTool = (callId, patch) => {
          const i = items.findIndex((x) => x.kind === "tool" && x.callId === callId);
          if (i >= 0) items[i] = { ...items[i], ...patch };
        };
        for (const entry of fresh) {
          const ev = entry && entry.event;
          if (!ev) continue;
          const data = ev.data || {};
          if (ev.type === "assistant/live-chunk") {
            const chunk = data.chunk || {};
            if (chunk.type === "text-delta" && chunk.text) {
              const key = data.turn + ":" + data.step;
              const i = items.findIndex((x) => x.kind === "assistant" && x.key === key);
              const prev = i >= 0 ? items[i].text : "";
              upsertAssistant(key, prev + chunk.text, true);
              status = "正在生成回复…";
            }
            continue;
          }
          if (ev.type === "assistant/message") {
            const text = assistantMessageText(data.message || {});
            if (text) upsertAssistant(data.turn + ":" + data.step, text, false);
            status = "思考中…";
          } else if (ev.type === "tool/call") {
            const callId = data.callId || ("call-" + ev.seq);
            const name = data.name || "tool";
            const summary = summarizeTool(name, data.arguments);
            if (!items.some((x) => x.kind === "tool" && x.callId === callId)) {
              items.push({ kind: "tool", key: "tool:" + callId, callId, name, summary, state: "running", output: "", time: Date.now() });
            }
            status = "正在调用工具：" + name + (summary ? " · " + summary : "");
          } else if (ev.type === "tool/result") {
            const callId = data.callId || (data.message && data.message.toolCallId) || "";
            const out = toolResultText(data);
            const failed = !!(data.isError || data.error || (data.message && data.message.isError));
            patchTool(callId, { state: failed ? "error" : "done", output: out });
            status = failed ? "工具返回错误" : "工具调用完成";
          } else if (ev.type === "turn/end") {
            const kind = (data.reason && data.reason.kind) || "completed";
            if (kind === "completed") { active = false; status = "创作完成"; }
            else if (kind === "aborted" || kind === "interrupted") { active = false; status = "已停止"; }
            else {
              active = false;
              if (kind === "blocked") {
                status = "运行被阻止（blocked）· 会话已保留";
                error = "会话当时处于被阻止状态（通常是已被归档）。请再次点击「协同运行并创作」重试；工作台会自动恢复会话并重新校准权限与模型。";
              } else {
                status = "运行结束：" + kind;
                const e = data.reason && data.reason.error;
                if (e) error = String(e.message || e);
              }
            }
            // WSA: keep the session alive when the agent answers with a
            // reverse question; otherwise auto-remove the generated
            // conversation once the turn has finished.
            if (kind === "completed" && active === false) {
              const lastAssistant = [...items].reverse().find((x) => x.kind === "assistant" && x.text);
              const hasFinish = items.some((x) => x.kind === "tool"
                && (/finish_creation/.test(String(x.summary || "")) || /finish_creation/.test(String(x.output || ""))));
              const text = lastAssistant ? String(lastAssistant.text || "") : "";
              const asks = !!(text && (/[?？]/.test(text) || /(请|需要).{0,14}(确认|补充|选择|提供|说明|告诉我)/.test(text)));
              awaitingInput = !!(asks && !hasFinish);
              if (awaitingInput) status = "等待您补充信息（会话已保留）";
            }
            // Only a successful, non-question completion is auto-removed.
            // A blocked/error turn keeps the session so the user can retry.
            const shouldArchive = kind === "completed" && active === false && !awaitingInput && !autoArchived && cur.sessionId;
            if (shouldArchive) {
              autoArchived = true;
              status = status + " · 正在自动移除会话…";
              const sid = cur.sessionId;
              setTimeout(() => {
                archiveWorkbenchSession(sid).then((done) => {
                  releaseLive();
                  const latest = runRef.current;
                  if (!latest || latest.sessionId !== sid) return;
                  let finalStatus = latest.status || "创作完成";
                  if (!latest.awaitingInput) {
                    finalStatus = finalStatus.replace(/ · 正在自动移除会话…$/, "");
                    if (done && !/自动移除/.test(finalStatus)) finalStatus += " · 会话已自动移除";
                  }
                  commitRun({ ...latest, autoArchived: done, archived: done, status: finalStatus });
                }).catch(() => { /* ignore */ });
              }, 900);
            }
          }
        }
        commitRun({ ...cur, items, active, status, error, awaitingInput, autoArchived });
      }, [commitRun, archiveWorkbenchSession, releaseLive]);

      const collabCreate = useCallback(async () => {
        const text = draft.trim();
        if (!text) { setMsg("warn", "先写下你想完成的任务，例如：制作 30 秒动画并配乐。"); return; }
        if (starting || (runRef.current && runRef.current.active)) return;
        setStarting(true);
        setNotice(null);
        releaseLive();
        const userItem = { kind: "user", key: "user-" + Date.now(), text, time: Date.now() };
        commitRun({
          active: true,
          status: researchOn ? "正在进行 WSA 联网识别与参考文献检索…" : "正在生成专业调度计划…",
          plan: null, research: null, items: [userItem], error: "", sessionId: "", startedAt: Date.now(),
          awaitingInput: false, autoArchived: false, archived: false,
        });
        try {
          if (modelBootRef.current) { try { await modelBootRef.current; } catch { /* ignore */ } }
          let research = null;
          if (researchOn) {
            try {
              research = await post("/research", { text });
            } catch (e) {
              research = { ok: false, enabled: true, error: String((e && e.message) || e), sources: [], queries: [], brief: "" };
            }
            const srcCount = Array.isArray(research && research.sources) ? research.sources.length : 0;
            commitRun({
              ...(runRef.current || {}),
              research,
              status: research && research.ok
                ? `WSA 已联网识别并检索到 ${srcCount} 篇参考，正在生成专业调度计划…`
                : `联网搜索未取得有效参考（${(research && research.error) || "未知原因"}），以离线模式继续…`,
            });
          }
          let plan = null;
          try { plan = await post("/plan", { text }); } catch { /* 计划可选 */ }
          if (plan) commitRun({ ...(runRef.current || {}), plan, status: "正在连接创作工作台会话…" });
          const { sid, ref, binding } = await ensureWorkbenchSession();
          await attachModelDirectory(sid);
          // TMST: pin the live session to full access BEFORE the first prompt so
          // the newly created agent keeps it through initial permission pinning.
          commitRun({ ...(runRef.current || {}), sessionId: sid, status: "正在授予创造模式 + 完全权限…" });
          const prep = await post("/workbench/prepare", { sessionId: sid });
          if (!prep || prep.ok !== true || prep.permission !== "danger-full-access") {
            throw new Error(prep?.error || "未能为创作工作台授予完全权限（danger-full-access）");
          }
          const source = binding.eventSource;
          const initial = (source && typeof source.getSnapshot === "function" && source.getSnapshot()) || {};
          const initialEntries = Array.isArray(initial.entries) ? initial.entries : [];
          const startSeq = initialEntries.reduce((m, e) => Math.max(m, Number(e.event && e.event.seq) || 0), 0);
          const seen = new Set(initialEntries.map(entryKey));
          const live = { sid, ref, binding, unsub: null, seen, startSeq };
          if (source && typeof source.subscribe === "function") {
            live.unsub = source.subscribe(() => {
              try {
                const win = source.getSnapshot() || {};
                const all = Array.isArray(win.entries) ? win.entries : [];
                const fresh = [];
                for (const e of all) {
                  const k = entryKey(e);
                  if (seen.has(k)) continue;
                  seen.add(k);
                  const seq = Number(e.event && e.event.seq) || 0;
                  if (seq > startSeq) fresh.push(e);
                }
                if (fresh.length) applyEntries(fresh);
              } catch { /* ignore */ }
            });
          }
          liveRef.current = live;
          commitRun({ ...(runRef.current || {}), sessionId: sid, status: "已连接创作工作台，正在发送任务…" });
          try { await post("/job/start", { text }); } catch { /* 基线可选 */ }
          const stepLines = ((plan && plan.steps) || [])
            .map((s) => `${s.order}. ${s.appName} — ${s.action}（交付：${s.deliverable}）`)
            .join("\n");
          let researchLines = "";
          if (researchOn) {
            if (research && research.ok) {
              researchLines = "\nWSA 联网识别与参考文献（创作前请先理解，不要照抄）：\n" + String(research.brief || "");
            } else {
              researchLines = "\nWSA 联网搜索未取得有效参考：" + ((research && research.error) || "未知原因")
                + "。请先尝试使用内置 web_search / web_fetch 对用户需求做联网识别与文献检索；若仍无法联网，请向用户说明，并先通过反向提问确认需求。";
            }
          } else {
            researchLines = "\n本次未开启 WSA 联网搜索模式；若条件允许，请先使用内置 web_search / web_fetch 识别需求与参考文献。";
          }
          const promptText = "【创造模式 · V1.4beta｜WSA 联网搜索 + 创作工作台内直接调度与创作】"
            + "\n用户任务：" + text
            + researchLines
            + (plan && plan.intent ? "\n调度意图：" + plan.intent : "")
            + (stepLines ? "\n专业调度计划：\n" + stepLines : "")
            + (plan && Array.isArray(plan.notes) && plan.notes.length ? "\n执行要求：\n- " + plan.notes.join("\n- ") : "")
            + "\n当前会话已固定为创造模式（cordis）并授予完全权限（danger-full-access），你可以启动本机软件、调用工具并操控电脑；"
            + "\n创作原则：先理解联网识别结果与参考文献，再确定方案；必须使用 creative_studio 调度所需软件并真实完成作品，不得只调度不创作，也不要只给方案。"
            + "\n反向提问：若需求信息不足或存在关键歧义，请先向用户反向提问（最多 3 个关键问题，可同时给最小可行方案），待用户补充后再继续；在收到补充前不要虚构关键事实。"
            + "\n素材放入 D:\\素材库，作品输出到 D:\\作品集；完成后必须调用 finish_creation 汇总本次使用的素材与作品，让用户在弹窗中自由选择保留或删除。"
            + "本会话会在本轮创作完成后自动归档并移出侧栏；若你在反向提问，工作台会保留会话等待用户补充。";
          const r = await binding.session.prompt([{ type: "text", text: promptText }], "queue");
          if (r && r.ok === false) throw new Error((r.error && (r.error.message || r.error)) || r.message || "发送任务失败");
          commitRun({ ...(runRef.current || {}), active: true, status: "任务已发送，智能体正在调度与创作…" });
          setDraft("");
        } catch (e) {
          const msg = String((e && e.message) || e);
          const items = ((runRef.current && runRef.current.items) || []).concat([{ kind: "error", key: "err-" + Date.now(), text: msg, time: Date.now() }]);
          commitRun({ ...(runRef.current || {}), active: false, status: "启动失败", error: msg, items });
          setMsg("err", "工作台启动失败：" + msg);
        } finally {
          if (mounted.current) setStarting(false);
        }
      }, [draft, starting, researchOn, post, releaseLive, commitRun, ensureWorkbenchSession, attachModelDirectory, applyEntries, setMsg]);

      const stopRun = useCallback(async () => {
        const live = liveRef.current;
        try { if (live && live.binding && live.binding.session && live.binding.session.cancel) await live.binding.session.cancel(); } catch { /* ignore */ }
        const cur = runRef.current;
        if (cur) commitRun({ ...cur, active: false, status: "已停止" });
      }, [commitRun]);

      const startBridge = useCallback(() => runAction("bridge", async () => {
        const d = await post("/bridge/start", {});
        if (d.ok) setMsg("ok", d.message || "Resolve 桥接已启动");
        else setMsg("warn", (d.error || "桥接启动失败") + (d.hint ? "。" + d.hint : ""));
      }), [post, runAction, setMsg]);

      const openFolder = useCallback((kind) => runAction("folder:" + kind, async () => {
        const d = await post("/folders/open", { kind });
        setMsg("ok", d.message || `已打开${kind === "outputs" ? "作品集" : "素材库"}文件夹`);
      }), [post, runAction, setMsg]);

      const copyText = useCallback(async (text) => {
        try {
          await navigator.clipboard.writeText(text);
          setMsg("ok", `已复制：${text}`);
        } catch (e) {
          setMsg("warn", `复制失败，请手动复制：${text}`);
        }
      }, [setMsg]);

      const uploadFiles = useCallback(async (fileList) => {
        const files = Array.from(fileList || []).filter(Boolean);
        if (!files.length) return;
        setBusy("upload");
        setNotice(null);
        let ok = 0;
        const failures = [];
        for (const f of files) {
          try {
            const r = await fetch(API + "/upload", {
              method: "POST",
              headers: {
                "content-type": "application/octet-stream",
                "x-file-name": encodeURIComponent(f.name),
                "x-kind": "asset",
              },
              body: f,
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || d.ok === false) throw new Error(d?.error || `HTTP ${r.status}`);
            ok += 1;
          } catch (e) {
            failures.push(`${f.name}: ${String(e?.message || e)}`);
          }
        }
        setBusy("");
        if (failures.length) setMsg("warn", `已上传 ${ok} 个文件；失败：${failures.join("；")}`);
        else setMsg("ok", `已上传 ${ok} 个文件到 D:\\素材库`);
        load(true);
      }, [load, setMsg]);

      const resolveOp = useCallback((op, args, okText) => runAction("op:" + op, async () => {
        await post("/resolve/op", { op, args: args || {} });
        setMsg("ok", okText || `Resolve 操作完成：${op}`);
      }), [post, runAction, setMsg]);

      const importAssets = useCallback(() => {
        const names = (status?.assets || []).filter((f) => !f.dir).map((f) => f.name);
        if (!names.length) { setMsg("warn", "素材库还是空的，先上传素材。"); return; }
        const paths = names.map((n) => `${status.dirs.assets}\\${n}`);
        resolveOp("import_media", { paths }, `已把 ${paths.length} 个素材导入 Resolve 媒体池`);
      }, [resolveOp, setMsg, status]);

      if (loading && !status) {
        return h("div", { className: "cs-root" },
          h("style", null, CSS),
          h("div", { className: "cs-wrap" },
            h("div", { className: "cs-card" }, h("div", { className: "cs-empty" }, "正在读取创作工作台状态…"))));
      }

      const bridgeOk = !!status?.bridge?.ok;
      const bridgeInfo = status?.bridge?.info || {};
      const apps = status?.apps || [];
      const runningApps = apps.filter((a) => a.running);
      const perf = status?.perf || {};
      const assets = status?.assets || [];
      const outputs = status?.outputs || [];
      const list = listTab === "assets" ? assets : outputs;
      const dirs = status?.dirs || { assets: "D:\\素材库", outputs: "D:\\作品集" };
      const announcement = status?.announcement || null;
      const localDeploy = status?.localDeploy || null;
      const mSnap = modelState || {};
      const mGroups = mSnap.groups || [];
      const mCur = mSnap.current || null;
      const mCurGroup = mCur ? mGroups.find((g) => g.id === mCur.provider) : null;
      const mCurModel = mCurGroup && mCur ? (mCurGroup.models || []).find((m) => m.id === mCur.model) : null;
      const mEfforts = (mCurModel && mCurModel.reasoning && mCurModel.reasoning.efforts) || [];
      const mDefaultEffort = mCurModel && mCurModel.reasoning ? (mCurModel.reasoning.defaultEffort || "") : "";
      const mEffVal = mCur ? (mCur.reasoningEffort || mDefaultEffort || "") : "";
      const mEffLabel = mEffVal ? (EFFORT_LABELS[mEffVal] || mEffVal) : "默认";
      const mLabel = mCur ? (mCurModel && mCurModel.name ? mCurModel.name : mCur.model) : "";

      const statCards = [
        { k: "RUNNING TOOLS / 运行中的工具", v: String(runningApps.length), u: "/ " + apps.length, m: runningApps.map((a) => a.name).join(" · ") || "暂无运行中的创作工具" },
        { k: "AVAILABLE MEMORY / 可用内存", v: String(perf.freeGB ?? "—"), u: "GB", m: `总计 ${perf.totalGB ?? "—"}GB · ${perf.cpus ?? "—"} 线程` },
        { k: "OUTPUTS / 作品集", v: String(outputs.length), u: "个", m: dirs.outputs, folder: "outputs" },
        { k: "ASSETS / 素材库", v: String(assets.length), u: "个", m: dirs.assets, folder: "assets" },
      ];

      const quick = ["制作 30 秒动画", "剪辑一条短视频", "配乐并混音", "RAW 素材测速", "全流程协同"];

      const runItems = ((run && run.items) || []).map((it) => {
        if (it.kind === "user") return h("div", { className: "cs-msg user", key: it.key }, it.text);
        if (it.kind === "assistant") {
          return h("div", { className: "cs-msg assistant", key: it.key },
            h("span", { className: "cs-msg-k" }, "智能体 · DeepSeek Harness" + (mLabel ? ` · ${mLabel}${mEffVal ? " · 强度 " + mEffLabel : ""}` : "")),
            it.text || "",
            it.streaming ? h("span", { className: "cs-dots" }, h("i"), h("i"), h("i")) : null);
        }
        if (it.kind === "tool") {
          const stateCls = it.state === "done" ? "done" : it.state === "error" ? "err" : "";
          return h("div", { className: "cs-tool", key: it.key },
            h("div", { className: "cs-tool-h" },
              h(Icon, { name: "chip", size: 12 }),
              h("span", { className: "cs-tool-name" }, it.name),
              h("span", { className: "cs-tool-arg" }, it.summary || ""),
              h("span", { className: "cs-tool-state " + stateCls }, it.state === "running" ? "执行中" : it.state === "error" ? "失败" : "完成")),
            it.output ? h("div", { className: "cs-tool-out" }, it.output) : null);
        }
        return h("div", { className: "cs-msg error", key: it.key }, it.text);
      });
      const plan = run && run.plan ? run.plan : null;
      const research = run && run.research ? run.research : null;
      const runPanel = run ? h("div", { className: "cs-run" },
        h("div", { className: "cs-run-h" },
          h("span", { className: "cs-run-title" }, h(Icon, { name: run.active ? "spark" : "check", size: 13 }), run.active ? "创作进行中" : "创作状态"),
          h("span", { className: "cs-run-status", title: run.status || "" }, run.status || ""),
          run.active ? h("button", { className: "cs-btn small danger", onClick: stopRun, disabled: !!busy },
            h(Icon, { name: "close", size: 12 }), "停止") : null),
        run.error ? h("div", { className: "cs-run-err" }, "⚠ " + run.error) : null,
        research ? h("div", { className: "cs-research" },
          h("div", { className: "cs-research-h" },
            h(Icon, { name: "search", size: 12 }),
            h("b", null, "WSA 联网识别与参考文献"),
            h("span", { className: "cs-wsa-badge" }, research.ok ? `已联网 · ${(research.sources || []).length} 篇参考` : "未取得有效参考"),
            research.ok && Array.isArray(research.fetched) && research.fetched.length
              ? h("span", null, `已抓取 ${research.fetched.length} 篇文献摘录`)
              : null,
            !research.ok && research.error ? h("span", { className: "cs-run-status" }, research.error) : null),
          research.ok && research.recognition ? h("div", { className: "cs-research-sum" }, "识别：" + research.recognition) : null,
          research.ok && Array.isArray(research.sources) && research.sources.length
            ? h("div", { className: "cs-research-src" }, research.sources.map((s, i) => h("a", {
                key: i, href: s.url, target: "_blank", rel: "noreferrer", title: (s.title || s.url) + (s.host ? " · " + s.host : ""),
              }, `${i + 1}. ${s.title || s.url}`)))
            : null,
          research.ok && research.brief ? h("div", { className: "cs-research-sum", style: { WebkitLineClamp: 3 } }, "已整理为创作依据，并随任务发送给智能体。") : null) : null,
        plan ? h("div", { className: "cs-run-plan" },
          h("div", { className: "cs-run-plan-h" },
            h(Icon, { name: "rocket", size: 12 }),
            h("b", null, "专业调度计划"),
            plan.intent ? h("span", null, "意图：" + plan.intent) : null,
            plan.perf ? h("span", null, `可用内存 ${plan.perf.freeGB}GB · 重载并发上限 ${plan.perf.heavyBudget}`) : null),
          h("div", { className: "cs-run-plan-list" },
            (plan.steps || []).map((s) => h("span", { className: "cs-run-step", key: s.order },
              h("b", null, `${s.order}. ${s.appName}`), " — " + s.action)))) : null,
        runItems.length ? h("div", { className: "cs-feed", ref: feedRef }, runItems)
          : h("div", { className: "cs-run-empty" }, "智能体准备中…"),
        run.active ? null : h("div", { className: "cs-run-empty" },
          run.awaitingInput
            ? "智能体正在等待您的补充。请在下方输入回答后再次点击「协同运行并创作」；会话会保留，直到本轮任务完成。"
            : (run.autoArchived || run.archived
              ? "本轮生成的会话已自动移除并移出侧栏。可在左侧「已归档会话」中找回；下一轮会创建新的工作台会话。"
              : "可在下方继续输入新任务并再次运行；历史保留在「创作工作台」会话中，可在左侧栏打开查看。"))) : null;

      return h("div", { className: "cs-root" },
        h("style", null, CSS),
        h("div", { className: "cs-wrap" },
          h("div", { className: "cs-hero" },
            h("div", { className: "cs-hero-main" },
              h("div", { className: "cs-brand-mark", title: "DeepSeek Harness Creative Operations Suite" },
                h(Icon, { name: "spark", size: 26 })),
              h("div", { className: "cs-hero-copy" },
                h("div", { className: "cs-eyebrow" },
                  h("span", { className: "cs-eyebrow-dot" }),
                  "DEEPSEEK HARNESS · CREATIVE OPERATIONS SUITE"),
                h("h1", { className: "cs-title" },
                  "智能体自主创作工具组",
                  h("span", { className: "cs-badge" }, "V1.4beta")),
                h("p", { className: "cs-sub" }, "本地创作软件协同 · 内嵌 DSH 对话台 · 模型与思考强度自由选择 · WSA 联网搜索与参考文献 · DaVinci Resolve 桥接 · 素材 / 作品归档 · 保留扩展端口"),
                h("div", { className: "cs-hero-ribbon" },
                  h("span", null, "模型 + 思考强度自由选择"),
                  h("span", null, "内嵌 DSH 对话与工具流"),
                  h("span", null, "WSA 联网检索与参考文献"),
                  h("span", null, "Resolve 桥接与软件矩阵"),
                  h("span", null, "素材 / 作品归档")))),
            h("div", { className: "cs-actions" },
              h("span", { className: "cs-pill", title: "工作台会话固定为创造模式，并在每次发送任务前授予完全权限（danger-full-access）" },
                h("span", { className: "cs-dot on" }),
                `${status?.workbench?.agentPresetLabel || "创造模式"} · ${status?.workbench?.permissionLabel || "完全权限"}`),
              localDeploy && localDeploy.running
                ? h("a", {
                    className: "cs-pill",
                    href: localDeploy.url,
                    target: "_blank",
                    rel: "noreferrer",
                    title: "打开本地部署控制台（仅本机访问）",
                  }, h("span", { className: "cs-dot on" }), `本地端口 :${localDeploy.port}`)
                : null,
              h("button", { className: "cs-btn small ghost", onClick: () => setAnnouncementOpen(true), title: "查看 V1.4beta 更新公告" },
                h(Icon, { name: "spark", size: 13 }), "更新公告"),
              h("button", { className: "cs-btn small ghost", onClick: openChangelog, title: "查看 V1.1.0 至 V1.4beta 的全部往期更新日志" },
                h(Icon, { name: "book", size: 13 }), "更新日志"),
              h("span", { className: "cs-pill", title: bridgeOk ? (bridgeInfo.version || "") : "桥接未运行" },
                h("span", { className: "cs-dot " + (bridgeOk ? "on" : "") }),
                bridgeOk ? `Resolve 桥接在线 · ${bridgeInfo.version || ""}` : "Resolve 桥接离线"),
              h("button", { className: "cs-btn", onClick: () => load(false), disabled: !!busy, title: "刷新状态" },
                h(Icon, { name: "refresh", size: 14 }), "刷新"))),

          notice ? h("div", { className: "cs-notice " + (notice.kind || "") },
            h(Icon, { name: notice.kind === "ok" ? "check" : "spark", size: 14 }),
            h("div", { style: { flex: 1 } }, notice.text),
            h("button", { className: "cs-btn ghost small", onClick: () => setNotice(null) }, "关闭")) : null,

          announcement && announcementOpen ? h("div", { className: "cs-announce" },
            h("div", { className: "cs-announce-h" },
              h(Icon, { name: "spark", size: 15 }),
              h("strong", null, announcement.title || "更新公告"),
              announcement.version ? h("span", { className: "cs-announce-ver" }, "V" + announcement.version) : null,
              announcement.date ? h("span", { className: "cs-announce-date" }, announcement.date) : null,
              h("span", { style: { flex: 1 } }),
              h("button", { className: "cs-btn ghost small", onClick: () => setAnnouncementOpen(false), title: "收起更新公告" }, "收起")),
            announcement.summary ? h("div", { className: "cs-announce-sum" }, announcement.summary) : null,
            Array.isArray(announcement.items) && announcement.items.length
              ? h("ul", { className: "cs-announce-list" }, announcement.items.map((x, i) => h("li", { key: i }, x)))
              : null,
            h("div", { className: "cs-announce-foot" }, "完整更新记录见插件目录 CHANGELOG.md；点击右上角「更新日志」可查看 V1.1.0 起全部往期更新。")) : null,

          h("div", { className: "cs-stats" },
            statCards.map((s) => h("div", { className: "cs-stat", key: s.k },
              h("div", { className: "k" }, s.k),
              h("div", { className: "v" }, s.v, h("small", null, s.u)),
              h("div", { className: "m", title: s.m }, s.m),
              s.folder ? h("button", {
                className: "cs-stat-open",
                onClick: () => openFolder(s.folder),
                disabled: !!busy,
                title: `在资源管理器中打开 ${s.m}`,
              }, h(Icon, { name: "folderOpen", size: 12 }), "打开文件夹") : null))),

          h("div", { className: "cs-grid" },
            h("div", null,
              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "rocket", size: 15 }), "用一句话，让智能体开始创作"),
                  h("span", { className: "cs-card-s" }, "自然语言 → 专业调度计划 → 工作台内自行调度 + 自行创作")),
                h("div", { className: "cs-ai-console" },
                  h("div", { className: "cs-ai-head" },
                    h("div", { className: "cs-ai-brand" },
                      h("div", { className: "cs-ai-avatar" }, h(Icon, { name: "spark", size: 16 })),
                      h("div", null,
                        h("div", { className: "cs-ai-name" }, "DeepSeek Harness 创作智能体"),
                        h("div", { className: "cs-ai-sub" }, mCur
                          ? `创造模式 · 完全权限 · ${mCurGroup && mCurGroup.name ? mCurGroup.name + " / " : ""}${mLabel}${mEffVal ? " · 思考强度 " + mEffLabel : ""}`
                          : "创造模式 · 完全权限 · 正在加载模型目录…"))),
                    h("div", { className: "cs-model-bar" },
                      h("label", { className: "cs-select-wrap", title: "选择本工作台会话调用的模型" },
                        h("span", { className: "cs-select-label" }, "模型"),
                        h("select", {
                          className: "cs-select", "aria-label": "模型",
                          value: mCur ? (mCur.provider + "::" + mCur.model) : "",
                          disabled: modelBusy === "selecting" || !mGroups.length,
                          onChange: (e) => chooseModel(e.target.value),
                        },
                          mGroups.length
                            ? mGroups.map((g) => h("optgroup", { key: g.id, label: g.name || g.id },
                                (g.models || []).map((m) => h("option", { key: g.id + "::" + m.id, value: g.id + "::" + m.id }, m.name || m.id))))
                            : h("option", { value: "" }, "未发现可用模型"))),
                      h("label", { className: "cs-select-wrap", title: "选择思考强度 / 推理强度（effort）" },
                        h("span", { className: "cs-select-label" }, "思考强度"),
                        h("select", {
                          className: "cs-select", "aria-label": "思考强度",
                          value: mEffVal,
                          disabled: modelBusy === "selecting" || !mCur,
                          onChange: (e) => chooseEffort(e.target.value),
                        },
                          h("option", { value: "" }, "默认"),
                          mEfforts.map((eff) => h("option", { key: eff.id, value: eff.id }, eff.name || EFFORT_LABELS[eff.id] || eff.id))))),
                    )),
                  modelErr ? h("div", { className: "cs-model-err" }, modelErr) : null,
                  h("div", { className: "cs-model-note" },
                    modelBusy === "selecting" ? "正在切换模型 / 思考强度…"
                      : (!mGroups.length ? "正在准备模型目录；模型列表就绪后会自动恢复上一次选择。"
                        : (mCur ? `当前通道 ${mCur.provider} / ${mCur.model} · 思考强度 ${mEffLabel}；切换后对新任务生效，并记忆为以后新工作台会话的默认选择。`
                          : "请选择模型与思考强度，再开始创作。"))),
                  h("textarea", {
                    className: "cs-textarea",
                    value: draft,
                    placeholder: "描述你想完成的作品，例如：制作一集 30 秒动画，用 Resolve 剪辑调色，Cakewalk 配乐，并导出到作品集。",
                    onChange: (e) => setDraft(e.target.value),
                    onKeyDown: (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); collabCreate(); } },
                  }),
                  h("div", { className: "cs-wsa" },
                    h("label", { className: "cs-switch", title: "WSA 联网搜索模式：开启后，任务先联网识别并检索参考文献，再交给智能体创作" },
                      h("input", { type: "checkbox", checked: researchOn, onChange: (e) => setResearchOn(e.target.checked) }),
                      h("span", { className: "cs-slider" })),
                    h("b", { style: { color: "var(--dsw-alias-label-primary)" } }, "WSA 联网搜索模式"),
                    h("span", null, researchOn ? "已开启：创作前先联网识别需求、检索参考文献并理解，再开始创作" : "已关闭：本轮不自动联网检索，智能体仍可自行使用 web_search"),
                    h("span", { className: "cs-wsa-badge" }, "DSH web.search / web.fetch")),
                  h("div", { className: "cs-chips" },
                    quick.map((q) => h("button", { key: q, className: "cs-chip", onClick: () => setDraft(q) }, q))),
                  h("div", { className: "cs-row" },
                    h("button", { className: "cs-btn primary", onClick: collabCreate, disabled: starting || (run && run.active) || !draft.trim() },
                      h(Icon, { name: "play", size: 14 }), starting ? "正在准备调度计划…" : (run && run.active ? "创作进行中…" : "协同运行并创作")),
                    h("span", { className: "cs-card-s" }, "Ctrl+Enter 协同运行并创作 · 内嵌 DSH 对话台")),
                  h("div", { className: "cs-hint" },
                    "「协同运行并创作」不跳转新对话：WSA 开启时先把你的原话联网识别并检索参考文献，连同专业调度计划发给「创造模式 + 完全权限」的工作台会话；智能体先理解再创作，可通过反向提问补充需求（此轮保留会话等待你回答）。本轮完成后生成的会话会自动移除出侧栏（可在「已归档会话」找回），并弹出「保留或删除本次素材/作品」的选择。模型与思考强度可在上方自由选择，切换后对新任务生效。")),
                runPanel,

              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "folderOpen", size: 15 }), "素材库 / 作品集"),
                  h("div", { className: "cs-tabs" },
                    h("button", { className: "cs-tab " + (listTab === "assets" ? "on" : ""), onClick: () => setListTab("assets") }, `素材库 ${assets.length}`),
                    h("button", { className: "cs-tab " + (listTab === "outputs" ? "on" : ""), onClick: () => setListTab("outputs") }, `作品集 ${outputs.length}`))),
                h("div", { className: "cs-row", style: { marginBottom: 10 } },
                  h("button", { className: "cs-btn small", onClick: () => openFolder("assets"), disabled: !!busy, title: `在资源管理器中打开 ${dirs.assets}` },
                    h(Icon, { name: "folderOpen", size: 13 }), "打开素材库"),
                  h("button", { className: "cs-btn small", onClick: () => openFolder("outputs"), disabled: !!busy, title: `在资源管理器中打开 ${dirs.outputs}` },
                    h(Icon, { name: "folderOpen", size: 13 }), "打开作品集"),
                  h("span", { className: "cs-card-s" }, "快捷打开对应文件夹，方便拖拽素材 / 查看成片")),
                h("div", {
                  className: "cs-drop" + (dragOver ? " over" : ""),
                  onClick: () => fileRef.current && fileRef.current.click(),
                  onDragOver: (e) => { e.preventDefault(); setDragOver(true); },
                  onDragLeave: () => setDragOver(false),
                  onDrop: (e) => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer?.files); },
                },
                  h(Icon, { name: "upload", size: 18, className: "cs-svg" }),
                  h("div", { style: { marginTop: 4 } }, busy === "upload" ? "正在上传…" : "点击上传，或把图片 / 视频 / 音频 / 文档拖到这里 → 存入 D:\\素材库"),
                  h("div", { style: { fontSize: 10, marginTop: 3, opacity: .8 } }, "支持多文件，单文件最大 512MB；作品输出请放到 D:\\作品集")),
                h("input", {
                  ref: fileRef, type: "file", multiple: true, style: { display: "none" },
                  onChange: (e) => { uploadFiles(e.target.files); e.target.value = ""; },
                }),
                list.length ? h("div", { className: "cs-files" },
                  list.map((f) => h("div", { className: "cs-file", key: f.name },
                    h("div", { className: "cs-file-ico" },
                      h(Icon, { name: f.dir ? "folder" : (listTab === "outputs" ? "film" : "image"), size: 14 })),
                    h("div", { className: "cs-file-main" },
                      h("div", { className: "cs-file-name", title: f.name }, f.name),
                      h("div", { className: "cs-file-meta" }, f.dir ? "文件夹" : fmtBytes(f.size), " · ", fmtTime(f.mtime))),
                    listTab === "assets" && !f.dir ? h("button", {
                      className: "cs-btn small ghost", title: "导入到 Resolve 媒体池",
                      onClick: () => resolveOp("import_media", { paths: [`${dirs.assets}\\${f.name}`] }, `已导入 Resolve：${f.name}`),
                      disabled: !!busy,
                    }, "导入 Resolve") : null))) : h("div", { className: "cs-empty" },
                  listTab === "assets" ? "素材库为空。上传图片 / 视频 / 音频 / 文档，或让智能体把素材放入 D:\\素材库。" : "作品集为空。完成的作品会出现在这里（D:\\作品集）。")),

              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "film", size: 15 }), "DaVinci Resolve 工作台"),
                  h("span", { className: "cs-pill" },
                    h("span", { className: "cs-dot " + (bridgeOk ? "on" : "") }),
                    bridgeOk ? "已连接" : "未连接")),
                bridgeOk ? h("div", { className: "cs-kv" },
                  h("span", { className: "k" }, "产品 / 版本"), h("span", { className: "v" }, `${bridgeInfo.product || "DaVinci Resolve"} ${bridgeInfo.version || ""}`),
                  h("span", { className: "k" }, "当前项目"), h("span", { className: "v" }, bridgeInfo.project || "—"),
                  h("span", { className: "k" }, "当前页面"), h("span", { className: "v" }, String(bridgeInfo.page || "—")),
                  h("span", { className: "k" }, "时间线"), h("span", { className: "v" }, `${bridgeInfo.timeline || "—"}${bridgeInfo.timelines != null ? `（共 ${bridgeInfo.timelines} 条）` : ""}`),
                  h("span", { className: "k" }, "项目规格"), h("span", { className: "v" }, `${bridgeInfo.width || "—"}×${bridgeInfo.height || "—"} @ ${bridgeInfo.fps || "—"}fps`))
                  : h("div", { className: "cs-empty" }, "桥接未运行。点击下方「启动 Resolve 桥接」；若自动启动失败，请在 Resolve 中执行 Workspace > Scripts > CreativeStudioBridge。"),
                h("div", { className: "cs-row", style: { marginTop: 12 } },
                  bridgeOk
                    ? h(React.Fragment, null,
                      h("button", { className: "cs-btn small", onClick: () => resolveOp("open_page", { page: "edit" }, "已切换到 Resolve 剪辑页"), disabled: !!busy },
                        h(Icon, { name: "film", size: 13 }), "打开剪辑页"),
                      h("button", { className: "cs-btn small", onClick: importAssets, disabled: !!busy || !assets.filter((f) => !f.dir).length },
                        h(Icon, { name: "upload", size: 13 }), "导入素材库到 Resolve"),
                      h("button", { className: "cs-btn small", onClick: () => runAction("refreshInfo", async () => { const d = await post("/resolve/op", { op: "list_timelines", args: {} }); setMsg("ok", `Resolve 时间线：${(d.result?.timelines || []).map((t) => t.name || t).join("、") || "（无）"}`); }), disabled: !!busy },
                        h(Icon, { name: "refresh", size: 13 }), "查看时间线"))
                    : h("button", { className: "cs-btn primary small", onClick: startBridge, disabled: !!busy },
                      h(Icon, { name: "power", size: 13 }), busy === "bridge" ? "正在启动…" : "启动 Resolve 桥接")),
                h("div", { className: "cs-hint" },
                  "Resolve 桥接由 Resolve 内部的 Lua 循环驱动，支持项目 / 时间线 / 素材 / 标题 / 渲染等 30+ 操作；智能体可通过 creative_studio 工具直接调用同一套能力。")),

              h("div", { className: "cs-foot" },
                "DeepSeek Harness 智能体自主创作工具组 V1.4beta · 企业级创作工作台 + 内嵌 DSH 对话与工具流 + 模型 / 思考强度自由选择；WSA 联网搜索与参考文献 + 创造模式 + 完全权限；工作台内直接调度与创作，不跳转新对话；专业调度计划 + 反向提问 + 实时创作流；完成后自动移除生成会话，并可自由选择保留或删除本次素材与作品；非最终版本，预留工具注册、HTTP 路由与 Resolve 操作扩展端口",
                h("br", null),
                `作品集：${dirs.outputs}　素材库：${dirs.assets}　运行目录：${dirs.runtime || "D:\\DeepSeekCreativeStudio\\runtime"}`)),

            h("div", null,
              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "chip", size: 15 }), "创作软件矩阵"),
                  h("span", { className: "cs-card-s" }, `${runningApps.length} / ${apps.length} 运行中`)),
                h("div", { className: "cs-apps" },
                  apps.map((app) => h("div", { className: "cs-app", key: app.id },
                    h("div", { className: "cs-app-ico" }, h(Icon, { name: APP_ICON[app.id] || "spark", size: 17 })),
                    h("div", { className: "cs-app-main" },
                      h("div", { className: "cs-app-name" },
                        app.name,
                        h("span", { className: "cs-tag" }, KIND_LABEL[app.kind] || app.kind),
                        app.running ? h("span", { className: "cs-dot on", title: "运行中" }) : null),
                      h("div", { className: "cs-app-role", title: app.role }, app.role)),
                    h("div", { className: "cs-app-ops" },
                      app.id === "deepseek"
                        ? h("span", { className: "cs-card-s" }, "当前宿主")
                        : app.running
                          ? h(React.Fragment, null,
                            h("button", { className: "cs-btn small ghost", onClick: () => activate(app), disabled: !!busy, title: "聚焦窗口" }, h(Icon, { name: "focus", size: 12 }), "聚焦"),
                            h("button", { className: "cs-btn small ghost danger", onClick: () => closeApp(app), disabled: !!busy, title: "关闭程序" }, h(Icon, { name: "close", size: 12 }), "关闭"))
                          : h("button", { className: "cs-btn small", onClick: () => launch(app), disabled: !!busy, title: "启动程序" }, h(Icon, { name: "play", size: 12 }), "启动")))))),

              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "link", size: 15 }), "本地部署端口"),
                  h("span", { className: "cs-pill" },
                    h("span", { className: "cs-dot " + (localDeploy && localDeploy.running ? "on" : "") }),
                    localDeploy && localDeploy.running ? `在线 · :${localDeploy.port}` : "未启动")),
                localDeploy && localDeploy.running
                  ? h(React.Fragment, null,
                      h("div", { className: "cs-kv" },
                        h("span", { className: "k" }, "控制台"), h("span", { className: "v" }, h("a", { className: "cs-local-url", href: localDeploy.url, target: "_blank", rel: "noreferrer" }, localDeploy.url)),
                        h("span", { className: "k" }, "API 基址"), h("span", { className: "v" }, h("span", { className: "cs-local-url" }, localDeploy.apiBase)),
                        h("span", { className: "k" }, "健康检查"), h("span", { className: "v" }, h("a", { className: "cs-local-url", href: localDeploy.url + "/health", target: "_blank", rel: "noreferrer" }, localDeploy.url + "/health")),
                        h("span", { className: "k" }, "绑定"), h("span", { className: "v" }, `${localDeploy.host} · ${localDeploy.shareMode ? "局域网共享（需访问码）" : "仅本机 loopback"}${localDeploy.tokenRequired ? " · 需要访问码" : " · 无访问码"}`)),
                        localDeploy.shareMode ? h(React.Fragment, null,
                          h("span", { className: "k", key: "share-k" }, "分享链接"), h("span", { className: "v", key: "share-v" }, h("a", { className: "cs-local-url", href: (localDeploy.shareLinks || [])[0] || localDeploy.url, target: "_blank", rel: "noreferrer" }, (localDeploy.shareLinks || [])[0] || "—")),
                          h("span", { className: "k", key: "code-k" }, "访问码"), h("span", { className: "v", key: "code-v" }, h("code", null, localDeploy.accessCode || "—"))) : null,
                      h("div", { className: "cs-local-endpoints" },
                        ["GET /api/status", "GET /api/changelog", "POST /api/plan", "POST /api/research", "POST /api/tool", "POST /api/apps/launch", "POST /api/folders/open", "POST /api/resolve/op"].map((x) => h("code", { key: x }, x))),
                      h("div", { className: "cs-row", style: { marginTop: 12 } },
                        h("a", { className: "cs-btn primary small", href: localDeploy.url, target: "_blank", rel: "noreferrer" }, h(Icon, { name: "link", size: 13 }), "打开本地控制台"),
                        h("button", { className: "cs-btn small", onClick: () => copyText(localDeploy.apiBase), disabled: !!busy },
                          h(Icon, { name: "copy", size: 13 }), "复制 API 地址"),
                        localDeploy.shareMode ? h("button", { className: "cs-btn small", onClick: () => copyText((localDeploy.shareLinks || [])[0] || localDeploy.url), disabled: !!busy },
                          h(Icon, { name: "copy", size: 13 }), "复制分享链接") : null,
                        localDeploy.shareMode ? h("button", { className: "cs-btn small", onClick: () => copyText(localDeploy.accessCode || ""), disabled: !!busy },
                          h(Icon, { name: "copy", size: 13 }), "复制访问码") : null,
                        h("button", { className: "cs-btn small ghost", onClick: () => openFolder("outputs"), disabled: !!busy }, "打开作品集")))
                  : h("div", { className: "cs-empty" }, localDeploy && localDeploy.error ? localDeploy.error : "本地部署端口未启动；请检查端口占用并重启插件。")),
                h("div", { className: "cs-hint" },
                  "独立 HTTP 端口，默认 127.0.0.1:17891（可用 DSH_CREATIVE_STUDIO_PORT 覆盖）。面向所有人/同网段共享：编辑 D:\\DeepSeekCreativeStudio\\runtime\\local-deploy.json 为 {\"share\":true,\"host\":\"0.0.0.0\"} 并重载插件，会自动生成访问码与分享链接；共享模式强制访问码。把分享链接与访问码发给对方即可使用控制台和全部 API。请勿把端口直接暴露到公网。"),

              h("div", { className: "cs-card" },
                h("div", { className: "cs-card-h" },
                  h("h2", { className: "cs-card-t" }, h(Icon, { name: "link", size: 15 }), "版本与扩展端口"),
                  h("span", { className: "cs-card-s" }, "V1.4beta · 可演进")),
                h("div", { className: "cs-kv" },
                  h("span", { className: "k" }, "插件包"), h("span", { className: "v" }, "dsh-creative-studio"),
                  h("span", { className: "k" }, "侧栏 / 主面板"), h("span", { className: "v" }, "creative-studio"),
                  h("span", { className: "k" }, "模型 / 思考强度"), h("span", { className: "v" }, "按工作台会话读取真实模型目录（modelDirectories）；可自由切换模型与 effort，自动记忆并在新会话恢复"),
                  h("span", { className: "k" }, "内嵌 DSH 对话台"), h("span", { className: "v" }, "当前会话事件流（文本 / 工具调用 / 工具结果 / 纠错）直接在工作台渲染；企业级深蓝指挥台视觉 + 动效"),
                  h("span", { className: "k" }, "WSA 联网搜索"), h("span", { className: "v" }, "DSH web.search + web.fetch；先联网识别 / 检索参考文献，再理解创作；可反向提问"),
                  h("span", { className: "k" }, "会话模式 / 权限"), h("span", { className: "v" }, "创造模式（cordis） + 完全权限（danger-full-access），每次任务前自动校准"),
                  h("span", { className: "k" }, "HTTP 端口"), h("span", { className: "v" }, "DSH 同源 /creative-studio/api/*；独立本地部署端口 http://127.0.0.1:17891（/api/*）"),
                  h("span", { className: "k" }, "调度 / 检索"), h("span", { className: "v" }, "POST /creative-studio/api/plan；POST /creative-studio/api/research；GET /creative-studio/api/changelog"),
                  h("span", { className: "k" }, "运行方式"), h("span", { className: "v" }, "工作台内嵌 DSH 对话台驱动「创作工作台」会话；完成后自动归档移除，下一轮新建；实时事件流"),
                  h("span", { className: "k" }, "Resolve 桥接"), h("span", { className: "v" }, "D:\\DeepSeekCreativeStudio\\runtime\\rpc 文件信箱"),
                  h("span", { className: "k" }, "智能体工具"), h("span", { className: "v" }, "creative_studio（22 个 action，含 research / finish_creation / open_folder）"),
                  h("span", { className: "k" }, "扩展方式"), h("span", { className: "v" }, "在 index.js 的 APP_DEFS 增加工具；在 bridge.lua 增加 Lua 操作；新增 HTTP 路由与 UI 卡片即可")),
                h("div", { className: "cs-hint" },
                  "本版本按“非最终版本”设计：工具清单、编排规则、Resolve 操作与界面均为可插拔结构；后续接入其他工具时无需改动 DSH 本体。")),
              ),
            ),
          ),

          logOpen ? h("div", { className: "cs-log-root", onClick: () => setLogOpen(false) },
            h("div", { className: "cs-log-card", onClick: (e) => e.stopPropagation() },
              h("div", { className: "cs-log-h" },
                h("div", { className: "cs-log-title" }, h(Icon, { name: "book", size: 17 }), "往期更新日志"),
                h("button", { className: "cs-btn small ghost", onClick: () => setLogOpen(false), title: "关闭更新日志" }, "关闭")),
              h("p", { className: "cs-log-sub" }, "保留 V1.1.0 至今的全部更新；点击左侧版本切换查看。内容来自插件目录 CHANGELOG.md。"),
              logLoading
                ? h("div", { className: "cs-run-empty" }, "正在读取更新日志…")
                : logErr
                  ? h("div", { className: "cs-run-empty" }, "读取更新日志失败：" + logErr)
                  : h("div", { className: "cs-log-body" },
                      h("div", { className: "cs-log-nav" },
                        logSections.map((s, i) => h("button", {
                          key: i, className: "cs-log-tab " + (logIdx === i ? "on" : ""),
                          onClick: () => setLogIdx(i), title: s.title,
                        }, s.title))),
                      h("div", { className: "cs-log-pane" },
                        h("pre", { className: "cs-log-pre" }, (logSections[logIdx] && logSections[logIdx].body) || ""))))) : null,
      );
    }

    return {
      inject: ["slots", "locale", "theme"],
      apply(ctx) {
        let layout = null;
        let uiWorkspace = null;
        let sessions = null;
        let modelDirectories = null;
        try { ctx.inject(["layout"], (scoped) => { layout = scoped.layout; }); } catch { /* optional */ }
        try { ctx.inject(["uiWorkspace"], (scoped) => { uiWorkspace = scoped.uiWorkspace; }); } catch { /* optional */ }
        try { ctx.inject(["sessions"], (scoped) => { sessions = scoped.sessions; }); } catch { /* optional */ }
        try { ctx.inject(["modelDirectories"], (scoped) => { modelDirectories = scoped.modelDirectories; }); } catch { /* optional */ }
        const services = {
          get layout() { return layout || ctx.layout || null; },
          get uiWorkspace() { return uiWorkspace || ctx.uiWorkspace || null; },
          get sessions() { return sessions || ctx.sessions || null; },
          get modelDirectories() { return modelDirectories || ctx.modelDirectories || null; },
        };

        ctx.effect(() => {
          const offMain = ctx.slots.register(
            { name: "main", key: NS },
            (ownerProps) => h(Workbench, { ctx: services, ownerProps }),
          );
          const offRow = ctx.slots.register(
            { name: "sidebar.panellist", id: NS, order: 2, label: () => "创作工具组" },
            (owner = {}) => h("span", { className: "cs-sidebar-ico", "aria-label": "创作工具组" },
              h("svg", {
                width: owner.size || 18, height: owner.size || 18, viewBox: "0 0 24 24", fill: "none",
                stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
                "aria-hidden": "true",
              },
                h("path", { d: "M4 7.5h7l2 2h7v9.5H4V7.5Z" }),
                h("path", { d: "M9.5 13.2 12 11l2.5 2.2M12 11v5" }))),
          );
          let offCleanup = null;
          try {
            offCleanup = ctx.slots.register(
              { name: "shell.overlay", id: NS + "-cleanup", order: 30 },
              () => h(CleanupPrompt, {}),
            );
          } catch { /* optional */ }
          try { ctx.slots.inject("sidebar.panellist", () => {}); } catch { /* ignore */ }
          return () => {
            try { offMain && offMain(); } catch { /* ignore */ }
            try { offRow && offRow(); } catch { /* ignore */ }
            try { offCleanup && offCleanup(); } catch { /* ignore */ }
          };
        }, "creative-studio: sidebar + main panel");
      },
    };
  },
});
