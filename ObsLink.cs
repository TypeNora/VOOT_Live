using System.Net.WebSockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

sealed class ObsLink {
    const int MaxMessage = 16384;
    readonly string Settings; public ObsLink(string profileFolder){Settings=Path.Combine(profileFolder,"obs-link.dpapi");}
    sealed record Config(int Port, string Password);
    Config? Read() {
        try {
            var f=new FileInfo(Settings);
            if(!f.Exists || f.Length>4096) return null;
            byte[] plain=ProtectedData.Unprotect(File.ReadAllBytes(Settings),null,DataProtectionScope.CurrentUser);
            try { return JsonSerializer.Deserialize<Config>(plain); }
            finally { CryptographicOperations.ZeroMemory(plain); }
        } catch { return null; }
    }
    public bool Configured => Read() is { Port: >0 and <=65535, Password.Length: >0 };
    static string Digest(string value) => Convert.ToBase64String(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
    static async Task<JsonElement> Receive(ClientWebSocket socket,CancellationToken ct) {
        byte[] buffer=new byte[MaxMessage]; int n=0; WebSocketReceiveResult frame;
        do {
            if(n==buffer.Length) throw new IOException();
            frame=await socket.ReceiveAsync(new ArraySegment<byte>(buffer,n,buffer.Length-n),ct);
            if(frame.MessageType!=WebSocketMessageType.Text) throw new IOException();
            n+=frame.Count;
        } while(!frame.EndOfMessage);
        using var doc=JsonDocument.Parse(buffer.AsMemory(0,n),new JsonDocumentOptions { MaxDepth=12 });
        return doc.RootElement.Clone();
    }
    static Task Send(ClientWebSocket socket,object frame,CancellationToken ct) =>
        socket.SendAsync(new ArraySegment<byte>(JsonSerializer.SerializeToUtf8Bytes(frame)),WebSocketMessageType.Text,true,ct);
    static async Task<JsonElement> Request(ClientWebSocket s,string kind,CancellationToken ct) {
        string id=Guid.NewGuid().ToString("N");
        await Send(s,new { op=6,d=new { requestType=kind, requestId=id } },ct);
        while(true) {
            var m=await Receive(s,ct);
            if(m.GetProperty("op").GetInt32()!=7) continue;
            var d=m.GetProperty("d");
            if(d.GetProperty("requestId").GetString()!=id) continue;
            if(!d.GetProperty("requestStatus").GetProperty("result").GetBoolean())
                throw new InvalidOperationException("OBSの仮想カメラを起動・確認できませんでした。");
            return d.TryGetProperty("responseData",out var response)?response:default;
        }
    }
    static async Task Connect(Config cfg,bool start) {
        if(cfg is not { Port: >0 and <=65535, Password.Length: >0 and <=256 })
            throw new InvalidOperationException("OBS WebSocketのパスワードを入力してください。");
        using var timeout=new CancellationTokenSource(TimeSpan.FromSeconds(9));
        using var socket=new ClientWebSocket();
        socket.Options.Proxy=null;
        await socket.ConnectAsync(new Uri($"ws://127.0.0.1:{cfg.Port}/"),timeout.Token);
        var hello=await Receive(socket,timeout.Token);
        if(hello.GetProperty("op").GetInt32()!=0||!hello.GetProperty("d").TryGetProperty("authentication",out var auth))
            throw new InvalidOperationException("OBSのWebSocketでパスワード認証を有効にしてください。");
        var response=Digest(Digest(cfg.Password+auth.GetProperty("salt").GetString())+auth.GetProperty("challenge").GetString());
        await Send(socket,new { op=1,d=new { rpcVersion=1,authentication=response,eventSubscriptions=0 } },timeout.Token);
        if((await Receive(socket,timeout.Token)).GetProperty("op").GetInt32()!=2)
            throw new InvalidOperationException("OBSとの認証ができませんでした。");
        var state=await Request(socket,"GetVirtualCamStatus",timeout.Token);
        if(!start||state.GetProperty("outputActive").GetBoolean()) return;
        await Request(socket,"StartVirtualCam",timeout.Token);
        for(int i=0;i<10;i++) {
            if((await Request(socket,"GetVirtualCamStatus",timeout.Token)).GetProperty("outputActive").GetBoolean()) return;
            await Task.Delay(220,timeout.Token);
        }
        throw new InvalidOperationException("OBSの仮想カメラが開始されませんでした。");
    }
    public async Task StartAsync() {
        var cfg=Read()??throw new InvalidOperationException("「OBS設定」を開き、初回設定を済ませてください。");
        await Connect(cfg,true);
    }
    public async Task<string?> ConfigureAsync(Form owner) {
        var old=Read();
        using var dlg=new Form { Text="VOOT LIVE：OBS接続設定",StartPosition=FormStartPosition.CenterParent,
            FormBorderStyle=FormBorderStyle.FixedDialog, MinimizeBox=false,MaximizeBox=false,ShowInTaskbar=false,
            AutoScaleMode=AutoScaleMode.Font, ClientSize=new Size(460,192) };
        var grid=new TableLayoutPanel { Dock=DockStyle.Fill,Padding=new Padding(12),ColumnCount=2,RowCount=4 };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,101));grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
        grid.RowStyles.Add(new RowStyle(SizeType.Absolute,50));grid.RowStyles.Add(new RowStyle(SizeType.Absolute,30));
        grid.RowStyles.Add(new RowStyle(SizeType.Absolute,31));grid.RowStyles.Add(new RowStyle(SizeType.Percent,100));
        var desc=new Label { Text="OBSの「ツール → WebSocketサーバー設定」に表示される値を入力します。接続先はこのPCだけです。", Dock=DockStyle.Fill };
        grid.Controls.Add(desc,0,0);grid.SetColumnSpan(desc,2);
        var port=new NumericUpDown { Minimum=1,Maximum=65535,Value=old?.Port??4455,Width=100 };
        var password=new TextBox { UseSystemPasswordChar=true,MaxLength=256,Dock=DockStyle.Fill,PlaceholderText=old==null?"OBSのパスワード":"空欄なら保存済みのパスワード" };
        grid.Controls.Add(new Label { Text="ポート",AutoSize=true },0,1);grid.Controls.Add(port,1,1);
        grid.Controls.Add(new Label { Text="パスワード",AutoSize=true },0,2);grid.Controls.Add(password,1,2);
        var buttons=new FlowLayoutPanel { Dock=DockStyle.Fill,FlowDirection=FlowDirection.RightToLeft };
        var save=new Button { Text="接続確認・保存",AutoSize=true,DialogResult=DialogResult.OK };
        var cancel=new Button { Text="キャンセル",AutoSize=true,DialogResult=DialogResult.Cancel };
        buttons.Controls.Add(save);buttons.Controls.Add(cancel);
        if(old!=null)buttons.Controls.Add(new Button { Text="設定を解除",AutoSize=true,DialogResult=DialogResult.Abort });
        grid.Controls.Add(buttons,0,3);grid.SetColumnSpan(buttons,2);dlg.Controls.Add(grid);dlg.AcceptButton=save;dlg.CancelButton=cancel;
        var result=dlg.ShowDialog(owner);
        if(result==DialogResult.Abort){ File.Delete(Settings);return "OBSの連動設定を解除しました。"; }
        if(result!=DialogResult.OK)return null;
        var cfg=new Config((int)port.Value,password.Text.Length>0?password.Text:old?.Password??"");
        password.Clear();
        await Connect(cfg,false);
        var settings=Settings;
        Directory.CreateDirectory(Path.GetDirectoryName(settings)!);
        byte[] data=JsonSerializer.SerializeToUtf8Bytes(cfg);
        string next=settings+"."+Guid.NewGuid().ToString("N")+".tmp";
        try {
            File.WriteAllBytes(next,ProtectedData.Protect(data,null,DataProtectionScope.CurrentUser));
            File.Move(next,settings,true);
        } finally { CryptographicOperations.ZeroMemory(data);if(File.Exists(next))File.Delete(next); }
        return "接続確認・保存済み。次回から「OBS実況を開始」だけで使えます。";
    }
}
