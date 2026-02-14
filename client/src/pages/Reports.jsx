import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiDownload, FiCalendar } from 'react-icons/fi';
import api from '../services/api';

const Reports = () => {
  const [reportType, setReportType] = useState('company-wise');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  const { data, isLoading } = useQuery({
    queryKey: ['reports', reportType, dateRange],
    queryFn: async () => {
      const response = await api.get(`/reports/${reportType}`, { 
        params: dateRange 
      });
      return response.data;
    },
    enabled: !!reportType
  });

  const exportToCSV = () => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Reports</h1>
        <p className="text-gray-600 dark:text-gray-400">Generate and export business reports</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input"
            >
              <option value="company-wise">Company-wise Report</option>
              <option value="size-wise">Size-wise Report</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="input"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="input"
            />
          </div>
          
          <div className="flex items-end">
            <button onClick={exportToCSV} className="btn btn-primary w-full flex items-center justify-center space-x-2">
              <FiDownload />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Report Data */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            {reportType === 'company-wise' ? 'Company-wise Report' : 'Size-wise Report'}
          </h3>
          
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  {reportType === 'company-wise' ? (
                    <>
                      <th>Company Name</th>
                      <th>Contact Person</th>
                      <th>Total Deliveries</th>
                      <th>Total Quantity</th>
                      <th>Total Amount</th>
                      <th>Delivered Amount</th>
                      <th>Pending Amount</th>
                    </>
                  ) : (
                    <>
                      <th>Size Label</th>
                      <th>Company</th>
                      <th>Delivery Count</th>
                      <th>Total Quantity</th>
                      <th>Total Amount</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {data?.map((row, index) => (
                  <tr key={index}>
                    {reportType === 'company-wise' ? (
                      <>
                        <td className="font-medium">
                          <Link 
                            to={`/reports/company/${row.id}`}
                            className="text-primary-600 hover:underline"
                          >
                            {row.name}
                          </Link>
                        </td>
                        <td>{row.contact_person}</td>
                        <td>{row.total_deliveries}</td>
                        <td>{row.total_quantity || 0}</td>
                        <td>₹{(parseFloat(row.total_amount) || 0).toLocaleString()}</td>
                        <td>₹{(parseFloat(row.delivered_amount) || 0).toLocaleString()}</td>
                        <td>₹{(parseFloat(row.pending_amount) || 0).toLocaleString()}</td>
                      </>
                    ) : (
                      <>
                        <td className="font-medium">{row.size_label}</td>
                        <td>{row.company_name}</td>
                        <td>{row.delivery_count}</td>
                        <td>{row.total_quantity || 0}</td>
                        <td>₹{(parseFloat(row.total_amount) || 0).toLocaleString()}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
