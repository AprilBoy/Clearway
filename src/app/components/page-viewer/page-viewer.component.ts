import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Page, Annotation } from '../../models/document.model';
import { AnnotationComponent } from '../annotation/annotation.component';

@Component({
  selector: 'app-page-viewer',
  standalone: true,
  imports: [CommonModule, AnnotationComponent],
  templateUrl: './page-viewer.component.html',
  styleUrls: ['./page-viewer.component.scss']
})
export class PageViewerComponent {
  @Input() page!: Page;
  @Input() annotations: Annotation[] = [];
  @Input() zoomLevel: number = 1;
  @Input() isAddingAnnotation: boolean = false;
  @Input() selectedAnnotation: Annotation | null = null;

  @Output() pageClick = new EventEmitter<{ event: MouseEvent; pageNumber: number }>();
  @Output() annotationMouseDown = new EventEmitter<{ event: MouseEvent; annotation: Annotation }>();
  @Output() annotationDelete = new EventEmitter<Annotation>();

  onPageClick(event: MouseEvent): void {
    this.pageClick.emit({ event, pageNumber: this.page.number });
  }

  onAnnotationMouseDown(event: MouseEvent, annotation: Annotation): void {
    this.annotationMouseDown.emit({ event, annotation });
  }

  onAnnotationDelete(annotation: Annotation): void {
    this.annotationDelete.emit(annotation);
  }

  getAnnotationsForPage(): Annotation[] {
    return this.annotations.filter(a => a.pageNumber === this.page.number);
  }

  isAnnotationSelected(annotation: Annotation): boolean {
    return this.selectedAnnotation?.id === annotation.id;
  }
}
