using System.Runtime.InteropServices;
using System.Threading.Channels;
using NAudio.Wave;
using NAudio.CoreAudioApi;
using Whisper.net;

// Opt-in only. Capture this WebView's audio process tree, never the microphone
// or a whole output device. A slow decoder can hold at most one pending block.
sealed class LiveTranslation : IDisposable
{
    CancellationTokenSource? session;
    readonly SemaphoreSlim exclusive = new(1);
    public void Dispose() => Stop();
    public void Stop()
    {
        var old = session;
        session = null;
        old?.Cancel();
    }

    public async Task StartAsync(uint process, Action<string,string> notify)
    {
        Stop();
        if (!OperatingSystem.IsWindowsVersionAtLeast(10,0,20348) || process == 0)
        {
            notify("error","この Windows はアプリ単位の音声取得に対応していません。");
            return;
        }
        var model = Path.Combine(AppContext.BaseDirectory,"models","ggml-base.bin");
        if (!File.Exists(model))
        {
            notify("error","models フォルダーに ggml-base.bin が見つかりません。");
            return;
        }
        using var source = new CancellationTokenSource();
        session = source;
        var ct = source.Token;
        var progress = new Progress<(string status,string line)>(p=>{
            if(session==source && !ct.IsCancellationRequested)notify(p.status,p.line);
        });
        notify("loading","");
        try
        {
            await exclusive.WaitAsync(ct);
            try { await Task.Run(()=>StreamAsync(process, model, progress, ct),ct); }
            finally { exclusive.Release(); }
        }
        catch(OperationCanceledException) when(ct.IsCancellationRequested) {}
        catch(Exception ex)
        {
            if(session==source)
            {
                System.Diagnostics.Debug.WriteLine(ex.GetType().Name);
                notify("error","英訳を開始できません。音声出力と models、runtimes フォルダーを確認してください。");
            }
        }
        finally { if(session==source)session=null; }
    }

    static async Task StreamAsync(uint pid, string model, IProgress<(string,string)> outbox, CancellationToken token)
    {
        if(!OperatingSystem.IsWindowsVersionAtLeast(10,0,20348))throw new PlatformNotSupportedException();
        var channel=Channel.CreateBounded<float[]>(new BoundedChannelOptions(1){
            FullMode=BoundedChannelFullMode.DropOldest,SingleWriter=true,SingleReader=true});
        var frames=new AudioBlocks(samples=>channel.Writer.TryWrite(samples));
        using var factory=WhisperFactory.FromPath(model);
        using var processor=Create(factory);
        token.ThrowIfCancellationRequested();
        await using var audio=await new WasapiRecorderBuilder()
            .WithProcessLoopback(pid,ProcessLoopbackMode.IncludeTargetProcessTree)
            .WithFormat(new WaveFormat(16000,16,1)).BuildAsync();
        audio.DataAvailable+=(bytes,flags,_,_)=>{
            if(!token.IsCancellationRequested&&!bytes.IsEmpty)
                frames.Append(MemoryMarshal.Cast<byte,short>(bytes),(flags & AudioClientBufferFlags.Silent)!=0);
        };
        audio.RecordingStopped+=(_,args)=>channel.Writer.TryComplete(args.Exception);
        token.ThrowIfCancellationRequested();
        audio.StartRecording();
        try
        {
            outbox.Report(("listening",""));
            await foreach(var chunk in channel.Reader.ReadAllAsync(token))
            {
                var text=await TranslateAsync(processor,chunk,token);
                if(text.Length>0)outbox.Report(("caption",text));
            }
            token.ThrowIfCancellationRequested();
            throw new IOException("Audio capture ended");
        }
        finally { audio.StopRecording(); }
    }

    public static WhisperProcessor Create(WhisperFactory factory) => factory.CreateBuilder()
        .WithLanguage("ja").WithTranslate().WithThreads(Math.Clamp(Environment.ProcessorCount/2,1,6))
        .WithNoContext().WithNoSpeechThreshold(.55f).WithTemperature(0).Build();

    public static async Task<string> TranslateAsync(WhisperProcessor processor,float[] samples,CancellationToken ct)
    {
        var parts=new List<string>();
        await foreach(var part in processor.ProcessAsync(samples,ct))
        {
            var line=part.Text.Trim();
            if(line.Length==0||line==parts.LastOrDefault()||line.StartsWith('[')||line.StartsWith('('))continue;
            parts.Add(line);
        }
        var result=string.Join(" ",parts);
        return result.Length<=300?result:result[..299]+"…";
    }

    // Split on a short quiet gap after 3 seconds, or force a cut at 6 seconds.
    // Discard silent intervals before sending anything to the decoder.
    internal sealed class AudioBlocks(Action<float[]> send)
    {
        readonly float[] data=new float[96000];
        int used,quiet,loud;
        public void Append(ReadOnlySpan<short> samples,bool silent=false)
        {
            foreach(var sample in samples)
            {
                var value=silent?0f:sample/32768f;
                data[used++]=value;
                if(Math.Abs(value)>.009f){loud++;quiet=0;}else quiet++;
                if(used==data.Length || (used>=48000 && quiet>=5400)){
                    if(loud>900)send(data[..used]);
                    used=quiet=loud=0;
                }
            }
        }
    }
}
