import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FiX } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const DeliveryModal = ({ delivery, onClose }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    companyId: '',
    spoolSizeId: '',
    quantity: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    isDelivered: false,
    notes: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);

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
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full my-8">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold">{delivery ? 'Edit Delivery' : 'Add Delivery'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <FiX className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
    </div>
  );
};

export default DeliveryModal;
