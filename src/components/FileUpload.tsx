import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, File as FileIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export function FileUpload({ onFileSelect, isLoading }: FileUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0 && !isLoading) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect, isLoading]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    disabled: isLoading,
  } as any);

  return (
    <div
      {...getRootProps()}
      className={cn(
        'relative group flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl transition-all duration-200 ease-in-out cursor-pointer overflow-hidden',
        isDragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50',
        isDragReject ? 'border-red-500 bg-red-50/50' : '',
        isLoading ? 'opacity-50 cursor-not-allowed' : ''
      )}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
        <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform duration-200">
          <UploadCloud className="w-10 h-10 text-blue-500" />
        </div>
        
        <p className="mb-2 text-lg font-semibold text-slate-700">
          {isDragActive ? 'Thả file vào đây...' : 'Kéo thả file hoặc click để chọn'}
        </p>
        
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          Hỗ trợ file giáo án định dạng <span className="font-medium text-slate-700">.docx</span> hoặc <span className="font-medium text-slate-700">.pdf</span>
        </p>
        
        <div className="flex items-center gap-4 mt-6">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
            <FileText className="w-3.5 h-3.5" /> DOCX
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
            <FileIcon className="w-3.5 h-3.5" /> PDF
          </div>
        </div>
      </div>
    </div>
  );
}
