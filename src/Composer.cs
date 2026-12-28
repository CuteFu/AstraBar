// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
using System;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.WebSockets;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

namespace AstraBar
{
    internal static class Composer
    {
        private const string MainPage = "app://-/index.html";
        private const int MaxResponse = 1024 * 1024;

        private sealed class Page
        {
            public string type { get; set; }
            public string id { get; set; }
            public string url { get; set; }
        }

        private sealed class Reply
        {
            public int id { get; set; }
            public Evaluation result { get; set; }
        }

        private sealed class Evaluation
        {
            public Value result { get; set; }
            public object exceptionDetails { get; set; }
        }

        private sealed class Value
        {
            public object value { get; set; }
        }

        internal static async Task Install(int port, string effect, CancellationToken cancel)
        {
            var json = new JavaScriptSerializer { MaxJsonLength = MaxResponse };
            var handler = new HttpClientHandler { UseProxy = false, UseCookies = false, AllowAutoRedirect = false };
            using (var http = new HttpClient(handler))
            {
                http.MaxResponseContentBufferSize = MaxResponse;
                while (true)
                {
                    cancel.ThrowIfCancellationRequested();
                    using (var response = await http.GetAsync("http://127.0.0.1:" + port + "/json/list", cancel))
                    {
                        response.EnsureSuccessStatusCode();
                        var pages = json.Deserialize<Page[]>(await response.Content.ReadAsStringAsync());
                        var windows = pages.Where(p => p.type == "page" && p.url == MainPage &&
                            Regex.IsMatch(p.id ?? "", "^[a-fA-F0-9]{32}$")).ToList();
                        bool ready = windows.Count > 0;
                        foreach (Page page in windows)
                            ready &= await Attach(port, page.id, effect, json, cancel);
                        if (ready) return;
                    }
                    await Task.Delay(500, cancel);
                }
            }
        }

        private static async Task<bool> Attach(int port, string id, string script,
            JavaScriptSerializer json, CancellationToken cancel)
        {
            // Recheck the exact document in the renderer. No file or command-line script input.
            var request = new {
                id = 1,
                method = "Runtime.evaluate",
                @params = new {
                    expression = "location.href === 'app://-/index.html' && document.readyState !== 'loading' && " + script,
                    returnByValue = true
                }
            };
            var data = new ArraySegment<byte>(Encoding.UTF8.GetBytes(json.Serialize(request)));
            using (var socket = new ClientWebSocket())
            {
                socket.Options.Proxy = null;
                await socket.ConnectAsync(new Uri("ws://127.0.0.1:" + port + "/devtools/page/" + id), cancel);
                await socket.SendAsync(data, WebSocketMessageType.Text, true, cancel);
                var buffer = new ArraySegment<byte>(new byte[8192]);
                using (var body = new MemoryStream())
                {
                    while (true)
                    {
                        var part = await socket.ReceiveAsync(buffer, cancel);
                        if (part.MessageType != WebSocketMessageType.Text || body.Length + part.Count > MaxResponse)
                            throw new InvalidDataException("Unexpected Codex response.");
                        body.Write(buffer.Array, 0, part.Count);
                        if (!part.EndOfMessage) continue;
                        var reply = json.Deserialize<Reply>(Encoding.UTF8.GetString(body.ToArray()));
                        body.SetLength(0);
                        if (reply.id != 1) continue;
                        if (reply.result == null || reply.result.exceptionDetails != null || reply.result.result == null)
                            throw new InvalidOperationException(Launcher.Local(
                                "This Codex version could not load AstraBar.", "当前 Codex 版本无法加载 AstraBar。"));
                        await socket.CloseOutputAsync(WebSocketCloseStatus.NormalClosure, "", cancel);
                        return object.Equals(reply.result.result.value, true);
                    }
                }
            }
        }
    }
}
