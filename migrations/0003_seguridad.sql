-- Prueba del consentimiento y freno a los abusos.
ALTER TABLE waitlist ADD COLUMN consent TEXT; -- versión del texto aceptado (CONSENT en worker/index.js)
ALTER TABLE waitlist ADD COLUMN news_at TEXT; -- cuándo se pidieron las novedades
CREATE INDEX events_code ON events (code, t);
CREATE INDEX feedback_code ON feedback (code);
