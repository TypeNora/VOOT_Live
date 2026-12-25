using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
partial class Live : Form {
 readonly VoicePeak voicePeak=new();
 readonly RangeSpeaker rangeSpeaker=new();
 readonly LiveTranslation translation=new();
 readonly WebView2 view=new(){Dock=DockStyle.Fill};
 readonly System.Windows.Forms.Timer timer=new(){Interval=280};
 readonly TcpListener server=new(IPAddress.Loopback,18746);
 volatile string state="{}";
 const string Origin="http://127.0.0.1:18746";
 readonly string root=Path.Combine(AppContext.BaseDirectory,"web");
 // Only these files belong to the optional matcher. Never serve the collection directory.
 static readonly Dictionary<string,string> MoveJudgeFiles=new[]{
   "recognition-ui.js","recognition-core.js","recognition-worker.js","recognition.css"
 }.ToDictionary(name=>"move-judge/"+name,name=>Path.Combine(AppContext.BaseDirectory,"技判定",name),StringComparer.Ordinal);
 readonly bool hasMoveJudge=MoveJudgeFiles.Values.All(File.Exists);
 [STAThread] static void Main(string[] args){
 ApplicationConfiguration.Initialize();
 Application.Run(new Live(args.Contains("--test"),args.FirstOrDefault(s=>!s.StartsWith("--"))));
 }
 readonly bool test;
 readonly string? initialUrl;
 Live(bool testing,string? url){
 initialUrl=url;
 test=testing;Text="VOOT LIVE   /   オラタン実況";Width=1340;Height=900;MinimumSize=new Size(940,670);Controls.Add(view);
 Shown+=Start;Shown+=CheckReleaseOnStartup;FormClosed+=(_,_)=>{releaseCheckLifetime.Cancel();timer.Stop();rangeSpeaker.Stop();translation.Stop();voicePeak.Cancel();server.Stop();};
 }
 async Task Serve(TcpClient client){
 using(client)try{
 using var stream=client.GetStream();
 using var timeout=new CancellationTokenSource(3000);
 var ct=timeout.Token;
 // Bound both the total header size and the time allocated to each client.
 var headers=new byte[16384];
 int count=0;
 while(true){
   if(count==headers.Length)return;
   int read=await stream.ReadAsync(headers.AsMemory(count),ct);
   if(read==0)return;
   count+=read;
   if(headers.AsSpan(0,count).IndexOf("\r\n\r\n"u8)>=0)break;
 }
 using var reader=new StringReader(Encoding.ASCII.GetString(headers,0,count));
 var request=reader.ReadLine();
 if(request==null||!request.StartsWith("GET /",StringComparison.Ordinal))return;
 string? line;bool local=false;
 while(!string.IsNullOrEmpty(line=reader.ReadLine())){
   int k=line.IndexOf(':');if(k<=0)return;
   string name=line[..k].Trim().ToLowerInvariant(),value=line[(k+1)..].Trim();
   if(name=="host"){
     if(local||value!="127.0.0.1:18746")return;
     local=true;
   }
   if(name=="origin"&&value!=Origin)return;
   if(name=="sec-fetch-site"&&value is not ("same-origin" or "none"))return;
 }
 if(!local)return;
 var file=request.Split(' ')[1].Split('?')[0].TrimStart('/');
 if(file=="")file="index.html";
 file=file.Replace("%23","#");
 var facts=System.Text.RegularExpressions.Regex.IsMatch(file,@"^match-data/[A-Za-z0-9_-]{11}\.json\z");
 var option=MoveJudgeFiles.TryGetValue(file,out var optionPath)&&hasMoveJudge&&File.Exists(optionPath);
 if(!option&&!facts&&file is not ("index.html" or "app.js" or "commentary-editor.js" or "checks.js" or "obs.js" or "obs-setup.js" or "playback.js" or "english.js" or "speech.js" or "demo.js" or "clock.js" or "stages.js" or "floor.js" or "card-names.js" or "battle.js" or "vision.js" or "links.js" or "style.css" or "obs.html" or "stage-table" or "state")){await stream.WriteAsync("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n"u8.ToArray(),ct);return;}
 var path=option?optionPath!:Path.Combine(facts?AppContext.BaseDirectory:root,file);
 var bytes=file=="stage-table"?StageMatrix.Read():file=="state"?Encoding.UTF8.GetBytes(state):facts&&!File.Exists(path)?"[]"u8.ToArray():await File.ReadAllBytesAsync(path,ct);
 string type=Path.GetExtension(file) switch{".js"=>"text/javascript",".css"=>"text/css",".html"=>"text/html",_=>"application/json"};
 await stream.WriteAsync(Encoding.ASCII.GetBytes($"HTTP/1.1 200 OK\r\nContent-Type: {type}; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: strict-origin-when-cross-origin\r\nPermissions-Policy: microphone=(), camera=(self), display-capture=(self)\r\nContent-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'; worker-src 'self'; base-uri 'none'; form-action 'none'; script-src 'self' https://www.youtube.com https://s.ytimg.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com; style-src 'self' 'unsafe-inline'; connect-src 'self' http://127.0.0.1:50021; media-src 'self' blob:; img-src 'self' data: blob:\r\nConnection: close\r\nContent-Length: {bytes.Length}\r\n\r\n"),ct);
 await stream.WriteAsync(bytes,ct);
 }catch(Exception){}
 }
 async Task Listen(){
 try{while(true)_=Serve(await server.AcceptTcpClientAsync());}catch(SocketException){}catch(ObjectDisposedException){}
 }
 static bool IsApp(string address)=>Uri.TryCreate(address,UriKind.Absolute,out var uri)
   &&uri.GetLeftPart(UriPartial.Authority)==Origin&&uri.AbsolutePath is "/" or "/index.html";
 // Never navigate the host or launch a browser from an embedded link.
 // Only forward a validated video ID for a user click on a YouTube end card.
 static string? VideoLink(string address){
   if(!Uri.TryCreate(address,UriKind.Absolute,out var url)||url.Scheme!="https"||
      !url.IsDefaultPort||url.UserInfo.Length!=0)return null;
   var path=url.AbsolutePath;
   string? id=null;
   if(url.Host=="youtu.be")id=path[1..];
   else if(url.Host is "youtube.com" or "www.youtube.com" or "m.youtube.com" or "www.youtube-nocookie.com"){
     if(path=="/watch")id=System.Web.HttpUtility.ParseQueryString(url.Query)["v"];
     else if(path.Split('/') is ["","shorts" or "live" or "embed",var code])id=code;
   }
   return id?.Length==11&&id.All(c=>char.IsAsciiLetterOrDigit(c)||c is '_' or '-')?id:null;
 }
 bool active,busy;
 int failedCaptures;
 async void Start(object? sender,EventArgs e){
 try{
 server.Start();_=Listen();
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"TypeNora","VootLiveShapeCandidate"),new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-renderer-backgrounding"));
 await view.EnsureCoreWebView2Async(env);
 var core=view.CoreWebView2; if(test)core.IsMuted=true;
 core.Settings.AreHostObjectsAllowed=false;
 var nativeInput=new NativeWindowInput(this,core,()=>!IsDisposed&&IsApp(core.Source));
 // Windows 10 retains its existing browser window picker.
 string nativeWindowFlag=OperatingSystem.IsWindowsVersionAtLeast(10,0,22000)&&Windows.Graphics.Capture.GraphicsCaptureSession.IsSupported()?"true":"false";
 await core.AddScriptToExecuteOnDocumentCreatedAsync("window.vootNativeWindowSupported="+nativeWindowFlag+";");
 if(hasMoveJudge)await core.AddScriptToExecuteOnDocumentCreatedAsync("if(window===top && location.origin==='"+Origin+"') window.vootMoveJudgeAvailable=true;");
 FormClosing+=(_,__)=>nativeInput.Dispose();
 var obsLink=new ObsLink(core.Environment.UserDataFolder);
 bool obsPermission=false,obsPrompt=false,obsLinkBusy=false;
 Task SetObsPermission(bool allow)=>core.Profile.SetPermissionStateAsync(CoreWebView2PermissionKind.Camera,Origin,
   allow?CoreWebView2PermissionState.Allow:CoreWebView2PermissionState.Default);
 await SetObsPermission(false);
 async void CloseObsPermission(object? sender,FormClosingEventArgs evt){
   if(!obsPermission)return;
   evt.Cancel=true;obsPermission=false;
   try{await SetObsPermission(false);}catch{}
   Close();
 }
 FormClosing+=CloseObsPermission;
 void ReplyObs(bool allowed){
   if(!IsDisposed&&IsApp(core.Source))core.PostWebMessageAsJson(JsonSerializer.Serialize(new{obsPermit=allowed}));
 }

 void ForwardVideo(string url,bool clicked){
   if(clicked&&VideoLink(url) is string nextVideo)core.PostWebMessageAsJson(JsonSerializer.Serialize(new{nextVideo}));
 }
 core.NavigationStarting+=(_,a)=>{
   a.Cancel=!IsApp(a.Uri);
   if(a.Cancel)ForwardVideo(a.Uri,a.IsUserInitiated);
   else {nativeInput.Dispose();rangeSpeaker.Stop();translation.Stop();}
 };
 core.ProcessFailed+=(_,_)=>{nativeInput.Dispose();rangeSpeaker.Stop();translation.Stop();};
 core.NewWindowRequested+=(_,a)=>{a.Handled=true;ForwardVideo(a.Uri,a.IsUserInitiated);};
 core.WebMessageReceived+=async (_,a)=>{
 try{
 if(!IsApp(a.Source))return;
 string data=a.WebMessageAsJson;
 if(data.Length>524288)return;
 using var doc=JsonDocument.Parse(data,new JsonDocumentOptions{MaxDepth=12});
 if(doc.RootElement.ValueKind!=JsonValueKind.Object)return;
 if(doc.RootElement.TryGetProperty("wgc",out var nativeCommand)){nativeInput.Message(doc.RootElement);return;}
 if(doc.RootElement.TryGetProperty("obsLink",out var link)){
   if(link.ValueKind!=JsonValueKind.String)return;
   void ReplyLink(string? message=null,bool error=false){
     if(!IsDisposed&&IsApp(core.Source))core.PostWebMessageAsJson(JsonSerializer.Serialize(new { obsLink=new {configured=obsLink.Configured,message,error} }));
   }
   if(link.GetString()=="status"){ReplyLink();return;}
   if(link.GetString()!="configure"||obsLinkBusy||test)return;
   obsLinkBusy=true;
   try{ReplyLink(await obsLink.ConfigureAsync(this));}
   catch(InvalidOperationException ex){ReplyLink(ex.Message,true);}
   catch(Exception){ReplyLink("OBSに接続できません。OBSの起動、ポート、パスワードを確認してください。",true);}
   finally{obsLinkBusy=false;}
   return;
 }
 if(doc.RootElement.TryGetProperty("obsCamera",out var obsCamera)){
   if(obsCamera.ValueKind==JsonValueKind.False){
     if(obsPermission){obsPermission=false;await SetObsPermission(false);}
     return;
   }
   var managed=obsCamera.ValueKind==JsonValueKind.String&&obsCamera.GetString()=="managed";
   if((!managed&&obsCamera.ValueKind!=JsonValueKind.True)||obsPrompt||obsPermission)return;
   if(test){ReplyObs(false);return;}
   obsPrompt=true;
   try{
     if(managed){
       try{await obsLink.StartAsync();}
       catch(InvalidOperationException ex){
         if(!IsDisposed&&IsApp(core.Source))core.PostWebMessageAsJson(JsonSerializer.Serialize(new{obsError=ex.Message}));
         return;
       }catch(Exception){
         if(!IsDisposed&&IsApp(core.Source))core.PostWebMessageAsJson(JsonSerializer.Serialize(new{obsError="OBSに接続できません。OBSを開き、「OBS設定」の接続情報を確認してください。"}));
         return;
       }
       if(IsDisposed||!IsApp(core.Source))return;
       await SetObsPermission(true);obsPermission=true;ReplyObs(true);return;
     }
     var yes=MessageBox.Show(this,"OBS Virtual Camera から映像を取り込みますか？\nマイクや内蔵カメラは使いません。","VOOT LIVE：OBS仮想カメラ",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)==DialogResult.Yes;
     if(!yes||IsDisposed||!IsApp(core.Source)){ReplyObs(false);return;}
     await SetObsPermission(true);obsPermission=true;ReplyObs(true);
   }catch(Exception){ReplyObs(false);}finally{obsPrompt=false;}
   return;
 }
 if(doc.RootElement.TryGetProperty("rangeVoice",out var range)){
   if(range.ValueKind==JsonValueKind.String&&range.GetString()=="list")core.PostWebMessageAsJson(rangeSpeaker.ListVoices());
   else if(test||range.ValueKind==JsonValueKind.Null)rangeSpeaker.Stop();
   else if(!rangeSpeaker.Play(range))core.PostWebMessageAsJson("{\"rangeVoiceError\":true}");
   return;
 }
 if(doc.RootElement.TryGetProperty("saveMatrix",out var matrix)){
   core.PostWebMessageAsJson(StageMatrix.Save(matrix));return;
 }
 if(doc.RootElement.TryGetProperty("saveDurations",out var durations)){
   core.PostWebMessageAsJson(MoveSource.SaveDurations(durations));return;
 }
 if(doc.RootElement.TryGetProperty("addSpeechLine",out var newSpeech)){
   core.PostWebMessageAsJson(MoveSource.AddSpeechLine(newSpeech));return;
 }
 if(doc.RootElement.TryGetProperty("saveCommentary",out var commentary)){
   core.PostWebMessageAsJson(MoveSource.SaveCommentary(commentary));return;
 }
 if(data.Length>16384)return;
 if(doc.RootElement.TryGetProperty("editMatrix",out var edit) && edit.ValueKind==JsonValueKind.True){
   core.PostWebMessageAsJson(StageMatrix.OpenEditor());return;
 }
 if(doc.RootElement.TryGetProperty("translate",out var ts)){
   if(!doc.RootElement.TryGetProperty("session",out var session)||session.ValueKind!=JsonValueKind.Number||!session.TryGetInt32(out var key))return;
   if(ts.ValueKind==JsonValueKind.False)translation.Stop();
   else if(ts.ValueKind==JsonValueKind.True&&!test){
     void Notify(string status,string text){
       if(!view.IsDisposed&&!IsDisposed)core.PostWebMessageAsJson(JsonSerializer.Serialize(new {translation=new{session=key,status,text}}));
     }
     voicePeak.Cancel();
     await translation.StartAsync(core.BrowserProcessId,Notify);
   }
   return;
 }
 if(doc.RootElement.TryGetProperty("readMoves",out var moves)&&moves.ValueKind==JsonValueKind.True){
   core.PostWebMessageAsJson(MoveSource.Read());return;
 }
 if(doc.RootElement.TryGetProperty("readCommentary",out var readCommentary)&&readCommentary.ValueKind==JsonValueKind.True){
   core.PostWebMessageAsJson(MoveSource.ReadCommentary());return;
 }
 if(doc.RootElement.TryGetProperty("openCommentary",out var openCommentary)&&openCommentary.ValueKind==JsonValueKind.True){
   try{
     var folder=new DirectoryInfo(MoveSource.CommentaryFolder);
     if(!folder.Exists||(folder.Attributes&FileAttributes.ReparsePoint)!=0)throw new IOException();
     System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(folder.FullName){UseShellExecute=true});
   }catch(Exception){core.PostWebMessageAsJson(JsonSerializer.Serialize(new {commentaryError="状況説明フォルダーを開けません。再読み込みしてください。"}));}
   return;
 }
 if(doc.RootElement.TryGetProperty("readScores",out var scores)&&scores.ValueKind==JsonValueKind.True){
   core.PostWebMessageAsJson(MoveSource.ReadScores());return;
 }
 if(doc.RootElement.TryGetProperty("saveDiagram",out var diagram)){
   core.PostWebMessageAsJson(MoveSource.SaveDiagram(diagram));return;
 }
 if(doc.RootElement.TryGetProperty("peak",out var command)){
 var reply=await voicePeak.HandleAsync(command.Clone());
 if(reply!=null&&!IsDisposed&&!view.IsDisposed)core.PostWebMessageAsJson(reply);
 return;
 }
 if(doc.RootElement.TryGetProperty("openStageTable",out var open) && open.ValueKind==JsonValueKind.True){
 try{
 StageTemplate.Create(StageMatrix.FileName);
 System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(StageMatrix.FileName){UseShellExecute=true});
 }catch(Exception){MessageBox.Show(this,"ステージ相性表を開けませんでした。ファイルの場所と、Excelを開けるアプリを確認してください。\n"+StageMatrix.FileName);}
 return;
 }
 if(doc.RootElement.TryGetProperty("listing", out var listing)){
 if(listing.ValueKind!=JsonValueKind.String||!doc.RootElement.TryGetProperty("requestId",out var req)||
    req.ValueKind!=JsonValueKind.Number||!req.TryGetInt32(out int requestId))return;
 var reply=await Catalog.Get(listing.GetString()??"",requestId);
 if(!IsDisposed&&!view.IsDisposed)core.PostWebMessageAsJson(reply);
 return;
 }
 if(doc.RootElement.TryGetProperty("capture",out var enabled)){
   if(enabled.ValueKind is JsonValueKind.True or JsonValueKind.False)active=enabled.GetBoolean();
   return;
 }
 // OBS receives only the display fields. Never pass the source URL or private settings.
 var obj=doc.RootElement;
 if(!obj.TryGetProperty("on",out var on)||on.ValueKind is not (JsonValueKind.True or JsonValueKind.False)||
    !obj.TryGetProperty("value",out var score)||score.ValueKind!=JsonValueKind.Number)return;
 var display=new Dictionary<string,JsonElement>();
 foreach(var prop in obj.EnumerateObject()){
   if(prop.Name is "stageLabel" or "left" or "right" or "headline" or "detail" or "analysis" or "score"
      or "gainEpoch" or "gains" or "value" or "on" or "final" or "caption" or "position" || (test&&prop.Name=="debug"))
      display[prop.Name]=prop.Value;
 }
 state=JsonSerializer.Serialize(display);
 }catch(Exception ex)when(ex is JsonException or InvalidOperationException or System.Runtime.InteropServices.COMException){}
 };
 core.Navigate(Origin+(test?"/?test":"/")+(initialUrl==null?"":"#url="+Uri.EscapeDataString(initialUrl)));
 timer.Tick+=Tick;timer.Start();
 if(test){
 StageTemplate.Create(StageMatrix.FileName);
 for(int i=0;i<24;i++){await Task.Delay(1000);File.AppendAllText(Path.Combine(AppContext.BaseDirectory,"test.log"),state+"\n");}
 Close();
 }
 }catch(Exception ex){
 if(test){File.AppendAllText(Path.Combine(AppContext.BaseDirectory,"test.log"),ex.ToString()+"\n");Close();return;}
 MessageBox.Show(ex is SocketException?"すでに起動中か、ポート18746が使用中です。":ex.Message);Close();}
 }
 async void Tick(object? sender,EventArgs e){
 if(!active||busy||IsDisposed||view.IsDisposed)return;
 busy=true;
 try{
 using var ms=new MemoryStream();
 await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Jpeg,ms);
 failedCaptures=0;
 if(active&&!IsDisposed)view.CoreWebView2.PostWebMessageAsString(Convert.ToBase64String(ms.GetBuffer(),0,(int)ms.Length));
 }catch(Exception error){
 // During a visibility or size change a frame may be temporarily unavailable.
 // Playback messages own 'active'. A lost frame must not disable the next one.
 if(++failedCaptures==1)System.Diagnostics.Debug.WriteLine(error.Message);
 }finally{busy=false;}
 }
}
