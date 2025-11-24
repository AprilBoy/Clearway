import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-document-toolbar',
  standalone: true,
  templateUrl: './document-toolbar.component.html',
  styleUrls: ['./document-toolbar.component.scss']
})
export class DocumentToolbarComponent {
  @Input() documentName: string | null = null;
  @Input() zoomLevel: number = 1;
  @Input() isAddingAnnotation: boolean = false;
  @Input() isScrolled: boolean = false;

  @Output() addAnnotation = new EventEmitter<void>();
  @Output() zoomIn = new EventEmitter<void>();
  @Output() zoomOut = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  onAddAnnotation(): void {
    this.addAnnotation.emit();
  }

  onZoomIn(): void {
    this.zoomIn.emit();
  }

  onZoomOut(): void {
    this.zoomOut.emit();
  }

  onSave(): void {
    this.save.emit();
  }
}
