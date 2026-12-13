// Docs-only: grayscale placeholder "photos" as inline SVG data URIs, so stories need no
// network images and never copy the site's photos. Each seed composes a different frame.

export function placeholderImage(seed = 1, width = 1200, height = 800, label?: string): string {
  const shade = (n: number) => {
    const v = Math.round(18 + ((n * 47 + seed * 31) % 90));
    return `rgb(${v},${v},${v})`;
  };
  const blocks = Array.from({ length: 5 }, (_, i) => {
    const x = ((seed * 173 + i * 251) % 70) / 100;
    const y = ((seed * 97 + i * 131) % 60) / 100;
    const w = 0.2 + ((seed + i) % 4) * 0.12;
    const h = 0.25 + ((seed * 3 + i) % 3) * 0.15;
    return `<rect x="${x * width}" y="${y * height}" width="${w * width}" height="${h * height}" fill="${shade(i + 1)}"/>`;
  }).join('');
  const text = label
    ? `<text x="${width / 2}" y="${height / 2}" fill="rgb(150,150,150)" font-family="Arial" font-size="${Math.round(height / 16)}" text-anchor="middle" dominant-baseline="middle">${label}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${shade(0)}"/>${blocks}${text}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
