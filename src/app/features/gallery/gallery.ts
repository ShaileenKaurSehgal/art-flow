import { Component, inject, signal, computed, effect, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { MetMuseumService, ArtworkItem } from '../../services/met-museum';
import { ArtStudio } from '../../services/art-studio';
import { ArtworkCard } from './artwork-card/artwork-card';

const DEPARTMENTS = ['All', 'Paintings', 'Drawings and Prints', 'Photography', 'Modern Art', 'Asian Art'];

@Component({
  selector: 'app-gallery',
  imports: [
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatProgressSpinnerModule,
    MatIconModule, DecimalPipe, ArtworkCard
  ],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss'
})
export class Gallery {
  readonly metService = inject(MetMuseumService);
  private readonly studioService = inject(ArtStudio);
  private readonly router = inject(Router);

  readonly searchQuery = signal('impressionism');
  readonly selectedDepartment = signal('All');
  readonly selectedArtwork = signal<ArtworkItem | null>(null);

  readonly currentPage = linkedSignal(() => {
    this.searchQuery();
    this.selectedDepartment();
    return 1;
  });

  private readonly searchSubject = new Subject<string>();
  readonly debouncedQuery = toSignal(
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: 'impressionism' }
  );

  readonly searchResults = this.metService.createSearchResource({
    query: this.searchQuery,
    department: this.selectedDepartment,
    page: this.currentPage
  });

  readonly selectedId = computed(() => this.selectedArtwork()?.id ?? null);
  readonly artworkDetail = this.metService.createDetailResource(this.selectedId);

  readonly totalPages = computed(() =>
    this.searchResults.value()?.pagination.total_pages ?? 0
  );

  readonly artworks = computed(() =>
    this.searchResults.value()?.data ?? []
  );

  readonly favorites = signal<Set<number>>(
    new Set(JSON.parse(localStorage.getItem('artflow-favorites') ?? '[]'))
  );

  readonly departments = DEPARTMENTS;

  constructor() {
    effect(() => {
      localStorage.setItem('artflow-favorites', JSON.stringify([...this.favorites()]));
    });

    effect(() => {
      this.searchQuery.set(this.debouncedQuery());
    });
  }

  onSearchInput(event: Event): void {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  toggleFavorite(id: number): void {
    this.favorites.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  isFavorite(id: number): boolean {
    return this.favorites().has(id);
  }

  selectArtwork(artwork: ArtworkItem): void {
    this.selectedArtwork.set(artwork);
  }

  closeDetail(): void {
    this.selectedArtwork.set(null);
  }

  sendToStudio(): void {
    const artwork = this.selectedArtwork();
    if (!artwork) return;
    this.studioService.selectPainting(
      {
        id: artwork.id,
        title: artwork.title,
        artist: artwork.artist_display,
        year: artwork.date_display,
        imageUrl: this.metService.getImageUrl(artwork.image_id),
        department: artwork.department_title
      },
      []
    );
    this.router.navigate(['/studio']);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) this.currentPage.set(this.currentPage() + 1);
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.currentPage.set(this.currentPage() - 1);
  }
}
