import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FiX } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const SpoolSizeModal = ({ companyId, spoolSize, onClose }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    sizeLabel: '',
    unitPrice: '',
    description: ''
  });

  useEffect(() => {
    if (spoolSize) {
      setFormData({
        sizeLabel: spoolSize.size_label || '',
        unitPrice: spoolSize.unit_price || '',
        description: spoolSize.description || ''
      });
    }
  }, [spoolSize]);

  const mutation = useMutation({
    mutationFn: (data) => {
      if (spoolSize) {
        return api.put(`/spool-sizes/${spoolSize.id}`, data);
      }
      return api.post('/spool-sizes', { ...data, companyId });
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries(['spoolSizes', companyId]);
      queryClient.invalidateQueries(['company', companyId]);
      toast.success(spoolSize ? 'Spool size updated successfully' : 'Spool size created successfully');
      
      // If creating new size, redirect to delivery page
      if (!spoolSize && response.data) {
        const newSizeId = response.data.id;
        navigate(`/companies/${companyId}/spool-size/${newSizeId}`);
      } else {
        onClose();
      }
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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold">{spoolSize ? 'Edit Spool Size' : 'Add Spool Size'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <FiX className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Size Label *</label>
            <input
              type="text"
              name="sizeLabel"
              value={formData.sizeLabel}
              onChange={handleChange}
              className="input"
              placeholder="e.g., 29 x 45"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Unit Price (₹) *</label>
            <input
              type="number"
              name="unitPrice"
              value={formData.unitPrice}
              onChange={handleChange}
              className="input"
              placeholder="125.00"
              step="0.01"
              min="0"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input"
              rows="3"
              placeholder="Standard size for receipts"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button type="submit" disabled={mutation.isPending} className="btn btn-primary flex-1">
              {mutation.isPending ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SpoolSizeModal;
