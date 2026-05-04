import { Component, input, output, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ArtworkItem, MetMuseumService } from '../../../services/met-museum';

@Component({
  selector: 'app-artwork-card',
  imports: [MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './artwork-card.html',
  styleUrl: './artwork-card.scss'
})
export class ArtworkCard {
  private readonly metService = inject(MetMuseumService);

  // input.required() — artwork data must be provided, no default
  readonly artwork = input.required<ArtworkItem>();

  // input() — optional, has default
  readonly isFavorite = input<boolean>(false);

  readonly openDetail = output<ArtworkItem>();
  readonly toggleFav = output<number>();

  getImage(): string {
    return this.metService.getImageUrl(this.artwork().image_id, 400);
  }

  getTitle(): string {
    return this.artwork().title || 'Untitled';
  }
} 