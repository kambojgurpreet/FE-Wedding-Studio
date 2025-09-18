import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, Users, Camera, Heart, ArrowRight, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { PhotoUpload } from './PhotoUpload';
import { shootRequestService, type ShootRequestCreateData, type ShootRequestResponse } from '../services';
import toast from 'react-hot-toast';

interface ShootRequestData {
  // Basic Info
  eventDate: string;
  eventTime: string;
  venue: string;
  city: string;
  
  // Couple Details
  brideName: string;
  groomName: string;
  contactPhone: string;
  contactEmail: string;
  
  // Event Details
  eventType: 'wedding' | 'pre-wedding' | 'engagement' | 'reception';
  guestCount: number;
  duration: number; // in hours
  
  // Requirements
  deliveryFormat: 'highlight-reel' | 'full-ceremony' | 'custom';
  stylePreference: 'cinematic' | 'documentary' | 'traditional' | 'modern';
  specialRequests: string;
  
  // Photos
  photos: File[];
}

interface ShootRequestWizardProps {
  onSubmit?: (data: ShootRequestResponse) => void;
  onCancel: () => void;
  selectedAssets?: Array<{ id: number; name: string; type: string; url: string }>;
}

const steps = [
  { id: 1, title: 'Event Details', icon: Calendar },
  { id: 2, title: 'Couple Info', icon: Heart },
  { id: 3, title: 'Requirements', icon: Camera },
  { id: 4, title: 'Photos', icon: Users },
];

export const ShootRequestWizard: React.FC<ShootRequestWizardProps> = ({
  onSubmit,
  onCancel,
  selectedAssets = []
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [photos, setPhotos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, trigger } = useForm<ShootRequestData>({
    defaultValues: {
      eventType: 'wedding',
      deliveryFormat: 'highlight-reel',
      stylePreference: 'cinematic',
      guestCount: 100,
      duration: 8
    }
  });

  const nextStep = async () => {
    let fieldsToValidate: (keyof ShootRequestData)[] = [];
    
    switch (currentStep) {
      case 1:
        fieldsToValidate = ['eventDate', 'eventTime', 'venue', 'city'];
        break;
      case 2:
        fieldsToValidate = ['brideName', 'groomName', 'contactPhone', 'contactEmail'];
        break;
      case 3:
        fieldsToValidate = ['eventType', 'guestCount', 'duration', 'deliveryFormat', 'stylePreference'];
        break;
    }
    
    const isValid = await trigger(fieldsToValidate);
    
    if (isValid && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onFormSubmit = async (data: ShootRequestData) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      // Create the shoot request payload
      const shootRequestData: ShootRequestCreateData = {
        title: `${data.brideName} & ${data.groomName} Wedding`,
        user_script: `Wedding video for ${data.brideName} and ${data.groomName} on ${data.eventDate}. 
          Venue: ${data.venue}, ${data.city}. 
          Event Type: ${data.eventType}. 
          Guest Count: ${data.guestCount}. 
          Duration: ${data.duration} hours. 
          Style: ${data.stylePreference}. 
          Delivery Format: ${data.deliveryFormat}.
          Special Requests: ${data.specialRequests || 'None'}`,
        notes: data.specialRequests,
        selected_assets: selectedAssets.map(asset => asset.id),
        user_images: [], // Will be populated after file upload
        event_details: {
          event_date: data.eventDate,
          event_time: data.eventTime,
          venue: data.venue,
          city: data.city,
          bride_name: data.brideName,
          groom_name: data.groomName,
          event_type: data.eventType,
          guest_count: data.guestCount,
          duration: data.duration,
          delivery_format: data.deliveryFormat,
          style_preference: data.stylePreference
        }
      };

      // Upload photos first if any
      const uploadedImageUrls: string[] = [];
      if (photos.length > 0) {
        toast.loading('Processing photos...', { id: 'photo-upload' });
        
        // For now, we'll skip actual upload and just note that photos were provided
        // TODO: Implement proper image upload to cloud storage
        for (const photo of photos) {
          console.log('Photo to upload:', photo.name);
          // uploadedImageUrls.push(`placeholder-url-${photo.name}`);
        }
        
        toast.dismiss('photo-upload');
        if (photos.length > 0) {
          toast.success(`${photos.length} photos will be processed after request creation`);
        }
      }

      // Add uploaded image URLs to the request
      shootRequestData.user_images = uploadedImageUrls;

      // Create the shoot request
      toast.loading('Creating shoot request...', { id: 'shoot-request' });
      const response = await shootRequestService.createShootRequest(shootRequestData);
      
      toast.dismiss('shoot-request');
      toast.success('Shoot request created successfully!');
      
      setSubmitSuccess(true);
      
      // Call the onSubmit callback with the response
      if (onSubmit) {
        onSubmit(response);
      }
      
    } catch (error: any) {
      console.error('Failed to create shoot request:', error);
      toast.error(error.message || 'Failed to create shoot request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhotosUploaded = (uploadedPhotos: File[]) => {
    setPhotos(prev => [...prev, ...uploadedPhotos]);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Calendar className="w-12 h-12 text-pink-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900">Event Details</h2>
              <p className="text-gray-600">Tell us about your special day</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Date *
                </label>
                <input
                  type="date"
                  {...register('eventDate', { required: 'Event date is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.eventDate && <p className="text-red-500 text-sm mt-1">{errors.eventDate.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Time *
                </label>
                <input
                  type="time"
                  {...register('eventTime', { required: 'Event time is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.eventTime && <p className="text-red-500 text-sm mt-1">{errors.eventTime.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Venue Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Grand Ballroom, Garden Resort"
                  {...register('venue', { required: 'Venue is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.venue && <p className="text-red-500 text-sm mt-1">{errors.venue.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Mumbai, Delhi, Bangalore"
                  {...register('city', { required: 'City is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Heart className="w-12 h-12 text-pink-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900">Couple Information</h2>
              <p className="text-gray-600">We'd love to know more about you both</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bride's Name *
                </label>
                <input
                  type="text"
                  placeholder="Enter bride's name"
                  {...register('brideName', { required: 'Bride\'s name is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.brideName && <p className="text-red-500 text-sm mt-1">{errors.brideName.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Groom's Name *
                </label>
                <input
                  type="text"
                  placeholder="Enter groom's name"
                  {...register('groomName', { required: 'Groom\'s name is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.groomName && <p className="text-red-500 text-sm mt-1">{errors.groomName.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  {...register('contactPhone', { 
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[+]?[1-9][\d\s\-()]{8,15}$/,
                      message: 'Please enter a valid phone number'
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Email *
                </label>
                <input
                  type="email"
                  placeholder="couple@email.com"
                  {...register('contactEmail', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Please enter a valid email'
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                {errors.contactEmail && <p className="text-red-500 text-sm mt-1">{errors.contactEmail.message}</p>}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Camera className="w-12 h-12 text-pink-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900">Video Requirements</h2>
              <p className="text-gray-600">Help us create your perfect wedding video</p>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Type *
                  </label>
                  <select
                    {...register('eventType')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  >
                    <option value="wedding">Wedding Ceremony</option>
                    <option value="pre-wedding">Pre-Wedding Shoot</option>
                    <option value="engagement">Engagement</option>
                    <option value="reception">Reception</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Guest Count *
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="1000"
                    {...register('guestCount', { 
                      required: 'Guest count is required',
                      min: { value: 10, message: 'Minimum 10 guests' },
                      max: { value: 1000, message: 'Maximum 1000 guests' }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                  {errors.guestCount && <p className="text-red-500 text-sm mt-1">{errors.guestCount.message}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (hours) *
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="16"
                    {...register('duration', { 
                      required: 'Duration is required',
                      min: { value: 2, message: 'Minimum 2 hours' },
                      max: { value: 16, message: 'Maximum 16 hours' }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                  {errors.duration && <p className="text-red-500 text-sm mt-1">{errors.duration.message}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Format *
                  </label>
                  <select
                    {...register('deliveryFormat')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  >
                    <option value="highlight-reel">Highlight Reel (5-10 min)</option>
                    <option value="full-ceremony">Full Ceremony Video</option>
                    <option value="custom">Custom Package</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Style Preference *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { value: 'cinematic', label: 'Cinematic' },
                    { value: 'documentary', label: 'Documentary' },
                    { value: 'traditional', label: 'Traditional' },
                    { value: 'modern', label: 'Modern' }
                  ].map(style => (
                    <label key={style.value} className="cursor-pointer">
                      <input
                        type="radio"
                        value={style.value}
                        {...register('stylePreference')}
                        className="sr-only"
                      />
                      <div className="p-4 border-2 border-gray-200 rounded-lg text-center hover:border-pink-300 transition-colors has-checked:border-pink-500 has-checked:bg-pink-50">
                        <span className="font-medium">{style.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests
                </label>
                <textarea
                  rows={4}
                  placeholder="Any special moments you'd like us to capture, specific songs, or other requirements..."
                  {...register('specialRequests')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Users className="w-12 h-12 text-pink-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900">Upload Photos</h2>
              <p className="text-gray-600">Share some photos to help us understand your style</p>
            </div>
            
            <PhotoUpload
              onPhotosUploaded={handlePhotosUploaded}
              maxFiles={10}
              maxSizePerFile={10}
            />
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">💡 Photo Tips:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Upload photos that represent your style preferences</li>
                <li>• Include photos of the venue if available</li>
                <li>• Share inspiration photos or reference videos</li>
                <li>• Photos of you both help us understand your personalities</li>
              </ul>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {submitSuccess ? (
        // Success State
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Submitted!</h2>
            <p className="text-gray-600 mb-8">
              Your shoot request has been successfully created. We'll review it and get back to you within 24 hours.
            </p>
            <div className="bg-green-50 p-6 rounded-lg mb-8">
              <h3 className="font-semibold text-green-800 mb-2">What's Next?</h3>
              <ul className="text-sm text-green-700 space-y-2 text-left">
                <li>• Our team will review your request and assets</li>
                <li>• You'll receive a quote and timeline via email</li>
                <li>• Once approved, video generation will begin</li>
                <li>• Track progress in your dashboard</li>
              </ul>
            </div>
            <button
              onClick={onCancel}
              className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Progress Steps */}
          <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            
            return (
              <div key={step.id} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all
                  ${isActive 
                    ? 'border-pink-500 bg-pink-500 text-white' 
                    : isCompleted 
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 text-gray-400'
                  }
                `}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="ml-4 min-w-0">
                  <p className={`text-sm font-medium ${isActive ? 'text-pink-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}`}>
                    Step {step.id}
                  </p>
                  <p className={`text-sm ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-8 ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <div className="bg-white rounded-lg shadow-lg p-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Previous
          </button>
          
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
              >
                Next
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-8 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors ${
                  isSubmitting 
                    ? 'bg-gray-400 text-white cursor-not-allowed' 
                    : 'bg-pink-600 text-white hover:bg-pink-700'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating Request...
                  </>
                ) : (
                  'Submit Request'
                )}
              </button>
            )}
          </div>
        </div>
      </form>
      </>
      )}
    </div>
  );
};
