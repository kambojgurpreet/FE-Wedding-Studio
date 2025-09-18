import React from 'react';
import { 
  Wand2, 
  Camera, 
  Palette, 
  Clock, 
  Sparkles, 
  Video,
  Heart,
  CheckCircle,
  Users,
  Shield,
  Zap
} from 'lucide-react';

const FeaturesPage = () => {
  const mainFeatures = [
    {
      icon: <Wand2 className="w-8 h-8" />,
      title: "AI-Powered Video Generation",
      description: "Our cutting-edge AI technology transforms your static photos into dynamic, cinematic wedding videos with realistic motion and beautiful transitions.",
      gradient: "bg-gradient-peach"
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: "Stunning Location Library",
      description: "Choose from hundreds of breathtaking wedding venues, romantic landscapes, and dreamy settings to create your perfect backdrop.",
      gradient: "bg-gradient-mint"
    },
    {
      icon: <Camera className="w-8 h-8" />,
      title: "Custom Photo Integration",
      description: "Upload your own photos and watch them seamlessly blend with our professional locations and wedding apparel collections.",
      gradient: "bg-gradient-lavender"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "Lightning Fast Processing",
      description: "Get your personalized wedding video previews in minutes, not hours. Our optimized AI ensures quick turnaround times.",
      gradient: "bg-gradient-to-r from-teal-500 to-teal-600"
    }
  ];

  const additionalFeatures = [
    {
      icon: <Video className="w-5 h-5" />,
      title: "HD Quality Output",
      description: "Crystal clear 1080p videos with professional-grade quality"
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Multiple Couple Support",
      description: "Perfect for featuring both partners in romantic scenes"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Privacy Protected",
      description: "Your photos are secure and automatically deleted after processing"
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Instant Previews",
      description: "See your video come to life with real-time preview generation"
    },
    {
      icon: <Heart className="w-5 h-5" />,
      title: "Romantic Themes",
      description: "Carefully crafted themes designed specifically for weddings"
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Professional Effects",
      description: "Beautiful transitions, lighting effects, and cinematic touches"
    }
  ];

  const plans = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      features: [
        "3 free video generations",
        "HD quality output",
        "Basic locations library",
        "Standard processing time",
        "Email support"
      ],
      popular: false
    },
    {
      name: "Pro",
      price: "₹999",
      period: "per video",
      features: [
        "Unlimited video generations",
        "4K quality output",
        "Premium locations library",
        "Priority processing",
        "Custom script support",
        "24/7 chat support",
        "Commercial usage rights"
      ],
      popular: true
    },
    {
      name: "Studio",
      price: "₹4999",
      period: "per month",
      features: [
        "Everything in Pro",
        "Bulk video generation",
        "Custom branding",
        "API access",
        "Dedicated account manager",
        "Custom locations",
        "White-label solution"
      ],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 min-h-[calc(100vh-3rem)]">
          {/* Hero Section */}
          <section className="p-8 border-b border-white/20">
            <div className="max-w-4xl mx-auto text-center">
              <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent mb-6">
                  Powerful Features for Your Perfect Wedding Video
                </h1>
                <p className="text-lg text-gray-600 mb-8">
                  Discover how our AI-powered platform transforms your wedding photos into cinematic masterpieces with professional-grade features and stunning results.
                </p>
              </div>
            </div>
          </section>

          {/* Main Features */}
          <section className="p-8 border-b border-white/20">
            <div className="max-w-6xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12">
                {mainFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-6 p-6 bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 hover:scale-105 transition-all duration-300">
                    <div className={`w-16 h-16 ${feature.gradient} rounded-2xl flex items-center justify-center text-white flex-shrink-0`}>
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Additional Features Grid */}
          <section className="p-8 border-b border-white/20">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Everything You Need</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Our comprehensive feature set ensures your wedding videos are nothing short of spectacular
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {additionalFeatures.map((feature, index) => (
                  <div key={index} className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6 hover:scale-105 transition-all duration-300">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg flex items-center justify-center mb-4">
                      {feature.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Pricing Section */}
          <section className="p-8 border-b border-white/20">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Choose Your Plan</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Start with our free plan or upgrade for premium features and unlimited access
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {plans.map((plan, index) => (
                  <div key={index} className={`bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-8 relative hover:scale-105 transition-all duration-300 ${plan.popular ? 'ring-2 ring-pink-500 scale-105' : ''}`}>
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                          Most Popular
                        </span>
                      </div>
                    )}
                    
                    <div className="text-center mb-6">
                      <h3 className="font-semibold text-xl text-gray-900 mb-2">
                        {plan.name}
                      </h3>
                      <div className="mb-4">
                        <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                        <span className="text-gray-600 ml-1">/{plan.period}</span>
                      </div>
                    </div>
                    
                    <ul className="space-y-3 mb-8">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center space-x-3">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-gray-600 text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <button className={`w-full py-3 px-6 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${plan.popular ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                      {plan.name === 'Free' ? 'Get Started' : 'Choose Plan'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Process Section */}
          <section className="p-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-b-xl text-white">
            <div className="max-w-6xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-16 text-white">How Our AI Creates Magic</h2>
              
              <div className="grid md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">1</span>
                  </div>
                  <h3 className="font-semibold mb-3">Photo Analysis</h3>
                  <p className="text-white/90 text-sm">
                    Our AI analyzes your photos to understand faces, poses, and lighting
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">2</span>
                  </div>
                  <h3 className="font-semibold mb-3">Scene Generation</h3>
                  <p className="text-white/90 text-sm">
                    Creates multiple video scenes with your chosen locations and themes
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">3</span>
                  </div>
                  <h3 className="font-semibold mb-3">Motion Magic</h3>
                  <p className="text-white/90 text-sm">
                    Adds realistic movement, camera angles, and cinematic effects
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">4</span>
                  </div>
                  <h3 className="font-semibold mb-3">Final Compilation</h3>
                  <p className="text-white/90 text-sm">
                    Combines all scenes into a beautiful, seamless wedding video
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
