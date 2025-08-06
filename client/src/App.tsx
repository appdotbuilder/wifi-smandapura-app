
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Wifi, MessageSquare, BarChart3, Settings } from 'lucide-react';
import { trpc } from '@/utils/trpc';

// Import types
import type { 
  WifiCredentials, 
  Survey, 
  Complaint,
  SurveyAnalytics,
  ComplaintAnalytics
} from '../../server/src/schema';

// Import components
import { ClassSelector } from '@/components/ClassSelector';
import { WifiCredentialsCard } from '@/components/WifiCredentialsCard';
import { SurveyForm } from '@/components/SurveyForm';
import { ComplaintForm } from '@/components/ComplaintForm';
import { AdminPanel } from '@/components/AdminPanel';

type ClassType = '10A' | '10B' | '10C' | '10D' | '10E' | '11A' | '11B' | '11C' | '11D' | '11E' | '11F' | '12A' | '12B' | '12C' | '12D' | '12E' | '12F';

function App() {
  const [selectedClass, setSelectedClass] = useState<ClassType | null>(null);
  const [wifiCredentials, setWifiCredentials] = useState<WifiCredentials | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [surveyAnalytics, setSurveyAnalytics] = useState<SurveyAnalytics | null>(null);
  const [complaintAnalytics, setComplaintAnalytics] = useState<ComplaintAnalytics | null>(null);

  // Load selected class from localStorage on component mount
  useEffect(() => {
    const savedClass = localStorage.getItem('selectedClass') as ClassType | null;
    if (savedClass) {
      setSelectedClass(savedClass);
    }
  }, []);

  // Load WiFi credentials when class is selected
  const loadWifiCredentials = useCallback(async (classType: ClassType) => {
    try {
      const credentials = await trpc.getWifiCredentials.query({ class_type: classType });
      setWifiCredentials(credentials);
    } catch (error) {
      console.error('Failed to load WiFi credentials:', error);
    }
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadWifiCredentials(selectedClass);
    }
  }, [selectedClass, loadWifiCredentials]);

  // Load surveys and complaints for admin
  const loadSurveys = useCallback(async () => {
    try {
      const result = await trpc.getSurveys.query();
      setSurveys(result);
    } catch (error) {
      console.error('Failed to load surveys:', error);
    }
  }, []);

  const loadComplaints = useCallback(async () => {
    try {
      const result = await trpc.getComplaints.query();
      setComplaints(result);
    } catch (error) {
      console.error('Failed to load complaints:', error);
    }
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const [surveyData, complaintData] = await Promise.all([
        trpc.getSurveyAnalytics.query(),
        trpc.getComplaintAnalytics.query()
      ]);
      setSurveyAnalytics(surveyData);
      setComplaintAnalytics(complaintData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadSurveys();
      loadComplaints();
      loadAnalytics();
    }
  }, [isAdmin, loadSurveys, loadComplaints, loadAnalytics]);

  const handleClassSelect = (classType: ClassType) => {
    setSelectedClass(classType);
    localStorage.setItem('selectedClass', classType);
  };

  const handleSurveySubmit = async () => {
    // Refresh surveys if admin is viewing
    if (isAdmin) {
      await loadSurveys();
      await loadAnalytics();
    }
  };

  const handleComplaintSubmit = async () => {
    // Refresh complaints if admin is viewing
    if (isAdmin) {
      await loadComplaints();
      await loadAnalytics();
    }
  };

  const handleComplaintUpdate = async () => {
    await loadComplaints();
    await loadAnalytics();
  };

  // If no class is selected, show class selector
  if (!selectedClass) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Wifi className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              📶 Wifi Smandapura
            </CardTitle>
            <CardDescription className="text-lg">
              Welcome! Please select your class to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClassSelector onSelect={handleClassSelect} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Wifi className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">📶 Wifi Smandapura</h1>
                <p className="text-gray-600">Class: <Badge variant="outline">{selectedClass}</Badge></p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={isAdmin ? "default" : "outline"}
                size="sm"
                onClick={() => setIsAdmin(!isAdmin)}
              >
                <Settings className="w-4 h-4 mr-2" />
                {isAdmin ? 'Student View' : 'Admin Panel'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedClass(null);
                  localStorage.removeItem('selectedClass');
                }}
              >
                Change Class
              </Button>
            </div>
          </div>
        </div>

        {isAdmin ? (
          /* Admin Panel */
          <AdminPanel
            surveys={surveys}
            complaints={complaints}
            surveyAnalytics={surveyAnalytics}
            complaintAnalytics={complaintAnalytics}
            onComplaintUpdate={handleComplaintUpdate}
          />
        ) : (
          /* Student Interface */
          <Tabs defaultValue="wifi" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="wifi" className="flex items-center space-x-2">
                <Wifi className="w-4 h-4" />
                <span>WiFi Access</span>
              </TabsTrigger>
              <TabsTrigger value="survey" className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Rate Service</span>
              </TabsTrigger>
              <TabsTrigger value="complaints" className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Report Issue</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="wifi">
              <WifiCredentialsCard credentials={wifiCredentials} />
            </TabsContent>

            <TabsContent value="survey">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    <span>📊 Service Quality Survey</span>
                  </CardTitle>
                  <CardDescription>
                    Help us improve! Rate your WiFi experience and share your thoughts.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SurveyForm classType={selectedClass} onSubmit={handleSurveySubmit} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="complaints">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5 text-orange-600" />
                    <span>🔧 Report an Issue</span>
                  </CardTitle>
                  <CardDescription>
                    Experiencing WiFi problems? Let us know so we can help!
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ComplaintForm classType={selectedClass} onSubmit={handleComplaintSubmit} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

export default App;
