import { useQuery } from '@tanstack/react-query';
import { FiPackage, FiTruck, FiDollarSign, FiTrendingUp } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { format } from 'date-fns';
import AIInsights from '../components/AIInsights';

const Dashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await api.get('/dashboard');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Companies',
      value: data?.companies?.active || 0,
      icon: FiPackage,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Total Deliveries',
      value: data?.deliveries?.total || 0,
      icon: FiTruck,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      title: 'Total Revenue',
      value: `₹${(data?.deliveries?.total_revenue || 0).toLocaleString()}`,
      icon: FiDollarSign,
      color: 'bg-purple-500',
      change: '+15%'
    },
    {
      title: 'Pending Deliveries',
      value: data?.deliveries?.pending_count || 0,
      icon: FiTrendingUp,
      color: 'bg-orange-500',
      change: '-5%'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's your overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <AIInsights />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Companies Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Top Companies by Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.topCompanies || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_revenue" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Deliveries */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Deliveries</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Challan No.</th>
                <th>Company</th>
                <th>Size</th>
                <th>Quantity</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.recentDeliveries?.map((delivery) => (
                <tr key={delivery.id}>
                  <td className="font-medium">{delivery.challan_number}</td>
                  <td>{delivery.company_name}</td>
                  <td>{delivery.size_label}</td>
                  <td>{delivery.quantity}</td>
                  <td>₹{delivery.total_amount.toLocaleString()}</td>
                  <td>{format(new Date(delivery.delivery_date), 'MMM dd, yyyy')}</td>
                  <td>
                    <span className={`badge ${delivery.is_delivered ? 'badge-success' : 'badge-warning'}`}>
                      {delivery.is_delivered ? 'Delivered' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
