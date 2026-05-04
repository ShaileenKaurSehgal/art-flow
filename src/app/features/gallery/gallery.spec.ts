import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal, computed } from '@angular/core';
import { vi } from 'vitest';

import { Gallery } from './gallery';
import { MetMuseumService, ArtworkItem } from '../../services/met-museum';
import { ArtStudio } from '../../services/art-studio';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Creates a fake resource object that mimics Angular's ResourceRef */
function fakeResource<T>(value?: T) {
  return {
    value: signal<T | undefined>(value),
    isLoading: signal(false),
    hasValue: signal(value !== undefined),
    error: signal<unknown>(undefined),
    status: signal('idle')
  };
}

const mockArtwork: ArtworkItem = {
  id: 101,
  title: 'Water Lilies',
  artist_display: 'Claude Monet',
  date_display: '1906',
  image_id: 'abc123',
  department_title: 'Paintings',
  medium_display: 'Oil on canvas',
  dimensions: '100 x 200 cm'
};

// ── Test suite ────────────────────────────────────────────────────────────────

describe('Gallery Component', () => {
  let component: Gallery;
  let fixture: ComponentFixture<Gallery>;

  const mockMetService = {
    createSearchResource: vi.fn().mockReturnValue(fakeResource()),
    createDetailResource: vi.fn().mockReturnValue(fakeResource()),
    getImageUrl: vi.fn().mockReturnValue('https://example.com/img.jpg')
  };

  beforeEach(async () => {
    mockMetService.createSearchResource.mockReturnValue(fakeResource());
    mockMetService.createDetailResource.mockReturnValue(fakeResource());

    await TestBed.configureTestingModule({
      imports: [Gallery],
      providers: [
        provideRouter([]),
        { provide: MetMuseumService, useValue: mockMetService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Gallery);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Creation ──────────────────────────────────────────────────────────────

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ── Default signal values ─────────────────────────────────────────────────

  it('searchQuery should default to impressionism', () => {
    expect(component.searchQuery()).toBe('impressionism');
  });

  it('selectedDepartment should default to All', () => {
    expect(component.selectedDepartment()).toBe('All');
  });

  it('currentPage should default to 1', () => {
    expect(component.currentPage()).toBe(1);
  });

  it('selectedArtwork should default to null', () => {
    expect(component.selectedArtwork()).toBeNull();
  });

  // ── linkedSignal — currentPage resets ────────────────────────────────────

  it('currentPage should reset to 1 when searchQuery changes (linkedSignal)', () => {
    component.currentPage.set(5);
    expect(component.currentPage()).toBe(5);

    component.searchQuery.set('monet');

    // linkedSignal resets synchronously when its tracked signal changes
    expect(component.currentPage()).toBe(1);
  });

  it('currentPage should reset to 1 when selectedDepartment changes (linkedSignal)', () => {
    component.currentPage.set(3);
    component.selectedDepartment.set('Paintings');
    expect(component.currentPage()).toBe(1);
  });

  it('currentPage can be manually set after reset', () => {
    component.searchQuery.set('monet');
    component.currentPage.set(4);
    expect(component.currentPage()).toBe(4);
  });

  // ── computed() — derived state ────────────────────────────────────────────

  it('artworks computed should return empty array when resource has no value', () => {
    expect(component.artworks()).toEqual([]);
  });

  it('totalPages computed should return 0 when resource has no value', () => {
    expect(component.totalPages()).toBe(0);
  });

  // ── toggleFavorite() ──────────────────────────────────────────────────────

  it('toggleFavorite() should add an id to favorites', () => {
    component.toggleFavorite(101);
    expect(component.favorites().has(101)).toBe(true);
  });

  it('toggleFavorite() should remove an id that is already favorited', () => {
    component.toggleFavorite(101);
    component.toggleFavorite(101);
    expect(component.favorites().has(101)).toBe(false);
  });

  it('toggleFavorite() should not affect other favorites when removing one', () => {
    component.toggleFavorite(101);
    component.toggleFavorite(202);
    component.toggleFavorite(101); // remove 101
    expect(component.favorites().has(202)).toBe(true);
    expect(component.favorites().has(101)).toBe(false);
  });

  // ── isFavorite() ──────────────────────────────────────────────────────────

  it('isFavorite() should return true for a favorited id', () => {
    component.toggleFavorite(101);
    expect(component.isFavorite(101)).toBe(true);
  });

  it('isFavorite() should return false for an id that has not been favorited', () => {
    expect(component.isFavorite(999)).toBe(false);
  });

  // ── selectArtwork() / closeDetail() ──────────────────────────────────────

  it('selectArtwork() should set selectedArtwork', () => {
    component.selectArtwork(mockArtwork);
    expect(component.selectedArtwork()).toEqual(mockArtwork);
  });

  it('closeDetail() should reset selectedArtwork to null', () => {
    component.selectArtwork(mockArtwork);
    component.closeDetail();
    expect(component.selectedArtwork()).toBeNull();
  });

  // ── nextPage / prevPage ───────────────────────────────────────────────────

  it('prevPage() should not go below page 1', () => {
    component.currentPage.set(1);
    component.prevPage();
    expect(component.currentPage()).toBe(1);
  });

  it('nextPage() should not exceed totalPages', () => {
    // totalPages is 0 because resource has no value, so nextPage does nothing
    component.currentPage.set(1);
    component.nextPage();
    expect(component.currentPage()).toBe(1);
  });
});
