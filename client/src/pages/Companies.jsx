import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import CompanyModal from '../components/CompanyModal';

const Companies = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['companies', search],
    queryFn: async () => {
      const response = await api.get('/companies', { params: { search } });
      return response.data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/companies/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['companies']);
      toast.success('Company deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to delete company');
    }
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCompany(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Companies</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your client companies</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary flex items-center space-x-2">
          <FiPlus />
          <span>Add Company</span>
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            className="input pl-10"
          />
        </div>
      </div>

      {/* Companies Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.companies?.map((company) => (
            <div key={company.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{company.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{company.contact_person}</p>
                </div>
                <span className={`badge ${company.is_active ? 'badge-success' : 'badge-danger'}`}>
                  {company.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div className="space-y-2 text-sm mb-4">
                <p><span className="text-gray-600 dark:text-gray-400">Phone:</span> {company.phone}</p>
                <p><span className="text-gray-600 dark:text-gray-400">GST:</span> {company.gst_number || 'N/A'}</p>
                <p><span className="text-gray-600 dark:text-gray-400">Deliveries:</span> {company.delivery_count}</p>
                <p><span className="text-gray-600 dark:text-gray-400">Revenue:</span> ₹{(parseFloat(company.total_delivered_amount) || 0).toLocaleString()}</p>
              </div>
              
              <div className="flex space-x-2">
                <Link to={`/companies/${company.id}`} className="btn btn-secondary flex-1 flex items-center justify-center space-x-1">
                  <FiEye />
                  <span>View</span>
                </Link>
                <button onClick={() => handleEdit(company)} className="btn btn-secondary">
                  <FiEdit2 />
                </button>
                {isAdmin && (
                  <button onClick={() => handleDelete(company.id)} className="btn btn-danger">
                    <FiTrash2 />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <CompanyModal
          company={editingCompany}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Companies;
