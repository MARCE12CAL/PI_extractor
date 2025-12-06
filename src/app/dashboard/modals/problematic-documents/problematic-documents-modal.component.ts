import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScannedDocument } from '../../../models/types';

@Component({
  selector: 'app-problematic-documents-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './problematic-documents-modal.component.html',
  styleUrls: ['./problematic-documents-modal.component.css']
})
export class ProblematicDocumentsModalComponent {
  documents = signal<ScannedDocument[]>([]);
  
  @Output() close = new EventEmitter<void>();

  @Input() set problematicDocs(docs: ScannedDocument[]) {
    this.documents.set(docs);
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path.split('\\').pop() || path;
  }

  onClose() {
    this.close.emit();
  }
}