import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Sparkles, 
  Video, 
  Wand2, 
  Star, 
  Play,
  ArrowRight,
  CheckCircle,
  Camera,
  Palette,
  Clock,
  Award,
  Users,
  Zap,
  Shield,
  Globe,
  Download,
  TrendingUp
} from 'lucide-react';
import DemoVideoModal from '../components/DemoVideoModal';
import VideoPlayerModal from '../components/VideoPlayerModal';

const testimonials = [
  {
    name: "Sarah & Michael",
    location: "Mumbai, India",
    text: "Wedding Studio created the most magical video for our special day. The AI technology is absolutely incredible! Our families were moved to tears.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=100&h=100&fit=crop&crop=face",
    wedding_style: "Traditional Indian"
  },
  {
    name: "Emily & David",
    location: "London, UK",
    text: "We were amazed by how realistic and beautiful our AI-generated wedding video looked. The cinematic quality rivals professional videographers!",
    rating: 5,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
    wedding_style: "Classic English"
  },
  {
    name: "Jessica & Ryan",
    location: "California, USA",
    text: "The perfect way to bring our wedding photos to life. The quality exceeded our expectations and the process was so easy!",
    rating: 5,
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face",
    wedding_style: "Bohemian Beach"
  },
  {
    name: "Priya & Arjun",
    location: "Delhi, India",
    text: "From mehendi to reception, Wedding Studio captured every emotion perfectly. Our relatives abroad felt like they were there!",
    rating: 5,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    wedding_style: "Royal Rajasthani"
  },
  {
    name: "Sophie & James",
    location: "Sydney, Australia",
    text: "The AI understood our vintage theme perfectly. Every scene looked like it was from a romantic movie. Simply magical!",
    rating: 5,
    image: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=100&h=100&fit=crop&crop=face",
    wedding_style: "Vintage Garden"
  }
];

const LandingPage = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  // Auto-rotate testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleVideoSelect = (video: any) => {
    setSelectedVideo(video);
    setShowVideoPlayer(true);
  };

  const closeVideoPlayer = () => {
    setShowVideoPlayer(false);
    setSelectedVideo(null);
  };

  const features = [
    {
      icon: <Wand2 className="w-8 h-8" />,
      title: "AI-Powered Magic",
      description: "Transform your photos into cinematic wedding videos using cutting-edge Google VEO AI technology.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: "Beautiful Locations",
      description: "Choose from our curated collection of stunning wedding venues and romantic settings worldwide.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    },
    {
      icon: <Camera className="w-8 h-8" />,
      title: "Custom Scenes",
      description: "Upload your own photos and watch them come to life in personalized, cinematic video scenes.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "Lightning Fast",
      description: "Get your beautiful wedding video preview in minutes, not days. Professional quality, instant results.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Secure & Private",
      description: "Your precious memories are protected with enterprise-grade security and privacy controls.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Global Reach",
      description: "Create videos for any wedding style, culture, or tradition. Worldwide appeal, locally relevant.",
      color: "bg-gradient-to-r from-pink-500 to-rose-500"
    }
  ];

  const sampleVideos = [
    {
      title: "Romantic Garden Wedding",
      thumbnail: "https://images.unsplash.com/photo-1519741497674-611481863552?w=896&h=504&fit=crop",
      duration: "15s",
      style: "Cinematic",
      likes: 1247,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      description: "A breathtaking garden ceremony captured in golden hour light, showcasing the intimate moments between Sarah and Michael as they exchange vows surrounded by blooming roses and fairy lights.",
      tags: ["Garden", "Romantic", "Golden Hour", "Intimate"]
    },
    {
      title: "Traditional Indian Ceremony",
      thumbnail: "https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?w=896&h=504&fit=crop",
      duration: "10s",
      style: "Cultural",
      likes: 2156,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      description: "Rich cultural traditions come alive in this vibrant Indian wedding ceremony, featuring stunning lehengas, marigold decorations, and sacred rituals that celebrate the union of two families.",
      tags: ["Indian", "Traditional", "Cultural", "Vibrant"]
    },
    {
      title: "Beach Sunset Romance",
      thumbnail: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=896&h=504&fit=crop",
      duration: "12s",
      style: "Dreamy",
      likes: 1893,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      description: "Waves gently crash as Emma and James say 'I do' on a pristine beach at sunset, creating a magical backdrop of orange and pink hues that perfectly complement their bohemian beach wedding.",
      tags: ["Beach", "Sunset", "Bohemian", "Ocean"]
    },
    {
      title: "Elegant Ballroom Reception",
      thumbnail: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=896&h=504&fit=crop",
      duration: "8s",
      style: "Elegant",
      likes: 1652,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      description: "Sophisticated elegance fills the grand ballroom as guests celebrate with crystal chandeliers, flowing silk drapes, and a stunning first dance that feels like a scene from a fairytale.",
      tags: ["Ballroom", "Elegant", "Luxury", "Classical"]
    }
  ];

  const stats = [
    { number: "50,000+", label: "Happy Couples", icon: <Heart className="w-6 h-6" />, color: "bg-gradient-to-r from-pink-500 to-rose-500" },
    { number: "2M+", label: "Videos Created", icon: <Video className="w-6 h-6" />, color: "bg-gradient-to-r from-pink-500 to-rose-500" },
    { number: "150+", label: "Countries", icon: <Globe className="w-6 h-6" />, color: "bg-gradient-to-r from-pink-500 to-rose-500" },
    { number: "4.9/5", label: "Rating", icon: <Star className="w-6 h-6" />, color: "bg-gradient-to-r from-pink-500 to-rose-500" }
  ];

  const steps = [
    {
      number: "01",
      title: "Upload Photos",
      description: "Share your favorite wedding photos with us. High-quality images work best for stunning results.",
      icon: <Camera className="w-8 h-8" />
    },
    {
      number: "02", 
      title: "Choose Style",
      description: "Select from cinematic styles, locations, and themes that match your wedding vision perfectly.",
      icon: <Palette className="w-8 h-8" />
    },
    {
      number: "03",
      title: "AI Magic",
      description: "Our advanced AI analyzes your photos and creates personalized, cinematic wedding videos.",
      icon: <Wand2 className="w-8 h-8" />
    },
    {
      number: "04",
      title: "Download & Share",
      description: "Get your stunning HD video instantly and share with family, friends, and social media.",
      icon: <Download className="w-8 h-8" />
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "₹9.99",
      period: "10 Credits",
      features: ["10 AI Video Generations", "HD Quality Export", "4 Video Styles", "30 Days Validity"],
      popular: false,
      color: "gradient-pink-rose"
    },
    {
      name: "Popular",
      price: "₹19.99",
      period: "25+5 Bonus Credits", 
      features: ["25 + 5 Bonus Videos", "Full HD Quality", "All Video Styles", "Priority Processing", "60 Days Validity"],
      popular: true,
      color: "gradient-pink-rose"
    },
    {
      name: "Professional",
      price: "₹34.99",
      period: "50+15 Bonus Credits",
      features: ["50 + 15 Bonus Videos", "4K Quality Export", "Premium Styles", "Fast Processing", "Custom Branding", "90 Days Validity"],
      popular: false,
      color: "gradient-pink-rose"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Enhanced Hero Section */}
      <section className="hero-pattern section-padding min-h-screen flex items-center relative overflow-hidden">
        {/* Background Animation Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 w-20 h-20 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full opacity-20 animate-float"></div>
          <div className="absolute top-32 right-20 w-16 h-16 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full opacity-30 animate-pulse-slow"></div>
          <div className="absolute bottom-20 left-20 w-12 h-12 bg-gradient-to-r from-pink-600 to-rose-600 rounded-full opacity-25 animate-bounce-slow"></div>
          <div className="absolute bottom-32 right-10 w-24 h-24 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full opacity-20 animate-float"></div>
        </div>

        <div className="container-wedding relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-on-scroll">
              <div className="flex items-center space-x-2 mb-6">
                <div className="flex items-center space-x-1">
                  <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
                  <Zap className="w-4 h-4 text-pink-500 animate-bounce" />
                </div>
                <span className="text-pink-500 font-medium bg-pink-50 px-3 py-1 rounded-full">
                  🚀 AI-Powered Wedding Videos
                </span>
              </div>
              
              <h1 className="heading-xl text-gradient mb-6 leading-tight">
                Transform Your Love Story Into 
                <span className="block text-transparent bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text">
                  Cinematic Magic
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg">
                Create stunning, personalized wedding videos from your photos using our revolutionary AI technology. 
                Watch your precious moments come to life in beautiful, cinematic scenes that capture every emotion.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/login" className="btn-primary text-lg px-8 py-4 relative group overflow-hidden">
                  <span className="relative z-10 flex items-center">
                    Create Your Video FREE
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-rose-600 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                </Link>
                <button 
                  onClick={() => setShowDemoModal(true)}
                  className="btn-outline text-lg px-8 py-4 flex items-center justify-center group hover:shadow-lg transition-all duration-300"
                >
                  <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform duration-300" />
                  Watch Demo Video
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="text-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <div className="text-2xl font-bold text-pink-500 mb-1">3</div>
                  <div className="text-sm text-gray-600">Free Videos</div>
                </div>
                <div className="text-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <div className="text-2xl font-bold text-pink-500 mb-1">HD</div>
                  <div className="text-sm text-gray-600">Quality</div>
                </div>
                <div className="text-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <div className="text-2xl font-bold text-pink-500 mb-1">5min</div>
                  <div className="text-sm text-gray-600">Processing</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-pink-500" />
                  <span>No Watermarks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-pink-500" />
                  <span>Instant Download</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-pink-500" />
                  <span>Commercial Use</span>
                </div>
              </div>
            </div>
            
            {/* Enhanced Hero Visual */}
            <div className="animate-on-scroll lg:animate-float">
              <div className="relative">
                {/* Main Demo Video Card */}
                <div className="card-wedding p-8 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-50 opacity-50"></div>
                  <div className="relative z-10">
                    <div className="w-20 h-20 bg-gradient-pink-rose rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Video className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="heading-md mb-4">Your Wedding Video Preview</h3>
                    <p className="text-gray-600 mb-6">
                      See how your photos transform into beautiful cinematic scenes
                    </p>
                    
                    {/* Video Preview Area */}
                    <div 
                      className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl h-48 flex items-center justify-center relative overflow-hidden group cursor-pointer"
                      onClick={() => setShowDemoModal(true)}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-rose-500/20"></div>
                      <div className="absolute inset-0 bg-black/20"></div>
                      <img 
                        src="https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=200&fit=crop" 
                        alt="Wedding Preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                      />
                      <div className="relative z-10 text-center">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-300">
                          <Play className="w-8 h-8 text-white ml-1" />
                        </div>
                        <p className="text-white text-sm font-medium">Click to play demo</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Trust Indicators */}
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-pink-rose rounded-full flex items-center justify-center animate-pulse-slow shadow-lg">
                  <div className="text-center">
                    <Heart className="w-6 h-6 text-white mx-auto" />
                    <div className="text-xs text-white font-bold mt-1">50K+</div>
                  </div>
                </div>
                
                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-pink-rose rounded-full flex items-center justify-center animate-float shadow-lg">
                  <div className="text-center">
                    <Star className="w-5 h-5 text-white mx-auto" />
                    <div className="text-xs text-white font-bold mt-1">4.9★</div>
                  </div>
                </div>

                <div className="absolute top-1/2 -left-8 w-12 h-12 bg-gradient-pink-rose rounded-full flex items-center justify-center animate-bounce-slow shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16">
        <div className="container-wedding">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-gradient-pink-rose rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section id="features" className="section-padding bg-gradient-pink-rose-light">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Award className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Why Choose Wedding Studio?</span>
            </div>
            <h2 className="heading-lg mb-6">The Future of Wedding Videography</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience revolutionary AI technology that transforms your wedding photos into cinematic masterpieces
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card p-8 text-center hover:scale-105 transition-all duration-300 group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className={`w-16 h-16 ${feature.color} rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                    <div className="text-white group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="font-display font-semibold text-xl text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Features Section - Main Features */}
      <section className="section-padding bg-white">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Wand2 className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Core Features</span>
            </div>
            <h2 className="heading-lg mb-6">Powerful AI Technology at Your Service</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover how our cutting-edge AI platform transforms your wedding photos into cinematic masterpieces
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="flex items-start space-x-6">
              <div className="w-16 h-16 bg-gradient-pink-rose rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                <Wand2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="heading-md mb-4">AI-Powered Video Generation</h3>
                <p className="text-gray-600 leading-relaxed">
                  Our cutting-edge AI technology transforms your static photos into dynamic, cinematic wedding videos with realistic motion and beautiful transitions.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-6">
              <div className="w-16 h-16 bg-gradient-pink-rose rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                <Palette className="w-8 h-8" />
              </div>
              <div>
                <h3 className="heading-md mb-4">Stunning Location Library</h3>
                <p className="text-gray-600 leading-relaxed">
                  Choose from hundreds of breathtaking wedding venues, romantic landscapes, and dreamy settings to create your perfect backdrop.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-6">
              <div className="w-16 h-16 bg-gradient-pink-rose rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                <Camera className="w-8 h-8" />
              </div>
              <div>
                <h3 className="heading-md mb-4">Custom Photo Integration</h3>
                <p className="text-gray-600 leading-relaxed">
                  Upload your own photos and watch them seamlessly blend with our professional locations and wedding apparel collections.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-6">
              <div className="w-16 h-16 bg-gradient-pink-rose rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                <Clock className="w-8 h-8" />
              </div>
              <div>
                <h3 className="heading-md mb-4">Lightning Fast Processing</h3>
                <p className="text-gray-600 leading-relaxed">
                  Get your personalized wedding video previews in minutes, not hours. Our optimized AI ensures quick turnaround times.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Features Grid */}
      <section className="section-padding bg-gradient-pink-rose-light">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <h2 className="heading-lg mb-6 text-pink-500">Everything You Need</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our comprehensive feature set ensures your wedding videos are nothing short of spectacular
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Video className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                HD Quality Output
              </h3>
              <p className="text-gray-600 text-sm">
                Crystal clear 1080p videos with professional-grade quality
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                Multiple Couple Support
              </h3>
              <p className="text-gray-600 text-sm">
                Perfect for featuring both partners in romantic scenes
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                Privacy Protected
              </h3>
              <p className="text-gray-600 text-sm">
                Your photos are secure and automatically deleted after processing
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                Instant Previews
              </h3>
              <p className="text-gray-600 text-sm">
                See your video come to life with real-time preview generation
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                Romantic Themes
              </h3>
              <p className="text-gray-600 text-sm">
                Carefully crafted themes designed specifically for weddings
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-10 h-10 bg-gradient-pink-rose rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">
                Professional Effects
              </h3>
              <p className="text-gray-600 text-sm">
                Beautiful transitions, lighting effects, and cinematic touches
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Videos Showcase */}
      <section className="section-padding bg-white">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Video className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Sample Gallery</span>
            </div>
            <h2 className="heading-lg mb-6">See What's Possible</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore stunning wedding videos created by our AI from real couples' photos
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleVideos.map((video, index) => (
              <div key={index} className="group cursor-pointer" onClick={() => handleVideoSelect(video)}>
                <div className="relative overflow-hidden rounded-xl bg-gray-900 aspect-video">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Play className="w-6 h-6 text-white ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                    <span className="text-white text-xs font-medium">{video.duration}</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                    <span className="text-white text-xs font-medium">{video.style}</span>
                  </div>
                  <div className="absolute bottom-3 right-3 flex items-center space-x-1 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                    <Heart className="w-3 h-3 text-red-400" />
                    <span className="text-white text-xs font-medium">{video.likes}</span>
                  </div>
                  
                  {/* Enhanced Hover Effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/60 via-transparent to-black/20">
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="text-white">
                        <div className="text-sm font-medium mb-1">Click to Play</div>
                        <div className="text-xs opacity-90 line-clamp-2">{video.description}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="font-medium text-gray-900 group-hover:text-pink-500 transition-colors duration-300">
                    {video.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {video.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/login" className="btn-primary inline-flex items-center">
              Create Your Own Video
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section-padding bg-gradient-pink-rose-light">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Wand2 className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Simple Process</span>
            </div>
            <h2 className="heading-lg mb-6">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Create your magical wedding video in just four simple steps with our intuitive platform
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center relative">
                {/* {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-pink-300 to-rose-300 transform translate-x-4"></div>
                )} */}
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg relative z-10">
                    <div className="text-white">
                      {step.icon}
                    </div>
                  </div>
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-24 h-24 bg-pink-100 rounded-full -z-10 animate-pulse-slow"></div>
                </div>
                <h3 className="font-display font-semibold text-xl text-gray-900 mb-4">
                  {step.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How AI Creates Magic Section */}
      <section id="ai-process" className="section-padding bg-gradient-to-r from-pink-500 to-rose-500 text-white">
        <div className="container-wedding text-center">
          <h2 className="heading-lg mb-16 text-white">How Our AI Creates Magic</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">1</span>
              </div>
              <h3 className="font-display font-semibold mb-3">Photo Analysis</h3>
              <p className="text-white/90 text-sm">
                Our AI analyzes your photos to understand faces, poses, and lighting
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">2</span>
              </div>
              <h3 className="font-display font-semibold mb-3">Scene Generation</h3>
              <p className="text-white/90 text-sm">
                Creates multiple video scenes with your chosen locations and themes
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">3</span>
              </div>
              <h3 className="font-display font-semibold mb-3">Motion Magic</h3>
              <p className="text-white/90 text-sm">
                Adds realistic movement, camera angles, and cinematic effects
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">4</span>
              </div>
              <h3 className="font-display font-semibold mb-3">Final Compilation</h3>
              <p className="text-white/90 text-sm">
                Combines all scenes into a beautiful, seamless wedding video
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Testimonials Section */}
      <section id="testimonials" className="section-padding bg-white">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Users className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Happy Couples</span>
            </div>
            <h2 className="heading-lg mb-6">Love Stories That Inspire</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how Wedding Studio has helped couples around the world create magical memories
            </p>
          </div>
          
          {/* Featured Testimonial */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="card-wedding p-8 lg:p-12 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-50 opacity-50"></div>
              <div className="relative z-10">
                <div className="flex justify-center mb-6">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
                  ))}
                </div>
                <blockquote className="text-2xl lg:text-3xl text-gray-900 font-light italic mb-8 leading-relaxed">
                  "{testimonials[currentTestimonial].text}"
                </blockquote>
                <div className="flex items-center justify-center space-x-4">
                  <img 
                    src={testimonials[currentTestimonial].image} 
                    alt={testimonials[currentTestimonial].name}
                    className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  <div className="text-left">
                    <div className="font-semibold text-gray-900 text-lg">
                      {testimonials[currentTestimonial].name}
                    </div>
                    <div className="text-gray-600">
                      {testimonials[currentTestimonial].location}
                    </div>
                    <div className="text-pink-500 text-sm font-medium">
                      {testimonials[currentTestimonial].wedding_style}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Testimonial Navigation */}
            <div className="flex justify-center space-x-2 mt-6">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial ? 'bg-pink-500 w-8' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          
          {/* Additional Testimonials Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4 italic leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center space-x-3">
                  <img 
                    src={testimonial.image} 
                    alt={testimonial.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {testimonial.location}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="section-padding bg-gradient-pink-rose-light">
        <div className="container-wedding">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <TrendingUp className="w-6 h-6 text-pink-500" />
              <span className="text-pink-500 font-medium">Simple Pricing</span>
            </div>
            <h2 className="heading-lg mb-6">Choose Your Perfect Plan</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Flexible pricing options to suit every couple's needs and budget
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div key={index} className={`card-wedding p-8 text-center relative ${plan.popular ? 'ring-2 ring-pink-500 scale-105' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-2 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <div className="text-gray-600 mt-1">{plan.period}</div>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-pink-500 flex-shrink-0" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link 
                  to="/payment" 
                  className={`btn-primary w-full ${plan.popular ? 'bg-gradient-to-r from-pink-500 to-rose-500' : 'bg-gray-900'}`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="section-padding bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-wedding-pattern"></div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-pink-100/50 rounded-full animate-float"></div>
        <div className="absolute top-20 right-20 w-16 h-16 bg-pink-100/50 rounded-full animate-bounce-slow"></div>
        <div className="absolute bottom-10 left-20 w-12 h-12 bg-pink-100/50 rounded-full animate-pulse-slow"></div>
        
        <div className="container-wedding text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <Sparkles className="w-6 h-6 text-pink-500 animate-pulse" />
              <span className="text-pink-500 font-medium">Ready to Begin?</span>
            </div>
            
            <h2 className="heading-lg mb-6 text-gray-900">
              Ready to Create Your Wedding Magic?
            </h2>
            
            <p className="text-xl mb-12 text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Join over 50,000 couples who have brought their love stories to life with Wedding Studio. 
              Start your journey today with 3 free AI-generated videos!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <Link to="/login" className="btn-primary text-lg px-8 py-4 group">
                <span className="flex items-center">
                  Start Creating FREE
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
              </Link>
              
              <div className="flex items-center space-x-4 text-gray-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-pink-500" />
                  <span>3 Free Videos</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-pink-500" />
                  <span>No Credit Card</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-pink-500" />
                  <span>Instant Access</span>
                </div>
              </div>
            </div>
            
            {/* Trust Indicators */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-500 mb-1">50K+</div>
                <div className="text-gray-600 text-sm">Happy Couples</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-500 mb-1">2M+</div>
                <div className="text-gray-600 text-sm">Videos Created</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-500 mb-1">4.9★</div>
                <div className="text-gray-600 text-sm">Average Rating</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-500 mb-1">150+</div>
                <div className="text-gray-600 text-sm">Countries</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Video Modal */}
      <DemoVideoModal 
        isOpen={showDemoModal} 
        onClose={() => setShowDemoModal(false)} 
      />

      {/* Video Player Modal */}
      <VideoPlayerModal
        isOpen={showVideoPlayer}
        onClose={closeVideoPlayer}
        video={selectedVideo}
      />
    </div>
  );
};

export default LandingPage;
