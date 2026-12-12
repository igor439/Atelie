import { Component } from '@angular/core';
import {
  ModelViewerComponent,
  ModelViewerItem
} from '../../../../shared/components/model-viewer/model-viewer.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [ModelViewerComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss'
})
export class HomePageComponent {
  readonly models: ModelViewerItem[] = [
    {
      model: 'assets/models/Meshy_AI_Tangerine_Bunny_0815231440_texture.glb',
      fallback: 'assets/images/sample/rabbit-fallback.png',
      alt: 'Coelho decorativo de feltro'
    },
    {
      model: 'assets/models/Meshy_AI_Golden_Ribbon_Blooms_0815230952_texture.glb',
      fallback: 'assets/images/sample/flower-fallback.png',
      alt: 'Flores decorativas de feltro'
    }
  ];
}
