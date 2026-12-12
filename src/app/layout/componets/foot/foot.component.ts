import { Component } from '@angular/core';
import { INSTAGRAM_URL, orderLink } from '../../../features/catalog/data/catalog';

@Component({
  selector: 'app-foot',
  standalone: true,
  imports: [],
  templateUrl: './foot.component.html',
  styleUrl: './foot.component.scss'
})
export class FootComponent {
  readonly whatsappHref = orderLink();
  readonly instagramHref = INSTAGRAM_URL;
}
