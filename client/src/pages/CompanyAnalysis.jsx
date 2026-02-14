import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiArrowLeft, FiTrendingUp, FiPackage, FiDollarSign, FiCalendar, FiFilter } from 'react-icons/fi';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, startOfYear, endOfYear, eachDayOfInterval, startOfDay, endOfDay } from 'date-fns';
import api from '../services/api';

const CompanyAnalysis = () => {
  const { companyId } = useParams();
  const [viewType, setViewType] = useState('year'); // day, month, year
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showDeliveries, setShowDeliveries] = useState(false);

  // Fetch company details
  const { data: company } = useQuery({
    queryKey: ['company', companyId],
    queryFn: async () => {
      const response = await api.get(`/companies/${companyId}`);
      return response.data;
    }
  });

  // Fetch all deliveries for this company based on view type
  const { data: deliveriesData } = useQuery({
    queryKey: ['companyDeliveries', companyId, viewType, selectedYear, selectedMonth, selectedDate],
    queryFn: async () => {
      let startDate, endDate;
      
      if (viewType === 'day') {
        startDate = selectedDate;
        endDate = selectedDate;
      } else if (viewType === 'month') {
        startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
        const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
        endDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${lastDay}`;
      } else {
        startDate = `${selectedYear}-01-01`;
        endDate = `${selectedYear}-12-31`;
      }
      
      const response = await api.get('/deliveries', {
        params: { 
          companyId, 
          limit: 10000,
          startDate,
          endDate
        }
      });
      return response.data;
    }
  });

  // Fetch spool sizes
  const { data: spoolSizes } = useQuery({
    queryKey: ['spoolSizes', companyId],
    queryFn: async () => {
      const response = await api.get(`/spool-sizes/company/${companyId}`);
      return response.data;
    }
  });

  // Process data for charts based on view type
  const processChartData = () => {
    if (!deliveriesData?.deliveries) return [];

    if (viewType === 'day') {
      // Group by hour or show individual deliveries
      return deliveriesData.deliveries.map((d, index) => ({
        name: `Delivery ${index + 1}`,
        challan: d.challan_number,
        quantity: parseInt(d.quantity),
        revenue: parseFloat(d.total_amount),
        delivered: d.is_delivered ? parseFloat(d.total_amount) : 0,
        pending: !d.is_delivered ? parseFloat(d.total_amount) : 0,
        deliveryCount: 1
      }));
    } else if (viewType === 'month') {
      // Group by day
      const year = selectedYear;
      const month = selectedMonth;
      const daysInMonth = new Date(year, month, 0).getDate();
      const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

      return days.map(day => {
        const dayDeliveries = deliveriesData.deliveries.filter(d => {
          const deliveryDate = new Date(d.delivery_date);
          return deliveryDate.getDate() === day &&
                 deliveryDate.getMonth() + 1 === month &&
                 deliveryDate.getFullYear() === year;
        });

        const totalQuantity = dayDeliveries.reduce((sum, d) => sum + parseInt(d.quantity), 0);
        const totalAmount = dayDeliveries.reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
        const deliveredAmount = dayDeliveries
          .filter(d => d.is_delivered)
          .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
        const pendingAmount = dayDeliveries
          .filter(d => !d.is_delivered)
          .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);

        return {
          day: day,
          name: `${day}`,
          fullDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
          quantity: totalQuantity,
          revenue: totalAmount,
          delivered: deliveredAmount,
          pending: pendingAmount,
          deliveryCount: dayDeliveries.length
        };
      });
    } else {
      // Group by month (yearly view)
      const months = eachMonthOfInterval({
        start: startOfYear(new Date(selectedYear, 0, 1)),
        end: endOfYear(new Date(selectedYear, 0, 1))
      });

      return months.map(month => {
        const monthDeliveries = deliveriesData.deliveries.filter(d => {
          const deliveryDate = new Date(d.delivery_date);
          return deliveryDate.getMonth() === month.getMonth() && 
                 deliveryDate.getFullYear() === month.getFullYear();
        });

        const totalQuantity = monthDeliveries.reduce((sum, d) => sum + parseInt(d.quantity), 0);
        const totalAmount = monthDeliveries.reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
        const deliveredAmount = monthDeliveries
          .filter(d => d.is_delivered)
          .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
        const pendingAmount = monthDeliveries
          .filter(d => !d.is_delivered)
          .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);

        return {
          month: format(month, 'MMM'),
          fullMonth: format(month, 'MMMM yyyy'),
          quantity: totalQuantity,
          revenue: totalAmount,
          delivered: deliveredAmount,
          pending: pendingAmount,
          deliveryCount: monthDeliveries.length
        };
      });
    }
  };

  const processSizeWiseData = () => {
    if (!deliveriesData?.deliveries || !spoolSizes) return [];

    const sizeMap = new Map();

    deliveriesData.deliveries.forEach(delivery => {
      const size = spoolSizes.find(s => s.id === delivery.spool_size_id);
      if (!size) return;

      if (!sizeMap.has(size.size_label)) {
        sizeMap.set(size.size_label, {
          name: size.size_label,
          quantity: 0,
          amount: 0,
          deliveries: 0
        });
      }

      const data = sizeMap.get(size.size_label);
      data.quantity += parseInt(delivery.quantity);
      data.amount += parseFloat(delivery.total_amount);
      data.deliveries += 1;
    });

    return Array.from(sizeMap.values());
  };

  const calculateTotals = () => {
    if (!deliveriesData?.deliveries) return {
      totalDeliveries: 0,
      totalQuantity: 0,
      totalRevenue: 0,
      deliveredRevenue: 0,
      pendingRevenue: 0,
      avgOrderValue: 0
    };

    const deliveries = deliveriesData.deliveries;
    const totalQuantity = deliveries.reduce((sum, d) => sum + parseInt(d.quantity), 0);
    const totalRevenue = deliveries.reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
    const deliveredRevenue = deliveries
      .filter(d => d.is_delivered)
      .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);
    const pendingRevenue = deliveries
      .filter(d => !d.is_delivered)
      .reduce((sum, d) => sum + parseFloat(d.total_amount), 0);

    return {
      totalDeliveries: deliveries.length,
      totalQuantity,
      totalRevenue,
      deliveredRevenue,
      pendingRevenue,
      avgOrderValue: deliveries.length > 0 ? totalRevenue / deliveries.length : 0
    };
  };

  const chartData = processChartData();
  const sizeWiseData = processSizeWiseData();
  const totals = calculateTotals();

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const getChartTitle = () => {
    if (viewType === 'day') return `Deliveries on ${format(new Date(selectedDate), 'MMMM dd, yyyy')}`;
    if (viewType === 'month') return `Daily Breakdown - ${months.find(m => m.value === selectedMonth)?.label} ${selectedYear}`;
    return `Monthly Breakdown - ${selectedYear}`;
  };

  const getXAxisKey = () => {
    if (viewType === 'day') return 'name';
    if (viewType === 'month') return 'name';
    return 'month';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/reports" className="btn btn-secondary">
            <FiArrowLeft />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{company?.name}</h1>
            <p className="text-gray-600 dark:text-gray-400">Complete Analysis & Reports</p>
          </div>
        </div>

        <div className="flex space-x-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* View Type Selector */}
      <div className="card">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <FiFilter className="text-gray-600 dark:text-gray-400" />
            <span className="font-medium">View By:</span>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setViewType('day')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewType === 'day'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewType('month')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewType === 'month'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewType('year')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewType === 'year'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              Year
            </button>
          </div>

          {viewType === 'month' && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="input"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          )}

          {viewType === 'day' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input"
            />
          )}

          <button
            onClick={() => setShowDeliveries(!showDeliveries)}
            className={`ml-auto px-4 py-2 rounded-lg font-medium transition-colors ${
              showDeliveries
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {showDeliveries ? 'Hide' : 'Show'} Deliveries
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Deliveries</p>
              <p className="text-2xl font-bold">{totals.totalDeliveries}</p>
            </div>
            <FiPackage className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Quantity</p>
              <p className="text-2xl font-bold">{totals.totalQuantity.toLocaleString()}</p>
            </div>
            <FiTrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold">₹{totals.totalRevenue.toLocaleString()}</p>
            </div>
            <FiDollarSign className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Order Value</p>
              <p className="text-2xl font-bold">₹{totals.avgOrderValue.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
            </div>
            <FiCalendar className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Revenue Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Revenue Status</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Delivered</span>
                <span className="text-sm font-bold text-green-600">
                  ₹{totals.deliveredRevenue.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-green-500 h-3 rounded-full"
                  style={{ 
                    width: `${totals.totalRevenue > 0 ? (totals.deliveredRevenue / totals.totalRevenue * 100) : 0}%` 
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Pending</span>
                <span className="text-sm font-bold text-orange-600">
                  ₹{totals.pendingRevenue.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-orange-500 h-3 rounded-full"
                  style={{ 
                    width: `${totals.totalRevenue > 0 ? (totals.pendingRevenue / totals.totalRevenue * 100) : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
              <span className="font-semibold">
                {totals.totalDeliveries > 0 
                  ? ((deliveriesData.deliveries.filter(d => d.is_delivered).length / totals.totalDeliveries * 100).toFixed(1))
                  : 0}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Active Spool Sizes</span>
              <span className="font-semibold">{spoolSizes?.filter(s => s.is_active).length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Year</span>
              <span className="font-semibold">{selectedYear}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{getChartTitle()} - Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={getXAxisKey()} />
            <YAxis />
            <Tooltip 
              formatter={(value) => `₹${value.toLocaleString()}`}
            />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} name="Total Revenue" />
            <Line type="monotone" dataKey="delivered" stroke="#10b981" strokeWidth={2} name="Delivered" />
            <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} name="Pending" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Quantity Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">{getChartTitle()} - Quantity</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={getXAxisKey()} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="quantity" fill="#0ea5e9" name="Quantity" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Size-wise Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Size-wise Revenue Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={sizeWiseData}
                dataKey="amount"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(entry) => `${entry.name}: ₹${entry.amount.toLocaleString()}`}
              >
                {sizeWiseData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Size-wise Details</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {sizeWiseData.map((size, index) => (
              <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold">{size.name}</span>
                  <span className="text-sm badge badge-info">{size.deliveries} deliveries</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
                    <span className="ml-2 font-medium">{size.quantity}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Revenue:</span>
                    <span className="ml-2 font-medium">₹{size.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">
          {viewType === 'day' ? 'Delivery Breakdown' : viewType === 'month' ? 'Daily Breakdown' : 'Monthly Breakdown'}
        </h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>{viewType === 'day' ? 'Challan' : viewType === 'month' ? 'Day' : 'Month'}</th>
                <th>Deliveries</th>
                <th>Quantity</th>
                <th>Revenue</th>
                <th>Delivered</th>
                <th>Pending</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((item, index) => (
                <tr key={index}>
                  <td className="font-medium">
                    {viewType === 'day' ? item.challan : viewType === 'month' ? item.name : item.fullMonth}
                  </td>
                  <td>{item.deliveryCount}</td>
                  <td>{item.quantity.toLocaleString()}</td>
                  <td>₹{item.revenue.toLocaleString()}</td>
                  <td className="text-green-600">₹{item.delivered.toLocaleString()}</td>
                  <td className="text-orange-600">₹{item.pending.toLocaleString()}</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50 dark:bg-gray-800">
                <td>Total</td>
                <td>{totals.totalDeliveries}</td>
                <td>{totals.totalQuantity.toLocaleString()}</td>
                <td>₹{totals.totalRevenue.toLocaleString()}</td>
                <td className="text-green-600">₹{totals.deliveredRevenue.toLocaleString()}</td>
                <td className="text-orange-600">₹{totals.pendingRevenue.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Deliveries Section */}
      {showDeliveries && deliveriesData?.deliveries && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Detailed Deliveries ({deliveriesData.deliveries.length} records)
          </h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Challan No.</th>
                  <th>Date</th>
                  <th>Spool Size</th>
                  <th>Quantity</th>
                  <th>Price/Unit</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {deliveriesData.deliveries.map((delivery) => {
                  const size = spoolSizes?.find(s => s.id === delivery.spool_size_id);
                  return (
                    <tr key={delivery.id}>
                      <td className="font-medium">{delivery.challan_number}</td>
                      <td>{format(new Date(delivery.delivery_date), 'MMM dd, yyyy')}</td>
                      <td>{size?.size_label || 'N/A'}</td>
                      <td>{delivery.quantity}</td>
                      <td>₹{parseFloat(delivery.unit_price).toLocaleString()}</td>
                      <td className="font-semibold">₹{parseFloat(delivery.total_amount).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${delivery.is_delivered ? 'badge-success' : 'badge-warning'}`}>
                          {delivery.is_delivered ? 'Completed' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyAnalysis;
