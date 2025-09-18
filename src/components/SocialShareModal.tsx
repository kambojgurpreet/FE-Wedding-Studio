import React, { useState, useEffect, useCallback } from 'react';
import { 
  Share2, 
  Instagram, 
  Youtube, 
  MessageCircle, 
  Link2, 
  Copy, 
  Check, 
  X, 
  Settings,
  TrendingUp
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { socialService, InstagramShareOptions, YouTubeUploadOptions, WhatsAppShareOptions } from '../services/socialService';

interface SocialShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: {
    id: number;
    title: string;
    url: string;
    thumbnail: string;
    description?: string;
  };
}

const SocialShareModal: React.FC<SocialShareModalProps> = ({ isOpen, onClose, video }) => {
  const [activeTab, setActiveTab] = useState<'share' | 'analytics' | 'settings'>('share');
  const [platformConnections, setPlatformConnections] = useState({
    instagram: false,
    youtube: false,
    whatsapp: true, // WhatsApp doesn't need connection
  });
  const [isLoading, setIsLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // Instagram form state
  const [instagramForm, setInstagramForm] = useState({
    caption: '',
    hashtags: '#wedding #love #memories',
    mentionUsers: '',
  });

  // YouTube form state
  const [youtubeForm, setYoutubeForm] = useState({
    title: video.title || '',
    description: video.description || '',
    tags: 'wedding, love, memories, celebration',
    privacy: 'unlisted' as 'public' | 'unlisted' | 'private',
  });

  // WhatsApp form state
  const [whatsappForm, setWhatsappForm] = useState({
    message: `Check out our beautiful wedding video: ${video.title}`,
  });

  const generateDirectShareLink = useCallback(async () => {
    try {
      const result = await socialService.generateDirectShare(video.id);
      if (result.success && result.shareUrl) {
        setShareUrl(result.shareUrl);
      }
    } catch (error) {
      console.error('Failed to generate direct share link:', error);
    }
  }, [video.id]);

  useEffect(() => {
    if (isOpen) {
      loadPlatformConnections();
      generateDirectShareLink();
    }
  }, [isOpen, generateDirectShareLink]);

  const loadPlatformConnections = async () => {
    try {
      const connections = await socialService.getPlatformConnections();
      setPlatformConnections(prev => ({ ...prev, ...connections }));
    } catch (error) {
      console.error('Failed to load platform connections:', error);
    }
  };

  const handleInstagramShare = async () => {
    if (!platformConnections.instagram) {
      toast.error('Please connect your Instagram account first');
      return;
    }

    setIsLoading(true);
    try {
      const options: InstagramShareOptions = {
        videoUrl: video.url,
        caption: instagramForm.caption,
        hashtags: instagramForm.hashtags.split(' ').filter(tag => tag.trim()),
        mentionUsers: instagramForm.mentionUsers ? instagramForm.mentionUsers.split(',').map(u => u.trim()) : undefined,
      };

      const result = await socialService.shareToInstagram(options);
      if (result.success) {
        toast.success('Successfully shared to Instagram!');
        onClose();
      } else {
        toast.error(result.error || 'Failed to share to Instagram');
      }
    } catch (error) {
      toast.error('Failed to share to Instagram');
    } finally {
      setIsLoading(false);
    }
  };

  const handleYouTubeUpload = async () => {
    if (!platformConnections.youtube) {
      toast.error('Please connect your YouTube account first');
      return;
    }

    setIsLoading(true);
    try {
      const options: YouTubeUploadOptions = {
        videoUrl: video.url,
        title: youtubeForm.title,
        description: youtubeForm.description,
        tags: youtubeForm.tags.split(',').map(tag => tag.trim()),
        privacy: youtubeForm.privacy,
        thumbnail: video.thumbnail,
      };

      const result = await socialService.uploadToYouTube(options);
      if (result.success) {
        toast.success('Successfully uploaded to YouTube!');
        onClose();
      } else {
        toast.error(result.error || 'Failed to upload to YouTube');
      }
    } catch (error) {
      toast.error('Failed to upload to YouTube');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsAppShare = async () => {
    setIsLoading(true);
    try {
      const options: WhatsAppShareOptions = {
        videoUrl: video.url,
        message: whatsappForm.message,
      };

      const result = await socialService.generateWhatsAppShare(options);
      if (result.success && result.shareUrl) {
        window.open(result.shareUrl, '_blank');
        toast.success('WhatsApp share opened!');
      } else {
        toast.error(result.error || 'Failed to generate WhatsApp share');
      }
    } catch (error) {
      toast.error('Failed to generate WhatsApp share');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy link');
    }
  };

  const handleConnectPlatform = async (platform: 'instagram' | 'youtube') => {
    try {
      const result = await socialService.connectPlatform(platform);
      if (result.success && result.authUrl) {
        window.open(result.authUrl, '_blank', 'width=600,height=600');
        toast.success(`Please authorize ${platform} in the new window`);
      } else {
        toast.error(result.error || `Failed to connect ${platform}`);
      }
    } catch (error) {
      toast.error(`Failed to connect ${platform}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Share2 className="w-6 h-6 text-wedding-primary" />
            <h2 className="text-xl font-semibold text-gray-900">Share Your Video</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {[
            { id: 'share', label: 'Share', icon: Share2 },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-6 py-3 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-wedding-primary border-b-2 border-wedding-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto bg-pink-50/60 backdrop-blur-sm">
          {activeTab === 'share' && (
            <div className="space-y-6">
              {/* Video Preview */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div>
                  <h3 className="font-medium text-gray-900">{video.title}</h3>
                  <p className="text-sm text-gray-500">Ready to share</p>
                </div>
              </div>

              {/* Direct Link */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                  <Link2 className="w-4 h-4" />
                  <span>Direct Link</span>
                </h4>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-4 py-2 bg-wedding-primary text-white rounded-lg hover:bg-wedding-secondary transition-colors flex items-center space-x-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Instagram Share */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </h4>
                  {!platformConnections.instagram && (
                    <button
                      onClick={() => handleConnectPlatform('instagram')}
                      className="text-sm text-wedding-primary hover:underline"
                    >
                      Connect Account
                    </button>
                  )}
                </div>
                
                {platformConnections.instagram ? (
                  <div className="space-y-3">
                    <textarea
                      placeholder="Add a caption..."
                      value={instagramForm.caption}
                      onChange={(e) => setInstagramForm(prev => ({ ...prev, caption: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                      rows={3}
                    />
                    <input
                      type="text"
                      placeholder="Hashtags (space separated)"
                      value={instagramForm.hashtags}
                      onChange={(e) => setInstagramForm(prev => ({ ...prev, hashtags: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Mention users (comma separated)"
                      value={instagramForm.mentionUsers}
                      onChange={(e) => setInstagramForm(prev => ({ ...prev, mentionUsers: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={handleInstagramShare}
                      disabled={isLoading}
                      className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors disabled:opacity-50"
                    >
                      {isLoading ? 'Sharing...' : 'Share to Instagram'}
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Connect your Instagram account to share videos</p>
                )}
              </div>

              {/* YouTube Upload */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                    <Youtube className="w-4 h-4" />
                    <span>YouTube</span>
                  </h4>
                  {!platformConnections.youtube && (
                    <button
                      onClick={() => handleConnectPlatform('youtube')}
                      className="text-sm text-wedding-primary hover:underline"
                    >
                      Connect Account
                    </button>
                  )}
                </div>
                
                {platformConnections.youtube ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Video title"
                      value={youtubeForm.title}
                      onChange={(e) => setYoutubeForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <textarea
                      placeholder="Description"
                      value={youtubeForm.description}
                      onChange={(e) => setYoutubeForm(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                      rows={3}
                    />
                    <input
                      type="text"
                      placeholder="Tags (comma separated)"
                      value={youtubeForm.tags}
                      onChange={(e) => setYoutubeForm(prev => ({ ...prev, tags: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <select
                      value={youtubeForm.privacy}
                      onChange={(e) => setYoutubeForm(prev => ({ ...prev, privacy: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="public">Public</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="private">Private</option>
                    </select>
                    <button
                      onClick={handleYouTubeUpload}
                      disabled={isLoading}
                      className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {isLoading ? 'Uploading...' : 'Upload to YouTube'}
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Connect your YouTube account to upload videos</p>
                )}
              </div>

              {/* WhatsApp Share */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </h4>
                <textarea
                  placeholder="Message to send with video..."
                  value={whatsappForm.message}
                  onChange={(e) => setWhatsappForm(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                  rows={2}
                />
                <button
                  onClick={handleWhatsAppShare}
                  disabled={isLoading}
                  className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Generating...' : 'Share via WhatsApp'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="text-center py-8">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Share Analytics</h3>
                <p className="text-gray-500">Analytics for your shared videos will appear here</p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Connected Platforms</h3>
                
                {['instagram', 'youtube'].map((platform) => (
                  <div key={platform} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {platform === 'instagram' ? <Instagram className="w-5 h-5" /> : <Youtube className="w-5 h-5" />}
                      <div>
                        <p className="font-medium capitalize">{platform}</p>
                        <p className="text-sm text-gray-500">
                          {platformConnections[platform as keyof typeof platformConnections] ? 'Connected' : 'Not connected'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => platformConnections[platform as keyof typeof platformConnections] 
                        ? socialService.disconnectPlatform(platform as any)
                        : handleConnectPlatform(platform as any)
                      }
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        platformConnections[platform as keyof typeof platformConnections]
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-wedding-primary text-white hover:bg-wedding-secondary'
                      }`}
                    >
                      {platformConnections[platform as keyof typeof platformConnections] ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SocialShareModal;
