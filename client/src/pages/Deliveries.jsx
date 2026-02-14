import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiSearch, FiFilter, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { format } from 'date-fns';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import DeliveryModal from '../components/DeliveryModal';

const Deliveries = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(null);
  const [filters, setFilters] = useState({
    isDelivered: '',
    startDate: '',
    endDate: ''
  });

  const { data, isLoading } = useQuery({
    queryKey: ['deliveries', search, filters],
    queryFn: async () => {
      // Only include non-empty filter values
      const params = { search };
      if (filters.isDelivered !== '') params.isDelivered = filters.isDelivered;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await api.get('/deliveries', { params });
      return response.data;
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id) => api.patch(`/deliveries/${id}/toggle-status`),
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveries']);
      toast.success('Status updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update status');
    }
  });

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

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this delivery?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (delivery) => {
    setEditingDelivery(delivery);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDelivery(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Deliveries</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage spool deliveries and challans</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <FiPlus />
          <span>Add Delivery</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by challan or company..."
              className="input pl-10"
            />
          </div>
          
          <select
            value={filters.isDelivered}
            onChange={(e) => setFilters({ ...filters, isDelivered: e.target.value })}
            className="input"
          >
            <option value="">All Status</option>
            <option value="false">Pending</option>
            <option value="true">Completed</option>
          </select>
          
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="input"
            placeholder="Start Date"
          />
          
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="input"
            placeholder="End Date"
          />
        </div>
      </div>

      {/* Deliveries Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Challan No.</th>
                  <th>Company</th>
                  <th>Size</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.deliveries?.map((delivery) => (
                  <tr key={delivery.id}>
                    <td className="font-medium">{delivery.challan_number}</td>
                    <td>{delivery.company_name}</td>
                    <td>{delivery.size_label}</td>
                    <td>{delivery.quantity}</td>
                    <td>₹{delivery.unit_price}</td>
                    <td>₹{delivery.total_amount.toLocaleString()}</td>
                    <td>{format(new Date(delivery.delivery_date), 'MMM dd, yyyy')}</td>
                    <td>
                      <button
                        onClick={() => toggleStatusMutation.mutate(delivery.id)}
                        className={`badge cursor-pointer ${delivery.is_delivered ? 'badge-success' : 'badge-warning'}`}
                      >
                        {delivery.is_delivered ? 'Delivered' : 'Pending'}
                      </button>
                    </td>
                    <td>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEdit(delivery)}
                          className="text-primary-600 hover:text-primary-700"
                        >
                          <FiEdit2 />
                        </button>
                        {isAdmin && (
                          <button 
                            onClick={() => handleDelete(delivery.id)}
                            className="text-red-600 hover:text-red-700"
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
        </div>
      )}

      {showModal && (
        <DeliveryModal
          delivery={editingDelivery}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Deliveries;
