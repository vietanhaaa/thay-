export interface GeneratedImage {
  id: string;
  url: string; // Base64 data URL
  selected: boolean;
}

export enum Resolution {
  HD_1080P = '1080P',
  QHD_2K = '2K',
  UHD_4K = '4K',
}

export interface GenerationRequest {
  imageFile: File | null;
  outfitImage: File | null;
  accessoryImage: File | null;
  taskDescription: string;
  accessoriesDescription: string;
  backgroundDescription: string;
  removeBackground: boolean;
  resolution: Resolution;
}