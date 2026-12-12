import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, ElementRef, NgZone, OnDestroy, PLATFORM_ID, ViewChild, inject } from '@angular/core';

const sections = ['home', 'sobre', 'catalogo'] as const;
type SectionId = (typeof sections)[number];

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.scss'
})
export class NavBarComponent implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly zone = inject(NgZone);

  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;

  menuOpen = false;
  active: SectionId = 'home';

  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => this.watchSections());
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  activate(section: SectionId): void {
    this.active = section;
    if (!this.menuOpen) {
      return;
    }

    this.menuOpen = false;
    if (isPlatformBrowser(this.platformId)) {
      queueMicrotask(() => document.getElementById(section)?.focus());
    }
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    if (!this.menuOpen) {
      return;
    }

    this.menuOpen = false;
    this.menuButton?.nativeElement.focus();
  }

  private watchSections(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const nodes = sections
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);

    this.observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      const id = visible[0]?.target.id;
      if (id === 'home' || id === 'sobre' || id === 'catalogo') {
        this.zone.run(() => {
          this.active = id;
        });
      }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    nodes.forEach((node) => this.observer?.observe(node));
  }
}
