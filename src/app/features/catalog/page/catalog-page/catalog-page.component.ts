import { Component } from '@angular/core';
import {
  categories,
  categoryLabel,
  orderLink,
  pieces,
  type Category,
  type Piece
} from '../../data/catalog';

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  templateUrl: './catalog-page.component.html',
  styleUrl: './catalog-page.component.scss'
})
export class CatalogPageComponent {
  readonly categories = categories;
  readonly categoryLabel = categoryLabel;
  readonly pieces = pieces;
  readonly orderLink = orderLink;

  category: Category = 'bonecos';

  get visible(): Piece[] {
    return this.category === 'bonecos' ? this.pieces : [];
  }

  select(category: Category): void {
    this.category = category;
  }
}
