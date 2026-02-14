import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import SpoolSizeModal from '../components/SpoolSizeModal';

const CompanyDetail = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [showSpoolModal, setShowSpoolModal] = useState(false);
  const [editingSpool, setEditingSpool] = useState(null);

  const { data: company } = useQuery({
    queryKey: ['company', id],
    queryFn: async () => {
      const response = await api.get(`/companies/${id}`);
      return response.data;
    }
  });

  const { data: spoolSizes } = useQuery({
    queryKey: ['spoolSizes', id],
    queryFn: async () => {
      const response = await api.get(`/spool-sizes/company/${id}`);
      return response.data;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['companyStats', id],
    queryFn: async () => {
      const response = await api.get(`/companies/${id}/stats`);
      return response.data;
    }
  });

  const { data: dashboard } = useQuery({
    queryKey: ['companyDashboard', id],
    queryFn: async () => {
      const response = await api.get(`/dashboard/company/${id}`);
      return response.data;
    }
  });

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/spool-sizes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['spoolSizes']);
      toast.success('Spool size deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to delete spool size');
    }
  });

  const handleDelete = (spoolId) => {
    if (window.confirm('Are you sure you want to delete this spool size?')) {
      deleteMutation.mutate(spoolId);
    }
  };

  const handleEdit = (spool) => {
    setEditingSpool(spool);
    setShowSpoolModal(true);
  };

  const handleCloseModal = () => {
    setShowSpoolModal(false);
    setEditingSpool(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/companies" className="btn btn-secondary">
          <FiArrowLeft />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{company?.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{company?.contact_person}</p>
        </div>
      </div>

      {/* Company Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Deliveries</p>
          <p className="text-2xl font-bold">{stats?.total_deliveries || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Spools</p>
          <p className="text-2xl font-bold">{(parseInt(stats?.delivered_quantity) + parseInt(stats?.pending_quantity)) || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Delivered Value</p>
          <p className="text-2xl font-bold">₹{(parseFloat(stats?.delivered_amount) || 0).toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pending Value</p>
          <p className="text-2xl font-bold">₹{(parseFloat(stats?.pending_amount) || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Size Breakdown Chart */}
      {dashboard?.sizeBreakdown && dashboard.sizeBreakdown.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Size-wise Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboard.sizeBreakdown}
                dataKey="total_amount"
                nameKey="size_label"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {dashboard.sizeBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Spool Sizes */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Spool Sizes</h3>
          <button onClick={() => setShowSpoolModal(true)} className="btn btn-primary flex items-center space-x-2">
            <FiPlus />
            <span>Add Size</span>
          </button>
        </div>
        
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Size Label</th>
                <th>Unit Price</th>
                <th>Description</th>
                <th>Deliveries</th>
                <th>Total Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {spoolSizes?.map((size) => (
                <tr key={size.id}>
                  <td className="font-medium">{size.size_label}</td>
                  <td>₹{size.unit_price}</td>
                  <td>{size.description || '-'}</td>
                  <td>{size.delivery_count}</td>
                  <td>{size.total_quantity || 0}</td>
                  <td>
                    <span className={`badge ${size.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {size.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="flex space-x-2">
                      <Link
                        to={`/companies/${id}/spool-size/${size.id}`}
                        className="text-xs px-3 py-1 bg-primary-600 text-white rounded hover:bg-primary-700"
                        title="Manage Deliveries"
                      >
                        Manage
                      </Link>
                      <button 
                        onClick={() => handleEdit(size)}
                        className="text-primary-600 hover:text-primary-700"
                        title="Edit"
                      >
                        <FiEdit2 />
                      </button>
                      {isAdmin && (
                        <button 
                          onClick={() => handleDelete(size.id)}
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
      </div>

      {showSpoolModal && (
        <SpoolSizeModal
          companyId={id}
          spoolSize={editingSpool}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default CompanyDetail;
