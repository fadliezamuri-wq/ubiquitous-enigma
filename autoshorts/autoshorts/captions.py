"""Animated word-by-word captions (ASS), the style that keeps viewers reading on mute."""

from __future__ import annotations

from .transcribe import Word

W, H = 1080, 1920

STYLES = {
    # name: (font, size, primary, highlight, outline px, shadow)
    "bold": ("Inter Black", 92, "&H00FFFFFF", "&H0000E5FF", 7, 2),     # white + yellow active word
    "clean": ("Inter SemiBold", 74, "&H00FFFFFF", "&H00FFFFFF", 4, 1),
    "neon": ("Inter ExtraBold", 88, "&H00FFFFFF", "&H00FF6BFF", 6, 3),  # white + pink
}


def _ts(t: float) -> str:
    t = max(0.0, t)
    cs = int(round(t * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def _esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace("{", "(").replace("}", ")").replace("\n", " ")


def wrap(text: str, width: int = 18) -> list[str]:
    lines: list[str] = []
    for word in text.split():
        if lines and len(lines[-1]) + 1 + len(word) <= width:
            lines[-1] += " " + word
        else:
            lines.append(word)
    return lines


def group_words(words: list[Word], max_words: int = 3, max_chars: int = 16, max_gap: float = 0.6) -> list[list[Word]]:
    """Short punchy chunks: break on length, pauses and sentence punctuation."""
    groups: list[list[Word]] = []
    cur: list[Word] = []
    for w in words:
        chars = sum(len(x.text) + 1 for x in cur) + len(w.text)
        if cur and (len(cur) >= max_words or chars > max_chars or w.start - cur[-1].end > max_gap):
            groups.append(cur)
            cur = []
        cur.append(w)
        if w.text[-1:] in ".!?,":
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return groups


def build_ass(words: list[Word], clip_start: float, clip_end: float, style: str = "bold",
              hook: str = "", hook_secs: float = 3.0, uppercase: bool = True, y_pos: int = 1300) -> str:
    font, size, primary, highlight, outline, shadow = STYLES.get(style, STYLES["bold"])
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{size},{primary},{highlight},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,{outline},{shadow},5,60,60,0,1
Style: Hook,Inter Black,78,&H00111111,&H00111111,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,22,0,8,90,90,230,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    dur = clip_end - clip_start
    events: list[str] = []

    if hook:
        text = r"\N".join(_esc(line) for line in wrap(hook.upper() if uppercase else hook))
        events.append(
            f"Dialogue: 2,{_ts(0)},{_ts(min(hook_secs, dur))},Hook,,0,0,0,,"
            r"{\fad(120,250)\fscx80\fscy80\t(0,180,\fscx104\fscy104)\t(180,300,\fscx100\fscy100)}" + text
        )

    for group in group_words(words):
        g_start = max(0.0, group[0].start - clip_start)
        g_end = min(dur, group[-1].end - clip_start + 0.12)
        if g_end <= 0 or g_start >= dur:
            continue
        for i, w in enumerate(group):
            ws = max(g_start, w.start - clip_start)
            we = group[i + 1].start - clip_start if i + 1 < len(group) else g_end
            we = min(max(we, ws + 0.05), dur)
            parts = []
            for j, other in enumerate(group):
                t = _esc(other.text.upper() if uppercase else other.text)
                if j == i:
                    parts.append(r"{\c" + highlight + r"\fscx112\fscy112}" + t + r"{\c" + primary + r"\fscx100\fscy100}")
                else:
                    parts.append(t)
            pop = r"{\pos(540," + str(y_pos) + r")"
            if i == 0:
                pop += r"\fscx85\fscy85\t(0,90,\fscx100\fscy100)"
            pop += "}"
            events.append(f"Dialogue: 1,{_ts(ws)},{_ts(we)},Cap,,0,0,0,,{pop}{' '.join(parts)}")
    return head + "\n".join(events) + "\n"
