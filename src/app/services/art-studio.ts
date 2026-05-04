import { computed, Injectable, signal } from '@angular/core';
import { Painting } from '../shared/interfaces/painting';

@Injectable({ providedIn: 'root' })
export class ArtStudio {

  private readonly _activePainting = signal<Painting | null>(null);
  private readonly _activePalette = signal<string[]>([]);

  readonly activePainting = this._activePainting.asReadonly();
  readonly activePalette = this._activePalette.asReadonly();

  readonly hasPalette = computed(() => this._activePainting() !== null);

  selectPainting(painting: Painting, palette: string[]): void {
    this._activePainting.set(painting);
    this._activePalette.set(palette);
  }

  clearSelection(): void {
    this._activePainting.set(null);
    this._activePalette.set([]);
  }
}
