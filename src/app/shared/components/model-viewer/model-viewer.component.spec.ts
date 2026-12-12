import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModelViewerComponent } from './model-viewer.component';

describe('ModelViewerComponent', () => {
  let component: ModelViewerComponent;
  let fixture: ComponentFixture<ModelViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModelViewerComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModelViewerComponent);
    component = fixture.componentInstance;
  });

  it('should create with the default model set', () => {
    expect(component).toBeTruthy();
    expect(component.models.length).toBe(2);
  });
});
