import { Component } from '@angular/core';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { FootComponent } from '../foot/foot.component';
import { HomePageComponent } from '../../../features/home/page/home-page/home-page.component';
import { AboutPageComponent } from '../../../features/about/page/about-page/about-page.component';
import { CatalogPageComponent } from '../../../features/catalog/page/catalog-page/catalog-page.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    NavBarComponent,
    FootComponent,
    HomePageComponent,
    AboutPageComponent,
    CatalogPageComponent
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {}
