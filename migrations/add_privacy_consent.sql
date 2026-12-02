-- 문의 폼 개인정보 수집·이용 동의 시각(대표 결정 2026-12-02-4)
ALTER TABLE contact_submissions ADD COLUMN privacy_agreed_at TEXT NOT NULL DEFAULT '';
