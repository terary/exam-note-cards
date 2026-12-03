# Phrase processing batch

One input file is one batch. A phrase file is one English line per phrase. A conversation file is `prompt -> reply` on each line. The script translates English with Google Cloud Translation, records a male Thai `.m4a` with Google Cloud Text-to-Speech, writes a table, and packs a zip. It does not use `phrase-processing`.

If a translation or recording fails, the script stops immediately. It does not write a zip and it does not ask to push.

## What you need

- macOS, with `afconvert`
- A Google Cloud Translation API key in `gabby-soundex-comparator/PoCs/text-translation/api-key`
- A Google Cloud Text-to-Speech API key in `gabby-soundex-comparator/PoCs/server/api-key`
- SSH access to `192.168.0.198` when you choose to push the zip

The spoken voice is `th-TH-Chirp3-HD-Charon`. Pass `--voice` to choose another Cloud Text-to-Speech voice name.

## Input

Create a new file under `input/` with one English phrase per line:

```text
Help
Can you help me
```

Blank lines and lines starting with `#` are ignored. A later batch is a new file. A line may include Thai after `|` (`Help | ช่วยด้วย`) when you already have the wording; that line is not translated again.

## Conversations

A conversation file uses the same script and the same import command. Every line is a prompt and a reply, separated by `->`:

```text
Do you have coconuts? -> Yes, we have coconuts
Where are you going? -> I am going to the beach
```

Each side is translated and recorded. The prompt clip is the question. The reply clip is the answer. On the server, the zip goes into **Thai Conversations**.

Write Thai on a side when you already have the wording. That side is not translated again:

```text
คุณมีมะพร้าวไหม -> มีค่ะ
Do you have coconuts? | คุณมีมะพร้าวไหม -> Yes, we have coconuts | มีค่ะ
```

A file is either a phrase list or a conversation list. Mixing the two stops the script before it writes a zip.

## Run

From the repository root:

```bash
python3 docs-living/phrase-processing-batch/src/build_batch.py \
  docs-living/phrase-processing-batch/input/your-list.md
```

That writes:

- `output/your-list/table.md`
- `output/your-list/audio/*.m4a`
- `output/your-list.zip`

When the zip is ready, the script asks whether to copy it to:

`192.168.0.198:/home/terary/exam-note-cards/docs-living/phrase-processing-batch/output/`

Answer `y` to push. Anything else leaves the zip on this machine.

## Import on the server

Log in and, from `~/exam-note-cards`, run:

```bash
npm run import-batch-phrases -- docs-living/phrase-processing-batch/output/your-list.zip
```

A phrase zip becomes sound bites. A conversation zip becomes Thai Conversations. A line already on that deck is skipped.
