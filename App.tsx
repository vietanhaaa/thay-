import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import { GeneratedImage, GenerationRequest, Resolution } from './types';
import { generateImageWithGemini } from './services/geminiService';

const App: React.FC = () => {
  const [request, setRequest] = useState<GenerationRequest>({
    imageFile: null,
    outfitImage: null,
    accessoryImage: null,
    taskDescription: '',
    accessoriesDescription: '',
    backgroundDescription: '',
    removeBackground: false,
    resolution: Resolution.HD_1080P,
  });

  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Helper to construct the full prompt
  const buildPrompt = () => {
    // We construct the prompt in English for better model instruction adherence.
    let fullPrompt = "Create or edit a character image based on these requirements:";

    const imagesPresent = [request.imageFile, request.outfitImage, request.accessoryImage].filter(Boolean);
    
    // Image Reference Logic
    if (imagesPresent.length > 0) {
        fullPrompt += "\n[IMPORTANT] The following reference images are provided:";
        let imgIndex = 1;
        if (request.imageFile) {
            fullPrompt += `\n- Image ${imgIndex}: The main subject/character.`;
            imgIndex++;
        }
        if (request.outfitImage) {
            fullPrompt += `\n- Image ${imgIndex}: The outfit reference.`;
            imgIndex++;
        }
        if (request.accessoryImage) {
            fullPrompt += `\n- Image ${imgIndex}: The accessory reference.`;
            imgIndex++;
        }
    }

    // Task Logic
    fullPrompt += "\nTASK:";
    if (request.imageFile) {
        fullPrompt += " Edit the character from the main subject image.";
    } else {
        fullPrompt += " Create a new character.";
    }

    if (request.outfitImage) {
        fullPrompt += " Dress the character in the outfit shown in the outfit reference image. Ensure natural fit.";
    }

    if (request.accessoryImage) {
        fullPrompt += " Add the accessory shown in the accessory reference image to the character. Integrate it naturally.";
    }
    
    if (request.taskDescription) {
        fullPrompt += `\nAdditional Action/Style details: ${request.taskDescription}`;
    }

    if (request.accessoriesDescription) {
        fullPrompt += `\nAdditional Accessories instructions: ${request.accessoriesDescription}.`;
    }
    
    if (request.backgroundDescription) {
        fullPrompt += `\nBackground/Environment: ${request.backgroundDescription}`;
    }
    
    if (request.removeBackground) {
        fullPrompt += `\nImportant: Remove the background completely. The character should be isolated on a transparent or plain solid color background suitable for cutouts.`;
    }
    
    // Safety and Quality instruction - Emphasize sharpness for the user request "ảnh đầu ra phải nét"
    fullPrompt += "\nQUALITY INSTRUCTIONS: The output MUST be extremely sharp, highly detailed, and in high resolution. Do not produce blurry, pixelated, or low-quality images. Use studio lighting, sharp focus, and 8k texture quality. Masterpiece quality.";
    
    return fullPrompt;
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setImages([]); // Clear previous
    setProgress(5);

    const fullPrompt = buildPrompt();
    const tempImages: GeneratedImage[] = [];
    const totalBatches = 4; // We want 4 images

    try {
      // We will generate 4 images sequentially to simulate the "work in progress" bar accurately
      
      for (let i = 0; i < totalBatches; i++) {
        // Calculate progress based on start of this batch
        setProgress(10 + (i * (90 / totalBatches)));

        try {
            const base64Url = await generateImageWithGemini(
                request.imageFile,
                request.outfitImage,
                request.accessoryImage,
                fullPrompt,
                request.resolution
            );

            const newImage: GeneratedImage = {
                id: uuidv4(),
                url: base64Url,
                selected: false
            };

            tempImages.push(newImage);
            // Update state incrementally to show results as they arrive
            setImages([...tempImages]);
        } catch (e) {
            console.error(`Failed to generate image ${i + 1}`, e);
            // We continue even if one fails, to try to get others
        }
      }
      
      setProgress(100);
    } catch (error) {
      console.error("Global generation error", error);
      alert("Đã xảy ra lỗi khi tạo ảnh. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
      // Reset progress after a delay for visual cleanliness
      setTimeout(() => {
          if (!isGenerating) setProgress(0);
      }, 2000);
    }
  };

  const toggleSelection = useCallback((id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, selected: !img.selected } : img
    ));
  }, []);

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    images.forEach((img, index) => {
      downloadImage(img.url, `viet-anh-hd-${index + 1}.png`);
    });
  };

  const downloadSelected = () => {
    images.filter(img => img.selected).forEach((img, index) => {
      downloadImage(img.url, `viet-anh-hd-selected-${index + 1}.png`);
    });
  };

  return (
    <div className="flex h-screen w-screen bg-black overflow-hidden font-sans">
      {/* Left Column (Input) - 30% to 40% width on large screens */}
      <div className="w-full md:w-5/12 lg:w-4/12 h-full">
        <InputPanel 
          request={request}
          setRequest={setRequest}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />
      </div>

      {/* Right Column (Output) */}
      <div className="flex-1 h-full border-l border-navy-800">
        <OutputPanel 
          images={images}
          progress={progress}
          toggleSelection={toggleSelection}
          downloadAll={downloadAll}
          downloadSelected={downloadSelected}
        />
      </div>
    </div>
  );
};

export default App;