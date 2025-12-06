import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ScanJob, ScannedDocument, DocumentField } from '../models/types';
import { DocumentDetailsModalComponent } from '../dashboard/modals/document-details/document-details-modal.component';
import { ProblematicDocumentsModalComponent } from '../dashboard/modals/problematic-documents/problematic-documents-modal.component';
import { NavbarComponent } from '../components/navbar/navbar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    DocumentDetailsModalComponent,
    ProblematicDocumentsModalComponent,
    NavbarComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  folderPath = signal('');
  currentJob = signal<ScanJob | null>(null);
  documents = signal<ScannedDocument[]>([]);
  selectedDocument = signal<ScannedDocument | null>(null);
  documentFields = signal<DocumentField[]>([]);
  loading = signal(false);
  error = signal('');
  view = signal<'start' | 'progress' | 'results'>('start');
  problematicDocs = signal<ScannedDocument[]>([]);

  constructor(private apiService: ApiService) {}

  // Helper methods para usar en el template
  getSuccessfulDocs(): number {
    return this.documents().filter(d => !d.has_errors).length;
  }

  getErrorDocs(): number {
    return this.documents().filter(d => d.has_errors).length;
  }

  getAverageConfidence(): number {
    const docs = this.documents();
    if (docs.length === 0) return 0;
    const sum = docs.reduce((acc, d) => acc + d.confidence_score, 0);
    return sum / docs.length;
  }

  async startScan() {
    const path = this.folderPath();
    
    if (!path) {
      this.error.set('Por favor ingrese una ruta de carpeta');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      const response = await this.apiService.startScan(path);
      
      if (response.success) {
        this.currentJob.set(response.data);
        this.view.set('progress');
        this.processScan(response.job_id);
      } else {
        this.error.set(response.message || 'Error al iniciar escaneo');
      }
    } catch (err) {
      this.error.set('Error de conexión con el servidor');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  async processScan(jobId: number) {
    this.loading.set(true);
    this.error.set('');

    try {
      const response = await this.apiService.processScan(jobId);
      
      if (response.success) {
        this.currentJob.set(response.data);
        await this.loadDocuments(jobId);
        this.view.set('results');
      } else {
        this.error.set(response.message || 'Error al procesar escaneo');
      }
    } catch (err) {
      this.error.set('Error durante el procesamiento');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  async loadDocuments(jobId: number) {
    try {
      const response = await this.apiService.getDocuments(jobId);
      
      if (response.success) {
        this.documents.set(response.data);
      }
    } catch (err) {
      console.error('Error al cargar documentos:', err);
    }
  }

  async viewDocument(doc: ScannedDocument) {
    this.selectedDocument.set(doc);
    this.loading.set(true);

    try {
      const response = await this.apiService.getDocumentFields(doc.id);
      
      if (response.success) {
        this.documentFields.set(response.fields);
      }
    } catch (err) {
      console.error('Error al cargar campos:', err);
    } finally {
      this.loading.set(false);
    }
  }

  closeDocument() {
    this.selectedDocument.set(null);
    this.documentFields.set([]);
  }

  downloadDocument(docId: number) {
    this.apiService.downloadDocument(docId);
  }

  async unifyDocuments() {
    const job = this.currentJob();
    if (!job) return;

    this.loading.set(true);
    this.error.set('');

    try {
      const response = await this.apiService.unifyDocuments(job.id);
      
      if (response.success) {
        alert(`PDFs unificados correctamente en: ${response.unified_pdf_path}`);
      } else {
        this.error.set(response.message || 'Error al unificar PDFs');
      }
    } catch (err) {
      this.error.set('Error al unificar documentos');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  exportToExcel() {
    const job = this.currentJob();
    if (!job) return;

    this.apiService.exportToExcel(job.id);
  }

  async loadProblematicDocuments() {
    const job = this.currentJob();
    if (!job) return;

    try {
      const response = await this.apiService.getProblematicDocuments(job.id);
      
      if (response.success) {
        this.problematicDocs.set(response.data);
      }
    } catch (err) {
      console.error('Error al cargar documentos problemáticos:', err);
    }
  }

  closeProblematicDocs() {
    this.problematicDocs.set([]);
  }

  reset() {
    this.folderPath.set('');
    this.currentJob.set(null);
    this.documents.set([]);
    this.selectedDocument.set(null);
    this.documentFields.set([]);
    this.error.set('');
    this.view.set('start');
    this.problematicDocs.set([]);
  }

  getStatusClass(doc: ScannedDocument): string {
    if (doc.has_errors) return 'status-error';
    if (doc.confidence_score >= 85) return 'status-excellent';
    if (doc.confidence_score >= 70) return 'status-good';
    return 'status-warning';
  }

  getConfidenceText(score: number): string {
    if (score >= 85) return 'Excelente';
    if (score >= 70) return 'Bueno';
    if (score >= 50) return 'Aceptable';
    return 'Bajo';
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path.split('\\').pop() || path;
  }
}