import React, { useRef } from 'react';
import { Upload, X, Shirt, Gem } from 'lucide-react';
import { Resolution, GenerationRequest } from '../types';

interface InputPanelProps {
  request: GenerationRequest;
  setRequest: React.Dispatch<React.SetStateAction<GenerationRequest>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  request,
  setRequest,
  onGenerate,
  isGenerating,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outfitInputRef = useRef<HTMLInputElement>(null);
  const accessoryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'main' | 'outfit' | 'accessory') => {
    if (e.target.files && e.target.files[0]) {
      if (type === 'main') {
        setRequest((prev) => ({ ...prev, imageFile: e.target.files![0] }));
      } else if (type === 'outfit') {
        setRequest((prev) => ({ ...prev, outfitImage: e.target.files![0] }));
      } else {
        setRequest((prev) => ({ ...prev, accessoryImage: e.target.files![0] }));
      }
    }
  };

  const handleDrop = (e: React.DragEvent, type: 'main' | 'outfit' | 'accessory') => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      if (type === 'main') {
        setRequest((prev) => ({ ...prev, imageFile: e.dataTransfer.files[0] }));
      } else if (type === 'outfit') {
        setRequest((prev) => ({ ...prev, outfitImage: e.dataTransfer.files[0] }));
      } else {
        setRequest((prev) => ({ ...prev, accessoryImage: e.dataTransfer.files[0] }));
      }
    }
  };

  return (
    <div className="flex flex-col h-full p-6 space-y-5 bg-navy-900 border-r border-navy-700 overflow-y-auto">
      <h2 className="text-2xl font-bold text-white mb-2 tracking-wider">VIET ANH</h2>

      {/* Main Image Upload Area */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Tải ảnh gốc</label>
        <div
          className="relative border-2 border-dashed border-navy-700 bg-navy-800 rounded-lg h-36 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'main')}
          onClick={() => fileInputRef.current?.click()}
        >
          {request.imageFile ? (
            <div className="relative w-full h-full p-2">
              <img
                src={URL.createObjectURL(request.imageFile)}
                alt="Preview"
                className="w-full h-full object-contain rounded"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRequest((prev) => ({ ...prev, imageFile: null }));
                }}
                className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-gray-500 mb-2" />
              <p className="text-xs text-gray-400">Nhấn hoặc Kéo thả ảnh vào đây</p>
            </>
          )}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => handleFileChange(e, 'main')}
          />
        </div>
      </div>

      {/* Remove Background Toggle */}
      <div className="flex items-center justify-between p-3 bg-navy-800 rounded-lg">
        <span className="text-sm font-medium text-white">Xóa phông nền</span>
        <button
          onClick={() => setRequest((prev) => ({ ...prev, removeBackground: !prev.removeBackground }))}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            request.removeBackground ? 'bg-blue-600' : 'bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              request.removeBackground ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Task Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Mô tả công việc</label>
        <textarea
          value={request.taskDescription}
          onChange={(e) => setRequest((prev) => ({ ...prev, taskDescription: e.target.value }))}
          placeholder="Ví dụ: Biến nhân vật thành người máy..."
          className="w-full h-16 p-3 bg-navy-800 border border-navy-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
        />
      </div>

      {/* Outfit Image Upload */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Ảnh trang phục (Tùy chọn)</label>
        <div
          className="relative border-2 border-dashed border-navy-700 bg-navy-800 rounded-lg h-36 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'outfit')}
          onClick={() => outfitInputRef.current?.click()}
        >
          {request.outfitImage ? (
            <div className="relative w-full h-full p-2">
              <img
                src={URL.createObjectURL(request.outfitImage)}
                alt="Outfit Preview"
                className="w-full h-full object-contain rounded"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRequest((prev) => ({ ...prev, outfitImage: null }));
                }}
                className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <Shirt className="w-8 h-8 text-gray-500 mb-2" />
              <p className="text-xs text-gray-400">Tải ảnh trang phục thay thế</p>
            </>
          )}
          <input
            type="file"
            ref={outfitInputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => handleFileChange(e, 'outfit')}
          />
        </div>
      </div>

      {/* Accessories Section (Upload + Text) */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Thêm phụ kiện</label>
        
        {/* Accessory Image Upload */}
        <div
          className="relative border-2 border-dashed border-navy-700 bg-navy-800 rounded-lg h-24 mb-2 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'accessory')}
          onClick={() => accessoryInputRef.current?.click()}
        >
          {request.accessoryImage ? (
            <div className="relative w-full h-full p-2">
              <img
                src={URL.createObjectURL(request.accessoryImage)}
                alt="Accessory Preview"
                className="w-full h-full object-contain rounded"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRequest((prev) => ({ ...prev, accessoryImage: null }));
                }}
                className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <Gem className="w-6 h-6 text-gray-500 mb-1" />
              <p className="text-xs text-gray-400">Tải ảnh phụ kiện (Tùy chọn)</p>
            </>
          )}
          <input
            type="file"
            ref={accessoryInputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => handleFileChange(e, 'accessory')}
          />
        </div>

        {/* Accessory Description Text */}
        <textarea
          value={request.accessoriesDescription}
          onChange={(e) => setRequest((prev) => ({ ...prev, accessoriesDescription: e.target.value }))}
          placeholder="Mô tả phụ kiện cần thêm (Ví dụ: Kính mát, túi xách...)"
          className="w-full h-16 p-3 bg-navy-800 border border-navy-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
        />
      </div>

      {/* Background Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Miêu tả không gian</label>
        <textarea
          value={request.backgroundDescription}
          onChange={(e) => setRequest((prev) => ({ ...prev, backgroundDescription: e.target.value }))}
          placeholder="Ví dụ: Đường phố Sài Gòn về đêm..."
          className="w-full h-16 p-3 bg-navy-800 border border-navy-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
        />
      </div>

      {/* Resolution Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Độ nét ảnh đầu ra</label>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(Resolution).map((res) => (
            <button
              key={res}
              onClick={() => setRequest((prev) => ({ ...prev, resolution: res }))}
              className={`py-2 px-1 text-sm rounded-md font-medium transition-colors ${
                request.resolution === res
                  ? 'bg-blue-600 text-white'
                  : 'bg-navy-800 text-gray-400 hover:bg-navy-700'
              }`}
            >
              {res}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="pt-2 mt-auto pb-4">
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className={`w-full py-4 rounded-lg text-white font-bold text-lg tracking-wide uppercase transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
            isGenerating
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-900/50'
          }`}
        >
          {isGenerating ? 'Đang xử lý...' : 'Bấm Để Tạo Ảnh'}
        </button>
      </div>
    </div>
  );
};