// Ouverture de Luna'FM : le lien apparaît tout seul le 20 décembre 2026 à 15 h (compte à rebours), l'antenne ouvre à 20 h (heure de Paris)
const ANNONCE = Date.parse('2026-12-20T15:00:00+01:00'), OUVERTURE = Date.parse('2026-12-20T20:00:00+01:00')
export const LUNAFM_URL = 'https://fm.lunaverse.fr'
export const lunafm = (t = Date.now()) => t < ANNONCE
  ? { visible: false, titre: 'Bientôt de retour' }
  : t < OUVERTURE
    ? { visible: true, titre: 'Ouverture ce soir à 20 h', bouton: 'Voir le compte à rebours', detail: 'La webradio ouvre ce soir à 20 h' }
    : { visible: true, titre: 'En direct', bouton: 'Écouter Luna’FM', detail: 'La webradio, en direct' }
