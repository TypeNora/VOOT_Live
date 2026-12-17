using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Windows.Foundation;
using Windows.Graphics.Capture;
using Windows.Graphics.DirectX;
using Windows.Graphics.DirectX.Direct3D11;
using Windows.Graphics.Imaging;
using WinRT;

sealed class NativeWindowInput : IDisposable
{
    readonly Form owner;
    readonly CoreWebView2 core;
    readonly Func<bool> isTrusted;
    Feed? feed;
    bool choosing, closeRequested;
    int generation;
    public NativeWindowInput(Form owner,CoreWebView2 core,Func<bool> isTrusted) {this.owner=owner;this.core=core;this.isTrusted=isTrusted;}
    void Send(object o) {if(!owner.IsDisposed&&isTrusted())core.PostWebMessageAsJson(JsonSerializer.Serialize(o));}
    public void Message(JsonElement data)
    {
        if(!data.TryGetProperty("wgc",out var w)||w.ValueKind!=JsonValueKind.String)return;
        switch(w.GetString()){
            case "start": Start();break;
            case "stop": Stop();break;
            case "ready":
            case "ack":
                var f=feed;
                if(f==null||!data.TryGetProperty("generation",out var g)||!g.TryGetInt32(out var id)||id!=f.Generation)return;
                if(w.GetString()=="ready")f.Begin();
                else if(data.TryGetProperty("seq",out var s)&&s.TryGetInt32(out var seq))f.Acknowledge(seq);
                break;
        }
    }
    void Start()
    {
        if(choosing||feed!=null)return;
        if(!OperatingSystem.IsWindowsVersionAtLeast(10,0,22000)||!GraphicsCaptureSession.IsSupported()){
            Send(new{wgc="error",message="Windows標準の窓入力には対応したWindows 11が必要です。従来の窓共有を使えます。"});return;}
        choosing=true;closeRequested=false;
        try{
            var next=WindowChooser.Pick(owner);
            if(next==IntPtr.Zero||closeRequested||owner.IsDisposed||!isTrusted()){
                if(!closeRequested)Send(new{wgc="closed",message="ウィンドウの選択を中止しました。"});return;}
            var item=GraphicsCaptureItem.TryCreateFromWindowId(new Windows.UI.WindowId{Value=(ulong)next.ToInt64()});
            if(item==null){Send(new{wgc="error",message="選んだ窓を取得できません。表示した状態で選び直してください。"});return;}
            int w=item.Size.Width,h=item.Size.Height;
            if(w<64||h<48||w>2560||h>1440||w*h>3686400){
                Send(new{wgc="error",message="試用版は最大2560×1440です。窓を縮めて選び直してください。"});return;}
            var f=new Feed(this,core,item,++generation,w,h);
            feed=f;
            try{f.PublishBuffer();}catch{Stop();throw;}
        }catch(Exception e){Send(new{wgc="error",message=$"Windows標準の窓入力を開けませんでした (0x{e.HResult:X8})。"});}
        finally{choosing=false;}
    }
    void Stop(){closeRequested=true;var f=feed;feed=null;f?.Dispose();}
    public void Dispose()=>Stop();
    void End(Feed source,string message)
    {
        if(feed!=source)return;
        Stop();Send(new{wgc="closed",generation=source.Generation,message});
    }
    void Ui(Action a){try{if(!owner.IsDisposed&&owner.IsHandleCreated)owner.BeginInvoke(a);}catch(InvalidOperationException){}}

    sealed class Feed : IDisposable
    {
        readonly NativeWindowInput parent;
        readonly CoreWebView2 core;
        readonly GraphicsCaptureItem item;
        readonly CoreWebView2SharedBuffer buffer;
        readonly IntPtr nativeBuffer;
        readonly int width,height,stride;
        readonly object copying=new();
        IDirect3DDevice? device;
        Direct3D11CaptureFramePool? frames;
        GraphicsCaptureSession? session;
        readonly System.Windows.Forms.Timer readyTimer;
        int stopped,busy,seq,lastAck,ended;
        long firstTicks,lastTime,nextDue;
        public readonly int Generation;
        public Feed(NativeWindowInput parent,CoreWebView2 core,GraphicsCaptureItem item,int generation,int w,int h)
        {
            this.parent=parent;this.core=core;this.item=item;Generation=generation;width=w;height=h;stride=checked(w*4);
            buffer=core.Environment.CreateSharedBuffer(checked((ulong)(stride*height)));
            nativeBuffer=buffer.Buffer;
            readyTimer=new(){Interval=6500};
            readyTimer.Tick+=(_,_)=>parent.End(this,"映像の接続がタイムアウトしました。従来の窓共有も使えます。");
        }
        public void PublishBuffer(){
            core.PostSharedBufferToScript(buffer,CoreWebView2SharedBufferAccess.ReadOnly,JsonSerializer.Serialize(new{kind="vootWgc",generation=Generation,width,height,stride}));
            readyTimer.Start();
        }
        public void Begin(){
            if(Volatile.Read(ref stopped)!=0||session!=null)return;
            readyTimer.Stop();
            try{
                try{device=Device.Create(false);}catch(COMException){device=Device.Create(true);}
                frames=Direct3D11CaptureFramePool.CreateFreeThreaded(device,DirectXPixelFormat.B8G8R8A8UIntNormalized,2,item.Size);
                session=frames.CreateCaptureSession(item);
                session.IsCursorCaptureEnabled=false;
                if(Windows.Foundation.Metadata.ApiInformation.IsPropertyPresent("Windows.Graphics.Capture.GraphicsCaptureSession","IncludeSecondaryWindows"))session.IncludeSecondaryWindows=false;
                item.Closed+=ItemClosed;frames.FrameArrived+=Frame;
                session.StartCapture();
            }catch(Exception e){parent.End(this,$"窓キャプチャを開始できませんでした (0x{e.HResult:X8})。");}
        }
        void ItemClosed(GraphicsCaptureItem _,object __)=>CloseSoon("対象の窓が閉じました。");
        void CloseSoon(string message){if(Interlocked.Exchange(ref ended,1)==0)parent.Ui(()=>parent.End(this,message));}
        async void Frame(Direct3D11CaptureFramePool pool,object args)
        {
            try{
                using var frame=pool.TryGetNextFrame();
                if(frame==null||Volatile.Read(ref stopped)!=0)return;
                if(frame.ContentSize.Width!=width||frame.ContentSize.Height!=height){CloseSoon("窓のサイズが変わりました。Windows窓入力から選び直してください。");return;}
                long ticks=frame.SystemRelativeTime.Ticks;
                if(ticks<=Interlocked.Read(ref lastTime)||ticks+10000<Interlocked.Read(ref nextDue))return;
                if(Interlocked.CompareExchange(ref busy,1,0)!=0)return;
                bool posted=false;
                try{
                    using var bitmap=await SoftwareBitmap.CreateCopyFromSurfaceAsync(frame.Surface,BitmapAlphaMode.Ignore);
                    if(Volatile.Read(ref stopped)!=0)return;
                    if(bitmap.PixelWidth!=width||bitmap.PixelHeight!=height||bitmap.BitmapPixelFormat!=BitmapPixelFormat.Bgra8){
                        CloseSoon("窓の映像形式が変わりました。選び直してください。");return;}
                    lock(copying){
                        if(Volatile.Read(ref stopped)!=0)return;
                        Copy(bitmap,nativeBuffer,width,height,stride);
                    }
                    Interlocked.Exchange(ref lastTime,ticks);
                    const long step=TimeSpan.TicksPerSecond/60;
                    long due=Interlocked.Read(ref nextDue);
                    Interlocked.Exchange(ref nextDue,due==0?ticks+step:due+step*Math.Max(1,1+(ticks-due)/step));
                    if(firstTicks==0)firstTicks=ticks;
                    long ts=(ticks-firstTicks)/10;
                    int i=Interlocked.Increment(ref seq);
                    parent.Ui(()=>{
                        if(parent.feed!=this||Volatile.Read(ref stopped)!=0)return;
                        try{
                            parent.Send(new{wgc="frame",generation=Generation,seq=i,timestamp=ts});
                        }catch(Exception){parent.End(this,"プレビューとの接続が終了しました。");}
                    });
                    posted=true;
                }finally{if(!posted)Interlocked.Exchange(ref busy,0);}
            }catch(ObjectDisposedException){}catch(Exception e){
                if(Volatile.Read(ref stopped)==0)CloseSoon($"窓からの映像読み取りが停止しました (0x{e.HResult:X8})。");}
        }
        public void Acknowledge(int i)
        {
            if(Volatile.Read(ref stopped)!=0||i<1||i!=Volatile.Read(ref seq)||i<=lastAck)return;
            lastAck=i;Interlocked.Exchange(ref busy,0);
        }
        public void Dispose(){
            if(Interlocked.Exchange(ref stopped,1)!=0)return;
            readyTimer.Stop();readyTimer.Dispose();
            item.Closed-=ItemClosed;
            if(frames!=null)frames.FrameArrived-=Frame;
            session?.Dispose();frames?.Dispose();device?.Dispose();
            lock(copying)buffer.Dispose();
        }
    }
    static readonly Guid BufferAccess=new("5B0D3235-4DBA-4D44-865E-8F1D0E4FD04D");
    static unsafe void Copy(SoftwareBitmap bitmap,IntPtr dest,int w,int h,int outStride)
    {
        using var data=bitmap.LockBuffer(BitmapBufferAccessMode.Read);
        var plane=data.GetPlaneDescription(0);
        using var reference=data.CreateReference();
        IntPtr abi=IntPtr.Zero,access=IntPtr.Zero;
        try{
            abi=MarshalInterface<IMemoryBufferReference>.FromManaged(reference);
            var iid=BufferAccess;
            Marshal.ThrowExceptionForHR(Marshal.QueryInterface(abi,in iid,out access));
            var vtable=*(IntPtr**)access;
            var get=(delegate* unmanaged[Stdcall]<IntPtr,byte**,uint*,int>)vtable[3];
            byte* p=null;uint length=0;
            Marshal.ThrowExceptionForHR(get(access,&p,&length));
            if(p==null||plane.Stride<outStride||plane.StartIndex<0||
                (long)plane.StartIndex+(long)(h-1)*plane.Stride+outStride>length)throw new InvalidOperationException("Invalid capture buffer");
            byte* src=p+plane.StartIndex;
            uint* dst=(uint*)dest;
            if(plane.Stride==outStride)OpaqueCopy((uint*)src,dst,checked(w*h));
            else for(int y=0;y<h;y++)OpaqueCopy((uint*)(src+y*plane.Stride),dst+y*w,w);
        }finally{if(access!=IntPtr.Zero)Marshal.Release(access);if(abi!=IntPtr.Zero)Marshal.Release(abi);}
    }
    static unsafe void OpaqueCopy(uint* source,uint* target,int pixels)
    {
        var mask=new System.Numerics.Vector<uint>(0xff000000u);
        int i=0,lanes=System.Numerics.Vector<uint>.Count;
        if(System.Numerics.Vector.IsHardwareAccelerated)
            for(;i<=pixels-lanes;i+=lanes)
            {
                var v=new System.Numerics.Vector<uint>(new ReadOnlySpan<uint>(source+i,lanes));
                (v|mask).CopyTo(new Span<uint>(target+i,lanes));
            }
        for(;i<pixels;i++)target[i]=source[i]|0xff000000u;
    }
    static class Device
    {
        [DllImport("d3d11.dll")] static extern int D3D11CreateDevice(IntPtr adapter,uint type,IntPtr dll,uint flags,IntPtr levels,uint count,uint sdk,out IntPtr device,out uint selected,out IntPtr context);
        [DllImport("d3d11.dll")] static extern int CreateDirect3D11DeviceFromDXGIDevice(IntPtr dxgi,out IntPtr inspectable);
        static readonly Guid Dxgi=new("54EC77FA-1377-44E6-8C32-88FD5F44C84C");
        public static IDirect3DDevice Create(bool warp){
            IntPtr native=IntPtr.Zero,ctx=IntPtr.Zero,dxgi=IntPtr.Zero,inspect=IntPtr.Zero;
            try{
                Marshal.ThrowExceptionForHR(D3D11CreateDevice(IntPtr.Zero,warp?5u:1u,IntPtr.Zero,0x20,IntPtr.Zero,0,7,out native,out _,out ctx));
                var iid=Dxgi;
                Marshal.ThrowExceptionForHR(Marshal.QueryInterface(native,in iid,out dxgi));
                Marshal.ThrowExceptionForHR(CreateDirect3D11DeviceFromDXGIDevice(dxgi,out inspect));
                return MarshalInterface<IDirect3DDevice>.FromAbi(inspect);
            }finally{foreach(var p in new[]{inspect,dxgi,ctx,native})if(p!=IntPtr.Zero)Marshal.Release(p);}
        }
    }
    static class WindowChooser
    {
        delegate bool Visitor(IntPtr h,IntPtr dummy);
        [DllImport("user32.dll")] static extern bool EnumWindows(Visitor callback,IntPtr param);
        [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint process);
        [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder text,int max);
        [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h,uint attribute,out int val,int len);
        sealed record Choice(IntPtr Window,uint Owner,string Caption){public override string ToString()=>Caption;}
        public static IntPtr Pick(Form owner){
            using var dlg=new Form{Text="Windows窓入力 — 共有するウィンドウを選択",Width=650,Height=450,StartPosition=FormStartPosition.CenterParent,MinimizeBox=false,MaximizeBox=false};
            using var list=new ListBox{Dock=DockStyle.Fill,IntegralHeight=false,Font=new Font("Yu Gothic UI",11)};
            using var note=new Label{Dock=DockStyle.Top,Height=39,Text="動いている対戦映像のウィンドウだけを選びます。画面全体や音声は共有しません。"};
            using var row=new FlowLayoutPanel{Dock=DockStyle.Bottom,Height=44,FlowDirection=FlowDirection.RightToLeft};
            using var cancel=new Button{Text="キャンセル",AutoSize=true,DialogResult=DialogResult.Cancel};
            using var ok=new Button{Text="この窓を共有",AutoSize=true,DialogResult=DialogResult.OK,Enabled=false};
            row.Controls.AddRange([cancel,ok]);dlg.Controls.Add(list);dlg.Controls.Add(note);dlg.Controls.Add(row);
            dlg.CancelButton=cancel;dlg.AcceptButton=ok;
            list.SelectedIndexChanged+=(_,_)=>ok.Enabled=list.SelectedItem is Choice;
            var found=new List<Choice>();
            uint own=(uint)Environment.ProcessId;
            EnumWindows((h,_)=>{
                if(!IsWindowVisible(h)||IsIconic(h))return true;
                GetWindowThreadProcessId(h,out uint pid);
                if(pid==0||pid==own)return true;
                if(DwmGetWindowAttribute(h,14,out var cloak,4)==0&&cloak!=0)return true;
                var text=new StringBuilder(512);
                if(GetWindowText(h,text,text.Capacity)>0&&text.ToString() is string name&&!string.IsNullOrWhiteSpace(name))
                  found.Add(new(h,pid,name));
                return true;
            },IntPtr.Zero);
            list.Items.AddRange(found.OrderBy(x=>!x.Caption.Contains("プロジェクター",StringComparison.Ordinal)&&!x.Caption.Contains("Projector",StringComparison.OrdinalIgnoreCase)).Cast<object>().ToArray());
            if(dlg.ShowDialog(owner)!=DialogResult.OK||list.SelectedItem is not Choice choice||!IsWindowVisible(choice.Window)||IsIconic(choice.Window))return IntPtr.Zero;
            GetWindowThreadProcessId(choice.Window,out uint process);
            var currentTitle=new StringBuilder(512);
            GetWindowText(choice.Window,currentTitle,currentTitle.Capacity);
            return process==choice.Owner&&process!=own&&currentTitle.ToString()==choice.Caption?choice.Window:IntPtr.Zero;
        }
    }
}