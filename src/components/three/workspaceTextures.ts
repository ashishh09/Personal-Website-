import * as THREE from 'three';

function createRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createCodeScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base editor background
  ctx.fillStyle = '#0B0D10';
  ctx.fillRect(0, 0, width, height);

  // Window chrome top bar
  ctx.fillStyle = '#10141A';
  ctx.fillRect(0, 0, width, 42);
  ctx.fillStyle = '#252B34';
  ctx.fillRect(0, 41, width, 1);

  // Traffic light dots (muted hardware tones)
  const dots = ['#3F4856', '#3F4856', '#3F4856'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(24 + i * 18, 21, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Active tab
  ctx.fillStyle = '#151A21';
  ctx.fillRect(198, 6, 198, 36);
  ctx.fillStyle = '#568BFF';
  ctx.fillRect(198, 6, 198, 2);

  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#F5F5F5';
  ctx.fillText('PortfolioApplication.java', 218, 29);

  // Inactive tab
  ctx.fillStyle = '#6B7380';
  ctx.fillText('docker-compose.yml', 420, 29);
  ctx.fillText('model.py', 606, 29);

  // Left sidebar explorer
  ctx.fillStyle = '#0E1217';
  ctx.fillRect(0, 42, 198, height - 42);
  ctx.fillStyle = '#252B34';
  ctx.fillRect(197, 42, 1, height - 42);

  ctx.font = '500 11px "Manrope", sans-serif';
  ctx.fillStyle = '#6B7380';
  ctx.fillText('WORKSPACE', 18, 72);

  const tree = [
    { name: 'src/main/java', indent: 0, active: false, dim: false },
    { name: 'PortfolioApplication.java', indent: 1, active: true, dim: false },
    { name: 'ProjectController.java', indent: 1, active: false, dim: true },
    { name: 'SkillRegistry.java', indent: 1, active: false, dim: true },
    { name: 'sql/schema.sql', indent: 0, active: false, dim: true },
    { name: 'ml/pipeline.py', indent: 0, active: false, dim: true },
    { name: 'Dockerfile', indent: 0, active: false, dim: true },
  ];

  tree.forEach((item, i) => {
    const y = 104 + i * 32;
    if (item.active) {
      ctx.fillStyle = '#182132';
      ctx.fillRect(8, y - 19, 182, 26);
      ctx.fillStyle = '#568BFF';
      ctx.fillRect(8, y - 19, 2, 26);
    }
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillStyle = item.active ? '#F5F5F5' : item.dim ? '#6E7684' : '#9CA4B0';
    ctx.fillText(item.name, 18 + item.indent * 12, y - 2);
  });

  // Main editor lines
  const lines: Array<Array<{ t: string; c: string }>> = [
    [{ t: 'package ', c: '#568BFF' }, { t: 'dev.ashish.portfolio;', c: '#C6CED8' }],
    [],
    [{ t: 'import ', c: '#568BFF' }, { t: 'java.util.List;', c: '#C6CED8' }],
    [],
    [
      { t: 'public class ', c: '#568BFF' },
      { t: 'PortfolioApplication', c: '#F5F5F5' },
      { t: ' {', c: '#9299A3' },
    ],
    [],
    [
      { t: '    private final ', c: '#568BFF' },
      { t: 'String ', c: '#8CB4FF' },
      { t: 'developer', c: '#E6EAF0' },
      { t: ' = ', c: '#9299A3' },
      { t: '"Ashish Bhoite"', c: '#98D4BB' },
      { t: ';', c: '#9299A3' },
    ],
    [
      { t: '    private final ', c: '#568BFF' },
      { t: 'String ', c: '#8CB4FF' },
      { t: 'focus', c: '#E6EAF0' },
      { t: ' = ', c: '#9299A3' },
      { t: '"Java · DevOps · ML"', c: '#98D4BB' },
      { t: ';', c: '#9299A3' },
    ],
    [],
    [
      { t: '    public ', c: '#568BFF' },
      { t: 'List<String> ', c: '#8CB4FF' },
      { t: 'selectedWorks', c: '#F5F5F5' },
      { t: '() {', c: '#9299A3' },
    ],
    [
      { t: '        return ', c: '#568BFF' },
      { t: 'List.of(', c: '#C6CED8' },
    ],
    [{ t: '            "ShopEase",', c: '#98D4BB' }],
    [{ t: '            "Helping Hands",', c: '#98D4BB' }],
    [{ t: '            "Assignment Tracker",', c: '#98D4BB' }],
    [{ t: '            "Sparkle-Clean"', c: '#98D4BB' }],
    [{ t: '        );', c: '#C6CED8' }],
    [{ t: '    }', c: '#9299A3' }],
    [{ t: '}', c: '#9299A3' }],
  ];

  const startX = 258;
  const startY = 82;
  const lineH = 22;

  // Highlight line 7
  ctx.fillStyle = 'rgba(86, 139, 255, 0.08)';
  ctx.fillRect(198, startY + 6 * lineH - 16, width - 198, lineH);

  lines.forEach((tokens, idx) => {
    const y = startY + idx * lineH;
    // Line number
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#4B5361';
    ctx.textAlign = 'right';
    ctx.fillText(String(idx + 1), 240, y);
    ctx.textAlign = 'left';

    let x = startX;
    tokens.forEach((tok) => {
      ctx.font = '400 14px "JetBrains Mono", monospace';
      ctx.fillStyle = tok.c;
      ctx.fillText(tok.t, x, y);
      x += ctx.measureText(tok.t).width;
    });
  });

  // Blinking cursor accent bar at end of line 15
  ctx.fillStyle = '#568BFF';
  ctx.fillRect(startX + 225, startY + 14 * lineH - 13, 2, 16);

  // Integrated terminal dock at bottom
  const termTop = 496;
  ctx.fillStyle = '#0D1015';
  ctx.fillRect(198, termTop, width - 198, height - termTop);
  ctx.fillStyle = '#252B34';
  ctx.fillRect(198, termTop, width - 198, 1);

  ctx.font = '500 11px "Manrope", sans-serif';
  ctx.fillStyle = '#F5F5F5';
  ctx.fillText('TERMINAL', 218, termTop + 26);
  ctx.fillStyle = '#568BFF';
  ctx.fillRect(218, termTop + 32, 54, 1.5);

  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#568BFF';
  ctx.fillText('ashish@portfolio:~$ ', 218, termTop + 62);
  ctx.fillStyle = '#F5F5F5';
  ctx.fillText('javac PortfolioApplication.java && java PortfolioApplication', 382, termTop + 62);
  ctx.fillStyle = '#9299A3';
  ctx.fillText('Ready — MGM University · Chhatrapati Sambhajinagar · 2028', 218, termTop + 88);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createKeyboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 420;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Recessed anodized deck
  ctx.fillStyle = '#0E1116';
  ctx.fillRect(0, 0, width, height);

  const padX = 28;
  const padY = 24;
  const innerW = width - padX * 2;
  const gap = 8;

  const rows = [
    { h: 36, keys: Array(14).fill(1) },
    { h: 56, keys: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.55] },
    { h: 56, keys: [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.05] },
    { h: 56, keys: [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75] },
    { h: 56, keys: [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3] },
    { h: 62, keys: [1.1, 1.1, 1.1, 1.35, 5.2, 1.35, 1.05, 1, 1, 1] },
  ];

  let y = padY;
  rows.forEach((row, rowIdx) => {
    const totalWeight = row.keys.reduce((acc, w) => acc + w, 0);
    const totalGaps = (row.keys.length - 1) * gap;
    const unitW = (innerW - totalGaps) / totalWeight;
    let x = padX;

    row.keys.forEach((w, colIdx) => {
      const kw = unitW * w;
      createRoundedRect(ctx, x, y, kw, row.h, 6);
      ctx.fillStyle = '#171C24';
      ctx.fill();

      // Subtle bevel edge highlight
      ctx.strokeStyle =
        (rowIdx === 3 && colIdx === row.keys.length - 1) ||
        (rowIdx === 0 && colIdx === 0)
          ? 'rgba(86, 139, 255, 0.5)'
          : 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Quiet backlit legend dash for realism
      if (rowIdx > 0 && rowIdx < 5 && kw < 180) {
        ctx.fillStyle = 'rgba(200, 212, 232, 0.16)';
        ctx.fillRect(x + kw * 0.5 - 5, y + row.h * 0.5 - 1, 10, 2);
      }

      x += kw + gap;
    });
    y += row.h + gap;
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createSymbolTileTexture(
  symbol: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#141921';
  ctx.fillRect(0, 0, size, size);

  createRoundedRect(ctx, 14, 14, size - 28, size - 28, 36);
  ctx.strokeStyle = 'rgba(86, 139, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#E8EEF8';
  ctx.font = '500 84px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
