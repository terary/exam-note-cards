#!/usr/bin/env python3
"""Turn one English phrase list into Thai clips and a zip, then offer to copy it to the server.

Translation uses Google Cloud Translation. The clip uses Google Cloud Text-to-Speech
with a male Thai voice. The script does not use phrase-processing.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata
import urllib.error
import urllib.request
import zipfile
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "output"
DEFAULT_VOICE = "th-TH-Chirp3-HD-Charon"
REMOTE = "192.168.0.198"
REMOTE_DIR = "/home/terary/exam-note-cards/docs-living/phrase-processing-batch/output"
AUDIO_NAME = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*\.m4a$")
LIST_MARKER = re.compile(r"^(?:[-*]|\d+\.)\s+")
ARROW = re.compile(r"\s+(?:->|=>)\s+")
THAI_CHAR = re.compile(r"[\u0e00-\u0e7f]")
GABBY_ROOT = Path("/Users/tmac/restored-backup/tmc/projects/gabby-soundex-comparator")
TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2"
SPEAK_URL = "https://texttospeech.googleapis.com/v1/text:synthesize"


@dataclass
class PhraseRow:
    english: str
    thai: str
    audio: str


@dataclass
class ConversationRow:
    prompt: str
    prompt_thai: str
    prompt_audio: str
    reply: str
    reply_thai: str
    reply_audio: str


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Translate a phrase list on this Mac, record .m4a clips, and write a zip."
    )
    parser.add_argument(
        "input",
        type=Path,
        help="Markdown file with one English phrase per line",
    )
    parser.add_argument(
        "--voice",
        default=DEFAULT_VOICE,
        help=f"Google Cloud Text-to-Speech voice name (default: {DEFAULT_VOICE})",
    )
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="Retranslate and overwrite clips for this input file",
    )
    args = parser.parse_args()

    input_path = args.input.expanduser().resolve()
    if not input_path.is_file():
        print(f"Input file not found: {input_path}", file=sys.stderr)
        return 1

    if shutil.which("afconvert") is None:
        print("Missing macOS tool: afconvert. This script runs on macOS.", file=sys.stderr)
        return 1
    try:
        translate_key = read_key(key_path("GOOGLE_TRANSLATE_KEY_FILE", GABBY_ROOT / "PoCs/text-translation/api-key"))
        speak_key = read_key(key_path("GOOGLE_TTS_KEY_FILE", GABBY_ROOT / "PoCs/server/api-key"))
    except RuntimeError as exc:
        return stop(str(exc))

    try:
        kind, entries = read_batch(input_path)
    except RuntimeError as exc:
        return stop(str(exc))
    if not entries:
        label = "conversations" if kind == "conversations" else "phrases"
        print(f"No {label} in {input_path}", file=sys.stderr)
        return 1
    if kind == "conversations":
        return build_conversations(
            input_path,
            entries,
            args.voice,
            args.refresh,
            translate_key,
            speak_key,
        )

    phrases = entries
    work_dir = OUTPUT_DIR / input_path.stem
    audio_dir = work_dir / "audio"
    table_path = work_dir / "table.md"
    zip_path = OUTPUT_DIR / f"{input_path.stem}.zip"
    audio_dir.mkdir(parents=True, exist_ok=True)

    existing = read_table(table_path)
    rows: list[PhraseRow] = []
    taken = reserved_filenames(audio_dir, existing, [english for english, _thai in phrases])
    print(f"{len(phrases)} phrase(s) from {input_path.name}")
    print(f"Voice: {args.voice}")
    for index, (english, supplied_thai) in enumerate(phrases, start=1):
        prefix = f"[{index}/{len(phrases)}]"
        prior = existing.get(english)
        try:
            audio_ready = prior and (audio_dir / prior.audio).is_file()
            if (
                prior
                and audio_ready
                and not args.refresh
                and (not supplied_thai or supplied_thai == prior.thai)
            ):
                print(f"{prefix} kept {prior.audio}")
                rows.append(prior)
                continue

            if supplied_thai:
                thai = supplied_thai
            elif prior and not args.refresh:
                thai = prior.thai
            else:
                print(f"{prefix} translating {english}")
                thai = translate_to_thai(english, translate_key)

            audio_name = prior.audio if prior else allocate_name(english, taken)
            taken.add(audio_name)
            print(f"{prefix} {english}")
            print(f"    {thai} -> {audio_name}")
            synthesize(thai, audio_dir / audio_name, args.voice, speak_key)
            rows.append(PhraseRow(english, thai, audio_name))
        except (OSError, RuntimeError, subprocess.CalledProcessError) as exc:
            return stop(f"{prefix} failed: {exc}")

    write_table(table_path, input_path, rows)
    write_zip(zip_path, input_path, rows, audio_dir)
    print(f"Wrote {table_path}")
    print(f"Wrote {zip_path}")
    offer_push(zip_path)
    return 0


def stop(message: str) -> int:
    print(message, file=sys.stderr)
    print("Stopped. No zip was written.", file=sys.stderr)
    return 1


def key_path(env_name: str, fallback: Path) -> Path:
    override = os.environ.get(env_name, "").strip()
    return Path(override).expanduser() if override else fallback


def read_key(path: Path) -> str:
    if not path.is_file():
        raise RuntimeError(f"API key file not found: {path}")
    raw = path.read_text(encoding="utf-8").strip()
    if not raw or raw.startswith("{"):
        raise RuntimeError(f"{path.name} must be one API key on a single line")
    return raw


def redact(message: str, *secrets: str) -> str:
    cleaned = message
    for secret in secrets:
        if secret:
            cleaned = cleaned.replace(secret, "[redacted]")
    return cleaned


def google_json(url: str, key: str, payload: dict) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "X-Goog-Api-Key": key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.load(response)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(redact(f"Google HTTP {exc.code}: {detail}", key)) from None
    except urllib.error.URLError as exc:
        raise RuntimeError(redact(f"Google request failed: {exc.reason}", key)) from None


def translate_to_thai(text: str, key: str) -> str:
    if len(text) > 500:
        raise RuntimeError(f"phrase is longer than 500 characters: {text!r}")
    payload = google_json(
        TRANSLATE_URL,
        key,
        {"q": text, "source": "en", "target": "th", "format": "text"},
    )
    translations = payload.get("data", {}).get("translations", [])
    thai = translations[0].get("translatedText", "").strip() if translations else ""
    if not thai:
        raise RuntimeError(f"empty translation for {text!r}")
    return thai


def read_batch(path: Path) -> tuple[str, list[tuple[str, str]]]:
    phrases: list[tuple[str, str]] = []
    pairs: list[tuple[str, str]] = []
    seen: set[str] = set()
    content = 0
    pair_count = 0
    text = path.read_text(encoding="utf-8-sig")
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        line = LIST_MARKER.sub("", line, count=1).strip()
        if not line:
            continue
        content += 1
        pair = split_conversation(line)
        if pair:
            pair_count += 1
            key = f"{pair[0]}\n{pair[1]}"
            if key in seen:
                print(f"Skipping duplicate: {pair[0]} -> {pair[1]}")
                continue
            seen.add(key)
            pairs.append(pair)
            continue
        english, thai = split_phrase(line)
        if not english or english in seen:
            if english in seen:
                print(f"Skipping duplicate: {english}")
            continue
        seen.add(english)
        phrases.append((english, thai))
    if pair_count and pair_count != content:
        raise RuntimeError(
            "This file mixes single phrases and conversation lines. "
            "A conversation line is `prompt -> reply`. Use one shape for the whole file."
        )
    if pair_count:
        return "conversations", pairs
    return "phrases", phrases


def split_conversation(line: str) -> tuple[str, str] | None:
    parts = ARROW.split(line, maxsplit=1)
    if len(parts) != 2:
        return None
    prompt, reply = parts[0].strip(), parts[1].strip()
    if not prompt or not reply:
        return None
    return prompt, reply


def has_thai(text: str) -> bool:
    return THAI_CHAR.search(text) is not None


def fixed_thai(side: str) -> str:
    _english, supplied = split_phrase(side)
    if supplied:
        return supplied
    if has_thai(side):
        return side.strip()
    return ""


def build_conversations(
    input_path: Path,
    pairs: list[tuple[str, str]],
    voice: str,
    refresh: bool,
    translate_key: str,
    speak_key: str,
) -> int:
    work_dir = OUTPUT_DIR / input_path.stem
    audio_dir = work_dir / "audio"
    table_path = work_dir / "table.md"
    zip_path = OUTPUT_DIR / f"{input_path.stem}.zip"
    audio_dir.mkdir(parents=True, exist_ok=True)

    existing = read_conversation_table(table_path)
    rows: list[ConversationRow] = []
    taken = reserved_conversation_filenames(audio_dir, existing, pairs)
    print(f"{len(pairs)} conversation(s) from {input_path.name}")
    print(f"Voice: {voice}")
    for index, (prompt, reply) in enumerate(pairs, start=1):
        prefix = f"[{index}/{len(pairs)}]"
        key = f"{prompt}\n{reply}"
        prior = existing.get(key)
        try:
            prompt_fixed = fixed_thai(prompt)
            reply_fixed = fixed_thai(reply)
            prompt_ready = prior and (audio_dir / prior.prompt_audio).is_file()
            reply_ready = prior and (audio_dir / prior.reply_audio).is_file()
            wording_unchanged = bool(
                prior
                and (not prompt_fixed or prompt_fixed == prior.prompt_thai)
                and (not reply_fixed or reply_fixed == prior.reply_thai)
            )
            if prior and prompt_ready and reply_ready and not refresh and wording_unchanged:
                print(f"{prefix} kept {prior.prompt_audio} -> {prior.reply_audio}")
                rows.append(prior)
                continue

            prompt_thai = spoken_thai(
                prompt, prompt_fixed, prior.prompt_thai if prior else "", refresh, translate_key, prefix
            )
            reply_thai = spoken_thai(
                reply, reply_fixed, prior.reply_thai if prior else "", refresh, translate_key, prefix
            )
            prompt_audio = prior.prompt_audio if prior else allocate_name(prompt, taken)
            taken.add(prompt_audio)
            reply_audio = prior.reply_audio if prior else allocate_name(reply, taken)
            taken.add(reply_audio)
            print(f"{prefix} {prompt}")
            print(f"    {prompt_thai} -> {prompt_audio}")
            print(f"    {reply}")
            print(f"    {reply_thai} -> {reply_audio}")
            synthesize(prompt_thai, audio_dir / prompt_audio, voice, speak_key)
            synthesize(reply_thai, audio_dir / reply_audio, voice, speak_key)
            rows.append(
                ConversationRow(
                    prompt, prompt_thai, prompt_audio, reply, reply_thai, reply_audio
                )
            )
        except (OSError, RuntimeError, subprocess.CalledProcessError) as exc:
            return stop(f"{prefix} failed: {exc}")

    write_conversation_table(table_path, input_path, rows)
    write_conversation_zip(zip_path, input_path, rows, audio_dir)
    print(f"Wrote {table_path}")
    print(f"Wrote {zip_path}")
    offer_push(zip_path)
    return 0


def spoken_thai(
    source: str,
    fixed: str,
    prior_thai: str,
    refresh: bool,
    translate_key: str,
    prefix: str,
) -> str:
    if fixed:
        return fixed
    if prior_thai and not refresh:
        return prior_thai
    print(f"{prefix} translating {source}")
    return translate_to_thai(source, translate_key)


def split_phrase(line: str) -> tuple[str, str]:
    if "|" not in line:
        return line.strip(), ""
    english, thai = line.split("|", 1)
    return english.strip(), thai.strip()


def read_table(path: Path) -> dict[str, PhraseRow]:
    rows: dict[str, PhraseRow] = {}
    if not path.is_file():
        return rows
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line.startswith("|"):
            continue
        cells = split_row(line)
        if len(cells) != 3:
            continue
        english, thai, audio = cells
        if english in {"English", "---"} or not thai or not AUDIO_NAME.fullmatch(audio):
            continue
        rows[english] = PhraseRow(english, thai, audio)
    return rows


def read_conversation_table(path: Path) -> dict[str, ConversationRow]:
    rows: dict[str, ConversationRow] = {}
    if not path.is_file():
        return rows
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line.startswith("|"):
            continue
        cells = split_row(line)
        if len(cells) != 6:
            continue
        prompt, prompt_thai, prompt_audio, reply, reply_thai, reply_audio = cells
        if prompt in {"Prompt", "---"} or not prompt_thai or not reply_thai:
            continue
        if not AUDIO_NAME.fullmatch(prompt_audio) or not AUDIO_NAME.fullmatch(reply_audio):
            continue
        rows[f"{prompt}\n{reply}"] = ConversationRow(
            prompt, prompt_thai, prompt_audio, reply, reply_thai, reply_audio
        )
    return rows


def split_row(line: str) -> list[str]:
    inner = line.strip()
    if inner.startswith("|"):
        inner = inner[1:]
    if inner.endswith("|"):
        inner = inner[:-1]
    parts = re.split(r"(?<!\\)\|", inner)
    return [part.strip().replace("\\|", "|") for part in parts]


def write_table(path: Path, source: Path, rows: list[PhraseRow]) -> None:
    try:
        source_label = source.relative_to(ROOT).as_posix()
    except ValueError:
        source_label = str(source)
    lines = [
        "# Batch phrases",
        "",
        f"Source: `{source_label}`",
        "",
        "| English | Thai | Audio |",
        "| --- | --- | --- |",
    ]
    for row in rows:
        lines.append(
            f"| {escape_cell(row.english)} | {escape_cell(row.thai)} | {row.audio} |"
        )
    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


def write_zip(
    zip_path: Path,
    source: Path,
    rows: list[PhraseRow],
    audio_dir: Path,
) -> None:
    try:
        source_label = source.relative_to(ROOT).as_posix()
    except ValueError:
        source_label = str(source)
    manifest = {
        "version": 1,
        "kind": "phrases",
        "source": source_label,
        "items": [
            {"english": row.english, "thai": row.thai, "audio": row.audio}
            for row in rows
        ],
    }
    if zip_path.exists():
        zip_path.unlink()
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr(
            "manifest.json",
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        )
        for row in rows:
            archive.write(audio_dir / row.audio, f"audio/{row.audio}")


def write_conversation_table(path: Path, source: Path, rows: list[ConversationRow]) -> None:
    try:
        source_label = source.relative_to(ROOT).as_posix()
    except ValueError:
        source_label = str(source)
    lines = [
        "# Batch conversations",
        "",
        f"Source: `{source_label}`",
        "",
        "| Prompt | Prompt Thai | Prompt audio | Reply | Reply Thai | Reply audio |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for row in rows:
        lines.append(
            "| "
            + " | ".join(
                [
                    escape_cell(row.prompt),
                    escape_cell(row.prompt_thai),
                    row.prompt_audio,
                    escape_cell(row.reply),
                    escape_cell(row.reply_thai),
                    row.reply_audio,
                ]
            )
            + " |"
        )
    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


def write_conversation_zip(
    zip_path: Path,
    source: Path,
    rows: list[ConversationRow],
    audio_dir: Path,
) -> None:
    try:
        source_label = source.relative_to(ROOT).as_posix()
    except ValueError:
        source_label = str(source)
    manifest = {
        "version": 1,
        "kind": "conversation",
        "source": source_label,
        "items": [
            {
                "prompt": row.prompt,
                "promptThai": row.prompt_thai,
                "promptAudio": row.prompt_audio,
                "reply": row.reply,
                "replyThai": row.reply_thai,
                "replyAudio": row.reply_audio,
            }
            for row in rows
        ],
    }
    if zip_path.exists():
        zip_path.unlink()
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr(
            "manifest.json",
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        )
        written: set[str] = set()
        for row in rows:
            for name in (row.prompt_audio, row.reply_audio):
                if name in written:
                    continue
                written.add(name)
                archive.write(audio_dir / name, f"audio/{name}")


def reserved_conversation_filenames(
    audio_dir: Path,
    existing: dict[str, ConversationRow],
    pairs: list[tuple[str, str]],
) -> set[str]:
    names = {path.name for path in audio_dir.glob("*.m4a")}
    for prompt, reply in pairs:
        prior = existing.get(f"{prompt}\n{reply}")
        if prior:
            names.add(prior.prompt_audio)
            names.add(prior.reply_audio)
    return names


def offer_push(zip_path: Path) -> None:
    destination = f"{REMOTE}:{REMOTE_DIR}/"
    print()
    print(f"Zip is ready: {zip_path}")
    if not sys.stdin.isatty():
        print(f"Push it yourself with: scp {zip_path} {destination}")
        return
    answer = input(f"Push {zip_path.name} to {destination}? [y/N] ").strip().lower()
    if answer not in {"y", "yes"}:
        print("Not pushed.")
        return
    subprocess.run(["ssh", REMOTE, "mkdir", "-p", REMOTE_DIR], check=True)
    subprocess.run(["scp", str(zip_path), destination], check=True)
    print("Pushed.")
    print(
        "On the server, run: "
        f"npm run import-batch-phrases -- docs-living/phrase-processing-batch/output/{zip_path.name}"
    )


def escape_cell(value: str) -> str:
    return value.replace("|", "\\|")


def reserved_filenames(
    audio_dir: Path,
    existing: dict[str, PhraseRow],
    phrases: list[str],
) -> set[str]:
    names = {path.name for path in audio_dir.glob("*.m4a")}
    for english in phrases:
        prior = existing.get(english)
        if prior:
            names.add(prior.audio)
    return names


def allocate_name(english: str, taken: set[str]) -> str:
    base = slugify(english)
    candidate = f"{base}.m4a"
    number = 2
    while candidate in taken:
        candidate = f"{base}-{number}.m4a"
        number += 1
    return candidate


def slugify(text: str) -> str:
    ascii_text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    ascii_text = re.sub(r"[^a-z0-9]+", "-", ascii_text.lower()).strip("-")
    ascii_text = ascii_text[:48].rstrip("-")
    return ascii_text or "phrase"


def synthesize(thai: str, destination: Path, voice: str, key: str) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    payload = google_json(
        SPEAK_URL,
        key,
        {
            "input": {"text": thai},
            "voice": {"languageCode": "th-TH", "name": voice},
            "audioConfig": {"audioEncoding": "LINEAR16"},
        },
    )
    encoded = payload.get("audioContent")
    if not encoded:
        raise RuntimeError(f"no audio returned for {thai!r}")
    wav_bytes = base64.b64decode(encoded)
    with tempfile.NamedTemporaryFile(suffix=".wav", dir=destination.parent, delete=False) as handle:
        wav_path = Path(handle.name)
    try:
        wav_path.write_bytes(wav_bytes)
        subprocess.run(
            ["afconvert", str(wav_path), str(destination), "-f", "m4af", "-d", "aac"],
            check=True,
        )
    finally:
        wav_path.unlink(missing_ok=True)
    if not destination.is_file() or destination.stat().st_size == 0:
        raise RuntimeError(f"audio file was not written: {destination.name}")


if __name__ == "__main__":
    sys.exit(main())
