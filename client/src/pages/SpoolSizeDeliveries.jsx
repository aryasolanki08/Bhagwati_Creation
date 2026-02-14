import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiPlus, FiEdit2, FiTrash2, FiCalendar, FiPackage } from 'react-icons/fi';
import { format } from 'date-fns';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const SpoolSizeDeliveries = () => {
  const { companyId, sizeId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    quantity: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    isDelivered: false,
    notes: ''
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch company details
  const { data: company } = useQuery({
    queryKey: ['company', companyId],
    queryFn: async () => {
      const response = await api.get(`/companies/${companyId}`);
      return response.data;
    }
  });

  // Fetch spool size details
  const { data: spoolSizes } = useQuery({
    queryKey: ['spoolSizes', companyId],
    queryFn: async () => {
      const response = await api.get(`/spool-sizes/company/${companyId}`);
      return response.data;
    }
  });

  const spoolSize = spoolSizes?.find(s => s.id === parseInt(sizeId));

  // Fetch deliveries for this spool size
  const { data: deliveriesData, isLoading } = useQuery({
    queryKey: ['deliveries', companyId, sizeId],
    queryFn: async () => {
      const response = await api.get('/deliveries', {
        params: { companyId, spoolSizeId: sizeId, limit: 100 }
      });
      return response.data;
    }
  });

  // Create delivery mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const formDataToSend = new FormData();
      formDataToSend.append('companyId', companyId);
      formDataToSend.append('spoolSizeId', sizeId);
      formDataToSend.append('quantity', data.quantity);
      formDataToSend.append('deliveryDate', data.deliveryDate);
      formDataToSend.append('isDelivered', data.isDelivered);
      formDataToSend.append('notes', data.notes);

      return api.post('/deliveries', formDataToSend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      queryClient.invalidateQueries(['dashboard']);
      queryClient.invalidateQueries(['company', companyId]);
      toast.success('Delivery added successfully');
      setFormData({
        quantity: '',
        deliveryDate: new Date().toISOString().split('T')[0],
        isDelivered: false,
        notes: ''
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to add delivery');
    }
  });

  // Update delivery mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return api.put(`/deliveries/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      toast.success('Delivery updated successfully');
      setEditingId(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update delivery');
    }
  });

  // Delete delivery mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/deliveries/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      toast.success('Delivery deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to delete delivery');
    }
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: (id) => api.patch(`/deliveries/${id}/toggle-status`),
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      toast.success('Status updated successfully');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (delivery) => {
    setEditingId(delivery.id);
    setFormData({
      quantity: delivery.quantity,
      deliveryDate: delivery.delivery_date,
      isDelivered: delivery.is_delivered,
      notes: delivery.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      quantity: '',
      deliveryDate: new Date().toISOString().split('T')[0],
      isDelivered: false,
      notes: ''
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this delivery?')) {
      deleteMutation.mutate(id);
    }
  };

  const totalQuantity = deliveriesData?.deliveries?.reduce((sum, d) => sum + parseInt(d.quantity), 0) || 0;
  const totalAmount = spoolSize ? totalQuantity * parseFloat(spoolSize.unit_price) : 0;
  const deliveredCount = deliveriesData?.deliveries?.filter(d => d.is_delivered).length || 0;
  const pendingCount = deliveriesData?.deliveries?.filter(d => !d.is_delivered).length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to={`/companies/${companyId}`} className="btn btn-secondary">
            <FiArrowLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{company?.name}</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Spool Size: {spoolSize?.size_label} - ₹{spoolSize?.unit_price} per unit
            </p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Deliveries</p>
          <p className="text-2xl font-bold">{deliveriesData?.deliveries?.length || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Quantity</p>
          <p className="text-2xl font-bold">{totalQuantity}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Value</p>
          <p className="text-2xl font-bold">₹{totalAmount.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Status</p>
          <div className="flex space-x-2">
            <span className="badge badge-success">{deliveredCount} Delivered</span>
            <span className="badge badge-warning">{pendingCount} Pending</span>
          </div>
        </div>
      </div>

      {/* Add/Edit Delivery Form */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <FiPlus />
          <span>{editingId ? 'Edit Delivery' : 'Add New Delivery'}</span>
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Quantity *</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="input"
                placeholder="Enter quantity"
                min="1"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Delivery Date *</label>
              <input
                type="date"
                value={formData.deliveryDate}
                onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                className="input"
                required
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center space-x-2 mb-2">
                <input
                  type="checkbox"
                  checked={formData.isDelivered}
                  onChange={(e) => setFormData({ ...formData, isDelivered: e.target.checked })}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium">Mark as Delivered</span>
              </label>
            </div>
          </div>

          {formData.quantity && spoolSize && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Amount for this delivery:</span>
                <span className="text-xl font-bold text-primary-600">
                  ₹{(parseInt(formData.quantity) * parseFloat(spoolSize.unit_price)).toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input"
              rows="2"
              placeholder="Additional notes (optional)"
            />
          </div>

          <div className="flex space-x-3">
            <button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn btn-primary"
            >
              {editingId ? 'Update Delivery' : 'Add Delivery'}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={handleCancelEdit}
                className="btn btn-secondary"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Deliveries List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <FiPackage />
          <span>Delivery Records</span>
        </h3>

        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : deliveriesData?.deliveries?.length === 0 ? (
          <div className="text-center py-12">
            <FiPackage className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No deliveries yet. Add your first delivery above.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Challan No.</th>
                  <th>Date</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deliveriesData?.deliveries?.map((delivery) => (
                  <tr key={delivery.id} className={editingId === delivery.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''}>
                    <td className="font-medium">{delivery.challan_number}</td>
                    <td>{format(new Date(delivery.delivery_date), 'MMM dd, yyyy')}</td>
                    <td>{delivery.quantity}</td>
                    <td>₹{delivery.unit_price}</td>
                    <td className="font-semibold">₹{delivery.total_amount.toLocaleString()}</td>
                    <td>
                      <button
                        onClick={() => toggleStatusMutation.mutate(delivery.id)}
                        className={`badge cursor-pointer ${delivery.is_delivered ? 'badge-success' : 'badge-warning'}`}
                      >
                        {delivery.is_delivered ? 'Delivered' : 'Pending'}
                      </button>
                    </td>
                    <td className="max-w-xs truncate">{delivery.notes || '-'}</td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(delivery)}
                          className="text-primary-600 hover:text-primary-700"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(delivery.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpoolSizeDeliveries;
