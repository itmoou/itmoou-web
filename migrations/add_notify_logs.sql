-- 문의 통지(메일·Teams) 발송 결과 기록. 관리자 목록에서 통지 성공/실패를 보기 위함(2026-12-02)
CREATE TABLE IF NOT EXISTS notify_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER,
  channel TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  status INTEGER,
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT DEFAULT (datetime('now', '+9 hours'))
);
CREATE INDEX IF NOT EXISTS idx_notify_logs_contact ON notify_logs(contact_id);
