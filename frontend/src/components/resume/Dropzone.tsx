'use client';

import { useRef, useState } from 'react';
import { UploadCloud, FileCheck, File as FileIcon } from 'lucide-react';
import styles from './Dropzone.module.css';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  disabled?: boolean;
}

export default function Dropzone({ onFileSelect, selectedFile, disabled = false }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;

    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      className={`${styles.dropzone} ${isDragActive ? styles.active : ''} ${disabled ? styles.disabled : ''}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className={styles.input}
        onChange={handleChange}
        disabled={disabled}
      />
      
      <div className={styles.content}>
        {selectedFile ? (
          <div className={styles.fileSelected}>
            <FileCheck className={styles.iconSuccess} size={24} />
            <span className={styles.fileName}>{selectedFile.name}</span>
            <span className={styles.fileSize}>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        ) : (
          <div className={styles.uploadPrompt}>
            <UploadCloud className={styles.icon} size={24} />
            <span className={styles.text}>
              {isDragActive ? "Drop here..." : "Upload Resume/CV"}
            </span>
            <span className={styles.subtext}>PDF, DOC, DOCX</span>
          </div>
        )}
      </div>
    </div>
  );
}
