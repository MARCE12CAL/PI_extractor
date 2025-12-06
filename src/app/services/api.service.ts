import { Injectable } from '@angular/core';

/**
 * Servicio API para comunicación con el backend de OCR
 * Gestiona todas las peticiones HTTP al servidor Flask
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';

  /**
   * Iniciar un nuevo trabajo de escaneo
   */
  async startScan(folderPath: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ folder_path: folderPath })
    });
    
    if (!response.ok) {
      throw new Error('Error al iniciar escaneo');
    }
    
    return await response.json();
  }

  /**
   * Procesar un trabajo de escaneo
   */
  async processScan(jobId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/process/${jobId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error('Error al procesar escaneo');
    }
    
    return await response.json();
  }

  /**
   * Obtener el estado de un trabajo
   */
  async getScanStatus(jobId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/status/${jobId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener estado');
    }
    
    return await response.json();
  }

  /**
   * Obtener documentos de un trabajo
   */
  async getDocuments(jobId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/${jobId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener documentos');
    }
    
    return await response.json();
  }

  /**
   * Obtener campos de un documento
   */
  async getDocumentFields(docId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/${docId}/fields`);
    
    if (!response.ok) {
      throw new Error('Error al obtener campos');
    }
    
    return await response.json();
  }

  /**
   * Descargar PDF de un documento
   */
  downloadDocument(docId: number): void {
    window.open(`${this.baseUrl}/documents/download/${docId}`, '_blank');
  }

  /**
   * Unificar PDFs de un trabajo
   */
  async unifyDocuments(jobId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/unify/${jobId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error('Error al unificar documentos');
    }
    
    return await response.json();
  }

  /**
   * Obtener documentos problemáticos
   */
  async getProblematicDocuments(jobId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/problematic/${jobId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener documentos problemáticos');
    }
    
    return await response.json();
  }

  /**
   * Exportar datos consolidados a Excel
   */
  exportToExcel(jobId: number): void {
    window.open(`${this.baseUrl}/documents/export-excel/${jobId}`, '_blank');
  }
}
