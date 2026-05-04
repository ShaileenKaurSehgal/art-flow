import { Component, model, input } from '@angular/core';
import { MatSliderModule } from '@angular/material/slider';

@Component({
  selector: 'app-color-intensity-slider',
  imports: [MatSliderModule],
  templateUrl: './color-intensity-slider.html',
  styleUrl: './color-intensity-slider.scss'
})
export class ColorIntensitySlider {
  readonly color = input.required<string>();
  readonly label = input<string>('Color');
  readonly intensity = model<number>(1);
}
