import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Annotation } from '../../models/document.model';

@Component({
  selector: 'app-annotation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './annotation.component.html',
  styleUrls: ['./annotation.component.scss']
})
export class AnnotationComponent {
  @Input() annotation!: Annotation;
  @Input() isSelected: boolean = false;

  @Output() mouseDown = new EventEmitter<MouseEvent>();
  @Output() delete = new EventEmitter<Annotation>();

  onMouseDown(event: MouseEvent): void {
    this.mouseDown.emit(event);
  }

  onDelete(event: MouseEvent): void {
    event.stopPropagation();
    this.delete.emit(this.annotation);
  }
}
