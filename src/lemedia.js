// Réouverture de LEmedia : le lien apparaît tout seul le 19 décembre 2026 à 15 h, pour la séance de 21 h (heure de Paris)
const ANNONCE = Date.parse('2026-12-19T15:00:00+01:00'), SEANCE = Date.parse('2026-12-19T21:00:00+01:00')
export const LEMEDIA_URL = 'https://tv.lunaverse.fr'
export const lemedia = () => ({ ouvert: Date.now() >= ANNONCE, titre: Date.now() < ANNONCE ? 'Bientôt de retour' : Date.now() < SEANCE ? 'Réouverture ce soir à 21 h' : 'La webtélé est ouverte' })
