import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScannedDocument, DocumentField } from '../../../models/types';

@Component({
  selector: 'app-document-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './document-details-modal.component.html',
  styleUrls: ['./document-details-modal.component.css']
})
export class DocumentDetailsModalComponent {
  document = signal<ScannedDocument | null>(null);
  fields = signal<DocumentField[]>([]);
  
  @Output() close = new EventEmitter<void>();

  @Input() set selectedDocument(doc: ScannedDocument | null) {
    this.document.set(doc);
  }

  @Input() set documentFields(fields: DocumentField[]) {
    this.fields.set(fields);
  }

  onClose() {
    this.close.emit();
  }
}