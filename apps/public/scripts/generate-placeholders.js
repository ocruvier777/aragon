const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'public', 'images');

function createSvgPlaceholder(width, height, label, bgColor = '#0A2342', textColor = '#8C9398') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="none" stroke="${textColor}" stroke-width="1" stroke-dasharray="8,4" opacity="0.3"/>
  <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="${textColor}" font-family="sans-serif" font-size="${Math.min(width, height) * 0.06}" font-weight="600" opacity="0.7">${label}</text>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="${textColor}" font-family="sans-serif" font-size="${Math.min(width, height) * 0.035}" opacity="0.4">${width}×${height}</text>
</svg>`;
}

function createLogoSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="90" viewBox="0 0 360 90">
  <rect width="360" height="90" fill="none"/>
  <text x="180" y="40" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="sans-serif" font-size="28" font-weight="700" letter-spacing="3">ARAGÓN</text>
  <text x="180" y="68" dominant-baseline="middle" text-anchor="middle" fill="#0A7E42" font-family="sans-serif" font-size="14" font-weight="600" letter-spacing="6">LOGISTICS</text>
  <line x1="80" y1="48" x2="280" y2="48" stroke="#0A7E42" stroke-width="1" opacity="0.5"/>
</svg>`;
}

const placeholders = [
  { name: 'hero-highway.jpg', w: 1920, h: 1080, label: 'Hero — NP300 en Autopista', bg: '#1a2a3a' },
  { name: 'delivery-warehouse.jpg', w: 1920, h: 1080, label: 'Entrega en Zona Industrial', bg: '#2a3040' },
  { name: 'route-cdmx.jpg', w: 1920, h: 1080, label: 'Ruta Urbana CDMX', bg: '#1a2535' },
  { name: 'route-highway.jpg', w: 1920, h: 1080, label: 'Autopista Nacional', bg: '#1e2d3d' },
  { name: 'fleet-parked.jpg', w: 1920, h: 1080, label: 'Flota Estacionada', bg: '#252f38' },
  { name: 'cargo-interior.jpg', w: 800, h: 600, label: 'Interior Caja Seca', bg: '#2d3134' },
  { name: 'driver-portrait.jpg', w: 800, h: 600, label: 'Conductor Profesional', bg: '#1a2535' },
  { name: 'gps-tracking.jpg', w: 800, h: 600, label: 'Rastreo GPS', bg: '#0A2342' },
  { name: 'handshake-delivery.jpg', w: 800, h: 600, label: 'Entrega Exitosa', bg: '#1e2d3d' },
  { name: 'night-departure.jpg', w: 1920, h: 1080, label: 'Salida Nocturna', bg: '#0d1520' },
];

if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

for (const p of placeholders) {
  const svgName = p.name.replace(/\.jpg$/, '.svg');
  const svg = createSvgPlaceholder(p.w, p.h, p.label, p.bg);
  fs.writeFileSync(path.join(imagesDir, svgName), svg);
  console.log(`Created ${svgName}`);
}

fs.writeFileSync(path.join(imagesDir, 'logo-white.svg'), createLogoSvg());
console.log('Created logo-white.svg');
console.log('Done! Replace .svg with real .jpg/.png files later.');
