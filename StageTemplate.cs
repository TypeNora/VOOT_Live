using System.IO.Compression;
using System.Xml.Linq;

// Generate an empty workbook for a new installation. Never package a user's workbook.
internal static class StageTemplate
{
    internal static IReadOnlyList<string> StageNames => Stages;
    private static readonly string[] Pilots = ["ライデン","シュタ","グリ","テム","テンパチ","バル","エンジェ","スペ","ストライカー","バトラー","コマンダー","サイファー","フェイ","ドル","アジム"];
    private static readonly string[] Stages = ["WATER_FRONT","ABANDONED_QUARRY","AIRPORT","ASCENT_CORRIDOR","AUTOBAHN","BLANK_FRANK","FLOATING_CARRIER","PUBLIC_PORT(NO_FLOOR)","PUBLIC_PORT","SANCTUARY(EVENING)","SANCTUARY","SPACE_DOCK","STORAGE_DEPOT","UNDERSEA_PLANT","UNHOLY_CATHEDRAL","VERTEBRATE_SHAFT#05"];
    private static readonly XNamespace S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static readonly XNamespace R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private static readonly XNamespace P = "http://schemas.openxmlformats.org/package/2006/relationships";
    private static readonly XNamespace C = "http://schemas.openxmlformats.org/package/2006/content-types";

    public static void Create(string path)
    {
        if (File.Exists(path)) return;
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        using var buffer = new MemoryStream();
        using (var zip = new ZipArchive(buffer, ZipArchiveMode.Create, true))
        {
            void Write(string part, XElement data)
            {
                using var stream = zip.CreateEntry(part).Open();
                data.Save(stream);
            }
            XElement Rel(int id, string type, string target) => new(P+"Relationship",
                new XAttribute("Id","rId"+id), new XAttribute("Type",R.NamespaceName+"/"+type), new XAttribute("Target",target));
            XElement Mime(string part, string type) => new(C+"Override", new XAttribute("PartName","/"+part),
                new XAttribute("ContentType","application/vnd.openxmlformats-officedocument.spreadsheetml."+type+"+xml"));
            var manifest = new XElement(C+"Types",
                new XElement(C+"Default",new XAttribute("Extension","rels"),new XAttribute("ContentType","application/vnd.openxmlformats-package.relationships+xml")),
                new XElement(C+"Default",new XAttribute("Extension","xml"),new XAttribute("ContentType","application/xml")),
                Mime("xl/workbook.xml","sheet.main"));
            var rels = new XElement(P+"Relationships");
            var tabs = new XElement(S+"sheets");
            string[] names = ["ステージ相性", ..Pilots];
            for (int i=0; i<names.Length; i++)
            {
                int id = i+1;
                var file = $"worksheets/sheet{id}.xml";
                manifest.Add(Mime("xl/"+file,"worksheet"));
                rels.Add(Rel(id,"worksheet",file));
                tabs.Add(new XElement(S+"sheet",new XAttribute("name",names[i]),new XAttribute("sheetId",id),new XAttribute(R+"id","rId"+id)));
                Write("xl/"+file, Sheet(names[i], i==0));
            }
            Write("[Content_Types].xml",manifest);
            Write("_rels/.rels",new XElement(P+"Relationships",Rel(1,"officeDocument","xl/workbook.xml")));
            Write("xl/workbook.xml",new XElement(S+"workbook",new XAttribute(XNamespace.Xmlns+"r",R),tabs));
            Write("xl/_rels/workbook.xml.rels",rels);
        }
        using var output = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None);
        buffer.Position=0;
        buffer.CopyTo(output);
    }

    private static XElement Sheet(string name, bool common)
    {
        XElement Cell(string address, string text) => new(S+"c",new XAttribute("r",address),
            new XAttribute("t","inlineStr"),new XElement(S+"is",new XElement(S+"t",text)));
        XElement Row(int number, params XElement[] values) => new(S+"row",new XAttribute("r",number),values);
        XElement Width(int from,int to,int width) => new(S+"col",new XAttribute("min",from),new XAttribute("max",to),
            new XAttribute("width",width),new XAttribute("customWidth",1));
        var labels = new List<XElement> {Cell("B7",common?"ステージ / 機体":"ステージ / 相手")};
        labels.AddRange(Pilots.Select((n,i)=>Cell($"{(char)('C'+i)}7",n)));
        return new XElement(S+"worksheet",
            new XElement(S+"sheetViews",new XElement(S+"sheetView",new XAttribute("workbookViewId",0),
                new XElement(S+"pane",new XAttribute("xSplit",2),new XAttribute("ySplit",7),new XAttribute("topLeftCell","C8"),
                    new XAttribute("activePane","bottomRight"),new XAttribute("state","frozen")))),
            new XElement(S+"cols",Width(1,1,3),Width(2,2,33),Width(3,17,15)),
            new XElement(S+"sheetData",
                Row(2,Cell("B2","VOOT LIVE   /   "+name)),
                Row(4,Cell("B4",common?"全機体に共通の基準点。相手別の設定を優先します。":name+" が有利なら正、不利なら負、互角なら 0 を入力します。")),
                Row(5,Cell("B5","C8 ～ Q23 に数値を入力し、保存してください。空欄は自動です。")),
                Row(7,labels.ToArray()),
                Stages.Select((stage,i)=>Row(i+8,Cell("B"+(i+8),stage)))));
    }
}
