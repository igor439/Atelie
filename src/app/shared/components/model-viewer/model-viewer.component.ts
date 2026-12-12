import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  Input,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface ModelViewerItem {
  model: string;
  fallback: string;
  alt: string;
}

const DEFAULT_MODELS: ModelViewerItem[] = [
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

@Component({
  selector: 'app-model-viewer',
  standalone: true,
  templateUrl: './model-viewer.component.html',
  styleUrl: './model-viewer.component.scss'
})
export class ModelViewerComponent implements AfterViewInit, OnDestroy {
  @Input() models: ModelViewerItem[] = DEFAULT_MODELS;

  @ViewChild('container', { static: true })
  private container!: ElementRef<HTMLDivElement>;

  currentModel: ModelViewerItem = DEFAULT_MODELS[0];
  fallbackVisible = true;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private renderer?: THREE.WebGLRenderer;
  private controls?: OrbitControls;
  private activeObject?: THREE.Object3D;
  private animationFrameId?: number;
  private rotationTimer?: ReturnType<typeof setInterval>;
  private modelIndex = 0;
  private reducedMotion = false;
  private mediaQuery?: MediaQueryList;
  private destroyed = false;
  private baseModelY = 0;
  private transition?: {
    from?: THREE.Object3D;
    to: THREE.Object3D;
    startedAt: number;
    fromX: number;
    toX: number;
  };
  private loader?: GLTFLoader;
  // Pristine, never-scene-attached templates keyed by url; clones are shared-geometry/material and cheap to reuse.
  private readonly modelCache = new Map<string, THREE.Object3D>();
  private intersectionObserver?: IntersectionObserver;
  private isVisible = true;
  private isRunning = false;

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId) || !this.models.length) {
      return;
    }

    this.currentModel = this.models[0];

    this.mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.mediaQuery.matches;
    this.mediaQuery.addEventListener('change', this.onMotionPreferenceChange);

    if (!this.hasValidContainer() || !this.isWebGLAvailable()) {
      return;
    }

    this.initScene();
    this.loadCurrentModel();
    this.setupVisibilityHandling();
    this.startLoop();

    if (!this.reducedMotion && this.models.length > 1) {
      this.rotationTimer = setInterval(() => {
        if (this.isVisible) {
          this.showNextModel();
        }
      }, 6000);
    }
  }

  private setupVisibilityHandling(): void {
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries.some((entry) => entry.isIntersecting) && !document.hidden;
      },
      { threshold: 0 }
    );
    this.intersectionObserver.observe(this.container.nativeElement);
  }

  private onVisibilityChange = (): void => {
    this.isVisible = !document.hidden;
  };

  // The loop keeps ticking once started; visibility only gates the actual render work in animate().
  private startLoop(): void {
    if (this.isRunning || this.destroyed) {
      return;
    }
    this.isRunning = true;
    this.animate();
  }

  private stopLoop(): void {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = undefined;
    }
  }

  private initScene(): void {
    const element = this.container.nativeElement;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, element.clientWidth / element.clientHeight, 0.1, 1000);
    this.camera.position.set(0, 0.4, 4.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(element.clientWidth, element.clientHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minAzimuthAngle = -Math.PI / 7;
    this.controls.maxAzimuthAngle = Math.PI / 7;
    this.controls.minPolarAngle = Math.PI / 2 - Math.PI / 14;
    this.controls.maxPolarAngle = Math.PI / 2 + Math.PI / 14;

    this.scene.add(new THREE.HemisphereLight(0xfff8fb, 0x8c6972, 2.4));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3);
    keyLight.position.set(3, 5, 4);
    this.scene.add(keyLight);

    window.addEventListener('resize', this.onResize);
  }

  private loadCurrentModel(): void {
    const item = this.currentModel;
    if (!item || !this.scene) {
      return;
    }

    this.fallbackVisible = !this.activeObject;

    const cachedTemplate = this.modelCache.get(item.model);
    if (cachedTemplate) {
      this.onModelLoaded(cachedTemplate.clone(true), item);
      return;
    }

    this.loader ??= new GLTFLoader();
    this.loader.load(
      item.model,
      (gltf: GLTF) => {
        this.modelCache.set(item.model, gltf.scene);
        this.onModelLoaded(gltf.scene.clone(true), item);
      },
      undefined,
      (error: any) => console.error(`Erro ao carregar o modelo ${item.model}:`, error)
    );
  }

  private onModelLoaded(object: THREE.Object3D, item: ModelViewerItem): void {
    if (this.destroyed || !this.scene || this.currentModel !== item) {
      this.removeFromScene(object);
      return;
    }

    // Finish any in-flight transition immediately so its "from" object isn't orphaned/leaked.
    if (this.transition) {
      if (this.transition.from) {
        this.removeFromScene(this.transition.from);
      }
      this.transition = undefined;
    }

    const previousObject = this.activeObject;
    this.prepareModel(object);
    this.baseModelY = object.position.y;

    if (this.reducedMotion || !previousObject) {
      if (previousObject) {
        this.removeFromScene(previousObject);
      }
      this.activeObject = object;
      this.scene.add(this.activeObject);
    } else {
      const targetX = object.position.x;
      object.position.x = targetX + 2.4;
      this.scene.add(object);
      this.transition = {
        from: previousObject,
        to: object,
        startedAt: performance.now(),
        fromX: previousObject.position.x,
        toX: targetX
      };
      this.activeObject = object;
    }

    this.fallbackVisible = false;
  }

  private prepareModel(model: THREE.Object3D): void {
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.2 / largestDimension;

    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  }

  private showNextModel(): void {
    if (this.models.length < 2) {
      return;
    }

    this.modelIndex = (this.modelIndex + 1) % this.models.length;
    this.currentModel = this.models[this.modelIndex];
    this.loadCurrentModel();
  }

  private animate = (): void => {
    if (this.destroyed || !this.isRunning || !this.renderer || !this.scene || !this.camera) {
      return;
    }

    this.animationFrameId = requestAnimationFrame(this.animate);

    if (!this.isVisible) {
      return;
    }

    if (this.controls) {
      this.controls.update();
    }

    if (this.activeObject && !this.reducedMotion) {
      this.activeObject.position.y = this.baseModelY + Math.sin(performance.now() * 0.0015) * 0.025;
    }

    this.updateTransition(performance.now());

    this.renderer.render(this.scene, this.camera);
  };

  private updateTransition(now: number): void {
    if (!this.transition || !this.scene) {
      return;
    }

    const progress = Math.min((now - this.transition.startedAt) / 700, 1);
    const easedProgress = progress * progress * (3 - 2 * progress);
    this.transition.to.position.x =
      this.transition.toX + (1 - easedProgress) * 2.4;
    if (this.transition.from) {
      this.transition.from.position.x =
        this.transition.fromX - easedProgress * 2.4;
    }

    if (progress === 1) {
      if (this.transition.from) {
        this.removeFromScene(this.transition.from);
      }
      this.transition.to.position.x = this.transition.toX;
      this.transition = undefined;
    }
  }

  private onResize = (): void => {
    const element = this.container.nativeElement;
    if (!this.camera || !this.renderer || !element.clientWidth || !element.clientHeight) {
      return;
    }

    this.camera.aspect = element.clientWidth / element.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(element.clientWidth, element.clientHeight);
  };

  private onMotionPreferenceChange = (event: MediaQueryListEvent): void => {
    this.reducedMotion = event.matches;
    if (this.reducedMotion && this.rotationTimer) {
      clearInterval(this.rotationTimer);
      this.rotationTimer = undefined;
    }
  };

  private hasValidContainer(): boolean {
    const element = this.container.nativeElement;
    return element.clientWidth > 0 && element.clientHeight > 0;
  }

  private isWebGLAvailable(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    } catch {
      return false;
    }
  }

  // Removes a displayed clone from the scene without disposing shared geometry/material owned by the cached template.
  private removeFromScene(object: THREE.Object3D): void {
    this.scene?.remove(object);
  }

  private disposeObject(object: THREE.Object3D): void {
    object.traverse((child: any) => {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.filter(Boolean).forEach((material: any) => {
        Object.values(material).forEach((value: any) => {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        });
        material.dispose();
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopLoop();
    if (this.rotationTimer) {
      clearInterval(this.rotationTimer);
    }
    this.mediaQuery?.removeEventListener('change', this.onMotionPreferenceChange);
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onResize);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
    this.intersectionObserver?.disconnect();
    this.controls?.dispose();

    // Displayed clones only need scene removal; underlying geometry/material live on the cached templates below.
    if (this.transition?.from) {
      this.removeFromScene(this.transition.from);
    }
    if (this.transition?.to !== this.activeObject && this.transition?.to) {
      this.removeFromScene(this.transition.to);
    }
    if (this.activeObject) {
      this.removeFromScene(this.activeObject);
    }

    // Cached templates own the real GPU buffers; dispose them once, here.
    this.modelCache.forEach((template) => this.disposeObject(template));
    this.modelCache.clear();

    this.renderer?.dispose();
  }
}
