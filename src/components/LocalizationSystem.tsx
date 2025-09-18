import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import {
  Globe,
  Languages,
  Download,
  Upload,
  Plus,
  Edit,
  Check,
  X,
  Search,
  Flag,
  Settings,
  AlertCircle,
  FileText,
  Copy,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Translation interfaces
interface Translation {
  key: string;
  value: string;
  description?: string;
  category: string;
  lastUpdated: Date;
  translator?: string;
  status: 'approved' | 'pending' | 'needs_review';
}

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  isActive: boolean;
  completionPercentage: number;
  totalKeys: number;
  translatedKeys: number;
  lastUpdated: Date;
  direction: 'ltr' | 'rtl';
  region?: string;
}

interface TranslationCategory {
  id: string;
  name: string;
  description: string;
  keyCount: number;
  priority: 'high' | 'medium' | 'low';
}

interface LocalizationStats {
  totalLanguages: number;
  activeLanguages: number;
  totalKeys: number;
  averageCompletion: number;
  pendingTranslations: number;
  recentActivity: Array<{
    id: string;
    action: string;
    language: string;
    key: string;
    timestamp: Date;
    user: string;
  }>;
}

// Localization Context
interface LocalizationContextType {
  currentLanguage: string;
  setLanguage: (languageCode: string) => void;
  t: (key: string, params?: Record<string, string>) => string;
  languages: Language[];
  isLoading: boolean;
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const useLocalization = () => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};

// Main Localization System Component
const LocalizationSystem: React.FC = () => {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [translations, setTranslations] = useState<Record<string, Record<string, Translation>>>({});
  const [categories, setCategories] = useState<TranslationCategory[]>([]);
  const [stats, setStats] = useState<LocalizationStats | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [selectedTab, setSelectedTab] = useState<'overview' | 'translations' | 'languages' | 'import_export'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddLanguageModal, setShowAddLanguageModal] = useState(false);
  const [showTranslationModal, setShowTranslationModal] = useState(false);
  const [editingTranslation, setEditingTranslation] = useState<Translation | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // In a real app, these would be API calls
      const mockLanguages = getMockLanguages();
      const mockTranslations = getMockTranslations();
      const mockCategories = getMockCategories();
      const mockStats = getMockStats();
      
      setLanguages(mockLanguages);
      setTranslations(mockTranslations);
      setCategories(mockCategories);
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to load localization data:', error);
      toast.error('Failed to load localization data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getMockLanguages = (): Language[] => [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸',
      isActive: true,
      completionPercentage: 100,
      totalKeys: 500,
      translatedKeys: 500,
      lastUpdated: new Date('2024-01-15'),
      direction: 'ltr',
      region: 'US'
    },
    {
      code: 'hi',
      name: 'Hindi',
      nativeName: 'हिन्दी',
      flag: '🇮🇳',
      isActive: true,
      completionPercentage: 85,
      totalKeys: 500,
      translatedKeys: 425,
      lastUpdated: new Date('2024-01-14'),
      direction: 'ltr',
      region: 'IN'
    },
    {
      code: 'bn',
      name: 'Bengali',
      nativeName: 'বাংলা',
      flag: '🇧🇩',
      isActive: true,
      completionPercentage: 70,
      totalKeys: 500,
      translatedKeys: 350,
      lastUpdated: new Date('2024-01-12'),
      direction: 'ltr',
      region: 'BD'
    },
    {
      code: 'ta',
      name: 'Tamil',
      nativeName: 'தமிழ்',
      flag: '🇮🇳',
      isActive: true,
      completionPercentage: 60,
      totalKeys: 500,
      translatedKeys: 300,
      lastUpdated: new Date('2024-01-10'),
      direction: 'ltr',
      region: 'IN'
    },
    {
      code: 'ar',
      name: 'Arabic',
      nativeName: 'العربية',
      flag: '🇸🇦',
      isActive: false,
      completionPercentage: 30,
      totalKeys: 500,
      translatedKeys: 150,
      lastUpdated: new Date('2024-01-08'),
      direction: 'rtl',
      region: 'SA'
    }
  ];

  const getMockTranslations = (): Record<string, Record<string, Translation>> => ({
    'en': {
      'app.title': {
        key: 'app.title',
        value: 'Wedding Studio',
        description: 'Main application title',
        category: 'general',
        lastUpdated: new Date('2024-01-15'),
        translator: 'System',
        status: 'approved'
      },
      'nav.home': {
        key: 'nav.home',
        value: 'Home',
        description: 'Navigation home link',
        category: 'navigation',
        lastUpdated: new Date('2024-01-15'),
        translator: 'System',
        status: 'approved'
      },
      'auth.login': {
        key: 'auth.login',
        value: 'Login',
        description: 'Login button text',
        category: 'auth',
        lastUpdated: new Date('2024-01-15'),
        translator: 'System',
        status: 'approved'
      }
    },
    'hi': {
      'app.title': {
        key: 'app.title',
        value: 'वेडिंग स्टूडियो',
        description: 'Main application title',
        category: 'general',
        lastUpdated: new Date('2024-01-14'),
        translator: 'Translator A',
        status: 'approved'
      },
      'nav.home': {
        key: 'nav.home',
        value: 'होम',
        description: 'Navigation home link',
        category: 'navigation',
        lastUpdated: new Date('2024-01-14'),
        translator: 'Translator A',
        status: 'approved'
      },
      'auth.login': {
        key: 'auth.login',
        value: 'लॉगिन',
        description: 'Login button text',
        category: 'auth',
        lastUpdated: new Date('2024-01-14'),
        translator: 'Translator A',
        status: 'pending'
      }
    }
  });

  const getMockCategories = (): TranslationCategory[] => [
    {
      id: 'general',
      name: 'General',
      description: 'Common app-wide text',
      keyCount: 45,
      priority: 'high'
    },
    {
      id: 'navigation',
      name: 'Navigation',
      description: 'Menu and navigation items',
      keyCount: 25,
      priority: 'high'
    },
    {
      id: 'auth',
      name: 'Authentication',
      description: 'Login, signup, and auth flows',
      keyCount: 30,
      priority: 'high'
    },
    {
      id: 'dashboard',
      name: 'Dashboard',
      description: 'Dashboard and analytics text',
      keyCount: 50,
      priority: 'medium'
    },
    {
      id: 'social',
      name: 'Social Media',
      description: 'Social media integration text',
      keyCount: 35,
      priority: 'medium'
    },
    {
      id: 'payments',
      name: 'Payments',
      description: 'Billing and payment related text',
      keyCount: 40,
      priority: 'high'
    },
    {
      id: 'videos',
      name: 'Video Creation',
      description: 'Video generation and editing',
      keyCount: 60,
      priority: 'medium'
    },
    {
      id: 'errors',
      name: 'Error Messages',
      description: 'Error and validation messages',
      keyCount: 25,
      priority: 'low'
    }
  ];

  const getMockStats = (): LocalizationStats => ({
    totalLanguages: 5,
    activeLanguages: 4,
    totalKeys: 500,
    averageCompletion: 73,
    pendingTranslations: 45,
    recentActivity: [
      {
        id: '1',
        action: 'Updated translation',
        language: 'Hindi',
        key: 'auth.login',
        timestamp: new Date('2024-01-14'),
        user: 'Translator A'
      },
      {
        id: '2',
        action: 'Added new key',
        language: 'English',
        key: 'feature.new_video',
        timestamp: new Date('2024-01-13'),
        user: 'Developer'
      },
      {
        id: '3',
        action: 'Approved translation',
        language: 'Bengali',
        key: 'nav.settings',
        timestamp: new Date('2024-01-12'),
        user: 'Review Team'
      }
    ]
  });

  const addLanguage = async (languageData: Partial<Language>) => {
    try {
      const newLanguage: Language = {
        code: languageData.code || '',
        name: languageData.name || '',
        nativeName: languageData.nativeName || '',
        flag: languageData.flag || '🏳️',
        isActive: languageData.isActive ?? true,
        completionPercentage: 0,
        totalKeys: stats?.totalKeys || 500,
        translatedKeys: 0,
        lastUpdated: new Date(),
        direction: languageData.direction || 'ltr',
        region: languageData.region
      };

      setLanguages(prev => [...prev, newLanguage]);
      setTranslations(prev => ({ ...prev, [newLanguage.code]: {} }));
      setShowAddLanguageModal(false);
      toast.success(`Added ${newLanguage.name} language successfully!`);
    } catch (error) {
      console.error('Failed to add language:', error);
      toast.error('Failed to add language');
    }
  };

  const updateTranslation = async (languageCode: string, translationData: Translation) => {
    try {
      setTranslations(prev => ({
        ...prev,
        [languageCode]: {
          ...prev[languageCode],
          [translationData.key]: {
            ...translationData,
            lastUpdated: new Date()
          }
        }
      }));

      // Update language completion percentage
      const totalKeys = stats?.totalKeys || 500;
      const translatedKeys = Object.keys(translations[languageCode] || {}).length + 1;
      const completionPercentage = Math.round((translatedKeys / totalKeys) * 100);

      setLanguages(prev => prev.map(lang =>
        lang.code === languageCode
          ? { ...lang, translatedKeys, completionPercentage, lastUpdated: new Date() }
          : lang
      ));

      setShowTranslationModal(false);
      setEditingTranslation(null);
      toast.success('Translation updated successfully!');
    } catch (error) {
      console.error('Failed to update translation:', error);
      toast.error('Failed to update translation');
    }
  };

  const toggleLanguageStatus = async (languageCode: string) => {
    try {
      setLanguages(prev => prev.map(lang =>
        lang.code === languageCode
          ? { ...lang, isActive: !lang.isActive }
          : lang
      ));
      toast.success('Language status updated!');
    } catch (error) {
      console.error('Failed to update language status:', error);
      toast.error('Failed to update language status');
    }
  };

  const exportTranslations = async (languageCode: string, format: 'json' | 'csv' | 'po') => {
    try {
      const languageTranslations = translations[languageCode] || {};
      const language = languages.find(l => l.code === languageCode);
      
      let content = '';
      let filename = '';
      let mimeType = '';

      switch (format) {
        case 'json':
          content = JSON.stringify(languageTranslations, null, 2);
          filename = `${languageCode}.json`;
          mimeType = 'application/json';
          break;
        case 'csv':
          const csvRows = [['Key', 'Value', 'Description', 'Category', 'Status']];
          Object.values(languageTranslations).forEach(t => {
            csvRows.push([t.key, t.value, t.description || '', t.category, t.status]);
          });
          content = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
          filename = `${languageCode}.csv`;
          mimeType = 'text/csv';
          break;
        case 'po':
          content = Object.values(languageTranslations).map(t => 
            `#. ${t.description || ''}\nmsgid "${t.key}"\nmsgstr "${t.value}"\n`
          ).join('\n');
          filename = `${languageCode}.po`;
          mimeType = 'text/plain';
          break;
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(`Exported ${language?.name} translations as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed');
    }
  };

  const importTranslations = async (languageCode: string, file: File) => {
    try {
      const content = await file.text();
      let importedTranslations: Record<string, Translation> = {};

      if (file.name.endsWith('.json')) {
        const jsonData = JSON.parse(content);
        Object.entries(jsonData).forEach(([key, value]: [string, any]) => {
          importedTranslations[key] = {
            key,
            value: typeof value === 'string' ? value : value.value,
            description: value.description || '',
            category: value.category || 'imported',
            lastUpdated: new Date(),
            translator: 'Import',
            status: 'pending'
          };
        });
      } else if (file.name.endsWith('.csv')) {
        const lines = content.split('\n');
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.replace(/"/g, ''));
          if (values.length >= 2 && values[0] && values[1]) {
            importedTranslations[values[0]] = {
              key: values[0],
              value: values[1],
              description: values[2] || '',
              category: values[3] || 'imported',
              lastUpdated: new Date(),
              translator: 'Import',
              status: 'pending'
            };
          }
        }
      }

      setTranslations(prev => ({
        ...prev,
        [languageCode]: {
          ...prev[languageCode],
          ...importedTranslations
        }
      }));

      const importCount = Object.keys(importedTranslations).length;
      toast.success(`Imported ${importCount} translations successfully!`);
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Import failed');
    }
  };

  const filteredTranslations = () => {
    const langTranslations = translations[selectedLanguage] || {};
    return Object.values(langTranslations).filter(translation => {
      const matchesSearch = translation.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           translation.value.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || translation.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  const getCompletionColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-100';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100';
    if (percentage >= 50) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-white/20 hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-pink-500 text-white shadow-lg">
                <Globe className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Languages</h3>
                <p className="text-2xl font-bold text-gray-800">{stats.totalLanguages}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-white/20 hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-pink-500 text-white shadow-lg">
                <Check className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Active Languages</h3>
                <p className="text-2xl font-bold text-gray-800">{stats.activeLanguages}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-white/20 hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-pink-500 text-white shadow-lg">
                <FileText className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Translation Keys</h3>
                <p className="text-2xl font-bold text-gray-800">{stats.totalKeys}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-white/20 hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-pink-500 text-white shadow-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Avg. Completion</h3>
                <p className="text-2xl font-bold text-gray-800">{stats.averageCompletion}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Language Overview */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20">
        <div className="p-6 border-b border-white/20 bg-white/60 backdrop-blur-sm rounded-t-xl">
          <h3 className="text-lg font-semibold text-gray-800">Language Overview</h3>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {languages.map(language => (
              <div key={language.code} className="flex items-center justify-between p-4 border border-white/20 rounded-xl bg-white/40 backdrop-blur-sm hover:bg-white/60 transition-all duration-300 hover:scale-105">
                <div className="flex items-center space-x-4">
                  <span className="text-2xl">{language.flag}</span>
                  <div>
                    <h4 className="font-medium text-gray-800">{language.name}</h4>
                    <p className="text-sm text-gray-600">{language.nativeName}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-800">
                      {language.translatedKeys}/{language.totalKeys}
                    </p>
                    <p className="text-xs text-gray-600">translations</p>
                  </div>
                  
                  <div className="w-32">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{language.completionPercentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-pink-500 to-rose-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${language.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    language.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {language.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {stats && (
        <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20">
          <div className="p-6 border-b border-white/20 bg-white/60 backdrop-blur-sm rounded-t-xl">
            <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              {stats.recentActivity.map(activity => (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">{activity.user}</span> {activity.action} 
                      <span className="font-mono text-pink-600 mx-1">{activity.key}</span>
                      in {activity.language}
                    </p>
                    <p className="text-xs text-gray-600">{activity.timestamp.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderTranslationsTab = () => (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search translations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
            />
          </div>
        </div>
        
        <button
          onClick={() => setShowTranslationModal(true)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-xl hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Translation
        </button>
      </div>

      {/* Translations Table */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/20">
            <thead className="bg-white/60 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Key
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Translation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/40 backdrop-blur-sm divide-y divide-white/20">
              {filteredTranslations().map(translation => (
                <tr key={translation.key} className="hover:bg-white/60 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-mono text-sm text-gray-800">{translation.key}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-800 max-w-xs truncate">
                      {translation.value}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                      {translation.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      translation.status === 'approved' ? 'bg-green-100 text-green-800' :
                      translation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {translation.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {translation.lastUpdated.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setEditingTranslation(translation);
                          setShowTranslationModal(true);
                        }}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => navigator.clipboard.writeText(translation.value)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        title="Copy"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredTranslations().length === 0 && (
          <div className="text-center py-12">
            <Languages className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No translations found</h3>
            <p className="text-gray-500">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Add your first translation to get started'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderLanguagesTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">Manage Languages</h3>
        <button
          onClick={() => setShowAddLanguageModal(true)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-xl hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Language
        </button>
      </div>

      {/* Languages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {languages.map(language => (
          <div key={language.code} className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6 hover:scale-105 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{language.flag}</span>
                <div>
                  <h4 className="font-semibold text-gray-800">{language.name}</h4>
                  <p className="text-sm text-gray-600">{language.nativeName}</p>
                  <p className="text-xs text-gray-500">Code: {language.code}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleLanguageStatus(language.code)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
                    language.isActive 
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {language.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Completion</span>
                <span className={`font-medium ${getCompletionColor(language.completionPercentage)}`}>
                  {language.completionPercentage}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-pink-500 to-rose-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${language.completionPercentage}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{language.translatedKeys}/{language.totalKeys} keys</span>
                <span>Updated {language.lastUpdated.toLocaleDateString()}</span>
              </div>
              
              <div className="flex items-center space-x-2 pt-2">
                <button
                  onClick={() => exportTranslations(language.code, 'json')}
                  className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded text-xs hover:bg-gray-200 transition-colors"
                >
                  <Download className="w-3 h-3 inline mr-1" />
                  Export
                </button>
                
                <button
                  onClick={() => setSelectedLanguage(language.code)}
                  className="flex-1 bg-pink-100 text-pink-700 px-3 py-2 rounded text-xs hover:bg-pink-200 transition-colors"
                >
                  <Edit className="w-3 h-3 inline mr-1" />
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderImportExportTab = () => (
    <div className="space-y-6">
      {/* Export Section */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Export Translations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {languages.filter(l => l.isActive).map(language => (
            <div key={language.code} className="border border-white/20 rounded-xl p-4 bg-white/40 backdrop-blur-sm hover:bg-white/60 transition-all duration-300 hover:scale-105">
              <div className="flex items-center space-x-3 mb-3">
                <span className="text-xl">{language.flag}</span>
                <div>
                  <h4 className="font-medium text-gray-800">{language.name}</h4>
                  <p className="text-sm text-gray-600">{language.completionPercentage}% complete</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <button
                  onClick={() => exportTranslations(language.code, 'json')}
                  className="w-full bg-blue-50 text-blue-700 px-3 py-2 rounded-xl text-sm hover:bg-blue-100 transition-colors"
                >
                  Export as JSON
                </button>
                <button
                  onClick={() => exportTranslations(language.code, 'csv')}
                  className="w-full bg-green-50 text-green-700 px-3 py-2 rounded-xl text-sm hover:bg-green-100 transition-colors"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => exportTranslations(language.code, 'po')}
                  className="w-full bg-purple-50 text-purple-700 px-3 py-2 rounded-xl text-sm hover:bg-purple-100 transition-colors"
                >
                  Export as PO
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Import Section */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Import Translations</h3>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-3 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="border-2 border-dashed border-white/30 rounded-xl p-8 text-center bg-white/20 backdrop-blur-sm hover:border-pink-300 transition-colors">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-800 mb-2">Import Translation File</h4>
            <p className="text-gray-600 mb-4">
              Supports JSON, CSV, and PO files
            </p>
            
            <input
              type="file"
              accept=".json,.csv,.po"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  importTranslations(selectedLanguage, file);
                }
              }}
              className="hidden"
              id="import-file"
            />
            <label
              htmlFor="import-file"
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-xl hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 cursor-pointer inline-block"
            >
              Choose File
            </label>
          </div>
          
          <div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200 rounded-xl p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-yellow-800">Import Guidelines</h4>
                <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                  <li>• JSON files should have key-value pairs or nested objects</li>
                  <li>• CSV files should have columns: Key, Value, Description, Category</li>
                  <li>• PO files should follow standard gettext format</li>
                  <li>• Imported translations will be marked as "pending" for review</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 min-h-[calc(100vh-3rem)]">
            <div className="p-6">
              <div className="text-center">
                <Globe className="w-8 h-8 text-pink-500 animate-pulse mx-auto mb-4" />
                <p className="text-gray-600">Loading localization system...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Content */}
      <div className="max-w-7xl mx-auto bg-pink-50/60 backdrop-blur-sm">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 min-h-[calc(100vh-3rem)]">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/20 rounded-t-xl px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Globe className="w-8 h-8 text-pink-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-800">Localization System</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Languages className="w-4 h-4 text-pink-600" />
                  <span>{languages.filter(l => l.isActive).length} active languages</span>
                </div>
                
                <button className="flex items-center px-3 py-2 border border-white/20 rounded-xl text-sm hover:bg-white/40 bg-white/20 backdrop-blur-sm transition-all duration-300 hover:scale-105">
                  <Settings className="w-4 h-4 mr-2 text-pink-600" />
                  Settings
                </button>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/20 px-6">
            <nav className="flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
                { id: 'translations', label: 'Translations', icon: <Languages className="w-4 h-4" /> },
                { id: 'languages', label: 'Languages', icon: <Flag className="w-4 h-4" /> },
                { id: 'import_export', label: 'Import/Export', icon: <Download className="w-4 h-4" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id as any)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-all duration-300 hover:scale-105 ${
                    selectedTab === tab.id
                      ? 'border-pink-500 text-pink-600 bg-gradient-to-r from-pink-50 to-rose-50 rounded-t-xl px-4'
                      : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <span className={selectedTab === tab.id ? 'text-pink-600' : 'text-gray-500'}>
                    {tab.icon}
                  </span>
                  <span className="ml-2">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {selectedTab === 'overview' && renderOverviewTab()}
            {selectedTab === 'translations' && renderTranslationsTab()}
            {selectedTab === 'languages' && renderLanguagesTab()}
            {selectedTab === 'import_export' && renderImportExportTab()}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddLanguageModal && (
        <AddLanguageModal
          onClose={() => setShowAddLanguageModal(false)}
          onSave={addLanguage}
        />
      )}
      
      {showTranslationModal && (
        <TranslationModal
          isOpen={showTranslationModal}
          onClose={() => {
            setShowTranslationModal(false);
            setEditingTranslation(null);
          }}
          onSave={(data) => updateTranslation(selectedLanguage, data)}
          translation={editingTranslation}
          categories={categories}
          languageCode={selectedLanguage}
        />
      )}
    </div>
  );
};

// Add Language Modal Component
interface AddLanguageModalProps {
  onClose: () => void;
  onSave: (data: Partial<Language>) => void;
}

const AddLanguageModal: React.FC<AddLanguageModalProps> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Language>>({
    code: '',
    name: '',
    nativeName: '',
    flag: '🏳️',
    direction: 'ltr',
    isActive: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.code && formData.name && formData.nativeName) {
      onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white/90 backdrop-blur-sm rounded-xl max-w-md w-full shadow-xl border border-white/20">
        <div className="p-6 border-b border-white/20 bg-white/60 backdrop-blur-sm rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Add New Language</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language Code *
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase() })}
              className="w-full px-3 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
              placeholder="e.g., hi, bn, ta"
              maxLength={5}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              English Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-white/20 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
              placeholder="e.g., Hindi, Bengali, Tamil"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Native Name *
            </label>
            <input
              type="text"
              value={formData.nativeName}
              onChange={(e) => setFormData({ ...formData, nativeName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="e.g., हिन्दी, বাংলা, தமிழ்"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Flag Emoji
            </label>
            <input
              type="text"
              value={formData.flag}
              onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="🇮🇳"
              maxLength={4}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Text Direction
            </label>
            <select
              value={formData.direction}
              onChange={(e) => setFormData({ ...formData, direction: e.target.value as 'ltr' | 'rtl' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="ltr">Left to Right</option>
              <option value="rtl">Right to Left</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
              Activate language immediately
            </label>
          </div>
          
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all duration-300 hover:scale-105"
            >
              Add Language
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Translation Modal Component
interface TranslationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Translation) => void;
  translation?: Translation | null;
  categories: TranslationCategory[];
  languageCode: string;
}

const TranslationModal: React.FC<TranslationModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  translation, 
  categories, 
  languageCode 
}) => {
  const [formData, setFormData] = useState<Partial<Translation>>({
    key: '',
    value: '',
    description: '',
    category: 'general',
    status: 'pending'
  });

  useEffect(() => {
    if (translation) {
      setFormData(translation);
    } else {
      setFormData({
        key: '',
        value: '',
        description: '',
        category: 'general',
        status: 'pending'
      });
    }
  }, [translation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.key && formData.value) {
      const translationData: Translation = {
        key: formData.key,
        value: formData.value,
        description: formData.description || '',
        category: formData.category || 'general',
        lastUpdated: new Date(),
        translator: 'Current User',
        status: formData.status || 'pending'
      };
      onSave(translationData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {translation ? 'Edit Translation' : 'Add Translation'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Translation Key *
            </label>
            <input
              type="text"
              value={formData.key}
              onChange={(e) => setFormData({ ...formData, key: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono"
              placeholder="e.g., nav.home, auth.login"
              required
              disabled={!!translation}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Translation Value *
            </label>
            <textarea
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              rows={3}
              placeholder="Enter the translated text..."
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Optional description or context"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="pending">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="needs_review">Needs Review</option>
            </select>
          </div>
          
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
            >
              {translation ? 'Update' : 'Add'} Translation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Localization Provider Component
interface LocalizationProviderProps {
  children: React.ReactNode;
}

export const LocalizationProvider: React.FC<LocalizationProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [languages, setLanguages] = useState<Language[]>([]);
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load initial data
    loadLocalizationData();
  }, []);

  const loadLocalizationData = async () => {
    try {
      // In a real app, this would be an API call
      const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
      setCurrentLanguage(savedLanguage);
      
      // Mock data loading
      setLanguages([
        { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', isActive: true, completionPercentage: 100, totalKeys: 500, translatedKeys: 500, lastUpdated: new Date(), direction: 'ltr' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', isActive: true, completionPercentage: 85, totalKeys: 500, translatedKeys: 425, lastUpdated: new Date(), direction: 'ltr' }
      ]);
      
      setTranslations({
        'en': {
          'app.title': 'Wedding Studio',
          'nav.home': 'Home',
          'nav.dashboard': 'Dashboard',
          'auth.login': 'Login',
          'auth.signup': 'Sign Up'
        },
        'hi': {
          'app.title': 'वेडिंग स्टूडियो',
          'nav.home': 'होम',
          'nav.dashboard': 'डैशबोर्ड',
          'auth.login': 'लॉगिन',
          'auth.signup': 'साइन अप'
        }
      });
    } catch (error) {
      console.error('Failed to load localization data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setLanguage = (languageCode: string) => {
    setCurrentLanguage(languageCode);
    localStorage.setItem('selectedLanguage', languageCode);
  };

  const t = (key: string, params?: Record<string, string>): string => {
    const languageTranslations = translations[currentLanguage] || translations['en'] || {};
    let translation = languageTranslations[key] || key;
    
    // Replace parameters in translation
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        translation = translation.replace(`{{${param}}}`, value);
      });
    }
    
    return translation;
  };

  const contextValue: LocalizationContextType = {
    currentLanguage,
    setLanguage,
    t,
    languages,
    isLoading
  };

  return (
    <LocalizationContext.Provider value={contextValue}>
      {children}
    </LocalizationContext.Provider>
  );
};

export default LocalizationSystem;
