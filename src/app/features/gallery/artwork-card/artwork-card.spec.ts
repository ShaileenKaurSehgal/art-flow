import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ArtworkCard } from './artwork-card';
import { MetMuseumService, ArtworkItem } from '../../../services/met-museum';

const mockArtwork: ArtworkItem = {
  id: 42,
  title: 'The Great Wave',
  artist_display: 'Katsushika Hokusai',
  date_display: 'ca. 1831',
  image_id: 'wave-img-id',
  department_title: 'Asian Art',
  medium_display: 'Woodblock print',
  dimensions: '25 x 37 cm'
};

const mockMetService = {
  getImageUrl: vi.fn((imageId: string, size = 400) =>
    imageId
      ? `https://www.artic.edu/iiif/2/${imageId}/full/${size},/0/default.jpg`
      : 'https://placehold.co/400x300?text=No+Image'
  )
};

describe('ArtworkCard Component', () => {
  let component: ArtworkCard;
  let fixture: ComponentFixture<ArtworkCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArtworkCard],
      providers: [
        { provide: MetMuseumService, useValue: mockMetService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ArtworkCard);
    // set required input BEFORE first detectChanges
    fixture.componentRef.setInput('artwork', mockArtwork);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Creation ──────────────────────────────────────────────────────────────

  it('should create with a required artwork input', () => {
    expect(component).toBeTruthy();
  });

  // ── input.required() — artwork ────────────────────────────────────────────

  it('artwork input should reflect the value passed in', () => {
    expect(component.artwork()).toEqual(mockArtwork);
  });

  // ── input() — isFavorite default ──────────────────────────────────────────

  it('isFavorite should default to false', () => {
    expect(component.isFavorite()).toBe(false);
  });

  it('isFavorite should reflect true when set by parent', () => {
    fixture.componentRef.setInput('isFavorite', true);
    expect(component.isFavorite()).toBe(true);
  });

  // ── getTitle() ────────────────────────────────────────────────────────────

  it('getTitle() should return the artwork title', () => {
    expect(component.getTitle()).toBe('The Great Wave');
  });

  it('getTitle() should return Untitled when title is an empty string', () => {
    fixture.componentRef.setInput('artwork', { ...mockArtwork, title: '' });
    expect(component.getTitle()).toBe('Untitled');
  });

  // ── getImage() ────────────────────────────────────────────────────────────

  it('getImage() should call getImageUrl with the artwork image_id', () => {
    component.getImage();
    expect(mockMetService.getImageUrl).toHaveBeenCalledWith('wave-img-id', 400);
  });

  it('getImage() should return a url containing the image_id', () => {
    const url = component.getImage();
    expect(url).toContain('wave-img-id');
  });

  it('getImage() should return placeholder when image_id is empty', () => {
    fixture.componentRef.setInput('artwork', { ...mockArtwork, image_id: '' });
    const url = component.getImage();
    expect(url).toContain('placehold');
  });

  // ── Template rendering ────────────────────────────────────────────────────

  it('should render the artwork title in the template', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('The Great Wave');
  });

  it('should render the artist name in the template', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Katsushika Hokusai');
  });
});
