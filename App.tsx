
import React, { useState, useCallback } from 'react';
import { getFashionAdvice } from './services/geminiService';
import { FashionAdvice, ShoppingSuggestion } from './types';
import { UploadIcon } from './components/icons/UploadIcon';
import { Spinner } from './components/Spinner';

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};


// UI Component for displaying results
interface ResultsDisplayProps {
    fashionAdvice: FashionAdvice | null;
    isLoading: boolean;
    error: string | null;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ fashionAdvice, isLoading, error }) => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl shadow-lg w-full">
                <Spinner />
                <p className="mt-4 text-lg text-amber-800 font-medium animate-pulse">Our stylists are on it...</p>
                <p className="text-stone-500">Analyzing your wardrobe and crafting recommendations.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-red-50 border border-red-200 rounded-2xl shadow-lg w-full">
                 <p className="text-lg font-semibold text-red-700">Oops, a fashion faux pas!</p>
                 <p className="text-red-600 mt-2">{error}</p>
            </div>
        );
    }

    if (!fashionAdvice) {
        return null;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-amber-900 mb-4">Outfit Combinations</h2>
                <ul className="space-y-4">
                    {fashionAdvice.outfitCombinations.map((outfit, index) => (
                        <li key={index} className="p-4 bg-stone-50 rounded-lg border border-stone-200">
                            <p className="text-stone-700">{outfit}</p>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-amber-900 mb-4">Shopping Suggestions</h2>
                <ul className="space-y-4">
                    {fashionAdvice.shoppingSuggestions.map((suggestion, index) => (
                        <li key={index} className="p-4 bg-stone-50 rounded-lg border border-stone-200">
                            <h3 className="font-semibold text-stone-800">{suggestion.item}</h3>
                            <p className="text-stone-600 italic mt-1">{suggestion.reason}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

// Main App Component
const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [fashionAdvice, setFashionAdvice] = useState<FashionAdvice | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Basic validation for image type
            if (!file.type.startsWith('image/')) {
                setError('Please upload a valid image file (JPEG, PNG, etc.).');
                return;
            }
            setError(null);
            setFashionAdvice(null);
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGenerateStyle = useCallback(async () => {
        if (!imageFile) {
            setError('Please upload an image first.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setFashionAdvice(null);
        
        try {
            const base64Image = await fileToBase64(imageFile);
            const advice = await getFashionAdvice(base64Image, imageFile.type);
            setFashionAdvice(advice);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [imageFile]);

    return (
        <div className="min-h-screen bg-stone-100 text-stone-800 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <header className="text-center my-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-amber-900 tracking-tight">AI Fashion Stylist</h1>
                    <p className="mt-3 text-lg text-stone-600 max-w-2xl mx-auto">Your personal AI wardrobe assistant. Let's create your perfect look.</p>
                </header>
                
                <main className="flex flex-col items-center gap-12">
                    <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-stone-200">
                        <div className="flex flex-col items-center">
                            <label htmlFor="file-upload" className="w-full cursor-pointer">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Closet preview" className="w-full h-80 object-cover rounded-lg border-2 border-dashed border-stone-300" />
                                ) : (
                                    <div className="w-full h-80 flex flex-col items-center justify-center bg-stone-50 rounded-lg border-2 border-dashed border-stone-300 hover:border-amber-400 hover:bg-amber-50 transition-colors">
                                        <UploadIcon className="w-12 h-12 text-stone-400" />
                                        <p className="mt-2 font-semibold text-amber-800">Upload a photo of your closet</p>
                                        <p className="text-sm text-stone-500">PNG, JPG, WEBP up to 10MB</p>
                                    </div>
                                )}
                            </label>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                        </div>

                        <button
                            onClick={handleGenerateStyle}
                            disabled={!imageFile || isLoading}
                            className="w-full mt-6 py-3 px-6 text-lg font-semibold text-white bg-amber-600 rounded-lg shadow-md hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:bg-stone-400 disabled:cursor-not-allowed transition-all duration-300 ease-in-out"
                        >
                            {isLoading ? 'Styling...' : 'Get Style Advice'}
                        </button>
                    </div>

                    <div className="w-full flex justify-center">
                         <ResultsDisplay fashionAdvice={fashionAdvice} isLoading={isLoading} error={error} />
                    </div>
                </main>

                <footer className="text-center py-8 mt-12 text-stone-500">
                    <p>&copy; {new Date().getFullYear()} AI Fashion Stylist. Powered by Gemini.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
