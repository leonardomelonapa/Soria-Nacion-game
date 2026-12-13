-- Lista de espera para la apertura pública.
CREATE TABLE waitlist (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  size INTEGER,                -- ¿cuántos soléis ser?
  source TEXT,                 -- de dónde viene (tiktok, instagram, juego…)
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Invitaciones a la beta privada. Una invitación = una mesa; puede abrirse en varios móviles.
CREATE TABLE invites (
  code TEXT PRIMARY KEY,
  label TEXT,                  -- a quién se la diste (p. ej. @usuario de TikTok)
  max_uses INTEGER NOT NULL DEFAULT 5,
  uses INTEGER NOT NULL DEFAULT 0,
  revoked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_used_at TEXT
);

-- Eventos anónimos de juego (sin nombres de jugadores).
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  t TEXT NOT NULL,             -- start | end
  code TEXT,                   -- invitación de la mesa
  data TEXT,                   -- JSON pequeño
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX events_t ON events (t, created_at);
