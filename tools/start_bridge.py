"""Start the CreativeStudioBridge Lua loop inside DaVinci Resolve.

This is a best-effort UI automation helper used by the DSH plugin when the
bridge is not running. It clicks:
    Workspace > Scripts > CreativeStudioBridge
and then waits for the bridge to answer a ping.

If it fails (for example because Resolve is on a different page or a modal
dialog is open), start the bridge manually from Resolve:
    Workspace > Scripts > CreativeStudioBridge
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

try:
    import win32api
    import win32con
    import win32gui
except Exception as exc:  # pragma: no cover - only runs on Windows with pywin32
    print(json.dumps({"ok": False, "error": "pywin32 unavailable: %s" % exc}, ensure_ascii=False))
    sys.exit(1)

RUNTIME = Path(r"D:\DeepSeekCreativeStudio\runtime")
CSB = RUNTIME / "csb.py"
BASE_W, BASE_H = 2560, 1600


def _sx(x: int) -> int:
    return int(round(x * win32api.GetSystemMetrics(0) / BASE_W))


def _sy(y: int) -> int:
    return int(round(y * win32api.GetSystemMetrics(1) / BASE_H))


def _windows():
    found = []

    def cb(hwnd, _):
        if not win32gui.IsWindowVisible(hwnd):
            return True
        title = win32gui.GetWindowText(hwnd)
        if title:
            found.append((hwnd, title))
        return True

    win32gui.EnumWindows(cb, None)
    return found


def _activate(hwnd) -> None:
    try:
        win32gui.ShowWindow(hwnd, win32con.SW_RESTORE)
    except Exception:
        pass
    try:
        win32gui.SetForegroundWindow(hwnd)
    except Exception:
        # Alt-key trick: a synthetic Alt press often releases the foreground lock.
        try:
            win32api.keybd_event(win32con.VK_MENU, 0, 0, 0)
            win32api.keybd_event(win32con.VK_MENU, 0, win32con.KEYEVENTF_KEYUP, 0)
            win32gui.SetForegroundWindow(hwnd)
        except Exception:
            pass
    time.sleep(0.45)


def _key(vk: int, times: int = 1, gap: float = 0.18) -> None:
    for _ in range(times):
        win32api.keybd_event(vk, 0, 0, 0)
        time.sleep(0.05)
        win32api.keybd_event(vk, 0, win32con.KEYEVENTF_KEYUP, 0)
        time.sleep(gap)


def _click(x: int, y: int, double: bool = False) -> None:
    win32api.SetCursorPos((_sx(x), _sy(y)))
    time.sleep(0.12)
    count = 2 if double else 1
    for _ in range(count):
        win32api.mouse_event(win32con.MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
        time.sleep(0.06)
        win32api.mouse_event(win32con.MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)
        time.sleep(0.09 if count == 2 else 0.0)


def _ping():
    try:
        r = subprocess.run(
            [sys.executable, str(CSB), "ping"],
            capture_output=True,
            text=True,
            timeout=4,
            cwd=str(RUNTIME),
        )
    except Exception:
        return None
    if r.returncode != 0:
        return None
    try:
        return json.loads(r.stdout.strip())
    except Exception:
        return None


def _close_console_window() -> None:
    for hwnd, title in _windows():
        if title.strip() == "Resolve":
            try:
                win32gui.PostMessage(hwnd, win32con.WM_CLOSE, 0, 0)
            except Exception:
                pass


def _find_main():
    for hwnd, title in _windows():
        if "Project Manager" in title:
            continue
        if "DaVinci Resolve" in title or "DeepSeek Creative Studio" in title:
            return hwnd, title
    return None, None


def _find_pm():
    for hwnd, title in _windows():
        if "Project Manager" in title:
            return hwnd, title
    return None, None


def _launch_resolve() -> None:
    """Launch Resolve when it is not running at all (the common cold-start case)."""
    exe = Path(r"D:\Resolve.exe")
    if not exe.exists():
        return
    try:
        subprocess.Popen([str(exe)], cwd=str(exe.parent))
    except Exception:
        pass


def main() -> int:
    if _ping():
        print(json.dumps({"ok": True, "started": False, "detail": "bridge already running"}, ensure_ascii=False))
        return 0

    deadline = time.time() + 80
    opened = False
    launched = False
    while time.time() < deadline:
        main_hwnd, main_title = _find_main()
        if main_hwnd:
            break
        pm_hwnd, pm_title = _find_pm()
        if pm_hwnd and not opened:
            _activate(pm_hwnd)
            _click(903, 495, double=True)
            opened = True
            time.sleep(14)
        elif not pm_hwnd and not launched:
            _launch_resolve()
            launched = True
            time.sleep(10)
        else:
            time.sleep(1.5)
    else:
        print(json.dumps({"ok": False, "error": "DaVinci Resolve window not found"}, ensure_ascii=False))
        return 1

    _close_console_window()
    time.sleep(0.4)

    last_error = ""
    for attempt in range(2):
        _activate(main_hwnd)
        _key(win32con.VK_ESCAPE, 2, 0.15)
        time.sleep(0.25)
        # Workspace menu -> Scripts -> CreativeStudioBridge (coords for 2560x1600)
        _click(1120, 16)
        time.sleep(0.75)
        _click(1072, 752)
        time.sleep(0.95)
        _click(1400, 755)
        time.sleep(0.8)
        for _ in range(18):
            pong = _ping()
            if pong:
                print(json.dumps({"ok": True, "started": True, "detail": pong}, ensure_ascii=False))
                return 0
            time.sleep(0.6)
        last_error = "bridge did not answer ping after menu click"
        time.sleep(0.6)

    print(json.dumps({
        "ok": False,
        "error": last_error + "；请在 Resolve 中手动执行 Workspace > Scripts > CreativeStudioBridge",
    }, ensure_ascii=False))
    return 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:  # noqa: BLE001
        print(json.dumps({"ok": False, "error": "%s: %s" % (type(exc).__name__, exc)}, ensure_ascii=False))
        sys.exit(1)
