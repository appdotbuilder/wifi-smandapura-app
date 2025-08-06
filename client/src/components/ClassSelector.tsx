
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type ClassType = '10A' | '10B' | '10C' | '10D' | '10E' | '11A' | '11B' | '11C' | '11D' | '11E' | '11F' | '12A' | '12B' | '12C' | '12D' | '12E' | '12F';

interface ClassSelectorProps {
  onSelect: (classType: ClassType) => void;
}

export function ClassSelector({ onSelect }: ClassSelectorProps) {
  const [selectedGrade, setSelectedGrade] = useState<'10' | '11' | '12' | null>(null);

  const classes: Record<string, ClassType[]> = {
    '10': ['10A', '10B', '10C', '10D', '10E'],
    '11': ['11A', '11B', '11C', '11D', '11E', '11F'],
    '12': ['12A', '12B', '12C', '12D', '12E', '12F']
  };

  if (!selectedGrade) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-center mb-6">Select your grade level:</h3>
        <div className="grid grid-cols-3 gap-4">
          {Object.keys(classes).map((grade) => (
            <Card 
              key={grade} 
              className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300"
              onClick={() => setSelectedGrade(grade as '10' | '11' | '12')}
            >
              <CardContent className="p-6 text-center">
                <div className="text-3xl mb-2">🎓</div>
                <div className="text-xl font-bold">Grade {grade}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {classes[grade].length} classes
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Grade {selectedGrade} - Select your class:</h3>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setSelectedGrade(null)}
        >
          ← Back
        </Button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {classes[selectedGrade].map((classType: ClassType) => (
          <Button
            key={classType}
            variant="outline"
            className="h-16 text-lg font-semibold hover:bg-blue-50 hover:border-blue-300"
            onClick={() => onSelect(classType)}
          >
            {classType}
          </Button>
        ))}
      </div>
    </div>
  );
}
