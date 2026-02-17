import { useQuery } from '@tanstack/react-query';
import { FiActivity, FiAlertTriangle, FiTrendingUp, FiRefreshCw } from 'react-icons/fi';
import api from '../services/api';

const AIInsights = () => {
  const { data: insights, isLoading: insightsLoading, error: insightsError } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: async () => {
      const response = await api.get('/ai/insights');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: 0,
    enabled: true
  });

  const { data: anomalies, isLoading: anomaliesLoading, error: anomaliesError } = useQuery({
    queryKey: ['aiAnomalies'],
    queryFn: async () => {
      const response = await api.get('/ai/anomalies');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: 0,
    enabled: true
  });

  const { data: suggestions, isLoading: suggestionsLoading, error: suggestionsError } = useQuery({
    queryKey: ['aiSuggestions'],
    queryFn: async () => {
      const response = await api.get('/ai/suggestions');
      return response.data;
    },
    staleTime: 10 * 60 * 1000,
    retry: 0,
    enabled: true
  });

  // Don't render anything if AI is not configured
  if (insightsError || anomaliesError || suggestionsError) {
    return null;
  }

  if (insightsLoading && anomaliesLoading && suggestionsLoading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-8">
          <FiRefreshCw className="animate-spin mr-2" size={24} />
          <span>Generating AI insights...</span>
        </div>
      </div>
    );
  }

  // Don't render if no data
  if (!insights && !anomalies && !suggestions) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Monthly Insights */}
      {insights?.success && (
        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <FiActivity className="text-primary-600" size={24} />
            <h3 className="text-lg font-semibold">AI Business Summary</h3>
          </div>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {insights.insights}
          </p>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Deliveries:</span>
              <span className="ml-2 font-semibold">{insights.data.totalDeliveries}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Revenue:</span>
              <span className="ml-2 font-semibold">₹{insights.data.totalRevenue.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Top Company:</span>
              <span className="ml-2 font-semibold">{insights.data.topCompany}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Top Size:</span>
              <span className="ml-2 font-semibold">{insights.data.topSize}</span>
            </div>
          </div>
        </div>
      )}

      {/* Anomalies */}
      {anomalies?.success && anomalies.anomalies.length > 0 && (
        <div className="card border-l-4 border-orange-500">
          <div className="flex items-center space-x-2 mb-4">
            <FiAlertTriangle className="text-orange-600" size={24} />
            <h3 className="text-lg font-semibold">Anomalies Detected</h3>
          </div>
          <div className="space-y-3">
            {anomalies.anomalies.map((anomaly, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${
                  anomaly.severity === 'high'
                    ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                    : 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800'
                }`}
              >
                <p className="font-medium text-sm">{anomaly.message}</p>
              </div>
            ))}
          </div>
          {anomalies.aiAnalysis && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-700 dark:text-gray-300">{anomalies.aiAnalysis}</p>
            </div>
          )}
        </div>
      )}

      {/* Suggestions */}
      {suggestions?.success && (
        <div className="card border-l-4 border-green-500">
          <div className="flex items-center space-x-2 mb-4">
            <FiTrendingUp className="text-green-600" size={24} />
            <h3 className="text-lg font-semibold">AI Recommendations</h3>
          </div>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {suggestions.suggestions}
          </p>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
