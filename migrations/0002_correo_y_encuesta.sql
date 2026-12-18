-- Quien pide invitación deja su correo; la invitación se envía por correo.
ALTER TABLE waitlist ADD COLUMN tiktok TEXT;                    -- usuario de TikTok (opcional)
ALTER TABLE waitlist ADD COLUMN news INTEGER NOT NULL DEFAULT 0; -- 1 = quiere recibir también novedades
ALTER TABLE invites ADD COLUMN email TEXT;                      -- a qué correo se envió

-- Encuesta del final de la partida. El correo, si lo dejan, va a waitlist (source = 'encuesta'), nunca aquí.
CREATE TABLE feedback (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL,          -- invitación de la mesa
  rating INTEGER NOT NULL,     -- 1 a 5
  laugh TEXT,                  -- ¿cuándo os reísteis más?
  slow TEXT,                   -- nunca | principio | mitad | final
  confusing TEXT,              -- casilla o regla que no se entendió
  again TEXT NOT NULL,         -- si | quiza | no
  pay TEXT NOT NULL,           -- si | menos | no  (5,99 €)
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
