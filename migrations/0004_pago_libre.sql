-- La encuesta ya no pregunta por un precio: cada mesa dice cuánto pagaría por la versión futura.
-- amount_cents = céntimos de euro; NULL con pay = 'nose' si no lo saben. Las respuestas antiguas
-- (pay = si | menos | no, sobre 5,99 €) se quedan como estaban.
ALTER TABLE feedback ADD COLUMN amount_cents INTEGER;
