import numpy as np

from autoshorts import captions, highlights, reframe
from autoshorts.cli import _clip_range
from autoshorts.transcribe import Segment, Word


def _signals(duration=120, loud=(60, 95)):
    loudness = np.full(duration, -1.0)
    loudness[loud[0]:loud[1]] = 1.5
    silent = np.zeros(duration, bool)
    silent[::17] = True
    return highlights.Signals(loudness, silent, [], float(duration))


def _segments(sentences, start=0.0):
    segs, t = [], start
    for sentence in sentences:
        words = []
        for w in sentence.split():
            words.append(Word(t, t + 0.3, w))
            t += 0.35
        segs.append(Segment(words[0].start, words[-1].end, sentence, words))
        t += 0.5
    return segs


def test_audio_fallback_picks_the_loud_part():
    clips = highlights.find_highlights(_signals(), None, count=1, min_len=20, max_len=40)
    assert len(clips) == 1
    assert 55 <= clips[0].start and clips[0].end <= 100


def test_selected_clips_do_not_overlap_and_respect_length():
    clips = highlights.find_highlights(_signals(), None, count=3, min_len=15, max_len=30)
    for a, b in zip(clips, clips[1:]):
        assert a.end <= b.start
    assert all(15 <= c.duration <= 30 for c in clips)


def test_hook_detection_malay_and_english():
    assert highlights.hook_strength("Kenapa ramai orang gagal?") > highlights.hook_strength("Saya makan nasi.")
    assert highlights.hook_strength("Here's the secret nobody tells you") > 0.5


def test_transcript_candidates_start_on_sentence_and_prefer_hook():
    sents = ["Okay jadi hari ini kita borak biasa sahaja dengan kawan kawan semua."] * 6
    sents += ["Kenapa ramai orang gagal? Rahsia dia mudah sangat!"] + ["Kau kena konsisten setiap hari tanpa henti."] * 6
    segs = _segments(sents)
    sig = highlights.Signals(np.zeros(200), np.zeros(200, bool), [], 200.0)
    best = highlights.find_highlights(sig, segs, count=1, min_len=10, max_len=30)[0]
    assert best.hook.lower().startswith("kenapa")


def test_title_and_hashtags():
    clip = highlights.Clip(0, 30, 1.0, text="Belajar edit video YouTube dengan mudah. Video video pendek", hook="Belajar edit video YouTube dengan mudah sekali hari ini juga.")
    title = highlights.suggest_title(clip)
    assert title.startswith("Belajar") and len(title.split()) <= 9
    tags = highlights.suggest_hashtags(clip, ["motivasi"])
    assert "#shorts" in tags and "#motivasi" in tags and "#video" in tags


def test_smooth_path_holds_still_inside_dead_zone_and_follows_big_moves():
    times = np.arange(0, 10, 0.2)
    jitter = 960 + np.random.default_rng(0).normal(0, 20, len(times))
    keys = reframe.smooth_path(times, jitter, crop_w=608, src_w=1920, cuts=[])
    assert len({x for _, x in keys}) == 1  # small jitter → locked-off camera

    moved = np.where(times < 5, 500.0, 1500.0)
    keys = reframe.smooth_path(times, moved, crop_w=608, src_w=1920, cuts=[])
    xs = [x for _, x in keys]
    assert xs[-1] > xs[0] + 600
    assert max(abs(b - a) for a, b in zip(xs, xs[1:])) < 100  # eases, never jumps


def test_smooth_path_snaps_on_hard_cut():
    times = np.arange(0, 10, 0.2)
    moved = np.where(times < 5, 500.0, 1500.0)
    keys = reframe.smooth_path(times, moved, crop_w=608, src_w=1920, cuts=[5.0])
    after = [x for t, x in keys if t >= 5.0][0]
    before = [x for t, x in keys if t < 5.0][-1]
    assert after - before > 600


def test_captions_highlight_each_word():
    words = [Word(10.0 + i * 0.4, 10.3 + i * 0.4, w) for i, w in enumerate("ini rahsia paling besar".split())]
    ass = captions.build_ass(words, 10.0, 20.0, hook="Tajuk hook")
    lines = [l for l in ass.splitlines() if l.startswith("Dialogue: 1")]
    assert len(lines) == 4
    assert "TAJUK HOOK" in ass
    assert all("\\c&H0000E5FF" in l for l in lines)


def test_group_words_splits_on_punctuation_and_length():
    words = [Word(i * 0.3, i * 0.3 + 0.2, w) for i, w in enumerate("Hai semua. Hari ini kita belajar edit".split())]
    groups = [" ".join(w.text for w in g) for g in captions.group_words(words)]
    assert groups[0] == "Hai semua."
    assert all(len(g) <= 22 for g in groups)


def test_clip_range_parsing():
    assert _clip_range("1:05-1:40") == (65.0, 100.0)
    assert _clip_range("30-45.5") == (30.0, 45.5)
