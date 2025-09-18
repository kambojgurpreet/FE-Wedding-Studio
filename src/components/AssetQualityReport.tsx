import React, { useState, useEffect } from 'react';
import { 
  BarChart3,
  Image as ImageIcon,
  Users,
  Eye,
  Palette,
  Zap,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
  Download,
  Settings
} from 'lucide-react';
import { useAssetValidation, QualityReport } from '../hooks/useAssetValidation';

interface AssetQualityReportProps {
  assetId: number;
  onClose?: () => void;
  onOptimize?: (assetId: number) => void;
  className?: string;
}

const AssetQualityReport: React.FC<AssetQualityReportProps> = ({
  assetId,
  onClose,
  onOptimize,
  className = ''
}) => {
  const [report, setReport] = useState<QualityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  
  const { getQualityReport, optimizeAsset } = useAssetValidation();

  useEffect(() => {
    loadQualityReport();
  }, [assetId]);

  const loadQualityReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const reportData = await getQualityReport(assetId);
      setReport(reportData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quality report');
    } finally {
      setLoading(false);
    }
  };

  const handleOptimize = async () => {
    try {
      setOptimizing(true);
      await optimizeAsset(assetId, {
        optimization_level: 'standard',
        target_formats: ['webp', 'jpeg'],
        thumbnail_sizes: ['small', 'medium', 'large']
      });
      
      if (onOptimize) {
        onOptimize(assetId);
      }
    } catch (err) {
      console.error('Optimization failed:', err);
    } finally {
      setOptimizing(false);
    }
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'bg-gray-200';
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.6) return 'bg-yellow-500';
    if (score >= 0.4) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getScoreTextColor = (score?: number) => {
    if (!score) return 'text-gray-500';
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    if (score >= 0.4) return 'text-orange-600';
    return 'text-red-600';
  };

  const renderScoreBar = (score?: number, label?: string) => {
    const percentage = score ? score * 100 : 0;
    
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">{label}</span>
          <span className={`font-medium ${getScoreTextColor(score)}`}>
            {percentage.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getScoreColor(score)}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
          <span className="ml-3 text-gray-600">Loading quality report...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-8 text-red-600">
          <AlertTriangle className="w-8 h-8 mr-3" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <BarChart3 className="w-6 h-6 text-gray-700 mr-3" />
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Quality Report
            </h3>
            <p className="text-sm text-gray-600">
              Asset ID: {report.asset_id}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleOptimize}
            disabled={optimizing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {optimizing ? (
              <RefreshCw className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Zap className="w-4 h-4 mr-2" />
            )}
            {optimizing ? 'Optimizing...' : 'Optimize'}
          </button>
          
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Quality */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900 flex items-center">
            <ImageIcon className="w-5 h-5 mr-2" />
            Overall Quality
          </h4>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-center mb-4">
              <div className={`text-4xl font-bold ${getScoreTextColor(report.overall_score)}`}>
                {report.overall_score ? (report.overall_score * 100).toFixed(0) : 'N/A'}%
              </div>
              <div className="text-lg text-gray-600 capitalize">
                {report.category || 'Unknown'}
              </div>
            </div>
            
            <div className="space-y-3">
              {renderScoreBar(report.resolution_score, 'Resolution')}
              {renderScoreBar(report.format_score, 'Format')}
              {renderScoreBar(report.aspect_ratio_score, 'Aspect Ratio')}
            </div>
          </div>

          {/* Generation Suitability */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Suitable for AI Generation
              </span>
              {report.suitable_for_generation ? (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-1" />
                  <span className="text-sm font-medium">Yes</span>
                </div>
              ) : (
                <div className="flex items-center text-red-600">
                  <AlertTriangle className="w-5 h-5 mr-1" />
                  <span className="text-sm font-medium">No</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Analysis */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900 flex items-center">
            <Eye className="w-5 h-5 mr-2" />
            Content Analysis
          </h4>
          
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            {/* People Detection */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Users className="w-4 h-4 text-gray-500 mr-2" />
                <span className="text-sm text-gray-700">People Detected</span>
              </div>
              <div className="flex items-center">
                {report.content_analysis.has_faces ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">
                      {report.content_analysis.face_count} face(s)
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-gray-500">None</span>
                )}
              </div>
            </div>

            {/* Image Quality Indicators */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Blur</span>
                {report.content_analysis.is_blurry ? (
                  <div className="flex items-center text-amber-600">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    <span className="text-xs">Detected</span>
                  </div>
                ) : (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Noise</span>
                {report.content_analysis.is_noisy ? (
                  <div className="flex items-center text-amber-600">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    <span className="text-xs">Detected</span>
                  </div>
                ) : (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
            </div>

            {/* Complexity */}
            {report.content_analysis.complexity && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Complexity</span>
                <span className={`text-sm px-2 py-1 rounded-full ${
                  report.content_analysis.complexity === 'high' 
                    ? 'bg-red-100 text-red-800'
                    : report.content_analysis.complexity === 'medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {report.content_analysis.complexity}
                </span>
              </div>
            )}

            {/* Technical Scores */}
            {report.content_analysis.blur_score && (
              <div className="text-xs text-gray-500">
                Blur Score: {report.content_analysis.blur_score.toFixed(2)}
              </div>
            )}
            {report.content_analysis.noise_score && (
              <div className="text-xs text-gray-500">
                Noise Score: {report.content_analysis.noise_score.toFixed(2)}
              </div>
            )}
          </div>
        </div>

        {/* Color Analysis */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900 flex items-center">
            <Palette className="w-5 h-5 mr-2" />
            Color Analysis
          </h4>
          
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            {/* Dominant Color */}
            {report.color_analysis.dominant_color && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Dominant Color</span>
                <div className="flex items-center">
                  <div
                    className="w-6 h-6 rounded-full border border-gray-300 mr-2"
                    style={{ backgroundColor: report.color_analysis.dominant_color }}
                  />
                  <span className="text-sm font-mono text-gray-600">
                    {report.color_analysis.dominant_color}
                  </span>
                </div>
              </div>
            )}

            {/* Color Temperature */}
            {report.color_analysis.temperature && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Temperature</span>
                <span className={`text-sm px-2 py-1 rounded-full ${
                  report.color_analysis.temperature === 'warm'
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {report.color_analysis.temperature}
                </span>
              </div>
            )}

            {/* Brightness */}
            {report.color_analysis.brightness !== undefined && (
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Brightness</span>
                  <span className="text-gray-600">
                    {(report.color_analysis.brightness * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-gray-800 to-white"
                    style={{ width: `${report.color_analysis.brightness * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Additional Properties */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {report.color_analysis.total_colors && (
                <div>
                  <span className="text-gray-700">Unique Colors:</span>
                  <span className="ml-2 font-medium">{report.color_analysis.total_colors}</span>
                </div>
              )}
              
              <div>
                <span className="text-gray-700">Transparency:</span>
                <span className="ml-2">
                  {report.color_analysis.has_transparency ? (
                    <CheckCircle className="w-4 h-4 text-green-500 inline" />
                  ) : (
                    <span className="text-gray-500">None</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900 flex items-center">
            <Info className="w-5 h-5 mr-2" />
            Recommendations
          </h4>
          
          <div className="bg-gray-50 rounded-lg p-4">
            {report.recommendations && report.recommendations.length > 0 ? (
              <ul className="space-y-2">
                {report.recommendations.flat().map((recommendation, index) => (
                  <li key={index} className="flex items-start text-sm">
                    <span className="text-blue-500 mr-2 mt-1">•</span>
                    <span className="text-gray-700">{recommendation}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center text-green-600">
                <CheckCircle className="w-5 h-5 mr-2" />
                <span className="text-sm">No issues detected. Image quality is good!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>
            Analyzed on {new Date(report.analyzed_at).toLocaleDateString()}
          </span>
          <button
            onClick={loadQualityReport}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            Refresh Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssetQualityReport;
