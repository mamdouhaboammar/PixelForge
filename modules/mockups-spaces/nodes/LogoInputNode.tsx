/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { UploadCloud } from 'lucide-react';

export function LogoInputNode({ data }: NodeProps) {
  const onUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
              const result = ev.target?.result as string;
              if (data.onUpload && typeof data.onUpload === 'function') {
                  (data.onUpload as (url: string) => void)(result);
              }
          };
          reader.readAsDataURL(file);
      }
  }, [data]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border-2 border-blue-500 shadow-xl p-4 w-64">
      <div className="text-xs font-bold text-blue-500 mb-2 uppercase tracking-wider">Logo Source</div>
      
      <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-32 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 group hover:border-blue-400 transition-colors overflow-hidden">
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" accept="image/png,image/jpeg" onChange={onUpload} />
          {data.logoUrl && typeof data.logoUrl === 'string' ? (
              <img src={data.logoUrl} className="h-full w-full object-contain p-2" alt="Logo" />
          ) : (
              <div className="text-center text-gray-400 pointer-events-none">
                  <UploadCloud size={24} className="mx-auto mb-1 group-hover:text-blue-500 transition-colors"/>
                  <span className="text-xs font-medium">Upload Logo</span>
              </div>
          )}
      </div>

      <Handle type="source" position={Position.Right} id="logo" className="w-3 h-3 bg-blue-500" />
    </div>
  );
}