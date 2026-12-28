// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

namespace AstraBar
{
    // Only these six current-user Shell links can ever be written. No paths from a backup
    // or installer command line are used to select a target or a destination.
    internal sealed class Links
    {
        private const string AppId = Launcher.PackageFamily + "!App";
        private static readonly string Local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        private readonly string exe, dragon, state;
        private readonly string[] paths;
        internal int SelectedKey { get; private set; }
        private readonly dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        private readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 16000000 };

        [DllImport("user32.dll")]
        private static extern bool RegisterHotKey(IntPtr hwnd, int id, uint modifiers, uint key);
        [DllImport("user32.dll")]
        private static extern bool UnregisterHotKey(IntPtr hwnd, int id);
        [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
        private static extern void SHChangeNotify(int change, uint flags, string path, IntPtr unused);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int GetPackagesByPackageFamily(string family, ref uint count,
            [Out] IntPtr[] names, ref uint size, IntPtr buffer);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int GetPackagePathByFullName(string package, ref uint size, StringBuilder path);

        // Old shortcuts often point at a Store build removed by an update. Ask Windows
        // for the current installation instead of embedding a version or shipping its icon.
        private static string CurrentClient()
        {
            uint count = 0, size = 0;
            if (GetPackagesByPackageFamily(Launcher.PackageFamily, ref count, null, ref size, IntPtr.Zero) != 122)
                return null;
            var names = new IntPtr[count];
            IntPtr buffer = Marshal.AllocHGlobal(checked((int)size * 2));
            try
            {
                if (GetPackagesByPackageFamily(Launcher.PackageFamily, ref count, names, ref size, buffer) != 0)
                    return null;
                for (int i = 0; i < count; i++)
                {
                    var name = Marshal.PtrToStringUni(names[i]);
                    uint length = 0;
                    if (GetPackagePathByFullName(name, ref length, null) != 122) continue;
                    var path = new StringBuilder((int)length);
                    if (GetPackagePathByFullName(name, ref length, path) != 0) continue;
                    string client = Path.Combine(path.ToString(), @"app\ChatGPT.exe");
                    if (File.Exists(client)) return client;
                }
                return null;
            }
            finally { Marshal.FreeHGlobal(buffer); }
        }

        internal Links(string executable, string desktop, string programs, string boot)
        {
            exe = executable;
            dragon = boot;
            state = Path.Combine(Path.GetDirectoryName(exe), "links.json");
            if (!Directory.Exists(desktop) || !Directory.Exists(programs) || desktop == programs)
                throw new IOException("Shell folders unavailable.");
            paths = new[] {
                Path.Combine(desktop, "AstraBar.lnk"), Path.Combine(programs, "AstraBar.lnk"),
                Path.Combine(desktop, "ChatGPT.lnk"), Path.Combine(desktop, "Codex.lnk"),
                Path.Combine(programs, "ChatGPT.lnk"), Path.Combine(programs, "Codex.lnk")
            };
        }

        private bool HasBoot()
        {
            if (File.Exists(dragon)) return true;
            var records = File.Exists(state) ? json.Deserialize<Saved[]>(File.ReadAllText(state)) : null;
            for (int i = 2; i < paths.Length; i++)
            {
                if (!File.Exists(paths[i])) continue;
                string tmp = null;
                try
                {
                    if (records != null && records[i] != null && records[i].original != null)
                    {
                        tmp = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N") + ".lnk");
                        File.WriteAllBytes(tmp, Decode(records[i].original));
                    }
                    dynamic link = shell.CreateShortcut(tmp ?? paths[i]);
                    string target = link.TargetPath;
                    if (string.IsNullOrEmpty((string)link.Arguments) &&
                        Same(Path.GetFileName(target), "DragonCodexBoot.exe") && LocalFile(target)) return true;
                }
                finally { if (tmp != null) File.Delete(tmp); }
            }
            return false;
        }

        private static Links ForUser(string executable)
        {
            return new Links(executable, Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                Path.Combine(Local, @"Programs\DragonCodexBoot\DragonCodexBoot.exe"));
        }

        internal static int Configure(string[] args)
        {
            if (args.Length == 1 && args[0] == "--detect-boot")
            {
                try { return ForUser(Path.Combine(Local, @"Programs\AstraBar\AstraBar.exe")).HasBoot() ? 0 : 1; }
                catch (Exception) { return 1; }
            }
            int key;
            if (args.Length != 4 || args[0] != "--links" ||
                !new[] { "standalone", "integrated", "restore", "refresh" }.Contains(args[1]) ||
                !int.TryParse(args[2], out key) || key < 0 || key > 26 ||
                (args[3] != "0" && args[3] != "1")) return 1;
            try
            {
                var exe = Assembly.GetExecutingAssembly().Location;
                using (var gate = new System.Threading.Mutex(false, @"Local\AstraBar-Links"))
                {
                    try { if (!gate.WaitOne(0)) return 1; }
                    catch (System.Threading.AbandonedMutexException) { }
                    try
                    {
                        var links = ForUser(exe);
                        int result = links.Apply(args[1], key, args[3] == "1");
                        return args[1] == "refresh" ? result : result | Hotkey.Configure(links.SelectedKey);
                    }
                    finally { gate.ReleaseMutex(); }
                }
            }
            catch (Exception) { return 1; }
        }

        private static bool Same(string a, string b)
        {
            return string.Equals(a, b, StringComparison.OrdinalIgnoreCase);
        }

        private static bool LocalFile(string path)
        {
            return !string.IsNullOrEmpty(path) && Regex.IsMatch(path, @"^[a-zA-Z]:\\") && File.Exists(path);
        }

        private static string OriginalIcon(string location, string target)
        {
            int comma = location.LastIndexOf(',');
            string path = (comma < 0 ? location : location.Substring(0, comma)).Trim().Trim('"');
            if (LocalFile(Environment.ExpandEnvironmentVariables(path))) return location;
            if (Same(Path.GetFileName(target), "ChatGPT.exe") && LocalFile(target)) return target + ",0";
            var client = CurrentClient();
            if (client != null) return client + ",0";
            return path.Length > 0 ? location : target + ",0";
        }

        private bool Eligible(string file, bool allowBoot)
        {
            dynamic link = shell.CreateShortcut(file);
            string target = link.TargetPath, args = link.Arguments;
            if (Same(target, Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows), "explorer.exe")))
                return Same(args, @"shell:AppsFolder\" + AppId);
            if (!string.IsNullOrEmpty(args)) return false;
            if (allowBoot && (Same(target, dragon) ||
                (Same(Path.GetFileName(target), "DragonCodexBoot.exe") && LocalFile(target)))) return true;
            if (Same(target, Path.Combine(Local, @"Microsoft\WindowsApps\chatgpt-desktop.exe"))) return true;
            if (Regex.IsMatch(target ?? "", @"^[A-Z]:\\Program Files\\WindowsApps\\OpenAI\.Codex_\d+\.\d+\.\d+\.\d+_x64__2p2nqsd0c76g0\\app\\ChatGPT\.exe$",
                RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)) return true;
            if (!string.IsNullOrEmpty(target)) return false;
            dynamic apps = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
            dynamic item = apps.NameSpace(Path.GetDirectoryName(file)).ParseName(Path.GetFileName(file));
            return item != null && Same((string)item.ExtendedProperty("System.AppUserModel.ID"), AppId);
        }

        private static byte[] Read(string file)
        {
            if (!File.Exists(file)) return null;
            if ((File.GetAttributes(file) & FileAttributes.ReparsePoint) != 0 || new FileInfo(file).Length > 512 * 1024)
                throw new IOException("Unsupported shortcut.");
            return File.ReadAllBytes(file);
        }

        private static bool Equal(byte[] a, byte[] b)
        {
            return a == b || (a != null && b != null && a.SequenceEqual(b));
        }

        private static void Write(string file, byte[] bytes)
        {
            if (bytes == null) { File.Delete(file); return; }
            string tmp = file + "." + Guid.NewGuid().ToString("N") + ".tmp";
            try
            {
                File.WriteAllBytes(tmp, bytes);
                if (File.Exists(file)) File.Replace(tmp, file, null);
                else File.Move(tmp, file);
            }
            finally { File.Delete(tmp); }
        }

        private static ushort Key(byte[] bytes)
        {
            return bytes != null && bytes.Length >= 76 ? BitConverter.ToUInt16(bytes, 64) : (ushort)0;
        }

        private byte[] Make(ushort key, string icon)
        {
            var tmp = Path.Combine(Path.GetDirectoryName(exe), Guid.NewGuid().ToString("N") + ".lnk");
            try
            {
                dynamic link = shell.CreateShortcut(tmp);
                link.TargetPath = exe;
                link.WorkingDirectory = Path.GetDirectoryName(exe);
                link.Description = Launcher.Local("Launch Codex with AstraBar", "使用 AstraBar 启动 Codex");
                link.IconLocation = icon ?? (exe + ",0");
                link.Save();
                byte[] data = Read(tmp);
                // MS-SHLLINK ShellLinkHeader.HotKey keeps the exact modifier bits, including extended keys.
                if (data.Length < 76 || BitConverter.ToInt32(data, 0) != 76) throw new InvalidDataException();
                BitConverter.GetBytes(key).CopyTo(data, 64);
                return data;
            }
            finally { File.Delete(tmp); }
        }

        private sealed class Saved
        {
            public string original { get; set; }
            public string installed { get; set; }
            public string pending { get; set; }
        }
        private static string Encode(byte[] b) { return b == null ? null : Convert.ToBase64String(b); }
        private static byte[] Decode(string s) { return s == null ? null : Convert.FromBase64String(s); }

        private void Save(Saved[] records)
        {
            Write(state, records.All(r => r == null) ? null : System.Text.Encoding.UTF8.GetBytes(json.Serialize(records)));
        }

        // Bit 1 reports an occupied key. Bit 2 means no eligible original link was present.
        internal int Apply(string mode, int key, bool allowBoot)
        {
            bool integrated = mode == "integrated";
            bool remove = mode == "restore";
            bool refresh = mode == "refresh";
            if (refresh && !File.Exists(state)) throw new InvalidDataException();
            if (!integrated) key = 0;
            var entries = File.Exists(state) ? json.Deserialize<Saved[]>(File.ReadAllText(state)) : new Saved[paths.Length];
            if (entries == null || entries.Length != paths.Length) throw new InvalidDataException();
            var previous = new byte[paths.Length][];
            var next = new byte[paths.Length][];
            var final = new Saved[paths.Length];
            var journal = new Saved[paths.Length];
            var busy = false;
            var count = 0;
            ushort requested = key == 0 ? (ushort)0 : (ushort)(0x640 + key);
            // Preserve existing shortcut hotkeys before checking an additional chord.
            foreach (int i in new[] { 2, 3, 4, 5, 0, 1 })
            {
                Saved entry = entries[i];
                if (refresh && (i < 2 || entry == null))
                {
                    final[i] = journal[i] = entry;
                    continue;
                }
                if (i >= 2 && !integrated && entry == null) continue;
                var file = paths[i];
                var current = previous[i] = next[i] = Read(file);
                if (refresh && (current == null || !Equal(current, Decode(entry.installed))))
                {
                    // A silent upgrade must never take back a link edited by the user.
                    final[i] = journal[i] = entry;
                    continue;
                }
                var original = current;
                if (entry != null)
                {
                    original = Decode(entry.original);
                    if (current != null && !Equal(current, original) && !Equal(current, Decode(entry.installed)) &&
                        (entry.pending == null || !Equal(current, Decode(entry.pending))))
                    {
                        // Keep a later user replacement. Don't orphan a modified shortcut to our EXE.
                        if (Same((string)shell.CreateShortcut(file).TargetPath, exe))
                            throw new IOException("Modified AstraBar shortcut.");
                        continue;
                    }
                }
                else if (i < 2 && current != null)
                {
                    // Adopt v0.1 links only when they really point to this installation.
                    dynamic old = shell.CreateShortcut(file);
                    if (!Same((string)old.TargetPath, exe) || !string.IsNullOrEmpty((string)old.Arguments))
                    {
                        if (remove) continue;
                        throw new IOException("Shortcut name already used.");
                    }
                    original = null;
                }
                bool manage = i < 2 && !remove;
                string icon = null;
                if (i >= 2 && (integrated || refresh) && original != null)
                {
                    var check = Path.Combine(Path.GetDirectoryName(exe), Guid.NewGuid().ToString("N") + ".lnk");
                    try
                    {
                        if (entry != null) File.WriteAllBytes(check, original);
                        var source = entry == null ? file : check;
                        manage = Eligible(source, allowBoot || refresh);
                        if (manage)
                        {
                            dynamic link = shell.CreateShortcut(source);
                            icon = OriginalIcon((string)link.IconLocation ?? "", (string)link.TargetPath ?? "");
                        }
                    }
                    finally { File.Delete(check); }
                    if (refresh && !manage)
                    {
                        final[i] = journal[i] = entry;
                        continue;
                    }
                    if (manage)
                    {
                        count++;
                        if (Key(original) == requested) requested = 0;
                    }
                }
                if (i == 1 && requested != 0)
                {
                    if (RegisterHotKey(IntPtr.Zero, 12345, 6, (uint)(64 + key)))
                        UnregisterHotKey(IntPtr.Zero, 12345);
                    else { busy = true; requested = 0; }
                }
                next[i] = manage ? Make(Key(original), icon) : original;
                if (manage) final[i] = new Saved { original = Encode(original), installed = Encode(next[i]) };
                if (manage || entry != null || !Equal(current, next[i]))
                    journal[i] = new Saved { original = Encode(original), installed = Encode(current), pending = Encode(next[i]) };
            }
            // Persist the pre-install bytes before the first replacement, also across mode changes.
            var oldState = File.Exists(state) ? File.ReadAllBytes(state) : null;
            Save(journal);
            var changed = new Stack<int>();
            try
            {
                for (int i = 0; i < paths.Length; i++)
                {
                    if (Equal(previous[i], next[i])) continue;
                    if (!Equal(previous[i], Read(paths[i]))) throw new IOException("Shortcut changed during setup.");
                    Write(paths[i], next[i]);
                    changed.Push(i);
                }
                Save(final);
            }
            catch
            {
                foreach (int i in changed) Write(paths[i], previous[i]);
                Write(state, oldState);
                throw;
            }
            foreach (int i in changed)
                SHChangeNotify(next[i] == null ? 4 : previous[i] == null ? 2 : 0x2000, 5, paths[i], IntPtr.Zero);
            SelectedKey = requested == 0 ? 0 : key;
            return (busy ? 2 : 0) | (integrated && count == 0 ? 4 : 0);
        }
    }
}
