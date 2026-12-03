// Regenerates public/og.png (1200 × 630): the logo centred on white.
// Run `npm run og` if the logo file ever changes.
import sharp from 'sharp';
const logo = await sharp('src/assets/brand/pib-logo.png').resize({ height: 400 }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#ffffff' } })
  .composite([{ input: logo, gravity: 'centre' }])
  .png()
  .toFile('public/og.png');
