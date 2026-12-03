#!/bin/sh
# Load the bundled mongodump into the production MongoDB service.
set -eu
cd "$(dirname "$0")"
docker compose up -d --wait mongodb
docker compose cp mongo-dump mongodb:/tmp/mongo-dump
docker compose exec -T mongodb mongorestore --drop --nsInclude='exam_note_cards.*' /tmp/mongo-dump
docker compose exec -T mongodb mongosh --quiet exam_note_cards --eval 'db.getCollectionNames().map(c => c + " " + db.getCollection(c).countDocuments()).join("\n")'
