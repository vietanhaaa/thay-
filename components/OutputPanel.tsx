import React from 'react';
import { Download, CheckCircle, Circle } from 'lucide-react';
import { GeneratedImage } from '../types';

interface OutputPanelProps {
  images: GeneratedImage[];
  progress: number;
  toggleSelection: (id: string) => void;
  downloadAll: () => void;
  downloadSelected: () => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
  images,
  progress,
  toggleSelection,
  downloadAll,
  downloadSelected,
}) => {
  return (
    <div className="flex flex-col h-full p-8 bg-black">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white">Kết quả ({images.length})</h2>
        <div className="flex space-x-3">
          <button
            onClick={downloadSelected}
            disabled={images.filter(i => i.selected).length === 0}
            className="px-4 py-2 bg-navy-800 text-blue-100 rounded hover:bg-navy-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium border border-navy-600"
          >
            Tải ảnh đã chọn
          </button>
          <button
            onClick={downloadAll}
            disabled={images.length === 0}
            className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 text-sm font-bold shadow-lg shadow-blue-900/20"
          >
            <Download size={16} />
            Tải xuống tất cả
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
         <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Tiến trình xử lý</span>
            <span>{Math.round(progress)}%</span>
         </div>
         <div className="w-full bg-navy-900 rounded-full h-3 overflow-hidden border border-navy-800">
            <div 
              className="bg-gradient-to-r from-blue-500 to-white h-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
         </div>
      </div>

      {/* Gallery Grid */}
      <div className="flex-1 grid grid-cols-2 gap-4 overflow-y-auto">
        {/* Placeholders if empty and no progress */}
        {images.length === 0 && progress === 0 && (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-navy-900 rounded-xl border border-navy-800 flex items-center justify-center">
              <span className="text-navy-700 text-6xl font-black opacity-20">{i + 1}</span>
            </div>
          ))
        )}

        {/* Loading Placeholders */}
        {images.length === 0 && progress > 0 && (
           Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-navy-900 rounded-xl border border-navy-800 flex items-center justify-center animate-pulse">
               <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ))
        )}

        {/* Actual Images */}
        {images.map((img) => (
          <div 
            key={img.id} 
            className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
              img.selected ? 'border-blue-500 ring-2 ring-blue-500/50' : 'border-navy-700 hover:border-gray-500'
            }`}
            onClick={() => toggleSelection(img.id)}
          >
            <img src={img.url} alt="Generated result" className="w-full h-full object-cover" />
            
            {/* Selection Checkbox Overlay */}
            <div className="absolute top-3 right-3 z-10 cursor-pointer">
              {img.selected ? (
                <CheckCircle className="text-blue-500 bg-white rounded-full" fill="white" size={24} />
              ) : (
                <Circle className="text-white drop-shadow-md hover:scale-110 transition" size={24} />
              )}
            </div>
            
            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="text-white font-medium bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">Chọn để tải</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};