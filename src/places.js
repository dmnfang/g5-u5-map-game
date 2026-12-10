// Every image in /images becomes a place. Name the file after the place:
// "police-station.png" -> "police station". PNG, WebP and JPG all work.
const files = import.meta.glob('/images/*.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });

const seen = new Set();
export const PLACES = Object.entries(files)
  .map(([path, url]) => {
    const id = path.split('/').pop().replace(/\.[^.]+$/, '');
    return { id, url, label: id.replace(/[-_]+/g, ' ') };
  })
  .filter(p => (seen.has(p.id) ? false : seen.add(p.id)))
  .sort((a, b) => a.label.localeCompare(b.label));
