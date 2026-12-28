// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.Diagnostics;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

namespace AstraBar
{
    // Only runs for an explicitly selected shortcut. Windows delivers this single
    // combination through WM_HOTKEY. There is no keyboard hook or input history.
    internal sealed class Hotkey : NativeWindow
    {
        private const string StopName = @"Local\AstraBar-Hotkey-Stop";
        private const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string Title = "AstraBar Hotkey";
        private const int Id = 8236;

        [DllImport("user32.dll")]
        private static extern bool RegisterHotKey(IntPtr hwnd, int id, uint mods, uint key);
        [DllImport("user32.dll")]
        private static extern bool UnregisterHotKey(IntPtr hwnd, int id);

        internal static int Stop()
        {
            try
            {
                EventWaitHandle signal;
                if (!EventWaitHandle.TryOpenExisting(StopName, out signal)) return 0;
                using (signal) signal.Set();
                for (int i = 0; i < 60; i++)
                {
                    Thread.Sleep(80);
                    if (!EventWaitHandle.TryOpenExisting(StopName, out signal)) return 0;
                    signal.Dispose();
                }
            }
            catch (Exception) { }
            return 1;
        }

        internal static int Configure(int key)
        {
            string prefix = "\"" + Application.ExecutablePath + "\" --hotkey ";
            using (var run = Registry.CurrentUser.OpenSubKey(RunKey, true))
            {
                if (run == null) return key == 0 ? 0 : 8;
                object old = run.GetValue(Title);
                if (old != null && !old.ToString().StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                    return key == 0 ? 0 : 8;
                if (key == 0)
                {
                    if (old != null) run.DeleteValue(Title, false);
                    return 0;
                }
                run.SetValue(Title, prefix + key);
                using (Process.Start(new ProcessStartInfo(Application.ExecutablePath, "--hotkey " + key)
                    { UseShellExecute = false })) { }
                return 0;
            }
        }

        private static void Launch()
        {
            using (Process.Start(new ProcessStartInfo(Application.ExecutablePath) { UseShellExecute = false })) { }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == 0x312 && m.WParam.ToInt32() == Id) Launch();
            base.WndProc(ref m);
        }

        internal static int Listen(string value)
        {
            int index;
            if (!int.TryParse(value, out index) || index < 1 || index > 26) return 1;
            bool created;
            using (var stop = new EventWaitHandle(false, EventResetMode.ManualReset, StopName, out created))
            {
                if (!created) return 0;
                var window = new Hotkey();
                window.CreateHandle(new CreateParams { Caption = Title, Parent = new IntPtr(-3) });
                string chord = "Ctrl + Alt + " + (char)(64 + index);
                bool registered = RegisterHotKey(window.Handle, Id, 0x4006, (uint)(64 + index));
                try
                {
                    if (!registered)
                    {
                        MessageBox.Show(chord + Launcher.Local(" is in use. Run setup to choose another hotkey.",
                            " 已被占用。请重新运行安装包选择其他快捷键。"), Title);
                        return 2;
                    }
                    using (var timer = new System.Windows.Forms.Timer { Interval = 300 })
                    using (var menu = new ContextMenuStrip())
                    using (var icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath))
                    using (var tray = new NotifyIcon { Icon = icon, Text = "AstraBar · " + chord, ContextMenuStrip = menu })
                    {
                        menu.Items.Add(Launcher.Local("Launch AstraBar", "启动 AstraBar"), null, (s,e) => Launch());
                        menu.Items.Add(Launcher.Local("Exit until next sign-in", "退出热键助手，直到下次登录"), null,
                            (s,e) => Application.ExitThread());
                        tray.DoubleClick += (s,e) => Launch();
                        tray.Visible = true;
                        timer.Tick += (s,e) => { if (stop.WaitOne(0)) Application.ExitThread(); };
                        timer.Start();
                        Application.Run();
                        tray.Visible = false;
                    }
                }
                finally
                {
                    if (registered) UnregisterHotKey(window.Handle, Id);
                    window.DestroyHandle();
                }
            }
            return 0;
        }
    }
}
