import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tantml:react-query';
import { FiPlus, FiPackage } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const ManageGlobalSizes = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    sizeLabel: '',
    description: ''
  });

  const { data: globalSizes, isLoading } = useQuery({
    queryKey: ['globalSpoolSizes'],
    queryFn: async () => {
      const response = await api.get('/global-spool-sizes');
      return response.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/global-spool-sizes', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['globalSpoolSizes']);
      toast.success('Global spool size created successfully');
      setShowModal(false);
      setFormData({ sizeLabel: '', description: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create size');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Global Spool Sizes</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage spool sizes available across all companies
          </p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setShowModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <FiPlus />
            <span>Add Global Size</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {globalSizes?.map((size) => (
            <div key={size.id} className="card">
              <div className="flex items-center space-x-3 mb-3">
                <FiPackage className="w-8 h-8 text-primary-600" />
                <div>
                  <h3 className="text-xl font-bold">{size.size_label}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {size.description || 'No description'}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <span className={`badge ${size.is_active ? 'badge-success' : 'badge-danger'}`}>
                  {size.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Size Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Add Global Spool Size</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Size Label *</label>
                <input
                  type="text"
                  value={formData.sizeLabel}
                  onChange={(e) => setFormData({ ...formData, sizeLabel: e.target.value })}
                  className="input"
                  placeholder="e.g., 29 x 45"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows="3"
                  placeholder="Standard size for receipts"
                />
              </div>
              
              <div className="flex space-x-3">
                <button type="submit" disabled={createMutation.isPending} className="btn btn-primary flex-1">
                  {createMutation.isPending ? 'Creating...' : 'Create'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageGlobalSizes;
