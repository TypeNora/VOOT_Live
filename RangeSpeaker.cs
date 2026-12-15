using System.Globalization;
using System.Text.Json;

// SAPI has its own playback queue. A range cue can start while WebView2,
// VOICEVOX or VOICEPEAK is still reading the main commentary.
sealed class RangeSpeaker {
    readonly List<(object Token, string Language, string Name)> voices = new();
    dynamic? speaker;
    int current = -1;

    public string ListVoices() {
        if (voices.Count == 0) {
            foreach (string key in new[] { "Speech_OneCore", "Speech" }) {
                try {
                    dynamic category = Activator.CreateInstance(Type.GetTypeFromProgID("SAPI.SpObjectTokenCategory", true)!)!;
                    category.SetId($@"HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\{key}\Voices", false);
                    dynamic tokens = category.EnumerateTokens();
                    for (int i = 0; i < tokens.Count; i++) {
                        try {
                            dynamic token = tokens.Item(i);
                            string language = token.GetAttribute("Language");
                            if (!int.TryParse(language.Split(';')[0], NumberStyles.HexNumber, null, out int id)) continue;
                            string lang = CultureInfo.GetCultureInfo(id).TwoLetterISOLanguageName;
                            string name = token.GetDescription();
                            if (lang is "ja" or "en") voices.Add(((object)token, lang, name));
                        } catch (Exception) { /* Skip an unavailable or incomplete voice. */ }
                    }
                } catch (Exception) { /* A Windows installation may provide only one catalog. */ }
            }
        }
        return JsonSerializer.Serialize(new { rangeSpeakers = voices.Select((v, id) => new { id, lang = v.Language, name = v.Name }) });
    }

    public void Stop() {
        if (speaker == null) return;
        try { speaker.Speak("", 19); } catch (Exception) { speaker = null; current = -1; }
    }

    public bool Play(JsonElement cue) {
        if (cue.ValueKind != JsonValueKind.Object ||
            !cue.TryGetProperty("id", out var index) || !index.TryGetInt32(out int id) || id < 0 || id >= voices.Count ||
            !cue.TryGetProperty("volume", out var gain) || !gain.TryGetInt32(out int volume) || volume is < 1 or > 100 ||
            !cue.TryGetProperty("text", out var line) || line.ValueKind != JsonValueKind.String ||
            line.GetString() is not { Length: > 0 and <= 500 } text) return false;
        try {
            speaker ??= Activator.CreateInstance(Type.GetTypeFromProgID("SAPI.SpVoice", true)!)!;
            if (current != id) {
                Stop();
                speaker!.Voice = voices[id].Token;
                speaker.Rate = voices[id].Language == "ja" ? 4 : 2;
                current = id;
            }
            speaker!.Volume = volume;
            // Asynchronous, replace only the previous distance cue, plain text (never XML).
            speaker.Speak(text, 1 | 2 | 16);
            return true;
        } catch (Exception) { Stop(); speaker = null; current = -1; return false; }
    }
}
