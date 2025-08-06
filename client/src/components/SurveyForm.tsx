
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Star, CheckCircle } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { CreateSurveyInput } from '../../../server/src/schema';

type ClassType = '10A' | '10B' | '10C' | '10D' | '10E' | '11A' | '11B' | '11C' | '11D' | '11E' | '11F' | '12A' | '12B' | '12C' | '12D' | '12E' | '12F';

interface SurveyFormProps {
  classType: ClassType;
  onSubmit: () => Promise<void>;
}

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  label: string;
}

function StarRating({ rating, onRatingChange, label }: StarRatingProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            className="transition-colors hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                star <= rating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300 hover:text-yellow-200'
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm font-medium text-gray-600">
          {rating === 0 ? 'Not rated' : `${rating}/5`}
        </span>
      </div>
    </div>
  );
}

export function SurveyForm({ classType, onSubmit }: SurveyFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState<CreateSurveyInput>({
    class_type: classType,
    speed_rating: 0,
    stability_rating: 0,
    usable_during_lessons: false,
    general_suggestions: null
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.speed_rating === 0 || formData.stability_rating === 0) {
      alert('Please provide ratings for both speed and stability');
      return;
    }

    setIsLoading(true);
    try {
      await trpc.createSurvey.mutate({
        ...formData,
        general_suggestions: formData.general_suggestions || null
      });
      setIsSubmitted(true);
      await onSubmit();
    } catch (error) {
      console.error('Failed to submit survey:', error);
      alert('Failed to submit survey. Please try again.');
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
            🎉 Thank you for your feedback!
          </h3>
          <p className="text-green-800 mb-4">
            Your survey has been submitted successfully. Your input helps us improve the WiFi service for everyone.
          </p>
          <Button 
            variant="outline" 
            onClick={() => {
              setIsSubmitted(false);
              setFormData({
                class_type: classType,
                speed_rating: 0,
                stability_rating: 0,
                usable_during_lessons: false,
                general_suggestions: null
              });
            }}
          >
            Submit Another Survey
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6">
        {/* Speed Rating */}
        <Card className="p-4 border-blue-200 bg-blue-50">
          <StarRating
            rating={formData.speed_rating}
            onRatingChange={(rating: number) =>
              setFormData((prev: CreateSurveyInput) => ({ ...prev, speed_rating: rating }))
            }
            label="🚀 How would you rate the WiFi speed?"
          />
          <p className="text-xs text-blue-700 mt-1">
            1 = Very slow, 5 = Very fast
          </p>
        </Card>

        {/* Stability Rating */}
        <Card className="p-4 border-purple-200 bg-purple-50">
          <StarRating
            rating={formData.stability_rating}
            onRatingChange={(rating: number) =>
              setFormData((prev: CreateSurveyInput) => ({ ...prev, stability_rating: rating }))
            }
            label="📶 How would you rate the WiFi stability?"
          />
          <p className="text-xs text-purple-700 mt-1">
            1 = Very unstable, 5 = Very stable
          </p>
        </Card>

        {/* Usability During Lessons */}
        <Card className="p-4 border-orange-200 bg-orange-50">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-orange-900">
                📚 Is the WiFi usable during lessons?
              </Label>
              <p className="text-xs text-orange-700">
                Can you use it for educational activities without major issues?
              </p>
            </div>
            <Switch
              checked={formData.usable_during_lessons}
              onCheckedChange={(checked: boolean) =>
                setFormData((prev: CreateSurveyInput) => ({ ...prev, usable_during_lessons: checked }))
              }
            />
          </div>
        </Card>

        {/* General Suggestions */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700">
            💭 Any suggestions or additional comments? (Optional)
          </Label>
          <Textarea
            placeholder="Share your thoughts on how we can improve the WiFi service..."
            value={formData.general_suggestions || ''}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setFormData((prev: CreateSurveyInput) => ({
                ...prev,
                general_suggestions: e.target.value || null
              }))
            }
            className="min-h-20"
          />
        </div>
      </div>

      <Button 
        type="submit" 
        disabled={isLoading || formData.speed_rating === 0 || formData.stability_rating === 0}
        className="w-full"
      >
        {isLoading ? 'Submitting...' : '📤 Submit Survey'}
      </Button>
    </form>
  );
}
