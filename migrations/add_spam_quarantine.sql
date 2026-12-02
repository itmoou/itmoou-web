-- 스팸 격리: 점수·사유 칸. status 값 'spam' 추가(기존 new/in_progress/resolved 와 공존)
ALTER TABLE contact_submissions ADD COLUMN spam_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE contact_submissions ADD COLUMN spam_reasons TEXT NOT NULL DEFAULT '';
