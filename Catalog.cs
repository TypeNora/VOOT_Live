using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

// Only public YouTube listings. Studio links are reduced to public channel or playlist IDs by the UI.
static class Catalog {
    static readonly HttpClient Client=new(new HttpClientHandler {
        UseCookies=false, AllowAutoRedirect=false, AutomaticDecompression=DecompressionMethods.All
    }) {Timeout=TimeSpan.FromSeconds(12),MaxResponseContentBufferSize=8_000_000};
    record Entry(string id,string title,bool list,string owner);
    static JsonElement Field(JsonElement item,params string[] path) {
        foreach(string key in path)
            if(item.ValueKind!=JsonValueKind.Object||!item.TryGetProperty(key,out item))return default;
        return item;
    }
    static string Read(JsonElement item,params string[] path) => Field(item,path).ToString();
    static string Text(JsonElement parent) {
        var runs=Field(parent,"title","runs");
        return runs.ValueKind==JsonValueKind.Array&&runs.GetArrayLength()>0?Read(runs[0],"text"):Read(parent,"title","simpleText");
    }
    static IEnumerable<Entry> Extract(JsonElement el,string playlist="") {
        if(el.ValueKind==JsonValueKind.Array) {
            foreach(var item in el.EnumerateArray())foreach(var e in Extract(item,playlist))yield return e;
        }
        if(el.ValueKind!=JsonValueKind.Object)yield break;
        foreach(var p in el.EnumerateObject()) {
            var x=p.Value;
            if(p.Name=="lockupViewModel"){
                // Recommendation tiles can be present next to a playlist.
                if(playlist.Length>0&&Read(x,"rendererContext","commandContext","onTap","innertubeCommand","watchEndpoint","playlistId")!=playlist)continue;
                var meta=Field(x,"metadata","lockupMetadataViewModel");
                var type=Read(x,"contentType");
                if(type is "LOCKUP_CONTENT_TYPE_VIDEO" or "LOCKUP_CONTENT_TYPE_PLAYLIST"){
                    var owner=Read(meta,"image","decoratedAvatarViewModel","rendererContext","commandContext","onTap","innertubeCommand","browseEndpoint","browseId");
                    yield return new(Read(x,"contentId"),Read(meta,"title","content"),type.EndsWith("PLAYLIST"),owner);
                }
            }else if(p.Name is "videoRenderer" or "playlistVideoRenderer" or "gridVideoRenderer"){
                if(playlist.Length>0&&Read(x,"navigationEndpoint","watchEndpoint","playlistId")!=playlist)continue;
                var author=Field(x,"shortBylineText","runs");
                var owner=author.ValueKind==JsonValueKind.Array&&author.GetArrayLength()>0?
                    Read(author[0],"navigationEndpoint","browseEndpoint","browseId"):"";
                yield return new(Read(x,"videoId"),Text(x),false,owner);
            }else if(p.Name is "playlistRenderer" or "gridPlaylistRenderer"){
                yield return new(Read(x,"playlistId"),Text(x),true,"");
            }else foreach(var e in Extract(x,playlist))yield return e;
        }
    }
    static async Task<List<Entry>> Page(string path,string playlist="") {
        try{
            using var request=new HttpRequestMessage(HttpMethod.Get,"https://www.youtube.com/"+path+(path.Contains('?')?"&":"?")+"hl=ja");
            request.Headers.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36");
            using var response=await Client.SendAsync(request);
            response.EnsureSuccessStatusCode();
            var html=await response.Content.ReadAsStringAsync();
            var mark=Regex.Match(html,@"\bytInitialData\s*=\s*\{");
            if(!mark.Success)return [];
            return Parse(html[(mark.Index+mark.Length-1)..],playlist);
        }catch(Exception ex)when(ex is HttpRequestException or TaskCanceledException or JsonException){return [];}
    }
    static List<Entry> Parse(string json,string playlist=""){
        var reader=new Utf8JsonReader(Encoding.UTF8.GetBytes(json),new JsonReaderOptions{MaxDepth=128});
        using var doc=JsonDocument.ParseValue(ref reader);
        return Extract(Field(doc.RootElement,"contents"),playlist).Where(e=>e.title.Length>0).ToList();
    }
    public static async Task<string> Get(string key,int requestId){
        var items=new List<Entry>();
        if(Regex.IsMatch(key,@"^list/[\w-]{10,64}\z")){
            items=await Page("playlist?list="+key[5..],key[5..]);
        }else if(Regex.IsMatch(key,@"^(channel/UC[A-Za-z0-9_-]{22}|@[\w.-]{1,60})\z")){
            var pages=await Task.WhenAll(Page(key+"/videos"),Page(key+"/playlists"),Page(key+"/streams"));
            items.AddRange(pages[0]);
            var lists=pages[1].Where(e=>e.list&&Regex.IsMatch(e.title,"対戦|10先")&&Regex.IsMatch(e.id,@"^[\w-]{10,64}\z")).Take(2);
            var matches=await Task.WhenAll(lists.Select(e=>Page("playlist?list="+e.id)));
            foreach(var entries in matches)items.AddRange(entries.Where(e=>!key.StartsWith("channel/")||e.owner==key[8..]));
            items.AddRange(pages[2]);
        }
        var videos=items.Where(e=>!e.list&&Regex.IsMatch(e.id,@"^[A-Za-z0-9_-]{11}\z")).DistinctBy(e=>e.id)
            .OrderByDescending(e=>!key.StartsWith("list/")&&Regex.IsMatch(e.title,@"10先|対戦|vs|ランクマ|ニチアサ|大会",RegexOptions.IgnoreCase))
            .Take(250).Select(e=>new{e.id,e.title});
        return JsonSerializer.Serialize(new{catalog=requestId,videos});
    }
}
