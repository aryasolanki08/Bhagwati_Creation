import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiX } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import OCRUpload from './OCRUpload';
import BatchDeliveryModal from './BatchDeliveryModal';

const DeliveryModal = ({ delivery, onClose }) => {
  const queryClient = useQueryClient();
  const [showOCR, setShowOCR] = useState(false);
  const [formData, setFormData] = useState({
    companyId: '',
    spoolSizeId: '',
    quantity: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    isDelivered: false,
    notes: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [pendingSizeMatch, setPendingSizeMatch] = useState(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchDeliveries, setBatchDeliveries] = useState([]);

  // Fetch companies
  const { data: companiesData } = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const response = await api.get('/companies', { params: { limit: 100 } });
      return response.data;
    }
  });

  // Fetch spool sizes for selected company
  const { data: spoolSizes } = useQuery({
    queryKey: ['spoolSizes', formData.companyId],
    queryFn: async () => {
      if (!formData.companyId) return [];
      const response = await api.get(`/spool-sizes/company/${formData.companyId}`);
      return response.data;
    },
    enabled: !!formData.companyId
  });

  useEffect(() => {
    if (delivery) {
      setFormData({
        companyId: delivery.company_id || '',
        spoolSizeId: delivery.spool_size_id || '',
        quantity: delivery.quantity || '',
        deliveryDate: delivery.delivery_date || new Date().toISOString().split('T')[0],
        isDelivered: delivery.is_delivered || false,
        notes: delivery.notes || ''
      });
    }
  }, [delivery]);

  // Auto-match size when spoolSizes loads and we have a pending size to match
  useEffect(() => {
    if (pendingSizeMatch && spoolSizes && spoolSizes.length > 0) {
      console.log('🔄 spoolSizes loaded, attempting to match pending size:', pendingSizeMatch);
      matchSize(pendingSizeMatch, spoolSizes);
      setPendingSizeMatch(null); // Clear pending match
    }
  }, [spoolSizes, pendingSizeMatch]);

  const matchSize = (sizeToMatch, availableSizes) => {
    console.log('Matching size:', sizeToMatch);
    console.log('Available sizes:', availableSizes.map(s => s.size_label));
    
    // Try exact match (ignoring spaces and case)
    const normalizedOCRSize = sizeToMatch.replace(/\s/g, '').toLowerCase();
    console.log('Normalized OCR size:', normalizedOCRSize);
    
    let matchingSize = availableSizes.find(s => {
      const normalizedDBSize = s.size_label.replace(/\s/g, '').toLowerCase();
      console.log(`Comparing "${normalizedOCRSize}" with "${normalizedDBSize}"`);
      return normalizedDBSize === normalizedOCRSize;
    });

    // Try with different separators (x, X, *, ×)
    if (!matchingSize) {
      console.log('Exact match failed, trying pattern match...');
      const sizePattern = sizeToMatch.match(/(\d+)\s*[xX*×]\s*(\d+)/);
      if (sizePattern) {
        const [, width, height] = sizePattern;
        console.log(`Looking for size with width=${width}, height=${height}`);
        
        matchingSize = availableSizes.find(s => {
          const sizeMatch = s.size_label.match(/(\d+)\s*[xX*×]\s*(\d+)/);
          if (sizeMatch) {
            console.log(`Checking ${s.size_label}: width=${sizeMatch[1]}, height=${sizeMatch[2]}`);
            return sizeMatch[1] === width && sizeMatch[2] === height;
          }
          return false;
        });
      }
    }
    
    if (matchingSize) {
      console.log('✅ Size matched!', matchingSize.size_label, 'ID:', matchingSize.id);
      setFormData(prev => ({ ...prev, spoolSizeId: matchingSize.id }));
      toast.success(`Size matched: ${matchingSize.size_label}. Form auto-filled!`);
    } else {
      console.log('❌ No matching size found for:', sizeToMatch);
      toast.warning(`Size "${sizeToMatch}" not found. Please select manually.`);
    }
  };

  const handleOCRDataExtracted = (data, isMultiple) => {
    console.log('OCR Data Extracted:', data, 'isMultiple:', isMultiple);
    
    // If multiple deliveries, show batch modal
    if (isMultiple && Array.isArray(data) && data.length > 1) {
      console.log('Multiple deliveries detected, opening batch modal');
      setBatchDeliveries(data);
      setShowBatchModal(true);
      return;
    }
    
    // Single delivery - auto-fill form
    const singleData = Array.isArray(data) ? data[0] : data;
    
    // Auto-fill form with OCR data
    const updates = {};

    // Find matching company with fuzzy matching
    if (singleData.companyName && companiesData?.companies) {
      // Try exact match first
      let matchingCompany = companiesData.companies.find(c => 
        c.name.toLowerCase() === singleData.companyName.toLowerCase()
      );

      // Try partial match
      if (!matchingCompany) {
        matchingCompany = companiesData.companies.find(c => 
          c.name.toLowerCase().includes(singleData.companyName.toLowerCase()) ||
          singleData.companyName.toLowerCase().includes(c.name.toLowerCase())
        );
      }

      // Try fuzzy match (remove spaces, special chars)
      if (!matchingCompany) {
        const normalizeString = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
        const normalizedOCR = normalizeString(singleData.companyName);
        
        matchingCompany = companiesData.companies.find(c => {
          const normalizedCompany = normalizeString(c.name);
          return normalizedCompany.includes(normalizedOCR) || 
                 normalizedOCR.includes(normalizedCompany) ||
                 levenshteinDistance(normalizedOCR, normalizedCompany) <= 3;
        });
      }

      if (matchingCompany) {
        updates.companyId = matchingCompany.id;
        console.log('Matched Company:', matchingCompany.name, matchingCompany.id);
        toast.success(`Company matched: ${matchingCompany.name}`);
      } else {
        console.log('No matching company found for:', singleData.companyName);
        console.log('Available companies:', companiesData.companies.map(c => c.name));
        toast.warning(`Company "${singleData.companyName}" not found. Please select manually.`);
      }
    }

    // Set quantity
    if (singleData.quantity) {
      updates.quantity = singleData.quantity;
      console.log('Set Quantity:', singleData.quantity);
    }

    // Set date
    if (singleData.date) {
      updates.deliveryDate = singleData.date;
      console.log('Set Date:', singleData.date);
    }

    // Update form immediately
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      console.log('Updated Form Data:', newData);
      return newData;
    });

    // Scroll to form fields
    setTimeout(() => {
      const formElement = document.querySelector('form');
      if (formElement) {
        const firstInput = formElement.querySelector('select[name="companyId"]');
        if (firstInput) {
          firstInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 300);

    // Store size for matching when spoolSizes loads
    if (singleData.spoolSize) {
      console.log('OCR Size to match:', singleData.spoolSize);
      
      if (updates.companyId) {
        console.log('Company matched, setting pending size match...');
        setPendingSizeMatch(singleData.spoolSize);
        
        // Also try immediate match if sizes are already loaded
        if (spoolSizes && spoolSizes.length > 0) {
          console.log('Sizes already loaded, matching immediately...');
          matchSize(singleData.spoolSize, spoolSizes);
          setPendingSizeMatch(null);
        }
      } else {
        console.log('⚠️ Company not matched, cannot match size yet');
        toast.warning('Company not found. Please select company, then we\'ll match the size.');
      }
    }
    
    // If we have any updates, show success message
    if (Object.keys(updates).length > 0) {
      toast.success('Some fields auto-filled! Please review and complete the form below.');
    }
  };

  // Simple Levenshtein distance for fuzzy matching
  const levenshteinDistance = (str1, str2) => {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  const mutation = useMutation({
    mutationFn: async (data) => {
      const formDataToSend = new FormData();
      Object.keys(data).forEach(key => {
        formDataToSend.append(key, data[key]);
      });
      if (selectedFile) {
        formDataToSend.append('attachment', selectedFile);
      }

      if (delivery) {
        return api.put(`/deliveries/${delivery.id}`, data);
      }
      return api.post('/deliveries', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      queryClient.invalidateQueries(['dashboard']);
      toast.success(delivery ? 'Delivery updated successfully' : 'Delivery created successfully');
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const selectedSpoolSize = spoolSizes?.find(s => s.id === parseInt(formData.spoolSizeId));
  const calculatedTotal = selectedSpoolSize && formData.quantity 
    ? (parseFloat(selectedSpoolSize.unit_price) * parseInt(formData.quantity)).toFixed(2)
    : '0.00';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <h2 className="text-2xl font-bold">{delivery ? 'Edit Delivery' : 'Add Delivery'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* OCR Upload Section - Only for new deliveries */}
          {!delivery && (
            <div className="space-y-3 border-b border-gray-200 dark:border-gray-700 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Quick Add with Image (OCR)
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Upload a challan image to auto-fill the form
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOCR(!showOCR)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  {showOCR ? 'Hide' : 'Show'} OCR Upload
                </button>
              </div>
              
              {showOCR && (
                <OCRUpload onDataExtracted={handleOCRDataExtracted} />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Company *</label>
              <select
                name="companyId"
                value={formData.companyId}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Select Company</option>
                {companiesData?.companies?.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Spool Size *</label>
              <select
                name="spoolSizeId"
                value={formData.spoolSizeId}
                onChange={handleChange}
                className="input"
                required
                disabled={!formData.companyId}
              >
                <option value="">Select Size</option>
                {spoolSizes?.filter(s => s.is_active).map((size) => (
                  <option key={size.id} value={size.id}>
                    {size.size_label} - ₹{size.unit_price}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="input"
                placeholder="100"
                min="1"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Delivery Date *</label>
              <input
                type="date"
                name="deliveryDate"
                value={formData.deliveryDate}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
          </div>

          {selectedSpoolSize && formData.quantity && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Unit Price:</span>
                <span className="text-lg font-bold">₹{selectedSpoolSize.unit_price}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm font-medium">Total Amount:</span>
                <span className="text-xl font-bold text-primary-600">₹{calculatedTotal}</span>
              </div>
            </div>
          )}
          
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="isDelivered"
                checked={formData.isDelivered}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium">Mark as Delivered</span>
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input"
              rows="3"
              placeholder="Additional notes..."
            />
          </div>
          
          {!delivery && (
            <div>
              <label className="block text-sm font-medium mb-2">Attachment (Optional)</label>
              <input
                type="file"
                onChange={handleFileChange}
                className="input"
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <p className="text-xs text-gray-500 mt-1">
                Accepted: PDF, JPG, PNG (Max 5MB)
              </p>
            </div>
          )}
          
          <div className="flex space-x-3 pt-4">
            <button type="submit" disabled={mutation.isPending} className="btn btn-primary flex-1">
              {mutation.isPending ? 'Saving...' : 'Save Delivery'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
      
      {/* Batch Delivery Modal */}
      {showBatchModal && (
        <BatchDeliveryModal 
          deliveries={batchDeliveries}
          onClose={() => {
            setShowBatchModal(false);
            setBatchDeliveries([]);
            onClose(); // Close parent modal too
          }}
        />
      )}
    </div>
  );
};

export default DeliveryModal;
