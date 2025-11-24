import { AfterViewInit, Component, DestroyRef, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { fromEvent } from 'rxjs';
import { map } from 'rxjs/operators';
import { Annotation, Document } from '../../models/document.model';
import { DocumentService } from '../../services/document.service';
import { DocumentToolbarComponent } from '../document-toolbar/document-toolbar.component';
import { AnnotationInputPanelComponent } from '../annotation-input-panel/annotation-input-panel.component';
import { PageViewerComponent } from '../page-viewer/page-viewer.component';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, DocumentToolbarComponent, AnnotationInputPanelComponent, PageViewerComponent],
  templateUrl: './document-viewer.component.html',
  styleUrls: ['./document-viewer.component.scss']
})
export class DocumentViewerComponent implements OnInit, AfterViewInit {
  @ViewChild('documentContainer', { static: false }) documentContainer!: ElementRef;

  private isDragging: boolean = false;
  private dragOffset = { x: 0, y: 0 };
  document: Document | null = null;
  annotations: Annotation[] = [];
  zoomLevel: number = 1;
  isAddingAnnotation: boolean = false;
  newAnnotationText: string = '';
  selectedAnnotation: Annotation | null = null;
  isScrolled: boolean = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly documentService: DocumentService,
    private readonly destroyRef: DestroyRef
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDocument(id);
    }
  }

  ngAfterViewInit(): void {
    // Отслеживание скролла для добавления тени к панели
    if (this.documentContainer?.nativeElement) {
      fromEvent(this.documentContainer.nativeElement, 'scroll')
        .pipe(
          map(() => this.documentContainer.nativeElement.scrollTop > 0),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe((scrolled) => {
          this.isScrolled = scrolled;
        });
    }
  }

  private loadDocument(id: string): void {
    this.documentService.getDocument(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (doc) => {
          this.document = doc;
        },
        error: (error) => {
          console.error('Error loading document:', error);
        }
      });
  }

  onZoomIn(): void {
    this.zoomLevel = Math.min(this.zoomLevel + 0.25, 3);
  }

  onZoomOut(): void {
    this.zoomLevel = Math.max(this.zoomLevel - 0.25, 0.5);
  }

  onStartAddingAnnotation(): void {
    this.isAddingAnnotation = true;
    this.newAnnotationText = '';
  }

  onCancelAddingAnnotation(): void {
    this.isAddingAnnotation = false;
    this.newAnnotationText = '';
  }

  onAnnotationTextChange(text: string): void {
    this.newAnnotationText = text;
  }

  onPageClick(data: { event: MouseEvent; pageNumber: number }): void {
    if (!this.isAddingAnnotation || !this.documentContainer) {
      return;
    }

    const pageElement = (data.event.currentTarget as HTMLElement).querySelector('.page-image') as HTMLElement;
    if (!pageElement) {
      return;
    }

    const pageRect = pageElement.getBoundingClientRect();

    // Вычисляем координаты относительно страницы
    const x = (data.event.clientX - pageRect.left) / this.zoomLevel;
    const y = (data.event.clientY - pageRect.top) / this.zoomLevel;

    if (this.newAnnotationText.trim()) {
      const annotation: Annotation = {
        id: Date.now().toString(),
        text: this.newAnnotationText,
        x: x,
        y: y,
        pageNumber: data.pageNumber
      };
      this.annotations.push(annotation);
    }

    this.isAddingAnnotation = false;
    this.newAnnotationText = '';
  }

  onAnnotationMouseDown(data: { event: MouseEvent; annotation: Annotation }): void {
    data.event.stopPropagation();
    this.selectedAnnotation = data.annotation;
    this.isDragging = true;

    // Находим страницу с аннотацией
    const pageElements = this.documentContainer.nativeElement.querySelectorAll('.page-container');
    const pageElement = pageElements[0] as HTMLElement;
    if (!pageElement) {
      return;
    }

    const pageRect = pageElement.getBoundingClientRect();

    // Вычисляем смещение мыши относительно текущей позиции аннотации на странице
    this.dragOffset = {
      x: (data.event.clientX - pageRect.left) / this.zoomLevel - data.annotation.x,
      y: (data.event.clientY - pageRect.top) / this.zoomLevel - data.annotation.y
    };
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.isDragging || !this.selectedAnnotation || !this.documentContainer) {
      return;
    }

    // Находим страницу с аннотацией
    const pageElements = this.documentContainer.nativeElement.querySelectorAll('.page-container');
    const pageElement = pageElements[0] as HTMLElement;
    if (!pageElement) {
      return;
    }

    const pageImage = pageElement.querySelector('.page-image') as HTMLImageElement;
    if (!pageImage) {
      return;
    }

    // Получаем размеры страницы (натуральные размеры изображения)
    const pageWidth = pageImage.naturalWidth || (pageImage.getBoundingClientRect().width / this.zoomLevel);
    const pageHeight = pageImage.naturalHeight || (pageImage.getBoundingClientRect().height / this.zoomLevel);

    const pageRect = pageElement.getBoundingClientRect();
    let x = (event.clientX - pageRect.left) / this.zoomLevel - this.dragOffset.x;
    let y = (event.clientY - pageRect.top) / this.zoomLevel - this.dragOffset.y;

    // Находим элемент аннотации для получения её размеров
    const annotationElement = pageElement.querySelector(`[data-annotation-id="${this.selectedAnnotation.id}"]`) as HTMLElement;
    let annotationWidth = 200; // Примерная ширина по умолчанию
    let annotationHeight = 100; // Примерная высота по умолчанию

    if (annotationElement) {
      const annotationRect = annotationElement.getBoundingClientRect();
      annotationWidth = annotationRect.width / this.zoomLevel;
      annotationHeight = annotationRect.height / this.zoomLevel;
    }

    // Учитываем кнопку удаления, которая находится справа от аннотации (right: -1.2rem ≈ 19.2px)
    // и сверху (top: -1.2rem ≈ 19.2px, размер кнопки 1.5rem ≈ 24px)
    const deleteButtonOffset = 19.2;
    const deleteButtonSize = 24;
    const maxX = pageWidth - annotationWidth - deleteButtonOffset;
    const minY = deleteButtonOffset; // Минимальная Y координата, чтобы кнопка не выходила за верхний край
    const maxY = pageHeight - annotationHeight;

    // Ограничиваем координаты границами страницы
    x = Math.max(0, Math.min(maxX, x));
    y = Math.max(minY, Math.min(maxY, y));

    this.selectedAnnotation.x = x;
    this.selectedAnnotation.y = y;
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.isDragging = false;
    this.selectedAnnotation = null;
  }

  onAnnotationDelete(annotation: Annotation): void {
    this.annotations = this.annotations.filter(a => a.id !== annotation.id);
  }

  getFilteredPages() {
    if (!this.document) {
      return [];
    }
    return this.document.pages;
  }

  onSave(): void {
    const documentData = {
      annotations: this.annotations,
      zoomLevel: this.zoomLevel
    };
    console.log('Document data with annotations:', JSON.stringify(documentData, null, 2));
  }
}

