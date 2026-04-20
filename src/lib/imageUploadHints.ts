/** Repères affichés à l’admin pour garder des visuels homogènes (cohérent avec le backend `purpose`). */

export const IMAGE_HINTS: Record<string, { title: string; bullets: string[] }> = {
  product: {
    title: 'Articles — repères photo',
    bullets: [
      'Format carré ou proche du carré : idéal 1080 × 1080 px (minimum 80 px de côté côté serveur).',
      'JPEG ou PNG, poids max 5 Mo.',
      'Évitez les bandeaux très panoramiques pour la grille produit.',
    ],
  },
  category: {
    title: 'Rayons — repères visuel',
    bullets: [
      'Bannière horizontale lisible : par ex. 1200 × 400 px ou ratio 16:9.',
      'Texte ou logo centré : le recadrage mobile peut couper les bords.',
    ],
  },
  brand: {
    title: 'Marques — logo',
    bullets: [
      'Carré ~400 × 400 px ou logo centré sur fond transparent (PNG).',
      'Évitez les fichiers trop petits pour un rendu net sur écran Retina.',
    ],
  },
}
