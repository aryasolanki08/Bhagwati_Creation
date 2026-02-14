import { Link } from 'react-router-dom';
import { FiPackage, FiTruck, FiBarChart2, FiShield, FiClock, FiUsers } from 'react-icons/fi';

const Landing = () => {
  const features = [
    {
      icon: FiPackage,
      title: 'Company Management',
      description: 'Manage multiple client companies with detailed records and pricing'
    },
    {
      icon: FiTruck,
      title: 'Delivery Tracking',
      description: 'Track spool deliveries with auto-generated challan numbers'
    },
    {
      icon: FiBarChart2,
      title: 'Analytics Dashboard',
      description: 'Real-time insights and revenue analytics'
    },
    {
      icon: FiShield,
      title: 'Secure & Reliable',
      description: 'Role-based access control with audit trails'
    },
    {
      icon: FiClock,
      title: 'Fast & Efficient',
      description: 'Streamlined workflows for quick data entry'
    },
    {
      icon: FiUsers,
      title: 'Multi-User Support',
      description: 'Admin and staff roles with different permissions'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-600">Bhagwati Creation</h1>
          <div className="space-x-4">
            <Link to="/login" className="btn btn-secondary">Login</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
          Digital Spool Delivery Management
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Replace manual challan registers with a modern, secure, and efficient web platform. 
          Manage deliveries, track records, and generate reports effortlessly.
        </p>
        <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
          Start Managing Now
        </Link>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-center mb-12">Powerful Features</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow">
              <feature.icon className="w-12 h-12 text-primary-600 mb-4" />
              <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
              <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="card max-w-3xl mx-auto bg-primary-600 text-white">
          <h3 className="text-3xl font-bold mb-4">Ready to Get Started?</h3>
          <p className="text-lg mb-6 opacity-90">
            Join Bhagwati Creation and modernize your spool delivery management today.
          </p>
          <Link to="/register" className="btn bg-white text-primary-600 hover:bg-gray-100">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200 dark:border-gray-700">
        <div className="text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2024 Bhagwati Creation. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
