import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MetMuseumService } from './met-museum';

describe('MetMuseumService', () => {
  let service: MetMuseumService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(MetMuseumService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── getImageUrl() ─────────────────────────────────────────────────────────

  it('getImageUrl() should return a valid IIIF url containing the imageId', () => {
    const url = service.getImageUrl('abc123');
    expect(url).toContain('abc123');
    expect(url).toContain('artic.edu');
  });

  it('getImageUrl() should include the default size 400 in the url', () => {
    const url = service.getImageUrl('abc123');
    expect(url).toContain('400');
  });

  it('getImageUrl() should use a custom size when provided', () => {
    const url = service.getImageUrl('abc123', 800);
    expect(url).toContain('800');
    expect(url).not.toContain('/400,/');
  });

  it('getImageUrl() should return a fallback placeholder when imageId is empty', () => {
    const url = service.getImageUrl('');
    expect(url).toContain('placehold');
  });

  it('getImageUrl() fallback should not contain artic.edu', () => {
    const url = service.getImageUrl('');
    expect(url).not.toContain('artic.edu');
  });

  it('getImageUrl() should produce different urls for different imageIds', () => {
    const url1 = service.getImageUrl('id-one');
    const url2 = service.getImageUrl('id-two');
    expect(url1).not.toBe(url2);
  });
});
