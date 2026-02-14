import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiEdit2, FiTrash2, FiPackage } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const GlobalSpoolSizes = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingSize, setEditingSize] = useState(null);
  const [formData, setFormData] = useState({
    sizeLabel: '',
    description: ''
  });

  // Get all unique spool sizes across all companies
  const { data: allSizes, isLoading } = useQuery({
    queryKey: ['allSpoolSizes'],
    queryFn: async () => {
      // Get all companies
      const companiesRes = await api.get('/companies', { params: { limit: 1000 } });
      const companies = companiesRes.data.companies;
      
      // Get spool sizes for all companies
      const sizesMap = new Map();
      
      for (const company of companies) {
        const sizesRes = await api.get(`/spool-sizes/company/${company.id}`);
        sizesRes.data.forEach(size => {
          if (!sizesMap.has(size.size_label)) {
            sizesMap.set(size.size_label, {
              label: size.size_label,
              description: size.description,
              companies: []
            });
          }
          sizesMap.get(size.size_label).companies.push({
            companyId: company.id,
            companyName: company.name,
            price: size.unit_price,
            sizeId: size.id
          });
        });
      }
      
      return Array.from(sizesMap.values());
    }
  });

  const handleAddToCompany = (sizeLabel) => {
    // This would open a modal to select company and set price
    toast.info('Select a company to add this size');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Global Spool Sizes</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage spool sizes across all companies</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allSizes?.map((size, index) => (
            <div key={index} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold">{size.label}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{size.description || 'No description'}</p>
                </div>
                <FiPackage className="w-6 h-6 text-primary-600" />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium">Used in {size.companies.length} companies:</p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {size.companies.map((company, idx) => (
                    <div key={idx} className="text-sm p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div className="flex justify-between">
                        <span className="font-medium">{company.companyName}</span>
                        <span className="text-primary-600">₹{company.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GlobalSpoolSizes;
