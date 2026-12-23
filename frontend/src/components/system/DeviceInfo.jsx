export default function DeviceInfo() {
  const agent = navigator.userAgent;
  const browser = /Edg\//.test(agent) ? "Edge" : /Firefox\//.test(agent) ? "Firefox" : /Chrome\//.test(agent) ? "Chrome" : /Safari\//.test(agent) ? "Safari" : "Unknown";
  const system = /Android/.test(agent) ? "Android" : /iPhone|iPad/.test(agent) ? "iOS" : /Windows/.test(agent) ? "Windows" : /Mac/.test(agent) ? "macOS" : /Linux/.test(agent) ? "Linux" : "Unknown";
  const rows = [
    ["Browser", browser],
    ["System", system],
    ["Screen", `${window.screen.width}×${window.screen.height}`],
    ["Language", navigator.language],
    ["Timezone", Intl.DateTimeFormat().resolvedOptions().timeZone],
    ["Network", navigator.onLine ? "Online" : "Offline"],
  ];
  return (
    <div className="hud-box">
      <small>YOUR DEVICE</small>
      {rows.map(([k, v]) => <div key={k} className="hud-kv"><span>{k}</span><b>{v}</b></div>)}
    </div>
  );
}
