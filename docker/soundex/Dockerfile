# syntax=docker/dockerfile:1
# Build with the PoC tree as an extra context:
#   docker buildx build -f docker/soundex/Dockerfile \
#     --build-context pocs=../gabby-soundex-comparator/PoCs .
FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    python3-dev \
    build-essential \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app/server
COPY --from=pocs server/package.json server/package-lock.json ./
RUN npm ci
COPY --from=pocs server/nest-cli.json server/tsconfig.json server/tsconfig.build.json ./
COPY --from=pocs server/src ./src
RUN npm run build && npm prune --omit=dev

WORKDIR /app/thai-phoneme-parser
COPY --from=pocs thai-phoneme-parser/requirements.txt thai-phoneme-parser/parse.py thai-phoneme-parser/soundex_worker.py ./
RUN python3 -m venv .venv \
  && .venv/bin/pip install --upgrade pip \
  && .venv/bin/pip install -r requirements.txt \
  && .venv/bin/pip install --no-deps tltk \
  && .venv/bin/python -c "from pythainlp.tokenize import word_tokenize; from pythainlp.soundex import soundex; word_tokenize('สวัสดี', engine='newmm'); soundex('สวัสดี', engine='udom83')"

# First phrase analysis downloads PyThaiNLP corpora and prints "Corpus: …" on
# stdout, which is not JSON. Run it here, then require a second run to be JSON.
RUN .venv/bin/python parse.py --json --phrase "สวัสดีครับ ที่ไหนห้องน้ำ" > /tmp/parser-warmup-1.txt
RUN .venv/bin/python parse.py --json --phrase "สวัสดีครับ ที่ไหนห้องน้ำ" > /tmp/parser-warmup.json \
  && .venv/bin/python -c "import json; data=json.load(open('/tmp/parser-warmup.json')); assert data['words']; print('parser warmup ok')"

WORKDIR /app/server
RUN mkdir -p public
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main.js"]
