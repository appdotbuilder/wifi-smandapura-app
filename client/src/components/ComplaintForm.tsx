
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { CreateComplaintInput } from '../../../server/src/schema';

type ClassType = '10A' | '10B' | '10C' | '10D' | '10E' | '11A' | '11B' | '11C' | '11D' | '11E' | '11F' | '12A' | '12B' | '12C' | '12D' | '12E' | '12F';

interface ComplaintFormProps {
  classType: ClassType;
  onSubmit: () => Promise<void>;
}

export function ComplaintForm({ classType, onSubmit }: ComplaintFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState<CreateComplaintInput>({
    class_type: classType,
    complaint_type: 'slow_speed' as const,
    location: 'classroom_building_1' as const,
    description: '',
    student_name: null,
    student_contact: null
  });

  const complaintTypes = {
    slow_speed: '🐌 Slow Speed',
    connection_unstable: '📶 Unstable Connection',
    cannot_connect: '❌ Cannot Connect',
    frequent_disconnection: '🔄 Frequent Disconnections',
    authentication_failed: '🔒 Login Issues',
    other: '❓ Other Issue'
  };

  const locations = {
    classroom_building_1: '🏫 Classroom Building 1',
    classroom_building_2: '🏫 Classroom Building 2',
    library: '📚 Library',
    laboratory: '🔬 Laboratory',
    cafeteria: '🍽️ Cafeteria',
    auditorium: '🎭 Auditorium',
    sports_hall: '🏃 Sports Hall',
    outdoor_area: '🌳 Outdoor Area',
    other: '📍 Other Location'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.description.trim()) {
      alert('Please provide a description of the issue');
      return;
    }

    setIsLoading(true);
    try {
      await trpc.createComplaint.mutate({
        ...formData,
        student_name: formData.student_name || null,
        student_contact: formData.student_contact || null
      });
      setIsSubmitted(true);
      await onSubmit();
    } catch (error) {
      console.error('Failed to submit complaint:', error);
      alert('Failed to submit complaint. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-900 mb-2">
            ✅ Issue Reported Successfully!
          </h3>
          <p className="text-green-800 mb-4">
            Thank you for reporting this issue. Our technical team has been notified and will work to resolve it as soon as possible.
          </p>
          <p className="text-sm text-green-700 mb-4">
            You can check the status of all reported issues in the admin panel.
          </p>
          <Button 
            variant="outline" 
            onClick={() => {
              setIsSubmitted(false);
              setFormData({
                class_type: classType,
                complaint_type: 'slow_speed' as const,
                location: 'classroom_building_1' as const,
                description: '',
                student_name: null,
                student_contact: null
              });
            }}
          >
            Report Another Issue
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6">
        {/* Issue Type */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">
            🔍 What type of issue are you experiencing?
          </Label>
          <Select
            value={formData.complaint_type || 'slow_speed'}
            onValueChange={(value) =>
              setFormData((prev: CreateComplaintInput) => ({ 
                ...prev, 
                complaint_type: value as CreateComplaintInput['complaint_type']
              }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(complaintTypes).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Location */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">
            📍 Where are you experiencing this issue?
          </Label>
          <Select
            value={formData.location || 'classroom_building_1'}
            onValueChange={(value) =>
              setFormData((prev: CreateComplaintInput) => ({ 
                ...prev, 
                location: value as CreateComplaintInput['location']
              }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(locations).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">
            📝 Describe the issue in detail *
          </Label>
          <Textarea
            placeholder="Please provide as much detail as possible about the issue you're experiencing..."
            value={formData.description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setFormData((prev: CreateComplaintInput) => ({ ...prev, description: e.target.value }))
            }
            className="min-h-24"
            required
          />
        </div>

        {/* Optional Contact Information */}
        <Card className="p-4 border-blue-200 bg-blue-50">
          <h4 className="font-medium text-blue-900 mb-3">
            📞 Contact Information (Optional)
          </h4>
          <p className="text-sm text-blue-700 mb-4">
            Providing your contact details helps us reach out if we need more information or want to update you on the resolution.
          </p>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-blue-800">Your Name</Label>
              <Input
                placeholder="e.g., John Doe"
                value={formData.student_name || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateComplaintInput) => ({ 
                    ...prev, 
                    student_name: e.target.value || null 
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-blue-800">Contact (Email/Phone)</Label>
              <Input
                placeholder="e.g., john@email.com or 081234567890"
                value={formData.student_contact || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateComplaintInput) => ({ 
                    ...prev, 
                    student_contact: e.target.value || null 
                  }))
                }
              />
            </div>
          </div>
        </Card>
      </div>

      <Button 
        type="submit" 
        disabled={isLoading || !formData.description.trim()}
        className="w-full"
      >
        {isLoading ? 'Submitting...' : '📤 Submit Issue Report'}
      </Button>
    </form>
  );
}
