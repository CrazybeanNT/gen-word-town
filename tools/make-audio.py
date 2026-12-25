"""Record every word and example sentence in data/words.json and data/words-b.json with edge-tts.

Usage: .venv/Scripts/python tools/make-audio.py
Skips files that already exist, so re-running after adding words only records the new ones.
"""
import asyncio
import json
from pathlib import Path

import edge_tts

VOICE = "en-AU-WilliamMultilingualNeural"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio"
CONCURRENCY = 6


async def record(text: str, path: Path, sem: asyncio.Semaphore) -> bool:
    if path.exists() and path.stat().st_size > 0:
        return False
    async with sem:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, VOICE).save(str(path))
                return True
            except Exception as e:  # network hiccup: retry, then report
                if attempt == 2:
                    print(f"FAILED {path.name}: {e}")
                await asyncio.sleep(2)
    return False


async def main() -> None:
    OUT.mkdir(exist_ok=True)
    files = [ROOT / "data" / f for f in ("words.json", "words-b.json")]
    words = [w for f in files if f.exists() for w in json.loads(f.read_text(encoding="utf-8"))["words"]]
    sem = asyncio.Semaphore(CONCURRENCY)
    jobs = []
    for x in words:
        jobs.append(record(x["w"], OUT / f"{x['w']}.mp3", sem))
        jobs.append(record(x["ex"], OUT / f"{x['w']}.ex.mp3", sem))
    made = sum(await asyncio.gather(*jobs))
    missing = [x["w"] for x in words if not (OUT / f"{x['w']}.mp3").exists() or not (OUT / f"{x['w']}.ex.mp3").exists()]
    print(f"recorded {made} new clips; {len(missing)} words still missing audio")
    assert not missing, missing[:20]


asyncio.run(main())
