'use client';

import React from 'react';
import { Upload, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export const FormInput: React.FC<FormInputProps> = ({ label, id, className, ...props }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-xs font-semibold tracking-[0.04em] text-[#1D394B] uppercase"
    >
      {label}
    </label>
    <input
      id={id}
      className={cn(
        'mt-2 h-11 w-full border border-[var(--tc-line-color)] bg-[#F8FAFC] px-3.5 text-sm text-[#1D394B] transition-colors placeholder:text-[#94A3B8] focus:border-[#34637D] focus:bg-white focus:outline-none',
        className
      )}
      {...props}
    />
  </div>
);

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  id,
  className,
  rows = 4,
  ...props
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-xs font-semibold tracking-[0.04em] text-[#1D394B] uppercase"
    >
      {label}
    </label>
    <textarea
      id={id}
      rows={rows}
      className={cn(
        'mt-2 w-full border border-[var(--tc-line-color)] bg-[#F8FAFC] px-3.5 py-3 text-sm text-[#1D394B] transition-colors placeholder:text-[#94A3B8] focus:border-[#34637D] focus:bg-white focus:outline-none',
        className
      )}
      {...props}
    />
  </div>
);

interface FileUploadFieldProps {
  label: string;
  files: string[];
  onFilesChange: (names: string[]) => void;
  onFileObjectsChange?: (files: File[]) => void;
  hint?: string;
  multiple?: boolean;
  accept?: string;
  buttonLabel?: string;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  files,
  onFilesChange,
  onFileObjectsChange,
  hint = 'You can select more than one file.',
  multiple = true,
  accept,
  buttonLabel = 'Choose files',
}) => (
  <div>
    <span className="block text-xs font-semibold tracking-[0.04em] text-[#1D394B] uppercase">
      {label}
    </span>
    <label className="mt-2 flex cursor-pointer items-center justify-between gap-4 border border-dashed border-[var(--tc-line-color)] bg-[#F8FAFC] px-4 py-3 text-sm text-[#475569] transition-colors hover:border-[#34637D]">
      <span className="flex min-w-0 items-center gap-2.5 truncate">
        <Upload className="h-4 w-4 shrink-0 text-[#D78B51]" />
        <span className="truncate">{files.length > 0 ? files.join(', ') : multiple ? 'No files selected' : 'No file selected'}</span>
      </span>
      <span className="shrink-0 bg-[#34637D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D394B]">
        {buttonLabel}
      </span>
      <input
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          onFilesChange(list.map((f) => f.name));
          onFileObjectsChange?.(list);
          e.target.value = '';
        }}
      />
    </label>

    <div className="mt-1.5 flex items-center justify-between gap-4">
      <p className="text-xs text-[#64748B]">{hint}</p>
      {files.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onFilesChange([]);
            onFileObjectsChange?.([]);
          }}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#64748B] transition-colors hover:text-[#1D394B]"
        >
          <X className="h-3 w-3" />
          <span>{multiple ? 'Clear files' : 'Clear file'}</span>
        </button>
      )}
    </div>
  </div>
);
