import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Heart, Phone, Shield, Timer, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface PhoneFormData {
  country_code: string;
  phone_number: string;
}

interface OtpFormData {
  otp_code: string;
}

// Country codes with flags
const countryCodes = [
  { code: '+91', country: 'IN', flag: '🇮🇳', name: 'India' },
  { code: '+1', country: 'US', flag: '🇺🇸', name: 'United States' },
  { code: '+44', country: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+86', country: 'CN', flag: '🇨🇳', name: 'China' },
  { code: '+81', country: 'JP', flag: '🇯🇵', name: 'Japan' },
  { code: '+49', country: 'DE', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', country: 'FR', flag: '🇫🇷', name: 'France' },
  { code: '+61', country: 'AU', flag: '🇦🇺', name: 'Australia' },
  { code: '+971', country: 'AE', flag: '🇦🇪', name: 'UAE' },
  { code: '+65', country: 'SG', flag: '🇸🇬', name: 'Singapore' },
];

const LoginPage = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]); // Default to India
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
  const { login, sendOtp, resendOtp, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const phoneForm = useForm<PhoneFormData>();
  const otpForm = useForm<OtpFormData>();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showCountryDropdown) {
        setShowCountryDropdown(false);
      }
    };

    if (showCountryDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCountryDropdown]);

  // Handle OTP input changes
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);
    
    // Auto focus next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
    
    // Update form value
    otpForm.setValue('otp_code', newOtpValues.join(''));
  };

  // Handle OTP backspace
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // Start countdown timer
  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOtp = async (data: PhoneFormData) => {
    setIsLoading(true);
    try {
      const fullPhoneNumber = selectedCountry.code + data.phone_number;
      await sendOtp(fullPhoneNumber);
      setPhoneNumber(fullPhoneNumber);
      setStep('otp');
      startCountdown();
      toast.success('OTP sent successfully! Check your messages.');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (data: OtpFormData) => {
    setIsLoading(true);
    try {
      await login(phoneNumber, data.otp_code);
      toast.success('Welcome to Wedding Studio!');
      
      // Wait a moment for state to update
      setTimeout(() => {
        const savedUser = localStorage.getItem('wedding_studio_user');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          if (user.role === 'admin') {
            navigate('/admin', { replace: true });
          } else {
            navigate('/app/dashboard', { replace: true });
          }
        } else {
          navigate('/app/dashboard', { replace: true });
        }
      }, 100);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    try {
      await resendOtp(phoneNumber);
      startCountdown();
      toast.success('OTP resent successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-wedding flex items-center justify-center section-padding">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">

          <div className="w-16 h-16 bg-gradient-peach rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-white" />
          </div>
          
          <h1 id="welcome-section" className="heading-md mb-2">Welcome to Wedding Studio</h1>
          <p className="text-gray-600">
            {step === 'phone' 
              ? 'Enter your mobile number to get started'
              : 'Enter the OTP sent to your mobile number'
            }
          </p>
        </div>

        {/* Form Card */}
        <div className="card p-8">
          {step === 'phone' ? (
            // Phone Number Form
            <form onSubmit={phoneForm.handleSubmit(handleSendOtp)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number
                </label>
                <div className="flex space-x-2">
                  {/* Country Code Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="flex items-center space-x-2 px-3 py-3 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors duration-300"
                    >
                      <span className="text-lg">{selectedCountry.flag}</span>
                      <span className="text-sm font-medium">{selectedCountry.code}</span>
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    {/* Dropdown Menu */}
                    {showCountryDropdown && (
                      <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                        {countryCodes.map((country) => (
                          <button
                            key={country.country}
                            type="button"
                            onClick={() => {
                              setSelectedCountry(country);
                              setShowCountryDropdown(false);
                            }}
                            className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 text-left transition-colors duration-200"
                          >
                            <span className="text-lg">{country.flag}</span>
                            <span className="text-sm font-medium">{country.code}</span>
                            <span className="text-sm text-gray-600">{country.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Phone Number Input */}
                  <div className="flex-1 relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="9876543210"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors duration-300"
                      {...phoneForm.register('phone_number', {
                        required: 'Mobile number is required',
                        pattern: {
                          value: /^\d{10}$/,
                          message: 'Please enter a valid 10-digit mobile number'
                        }
                      })}
                    />
                  </div>
                </div>
                {phoneForm.formState.errors.phone_number && (
                  <p className="text-red-500 text-sm mt-1">
                    {phoneForm.formState.errors.phone_number.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </button>

              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <Shield className="w-4 h-4" />
                <span>Your number is safe and secure with us</span>
              </div>
            </form>
          ) : (
            // OTP Verification Form
            <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OTP Code
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Code sent to {phoneNumber}
                </p>
                
                {/* 6 Separate OTP Input Boxes */}
                <div className="flex justify-center space-x-3 mb-4">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpInputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]"
                      maxLength={1}
                      value={otpValues[index]}
                      onChange={(e) => handleOtpChange(index, e.target.value.replace(/\D/g, ''))}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-12 text-center text-lg font-semibold border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-opacity-20 transition-all duration-300"
                      autoComplete="off"
                    />
                  ))}
                </div>
                
                {/* Hidden input for form validation */}
                <input
                  type="hidden"
                  {...otpForm.register('otp_code', {
                    required: 'OTP is required',
                    pattern: {
                      value: /^\d{6}$/,
                      message: 'OTP must be 6 digits'
                    }
                  })}
                />
                
                {otpForm.formState.errors.otp_code && (
                  <p className="text-red-500 text-sm text-center">
                    {otpForm.formState.errors.otp_code.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otpValues.join('').length !== 6}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>

              {/* Resend OTP */}
              <div className="text-center">
                {countdown > 0 ? (
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                    <Timer className="w-4 h-4" />
                    <span>Resend OTP in {countdown}s</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors duration-300 disabled:opacity-50"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {/* Change Number */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setOtpValues(['', '', '', '', '', '']);
                    otpForm.reset();
                  }}
                  className="text-gray-500 hover:text-gray-700 text-sm transition-colors duration-300"
                >
                  Change mobile number
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          By continuing, you agree to our{' '}
          <Link to="/terms" className="text-primary-500 hover:text-primary-600 transition-colors duration-300">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-primary-500 hover:text-primary-600 transition-colors duration-300">
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
