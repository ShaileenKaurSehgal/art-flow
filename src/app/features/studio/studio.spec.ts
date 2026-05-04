import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { Studio } from './studio';
import { ArtStudio } from '../../services/art-studio';
import { Painting } from '../../shared/interfaces/painting';

const mockPainting: Painting = {
  id: 1,
  title: 'Starry Night',
  artist: 'Van Gogh',
  year: '1889',
  imageUrl: 'https://example.com/starry-night.jpg',
  department: 'Paintings'
};

// Mock ArtStudio service — no HTTP, pure signals
const activePainting = signal<Painting | null>(null);
const activePalette = signal<string[]>([]);

const mockArtStudio = {
  activePainting: activePainting.asReadonly(),
  activePalette: activePalette.asReadonly(),
  hasPalette: signal(false).asReadonly(),
  selectPainting: (p: Painting, palette: string[]) => {
    activePainting.set(p);
    activePalette.set(palette);
  },
  clearSelection: () => {
    activePainting.set(null);
    activePalette.set([]);
  }
};

describe('Studio Component', () => {
  let component: Studio;
  let fixture: ComponentFixture<Studio>;

  beforeEach(async () => {
    // reset mock state before each test
    activePainting.set(null);
    activePalette.set([]);

    await TestBed.configureTestingModule({
      imports: [Studio],
      providers: [
        { provide: ArtStudio, useValue: mockArtStudio }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Studio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Creation ──────────────────────────────────────────────────────────────

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ── Default signal state ──────────────────────────────────────────────────

  it('intensities should default to [1, 1, 1, 1, 1]', () => {
    expect(component.intensities()).toEqual([1, 1, 1, 1, 1]);
  });

  it('colorPairs should be empty when no color extraction has run', () => {
    expect(component.colorPairs()).toEqual([]);
  });

  it('activePainting should be null initially', () => {
    expect(component.activePainting()).toBeNull();
  });

  // ── updateIntensity() — uses signal.update() ──────────────────────────────

  it('updateIntensity() should update the value at the given index', () => {
    component.updateIntensity(0, 2.5);
    expect(component.intensities()[0]).toBe(2.5);
  });

  it('updateIntensity() should not affect other indices', () => {
    component.updateIntensity(2, 1.8);
    expect(component.intensities()[0]).toBe(1);
    expect(component.intensities()[1]).toBe(1);
    expect(component.intensities()[2]).toBe(1.8);
    expect(component.intensities()[3]).toBe(1);
    expect(component.intensities()[4]).toBe(1);
  });

  it('updateIntensity() can update multiple indices independently', () => {
    component.updateIntensity(0, 0.5);
    component.updateIntensity(3, 2.0);
    expect(component.intensities()[0]).toBe(0.5);
    expect(component.intensities()[3]).toBe(2.0);
    // others untouched
    expect(component.intensities()[1]).toBe(1);
    expect(component.intensities()[2]).toBe(1);
    expect(component.intensities()[4]).toBe(1);
  });

  it('updateIntensity() should preserve array length', () => {
    component.updateIntensity(1, 3);
    expect(component.intensities().length).toBe(5);
  });

  // ── toObservable + takeUntilDestroyed — intensities reset on painting change

  it('intensities should reset to [1,1,1,1,1] when activePainting changes', () => {
    component.updateIntensity(0, 2.5);
    component.updateIntensity(2, 0.3);
    expect(component.intensities()).not.toEqual([1, 1, 1, 1, 1]);

    // simulate selecting a new painting (triggers toObservable subscription)
    activePainting.set(mockPainting);
    TestBed.flushEffects();

    expect(component.intensities()).toEqual([1, 1, 1, 1, 1]);
  });

  // ── Empty state in template ───────────────────────────────────────────────

  it('should show empty state when no painting is selected', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('No painting selected');
  });

  it('should not show studio layout when no painting is selected', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.studio-layout')).toBeNull();
  });
});
