import { Component, EventEmitter, Output, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-annotation-input-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './annotation-input-panel.component.html',
  styleUrls: ['./annotation-input-panel.component.scss']
})
export class AnnotationInputPanelComponent implements AfterViewInit {
  @ViewChild('annotationInput', { static: false }) annotationInput!: ElementRef;

  @Output() cancel = new EventEmitter<void>();
  @Output() textChange = new EventEmitter<string>();

  newAnnotationText: string = '';

  ngAfterViewInit(): void {
    // Фокус на поле ввода после обновления представления
    setTimeout(() => {
      if (this.annotationInput) {
        this.annotationInput.nativeElement.focus();
      }
    }, 0);
  }

  onTextChange(): void {
    this.textChange.emit(this.newAnnotationText);
  }

  onCancel(): void {
    this.newAnnotationText = '';
    this.cancel.emit();
  }

  onEscapeKey(): void {
    this.onCancel();
  }
}
