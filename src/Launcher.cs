// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Management;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

[assembly: AssemblyTitle("AstraBar")]
[assembly: AssemblyProduct("AstraBar")]
[assembly: AssemblyCompany("CuteFu")]
[assembly: AssemblyCopyright("Copyright (c) 2026 CuteFu")]
[assembly: AssemblyDescription("Easter egg shortcuts for Codex on Windows (GPL-3.0-only)")]
[assembly: AssemblyVersion("0.3.5.0")]

namespace AstraBar
{
    internal static class Launcher
    {
        internal const string PackageFamily = "OpenAI.Codex_2p2nqsd0c76g0";
        private const string LaunchAlias = @"Microsoft\WindowsApps\chatgpt-desktop.exe";

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int GetPackageFamilyName(IntPtr process, ref uint length, StringBuilder family);

        internal static string Local(string english, string chinese)
        {
            return CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "zh" ? chinese : english;
        }

        [STAThread]
        private static int Main(string[] args)
        {
            if (args.Length == 1 && args[0] == "--stop-hotkey") return Hotkey.Stop();
            if (args.Length == 2 && args[0] == "--hotkey") return Hotkey.Listen(args[1]);
            if (args.Length != 0) return Links.Configure(args);
            using (var gate = new Mutex(false, @"Local\AstraBar-Launcher"))
            {
                try { if (!gate.WaitOne(0)) return 0; }
                catch (AbandonedMutexException) { }
                try
                {
                    Run().GetAwaiter().GetResult();
                    return 0;
                }
                catch (Exception ex)
                {
                    MessageBox.Show(ex.Message, "AstraBar", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return 1;
                }
                finally { gate.ReleaseMutex(); }
            }
        }

        private static bool IsCodex(Process process)
        {
            uint length = 256;
            var family = new StringBuilder((int)length);
            return process.ProcessName.Equals("ChatGPT", StringComparison.OrdinalIgnoreCase)
                && GetPackageFamilyName(process.Handle, ref length, family) == 0
                && family.ToString() == PackageFamily
                && process.MainModule.FileName.EndsWith(@"\app\ChatGPT.exe", StringComparison.OrdinalIgnoreCase);
        }

        [DllImport("user32.dll")]
        private static extern bool SetForegroundWindow(IntPtr hwnd);
        [DllImport("user32.dll")]
        private static extern bool ShowWindowAsync(IntPtr hwnd, int command);
        [DllImport("user32.dll")]
        private static extern bool IsIconic(IntPtr hwnd);

        private static void Activate(int pid)
        {
            using (var app = Process.GetProcessById(pid))
            {
                if (!IsCodex(app)) return;
                var hwnd = app.MainWindowHandle;
                if (hwnd != IntPtr.Zero)
                {
                    if (IsIconic(hwnd)) ShowWindowAsync(hwnd, 9);
                    SetForegroundWindow(hwnd);
                }
                else
                {
                    // Let the Store client's single-instance handler reopen its tray window.
                    var alias = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), LaunchAlias);
                    if (File.Exists(alias))
                        using (Process.Start(new ProcessStartInfo(alias) { UseShellExecute = false })) { }
                }
            }
        }

        private static int FindOrStart(out int port)
        {
            port = 0;
            int currentSession = Process.GetCurrentProcess().SessionId;
            int owner = 0;
            bool running = false;
            using (var query = new ManagementObjectSearcher(
                "SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name='ChatGPT.exe' AND SessionId=" + currentSession))
            using (var rows = query.Get())
            {
                foreach (ManagementObject row in rows)
                {
                    string args = (string)row["CommandLine"] ?? "";
                    if (args.Contains("--type=")) continue;
                    int pid = Convert.ToInt32(row["ProcessId"]);
                    // WMI may still list a client that has already exited.
                    try
                    {
                        using (Process candidate = Process.GetProcessById(pid))
                        {
                            if (candidate.HasExited || !IsCodex(candidate)) continue;
                        }
                    }
                    catch (ArgumentException) { continue; }
                    catch (InvalidOperationException) { continue; }
                    running = true;
                    Match match = Regex.Match(args, @"(?:^|\s)--remote-debugging-port=([0-9]{1,5})(?=\s|$)");
                    if (!match.Success || !Regex.IsMatch(args, @"(?:^|\s)--remote-debugging-address=127\.0\.0\.1(?=\s|$)"))
                        continue;
                    if (owner != 0)
                        throw new InvalidOperationException(Local("Please close extra Codex instances and retry.",
                            "检测到多个调试实例，请关闭多余的 Codex 实例后重试。"));
                    port = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
                    owner = pid;
                }
            }
            if (owner != 0)
            {
                Activate(owner);
                return owner;
            }
            if (running)
                throw new InvalidOperationException(Local(
                    "Codex is already running. Quit it from the system tray, then open AstraBar again.",
                    "Codex 已在普通模式下运行。请从系统托盘完全退出，然后重新打开 AstraBar。"));

            string alias = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), LaunchAlias);
            if (!File.Exists(alias))
                throw new FileNotFoundException(Local(
                    "Install the Microsoft Store version of Codex and enable the chatgpt-desktop.exe app execution alias.",
                    "请安装 Microsoft Store 版 Codex，并在 Windows 应用执行别名中启用 chatgpt-desktop.exe。"));

            var reservation = new TcpListener(IPAddress.Loopback, 0);
            reservation.Start();
            try { port = ((IPEndPoint)reservation.LocalEndpoint).Port; }
            finally { reservation.Stop(); }

            var start = new ProcessStartInfo(alias,
                "--remote-debugging-address=127.0.0.1 --remote-debugging-port=" + port);
            start.UseShellExecute = false;
            using (Process process = Process.Start(start)) return process.Id;
        }

        [DllImport("iphlpapi.dll", ExactSpelling = true)]
        private static extern int GetExtendedTcpTable([Out] byte[] table, ref int size, bool sort,
            int addressFamily, int tableClass, uint reserved);

        // Only accept a single IPv4 listener on the exact loopback address and owned by Codex.
        private static bool CheckListener(Process owner, int port)
        {
            if (port < 1024 || port > 65535 || owner.HasExited || !IsCodex(owner))
                throw new InvalidOperationException(Local("Unable to verify the Store client.",
                    "无法验证商店版客户端身份，请退出 Codex 后重试。"));
            const int OwnerPidListeners = 3;
            const int InsufficientBuffer = 122;
            // MIB_TCPTABLE_OWNER_PID begins with a DWORD count, then six DWORDs per row.
            const int RowSize = 24;
            int size = 16384;
            byte[] table;
            int status;
            do
            {
                table = new byte[size];
                status = GetExtendedTcpTable(table, ref size, false, (int)AddressFamily.InterNetwork,
                    OwnerPidListeners, 0);
            } while (status == InsufficientBuffer);
            if (status != 0) throw new System.ComponentModel.Win32Exception(status);

            bool found = false;
            int count = BitConverter.ToInt32(table, 0);
            for (int i = 0; i < count; i++)
            {
                int offset = 4 + i * RowSize;
                int localPort = (table[offset + 8] << 8) | table[offset + 9];
                if (localPort != port) continue;
                var address = new IPAddress(BitConverter.ToUInt32(table, offset + 4));
                int pid = BitConverter.ToInt32(table, offset + 20);
                if (found || !address.Equals(IPAddress.Loopback) || pid != owner.Id)
                    throw new InvalidOperationException(Local("Codex listener verification failed.",
                        "本机端口与 Codex 进程不匹配，已停止加载。"));
                found = true;
            }
            return found;
        }

        private static async Task Run()
        {
            string effect;
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("AstraBar.js"))
            using (var reader = new StreamReader(stream, Encoding.UTF8))
                effect = reader.ReadToEnd();

            int port;
            int pid = FindOrStart(out port);
            using (Process owner = Process.GetProcessById(pid))
            using (var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(45)))
            {
                try
                {
                    while (!CheckListener(owner, port))
                        await Task.Delay(500, timeout.Token);
                    await Composer.Install(port, effect, timeout.Token);
                }
                catch (OperationCanceledException)
                {
                    throw new TimeoutException(Local(
                        "No compatible Codex window was ready within 45 seconds. Open a Codex chat and run AstraBar again.",
                        "45 秒内未找到兼容的 Codex 窗口。请打开 Codex 对话，再次启动 AstraBar。"));
                }
            }
        }
    }
}
