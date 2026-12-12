import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CatalogPageComponent } from './catalog-page.component';

describe('CatalogPageComponent', () => {
  let fixture: ComponentFixture<CatalogPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogPageComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
  });

  it('should list the Z-pattern dolls and keep other categories empty', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Cinderela');
    expect(text).toContain('Bela');
    expect(text).toContain('Rapunzel');
    expect(text).not.toContain('Branca de Neve');

    fixture.componentInstance.select('flores');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Em breve por aqui.');
  });
});
