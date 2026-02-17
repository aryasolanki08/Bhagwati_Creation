import { useState } from 'react';
import { FiUpload, FiImage, FiX, FiLoader, FiCheck } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const OCRUpload = ({ onDataExtracted }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [rawText, setRawText] = useState(null);
  const [showRawText, setShowRawText] = useState(false);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|jpg|png|pdf)/)) {
      toast.error('Please upload an image (JPEG, PNG) or PDF file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload and process
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await api.post('/ai/ocr', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setExtractedData(response.data.data);
        setRawText(response.data.rawText);
        
        const count = response.data.count || 1;
        const isMultiple = response.data.isMultiple || count > 1;
        
        if (isMultiple) {
          toast.success(`${count} deliveries extracted! Review and create all.`);
        } else {
          toast.success('Data extracted successfully! Review and edit if needed.');
        }
        
        // Pass extracted data to parent component
        if (onDataExtracted) {
          onDataExtracted(response.data.data, isMultiple);
        }
      } else {
        toast.error('Failed to extract data from image');
      }
    } catch (error) {
      console.error('OCR error:', error);
      toast.error(error.response?.data?.error || 'Failed to process image');
    } finally {
      setUploading(false);
    }
  };

  const clearUpload = () => {
    setPreview(null);
    setExtractedData(null);
    setRawText(null);
    setShowRawText(false);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {!preview && (
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
          <input
            type="file"
            id="ocr-upload"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          <label
            htmlFor="ocr-upload"
            className="cursor-pointer flex flex-col items-center space-y-2"
          >
            <FiUpload className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Upload Challan Image
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                JPEG, PNG, or PDF (max 5MB)
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => document.getElementById('ocr-upload').click()}
            >
              <FiImage className="mr-2" />
              Choose File
            </button>
          </label>
        </div>
      )}

      {/* Preview and Processing */}
      {preview && (
        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-2">
              <FiImage className="text-primary-600" />
              <span className="text-sm font-medium">Uploaded Image</span>
            </div>
            <button
              onClick={clearUpload}
              className="text-gray-500 hover:text-red-600 transition-colors"
              type="button"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Image Preview */}
          <div className="mb-3">
            <img
              src={preview}
              alt="Challan preview"
              className="max-h-48 mx-auto rounded border border-gray-200 dark:border-gray-700"
            />
          </div>

          {/* Processing Status */}
          {uploading && (
            <div className="flex items-center justify-center space-x-2 text-primary-600 py-2">
              <FiLoader className="animate-spin" />
              <span className="text-sm">Extracting data from image...</span>
            </div>
          )}

          {/* Extracted Data */}
          {extractedData && !uploading && (
            <div className="space-y-2">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <FiCheck className="text-green-600" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">
                      {Array.isArray(extractedData) && extractedData.length > 1 
                        ? `${extractedData.length} Deliveries Extracted Successfully`
                        : 'Data Extracted Successfully'
                      }
                    </span>
                  </div>
                  {rawText && (
                    <button
                      type="button"
                      onClick={() => setShowRawText(!showRawText)}
                      className="text-xs text-green-700 dark:text-green-300 hover:underline"
                    >
                      {showRawText ? 'Hide' : 'Show'} Raw Text
                    </button>
                  )}
                </div>
                
                {Array.isArray(extractedData) && extractedData.length > 1 ? (
                  <div className="space-y-2">
                    {extractedData.map((data, index) => (
                      <div key={index} className="text-xs text-green-700 dark:text-green-300 border-t border-green-200 dark:border-green-700 pt-2 first:border-t-0 first:pt-0">
                        <p className="font-medium mb-1">Delivery #{index + 1}:</p>
                        <div className="pl-2 space-y-1">
                          {data.companyName && <p>• Company: {data.companyName}</p>}
                          {data.spoolSize && <p>• Size: {data.spoolSize}</p>}
                          {data.quantity && <p>• Quantity: {data.quantity}</p>}
                          {data.date && <p>• Date: {data.date}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-green-700 dark:text-green-300 space-y-1">
                    {extractedData[0]?.challanNumber && (
                      <p>• Challan: {extractedData[0].challanNumber}</p>
                    )}
                    {extractedData[0]?.companyName && (
                      <p>• Company: {extractedData[0].companyName}</p>
                    )}
                    {extractedData[0]?.spoolSize && (
                      <p>• Size: {extractedData[0].spoolSize}</p>
                    )}
                    {extractedData[0]?.quantity && (
                      <p>• Quantity: {extractedData[0].quantity}</p>
                    )}
                    {extractedData[0]?.date && (
                      <p>• Date: {extractedData[0].date}</p>
                    )}
                    {extractedData[0]?.totalAmount && (
                      <p>• Amount: ₹{extractedData[0].totalAmount}</p>
                    )}
                  </div>
                )}
                
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  {Array.isArray(extractedData) && extractedData.length > 1
                    ? 'Review all deliveries below and create them in batch.'
                    : 'Review the auto-filled form below and make any corrections needed.'
                  }
                </p>
              </div>

              {/* Raw OCR Text */}
              {showRawText && rawText && (
                <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Raw OCR Text:
                  </p>
                  <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono">
                    {rawText}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <p className="text-xs text-blue-800 dark:text-blue-200">
          <strong>Tip:</strong> For best results, upload a clear image of the challan with visible text. 
          The AI will automatically extract company name, size, quantity, date, and amount.
        </p>
      </div>
    </div>
  );
};

export default OCRUpload;
