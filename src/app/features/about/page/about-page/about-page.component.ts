import { Component } from '@angular/core';
import { dollImages, orderLink } from '../../../catalog/data/catalog';

@Component({
  selector: 'app-about-page',
  standalone: true,
  templateUrl: './about-page.component.html',
  styleUrl: './about-page.component.scss'
})
export class AboutPageComponent {
  readonly dolls = dollImages;
  readonly orderHref = orderLink();
}
