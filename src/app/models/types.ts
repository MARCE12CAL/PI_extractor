/**
 * Interfaces TypeScript para los modelos del backend
 */

export interface ScanJob {
  id: number;
  folder_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  total_files: number;
  processed_files: number;
  progress_percentage: number;
  csv_path: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ScannedDocument {
  id: number;
  scan_job_id: number;
  file_path: string;
  file_type: string;
  has_errors: boolean;
  empty_fields_count: number;
  confidence_score: number;
  output_pdf_path: string | null;
  scanned_at: string;
  fields_count: number;
}

export interface DocumentField {
  id: number;
  document_id: number;
  field_name: string;
  field_value: string | null;
  is_empty: boolean;
  is_critical: boolean;
  confidence: number;
  extracted_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  count?: number;
}
