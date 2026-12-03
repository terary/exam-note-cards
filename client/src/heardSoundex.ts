import type { ThaiSoundexSyllable, ThaiWordBreakdown } from "./types";

export const HEARD_SOUNDEX_URL = "/thai/heard-soundex";

export const SOUNDEX_ENGINES = ["udom83", "lk82", "metasound"] as const;

export type SoundexEngine = (typeof SOUNDEX_ENGINES)[number];

export type HeardSyllable = {
  text?: string;
  romanization?: string;
  soundex?: Partial<Record<SoundexEngine, string | null>>;
};

export type HeardWord = {
  word: string;
  soundex?: Partial<Record<SoundexEngine, string | null>>;
  syllables?: HeardSyllable[];
};

export type HeardSoundexResponse = {
  transcript: string;
  words: HeardWord[];
  message?: string;
};

export type ComparedCode = {
  engine: SoundexEngine;
  expectedCode: string;
  heardCode: string;
  match: boolean;
};

export type ComparedSyllable = {
  expectedText: string | null;
  heardText: string | null;
  expectedReading: string | null;
  expectedTone: string | null;
  heardReading: string | null;
  codes: ComparedCode[];
  match: boolean;
};

export type ComparedWord = {
  expectedWord: string | null;
  heardWord: string | null;
  syllables: ComparedSyllable[];
  match: boolean;
};

function syllableCodes(
  expected: ThaiSoundexSyllable | undefined,
  heard: HeardSyllable | undefined,
): ComparedCode[] {
  return SOUNDEX_ENGINES.map((engine) => {
    const expectedCode = expected?.soundex?.[engine] ?? "";
    const heardCode = heard?.soundex?.[engine] ?? "";
    return {
      engine,
      expectedCode,
      heardCode,
      match: expectedCode.length > 0 && expectedCode === heardCode,
    };
  });
}

const TONE_BY_CONTOUR: Record<string, string> = {
  "˧": "mid",
  "˨˩": "low",
  "˥˩": "falling",
  "˦˥": "high",
  "˩˩˦": "rising",
};

function toneOf(ipaSyllable: string): string | null {
  const contour = ipaSyllable.trim().match(/[˩˨˧˦˥]+$/)?.[0];
  if (!contour) {
    return null;
  }
  const tone = TONE_BY_CONTOUR[contour];
  if (!tone || tone === "mid") {
    return null;
  }
  return tone;
}

function syllableReadings(word: ThaiWordBreakdown | undefined): {
  readings: string[];
  tones: Array<string | null>;
} {
  const count = word?.soundexSyllables?.length ?? 0;
  const empty = { readings: [] as string[], tones: [] as Array<string | null> };
  if (count === 0) {
    return empty;
  }
  const w2p = (word?.romanize?.w2p ?? []).filter((part) => part.length > 0);
  const ssg = (word?.romanize?.ssg ?? []).filter((part) => part.length > 0);
  const readings = w2p.length === count ? w2p : ssg.length === count ? ssg : [];
  if (readings.length === 0) {
    return empty;
  }
  const ipa = word?.ipaSyllables ?? [];
  const aligned = ipa.length === readings.length;
  return {
    readings,
    tones: readings.map((_, index) => (aligned ? toneOf(ipa[index] ?? "") : null)),
  };
}

function compareSyllables(
  expected: ThaiSoundexSyllable[] | undefined,
  heard: HeardSyllable[] | undefined,
  readings: string[],
  tones: Array<string | null>,
): ComparedSyllable[] {
  const expectedSyllables = expected ?? [];
  const heardSyllables = heard ?? [];
  const count = Math.max(expectedSyllables.length, heardSyllables.length);
  const rows: ComparedSyllable[] = [];
  for (let index = 0; index < count; index += 1) {
    const expectedSyllable = expectedSyllables[index];
    const heardSyllable = heardSyllables[index];
    const codes = syllableCodes(expectedSyllable, heardSyllable);
    const expectedReading = readings[index] || null;
    const heardReading = heardSyllable?.romanization?.trim() || null;
    rows.push({
      expectedText: expectedSyllable?.text ?? null,
      heardText: heardSyllable?.text ?? null,
      expectedReading,
      expectedTone: expectedReading ? (tones[index] ?? null) : null,
      heardReading,
      codes,
      match: codes.every((code) => code.match),
    });
  }
  return rows;
}

export function compareSoundex(
  expected: ThaiWordBreakdown[],
  heard: HeardWord[],
): ComparedWord[] {
  const count = Math.max(expected.length, heard.length);
  const rows: ComparedWord[] = [];
  for (let index = 0; index < count; index += 1) {
    const expectedWord = expected[index];
    const heardWord = heard[index];
    const { readings, tones } = syllableReadings(expectedWord);
    const syllables = compareSyllables(
      expectedWord?.soundexSyllables,
      heardWord?.syllables,
      readings,
      tones,
    );
    rows.push({
      expectedWord: expectedWord?.word ?? null,
      heardWord: heardWord?.word ?? null,
      syllables,
      match: syllables.length > 0 && syllables.every((syllable) => syllable.match),
    });
  }
  return rows;
}

export async function postHeardSoundex(blob: Blob): Promise<HeardSoundexResponse> {
  let response: Response;
  try {
    const form = new FormData();
    form.append("audio", blob, "take.webm");
    response = await fetch(HEARD_SOUNDEX_URL, { method: "POST", body: form });
  } catch {
    throw new Error("The soundex service is not running.");
  }

  const body = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
    transcript?: string;
    words?: HeardWord[];
  };
  if (!response.ok) {
    const message = Array.isArray(body.message)
      ? body.message.join(" ")
      : body.message;
    throw new Error(message || "Could not read the recording.");
  }
  return {
    transcript: body.transcript ?? "",
    words: body.words ?? [],
    message: typeof body.message === "string" ? body.message : undefined,
  };
}
