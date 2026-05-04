import {
  Component, inject, signal, computed, resource,
  viewChild, ElementRef, afterRenderEffect, untracked, DestroyRef
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { ArtStudio } from '../../services/art-studio';
import { ColorIntensitySlider } from './color-intensity-slider/color-intensity-slider';

export interface DominantColor {
  hex: string;
  rgb: [number, number, number];
  name: string;
}

@Component({
  selector: 'app-studio',
  imports: [MatProgressSpinnerModule, MatIconModule, ColorIntensitySlider],
  templateUrl: './studio.html',
  styleUrl: './studio.scss'
})
export class Studio {
  private readonly studioService = inject(ArtStudio);
  private readonly destroyRef = inject(DestroyRef);

  readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  readonly activePainting = this.studioService.activePainting;

  readonly colorExtraction = resource({
    params: () => this.activePainting(),
    loader: async ({ params: painting, abortSignal }) => {
      if (!painting?.imageUrl) return null;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      abortSignal.addEventListener('abort', () => { img.src = ''; });

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image failed to load'));
        img.src = painting.imageUrl;
      });

      const colors = extractDominantColors(img, 5);
      return { img, colors };
    }
  });

  readonly intensities = signal<number[]>([1, 1, 1, 1, 1]);

  readonly colorPairs = computed(() => {
    const result = this.colorExtraction.value();
    if (!result) return [];
    return result.colors.map((c, i) => ({
      ...c,
      intensity: this.intensities()[i] ?? 1
    }));
  });

  constructor() {
    toObservable(this.activePainting)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.intensities.set([1, 1, 1, 1, 1]);
      });

    afterRenderEffect(() => {
      const pairs = this.colorPairs();
      const canvas = untracked(() => this.canvasRef()?.nativeElement);
      const result = untracked(() => this.colorExtraction.value());

      if (!canvas || !result || pairs.length === 0) return;

      redrawCanvas(canvas, result.img, pairs);
    });
  }

  updateIntensity(index: number, value: number): void {
    this.intensities.update(arr => {
      const next = [...arr];
      next[index] = value;
      return next;
    });
  }
}

// ── Canvas ────────────────────────────────────────────────────────────────────

function redrawCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  pairs: Array<{ rgb: [number, number, number]; intensity: number }>
): void {
  const W = 600;
  const H = Math.round((img.naturalHeight / img.naturalWidth) * W);
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, W, H);

  const imageData = ctx.getImageData(0, 0, W, H);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const closestIdx = findClosest(r, g, b, pairs.map(p => p.rgb));
    const intensity = pairs[closestIdx].intensity;
    data[i]     = clamp(r * intensity);
    data[i + 1] = clamp(g * intensity);
    data[i + 2] = clamp(b * intensity);
  }

  ctx.putImageData(imageData, 0, 0);
}

function findClosest(r: number, g: number, b: number, colors: [number, number, number][]): number {
  let minDist = Infinity;
  let idx = 0;
  for (let i = 0; i < colors.length; i++) {
    const dr = r - colors[i][0];
    const dg = g - colors[i][1];
    const db = b - colors[i][2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < minDist) { minDist = dist; idx = i; }
  }
  return idx;
}

function clamp(v: number): number {
  return Math.min(255, Math.max(0, Math.round(v)));
}

// ── Color extraction ──────────────────────────────────────────────────────────

function extractDominantColors(img: HTMLImageElement, k: number): DominantColor[] {
  const offscreen = document.createElement('canvas');
  offscreen.width = 100;
  offscreen.height = 100;
  const ctx = offscreen.getContext('2d')!;
  ctx.drawImage(img, 0, 0, 100, 100);

  const data = ctx.getImageData(0, 0, 100, 100).data;
  const pixels: [number, number, number][] = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 128) continue;
    const brightness = r + g + b;
    if (brightness < 60 || brightness > 700) continue;
    pixels.push([r, g, b]);
  }

  const centroids = kMeans(pixels, k);
  return centroids.map(([r, g, b]) => ({
    hex: rgbToHex(r, g, b),
    rgb: [r, g, b] as [number, number, number],
    name: guessColorName(r, g, b)
  }));
}

function kMeans(pixels: [number, number, number][], k: number): [number, number, number][] {
  let centroids: [number, number, number][] = Array.from(
    { length: k },
    (_, i) => [...pixels[Math.floor((i / k) * pixels.length)]] as [number, number, number]
  );

  for (let iter = 0; iter < 8; iter++) {
    const clusters: [number, number, number][][] = Array.from({ length: k }, () => []);
    for (const px of pixels) {
      const idx = findClosest(px[0], px[1], px[2], centroids);
      clusters[idx].push(px);
    }
    centroids = clusters.map((cluster, i) => {
      if (cluster.length === 0) return centroids[i];
      const r = Math.round(cluster.reduce((s, p) => s + p[0], 0) / cluster.length);
      const g = Math.round(cluster.reduce((s, p) => s + p[1], 0) / cluster.length);
      const b = Math.round(cluster.reduce((s, p) => s + p[2], 0) / cluster.length);
      return [r, g, b];
    });
  }
  return centroids;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function guessColorName(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  if (lightness < 50)  return 'Dark';
  if (lightness > 200) return 'Light';
  if (r > g && r > b)  return b > g ? 'Pink / Red' : 'Red / Orange';
  if (g > r && g > b)  return r > b ? 'Yellow / Green' : 'Green';
  if (b > r && b > g)  return r > g ? 'Purple' : 'Blue';
  if (r > 150 && g > 150 && b < 100) return 'Yellow';
  return 'Neutral';
}
