import { TestBed } from '@angular/core/testing';
import { ArtStudio } from './art-studio';
import { Painting } from '../shared/interfaces/painting';

const mockPainting: Painting = {
  id: 1,
  title: 'Starry Night',
  artist: 'Van Gogh',
  year: '1889',
  imageUrl: 'https://example.com/starry-night.jpg',
  department: 'Paintings'
};

describe('ArtStudio Service', () => {
  let service: ArtStudio;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArtStudio);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── Initial state ────────────────────────────────────────────────────────

  it('activePainting should be null initially', () => {
    expect(service.activePainting()).toBeNull();
  });

  it('activePalette should be an empty array initially', () => {
    expect(service.activePalette()).toEqual([]);
  });

  it('hasPalette should be false when no painting is selected', () => {
    expect(service.hasPalette()).toBe(false);
  });

  // ── selectPainting() ─────────────────────────────────────────────────────

  it('selectPainting() should update activePainting', () => {
    service.selectPainting(mockPainting, []);
    expect(service.activePainting()).toEqual(mockPainting);
  });

  it('selectPainting() should update activePalette with provided colors', () => {
    const palette = ['#ff0000', '#00ff00', '#0000ff'];
    service.selectPainting(mockPainting, palette);
    expect(service.activePalette()).toEqual(palette);
  });

  it('hasPalette should be true after selectPainting() is called', () => {
    service.selectPainting(mockPainting, []);
    expect(service.hasPalette()).toBe(true);
  });

  it('hasPalette should reflect activePainting not palette length', () => {
    // even with an empty palette array, hasPalette is true if painting is set
    service.selectPainting(mockPainting, []);
    expect(service.hasPalette()).toBe(true);
  });

  // ── clearSelection() ──────────────────────────────────────────────────────

  it('clearSelection() should reset activePainting to null', () => {
    service.selectPainting(mockPainting, ['#ff0000']);
    service.clearSelection();
    expect(service.activePainting()).toBeNull();
  });

  it('clearSelection() should reset activePalette to empty array', () => {
    service.selectPainting(mockPainting, ['#ff0000']);
    service.clearSelection();
    expect(service.activePalette()).toEqual([]);
  });

  it('hasPalette should be false after clearSelection()', () => {
    service.selectPainting(mockPainting, ['#ff0000']);
    service.clearSelection();
    expect(service.hasPalette()).toBe(false);
  });

  // ── asReadonly() — exposed signals cannot be written ──────────────────────

  it('activePainting should not have a set() method (is readonly)', () => {
    expect((service.activePainting as any).set).toBeUndefined();
  });

  it('activePalette should not have a set() method (is readonly)', () => {
    expect((service.activePalette as any).set).toBeUndefined();
  });

  // ── Multiple operations ───────────────────────────────────────────────────

  it('selectPainting() can be called multiple times to update the painting', () => {
    const second: Painting = { ...mockPainting, id: 2, title: 'Irises' };
    service.selectPainting(mockPainting, []);
    service.selectPainting(second, ['#purple']);
    expect(service.activePainting()?.title).toBe('Irises');
  });
});
