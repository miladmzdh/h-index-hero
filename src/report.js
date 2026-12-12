// Fixed fields only. Never copy player strings or IDs into a shareable summary.
// Keep the line format in sync with the standalone reader in stats.html.
export function reportText(player, vote = '') {
  const count = Array.isArray(player.papers) ? Math.min(player.papers.length, 4) : 0
  const answer = ['yes', 'maybe', 'no'].includes(vote) ? vote : 'skipped'
  return [
    'H-Index Hero',
    'Papers ' + count + '/4',
    'Defended ' + (player.doctor ? 'yes' : 'no'),
    'Ending ' + (player.ending ? 'yes' : 'no'),
    'Play again ' + answer,
  ].join(' · ')
}
