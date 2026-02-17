import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiX, FiCheck, FiEdit2, FiTrash2, FiSave } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const BatchDeliveryModal = ({ deliveries, onClose }) => {
  const queryClient = useQueryClient();
  const [deliveryList, setDeliveryList] = useState(
    deliveries.map((d, index) => ({
      ...d,
      id: index,
      isEditing: false,
      matched: false,
      companyId: null,
      spoolSizeId: null,
      error: null
    }))
  );

  // Fetch companies
  const { data: companiesData } = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const response = await api.get('/companies', { params: { limit: 100 } });
      return response.data;
    }
  });

  // Fetch all spool sizes
  const { data: allSpoolSizes } = useQuery({
    queryKey: ['allSpoolSizes'],
    queryFn: async () => {
      const response = await api.get('/spool-sizes');
      return response.data;
    }
  });

  // Auto-match companies and sizes when data loads
  useState(() => {
    if (companiesData?.companies && allSpoolSizes) {
      autoMatchDeliveries();
    }
  }, [companiesData, allSpoolSizes]);

  const autoMatchDeliveries = () => {
    if (!companiesData?.companies || !allSpoolSizes) return;

    const updated = deliveryList.map(delivery => {
      // Match company
      let matchedCompany = null;
      if (delivery.companyName) {
        matchedCompany = findMatchingCompany(delivery.companyName, companiesData.companies);
      }

      // Match size
      let matchedSize = null;
      if (delivery.spoolSize && matchedCompany) {
        const companySizes = allSpoolSizes.filter(s => s.company_id === matchedCompany.id && s.is_active);
        matchedSize = findMatchingSize(delivery.spoolSize, companySizes);
      }

      return {
        ...delivery,
        companyId: matchedCompany?.id || null,
        spoolSizeId: matchedSize?.id || null,
        matched: !!(matchedCompany && matchedSize),
        error: !matchedCompany ? 'Company not found' : !matchedSize ? 'Size not found' : null
      };
    });

    setDeliveryList(updated);
  };

  const findMatchingCompany = (companyName, companies) => {
    // Exact match
    let match = companies.find(c => c.name.toLowerCase() === companyName.toLowerCase());
    if (match) return match;

    // Partial match
    match = companies.find(c => 
      c.name.toLowerCase().includes(companyName.toLowerCase()) ||
      companyName.toLowerCase().includes(c.name.toLowerCase())
    );
    if (match) return match;

    // Fuzzy match
    const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normalizedName = normalize(companyName);
    match = companies.find(c => {
      const normalizedCompany = normalize(c.name);
      return normalizedCompany.includes(normalizedName) || 
             normalizedName.includes(normalizedCompany);
    });

    return match;
  };

  const findMatchingSize = (sizeStr, sizes) => {
    const normalizedOCR = sizeStr.replace(/\s/g, '').toLowerCase();
    
    // Exact match
    let match = sizes.find(s => 
      s.size_label.replace(/\s/g, '').toLowerCase() === normalizedOCR
    );
    if (match) return match;

    // Pattern match
    const sizePattern = sizeStr.match(/(\d+)\s*[xX*×]\s*(\d+)/);
    if (sizePattern) {
      const [, width, height] = sizePattern;
      match = sizes.find(s => {
        const sizeMatch = s.size_label.match(/(\d+)\s*[xX*×]\s*(\d+)/);
        return sizeMatch && sizeMatch[1] === width && sizeMatch[2] === height;
      });
    }

    return match;
  };

  const handleEdit = (id) => {
    setDeliveryList(prev => prev.map(d => 
      d.id === id ? { ...d, isEditing: true } : d
    ));
  };

  const handleSaveEdit = (id) => {
    setDeliveryList(prev => prev.map(d => 
      d.id === id ? { ...d, isEditing: false } : d
    ));
  };

  const handleDelete = (id) => {
    setDeliveryList(prev => prev.filter(d => d.id !== id));
    toast.success('Delivery removed from batch');
  };

  const handleFieldChange = (id, field, value) => {
    setDeliveryList(prev => prev.map(d => {
      if (d.id === id) {
        const updated = { ...d, [field]: value };
        
        // If company changed, reset size and re-match
        if (field === 'companyId' && allSpoolSizes) {
          const companySizes = allSpoolSizes.filter(s => s.company_id === parseInt(value) && s.is_active);
          const matchedSize = findMatchingSize(d.spoolSize, companySizes);
          updated.spoolSizeId = matchedSize?.id || null;
          updated.matched = !!(value && matchedSize);
          updated.error = !matchedSize ? 'Size not found' : null;
        }
        
        return updated;
      }
      return d;
    }));
  };

  const mutation = useMutation({
    mutationFn: async (deliveriesToCreate) => {
      const results = await Promise.all(
        deliveriesToCreate.map(delivery => 
          api.post('/deliveries', {
            companyId: delivery.companyId,
            spoolSizeId: delivery.spoolSizeId,
            quantity: delivery.quantity,
            deliveryDate: delivery.date || new Date().toISOString().split('T')[0],
            isDelivered: false,
            notes: `Batch OCR: ${delivery.companyName} - ${delivery.spoolSize}`
          })
        )
      );
      return results;
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries(['deliveries']);
      queryClient.invalidateQueries(['dashboard']);
      toast.success(`${results.length} deliveries created successfully!`);
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create deliveries');
    }
  });

  const handleSubmitAll = () => {
    const validDeliveries = deliveryList.filter(d => d.companyId && d.spoolSizeId && d.quantity);
    
    if (validDeliveries.length === 0) {
      toast.error('No valid deliveries to create. Please fix errors first.');
      return;
    }

    if (validDeliveries.length < deliveryList.length) {
      const invalid = deliveryList.length - validDeliveries.length;
      if (!window.confirm(`${invalid} deliveries have errors and will be skipped. Continue with ${validDeliveries.length} valid deliveries?`)) {
        return;
      }
    }

    mutation.mutate(validDeliveries);
  };

  const getSpoolSizesForCompany = (companyId) => {
    if (!allSpoolSizes || !companyId) return [];
    return allSpoolSizes.filter(s => s.company_id === parseInt(companyId) && s.is_active);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <div>
            <h2 className="text-2xl font-bold">Batch Add Deliveries</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {deliveryList.length} deliveries extracted • {deliveryList.filter(d => d.matched).length} auto-matched
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FiX size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {deliveryList.map((delivery, index) => (
            <div 
              key={delivery.id} 
              className={`border rounded-lg p-4 ${
                delivery.matched 
                  ? 'border-green-300 bg-green-50 dark:bg-green-900/20' 
                  : 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-gray-700 dark:text-gray-300">
                    #{index + 1}
                  </span>
                  {delivery.matched ? (
                    <span className="flex items-center text-green-600 text-sm">
                      <FiCheck className="mr-1" /> Auto-matched
                    </span>
                  ) : (
                    <span className="text-yellow-600 text-sm">
                      ⚠️ {delivery.error || 'Needs review'}
                    </span>
                  )}
                </div>
                <div className="flex space-x-2">
                  {delivery.isEditing ? (
                    <button
                      onClick={() => handleSaveEdit(delivery.id)}
                      className="text-green-600 hover:text-green-700"
                      title="Save"
                    >
                      <FiSave size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEdit(delivery.id)}
                      className="text-blue-600 hover:text-blue-700"
                      title="Edit"
                    >
                      <FiEdit2 size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(delivery.id)}
                    className="text-red-600 hover:text-red-700"
                    title="Remove"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Company *</label>
                  {delivery.isEditing ? (
                    <select
                      value={delivery.companyId || ''}
                      onChange={(e) => handleFieldChange(delivery.id, 'companyId', e.target.value)}
                      className="input text-sm"
                    >
                      <option value="">Select Company</option>
                      {companiesData?.companies?.map((company) => (
                        <option key={company.id} value={company.id}>
                          {company.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-sm font-medium">
                      {delivery.companyId 
                        ? companiesData?.companies?.find(c => c.id === delivery.companyId)?.name 
                        : <span className="text-red-600">{delivery.companyName || 'Not found'}</span>
                      }
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Size *</label>
                  {delivery.isEditing ? (
                    <select
                      value={delivery.spoolSizeId || ''}
                      onChange={(e) => handleFieldChange(delivery.id, 'spoolSizeId', e.target.value)}
                      className="input text-sm"
                      disabled={!delivery.companyId}
                    >
                      <option value="">Select Size</option>
                      {getSpoolSizesForCompany(delivery.companyId).map((size) => (
                        <option key={size.id} value={size.id}>
                          {size.size_label} - ₹{size.unit_price}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-sm font-medium">
                      {delivery.spoolSizeId 
                        ? allSpoolSizes?.find(s => s.id === delivery.spoolSizeId)?.size_label 
                        : <span className="text-red-600">{delivery.spoolSize || 'Not found'}</span>
                      }
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Quantity *</label>
                  {delivery.isEditing ? (
                    <input
                      type="number"
                      value={delivery.quantity || ''}
                      onChange={(e) => handleFieldChange(delivery.id, 'quantity', e.target.value)}
                      className="input text-sm"
                      min="1"
                    />
                  ) : (
                    <div className="text-sm font-medium">{delivery.quantity}</div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Date</label>
                  {delivery.isEditing ? (
                    <input
                      type="date"
                      value={delivery.date || new Date().toISOString().split('T')[0]}
                      onChange={(e) => handleFieldChange(delivery.id, 'date', e.target.value)}
                      className="input text-sm"
                    />
                  ) : (
                    <div className="text-sm font-medium">
                      {delivery.date || new Date().toISOString().split('T')[0]}
                    </div>
                  )}
                </div>
              </div>

              {delivery.spoolSizeId && delivery.quantity && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between text-sm">
                    <span>Unit Price:</span>
                    <span className="font-medium">
                      ₹{allSpoolSizes?.find(s => s.id === delivery.spoolSizeId)?.unit_price || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold mt-1">
                    <span>Total Amount:</span>
                    <span className="text-primary-600">
                      ₹{(
                        (allSpoolSizes?.find(s => s.id === delivery.spoolSizeId)?.unit_price || 0) * 
                        (delivery.quantity || 0)
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700 sticky bottom-0 bg-white dark:bg-gray-800">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {deliveryList.filter(d => d.companyId && d.spoolSizeId && d.quantity).length} of {deliveryList.length} ready to create
          </div>
          <div className="flex space-x-3">
            <button onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button 
              onClick={handleSubmitAll} 
              disabled={mutation.isPending || deliveryList.length === 0}
              className="btn btn-primary"
            >
              {mutation.isPending ? 'Creating...' : `Create ${deliveryList.filter(d => d.companyId && d.spoolSizeId).length} Deliveries`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchDeliveryModal;
