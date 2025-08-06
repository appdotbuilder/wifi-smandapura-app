
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  X
} from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { 
  Survey, 
  Complaint, 
  SurveyAnalytics, 
  ComplaintAnalytics,
  UpdateComplaintInput 
} from '../../../server/src/schema';

interface AdminPanelProps {
  surveys: Survey[];
  complaints: Complaint[];
  surveyAnalytics: SurveyAnalytics | null;
  complaintAnalytics: ComplaintAnalytics | null;
  onComplaintUpdate: () => Promise<void>;
}

export function AdminPanel({ 
  surveys, 
  complaints, 
  surveyAnalytics, 
  complaintAnalytics,
  onComplaintUpdate 
}: AdminPanelProps) {
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [updateData, setUpdateData] = useState<UpdateComplaintInput>({
    id: 0,
    status: undefined,
    admin_notes: undefined
  });

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
    resolved: 'bg-green-100 text-green-800 border-green-200',
    closed: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const statusIcons = {
    pending: Clock,
    in_progress: TrendingUp,
    resolved: CheckCircle,
    closed: X
  };

  const complaintTypeLabels = {
    slow_speed: '🐌 Slow Speed',
    connection_unstable: '📶 Unstable Connection',
    cannot_connect: '❌ Cannot Connect',
    frequent_disconnection: '🔄 Frequent Disconnections',
    authentication_failed: '🔒 Login Issues',
    other: '❓ Other Issue'
  };

  const locationLabels = {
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

  const handleComplaintUpdate = async () => {
    if (!selectedComplaint || (!updateData.status && !updateData.admin_notes)) {
      return;
    }

    try {
      await trpc.updateComplaint.mutate({
        id: selectedComplaint.id,
        status: updateData.status,
        admin_notes: updateData.admin_notes || null
      });
      setSelectedComplaint(null);
      setUpdateData({ id: 0, status: undefined, admin_notes: undefined });
      await onComplaintUpdate();
    } catch (error) {
      console.error('Failed to update complaint:', error);
      alert('Failed to update complaint. Please try again.');
    }
  };

  const openComplaintModal = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setUpdateData({
      id: complaint.id,
      status: complaint.status,
      admin_notes: complaint.admin_notes || ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg border">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🛠️ Administrative Dashboard
        </h2>
        <p className="text-gray-600">
          Monitor and manage WiFi service feedback and issues
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">📊 Overview</TabsTrigger>
          <TabsTrigger value="surveys">📋 Surveys</TabsTrigger>
          <TabsTrigger value="complaints">🔧 Complaints</TabsTrigger>
          <TabsTrigger value="analytics">📈 Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Surveys</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {surveyAnalytics?.total_responses || 0}
                    </p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Complaints</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {complaintAnalytics?.total_complaints || 0}
                    </p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Speed Rating</p>
                    <p className="text-2xl font-bold text-green-600">
                      {surveyAnalytics?.average_speed_rating.toFixed(1) || '0.0'}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Issues</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {complaintAnalytics?.complaints_by_status.pending || 0}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="surveys">
          <Card>
            <CardHeader>
              <CardTitle>Recent Survey Responses</CardTitle>
            </CardHeader>
            <CardContent>
              {surveys.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No surveys submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {surveys.slice(-10).reverse().map((survey: Survey) => (
                    <div key={survey.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">{survey.class_type}</Badge>
                        <span className="text-sm text-gray-500">
                          {survey.submitted_at.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Speed:</span> {survey.speed_rating}/5 ⭐
                        </div>
                        <div>
                          <span className="font-medium">Stability:</span> {survey.stability_rating}/5 ⭐
                        </div>
                        <div>
                          <span className="font-medium">Usable in lessons:</span> {survey.usable_during_lessons ? '✅ Yes' : '❌ No'}
                        </div>
                      </div>
                      {survey.general_suggestions && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                          <span className="font-medium">Suggestions:</span> {survey.general_suggestions}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="complaints">
          <Card>
            <CardHeader>
              <CardTitle>Complaint Management</CardTitle>
            </CardHeader>
            <CardContent>
              {complaints.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No complaints submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {complaints.map((complaint: Complaint) => {
                    const StatusIcon = statusIcons[complaint.status];
                    return (
                      <div key={complaint.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{complaint.class_type}</Badge>
                            <Badge className={statusColors[complaint.status]}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {complaint.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">
                              {complaint.submitted_at.toLocaleDateString()}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openComplaintModal(complaint)}
                            >
                              Update
                            </Button>
                          </div>
                        </div>
                        
                        <div className="grid gap-2 text-sm mb-3">
                          <div>
                            <span className="font-medium">Type:</span> {complaintTypeLabels[complaint.complaint_type]}
                          </div>
                          <div>
                            <span className="font-medium">Location:</span> {locationLabels[complaint.location]}
                          </div>
                        </div>
                        
                        <div className="mb-3">
                          <span className="font-medium text-sm">Description:</span>
                          <p className="text-sm text-gray-700 mt-1">{complaint.description}</p>
                        </div>
                        
                        {(complaint.student_name || complaint.student_contact) && (
                          <div className="text-sm text-gray-600 mb-3">
                            <span className="font-medium">Contact:</span> {complaint.student_name} {complaint.student_contact && `(${complaint.student_contact})`}
                          </div>
                        )}
                        
                        {complaint.admin_notes && (
                          <div className="bg-blue-50 p-2 rounded text-sm">
                            <span className="font-medium">Admin Notes:</span> {complaint.admin_notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-6">
            {surveyAnalytics && (
              <Card>
                <CardHeader>
                  <CardTitle>📊 Survey Analytics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{surveyAnalytics.total_responses}</div>
                      <div className="text-sm text-gray-600">Total Responses</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{surveyAnalytics.average_speed_rating.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Avg Speed Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{surveyAnalytics.average_stability_rating.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Avg Stability Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">{surveyAnalytics.usable_during_lessons_percentage.toFixed(0)}%</div>
                      <div className="text-sm text-gray-600">Usable in Lessons</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {complaintAnalytics && (
              <Card>
                <CardHeader>
                  <CardTitle>🔧 Complaint Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-3">By Status</h4>
                      <div className="space-y-2">
                        {Object.entries(complaintAnalytics.complaints_by_status).map(([status, count]) => (
                          <div key={status} className="flex justify-between items-center">
                            <span className="text-sm capitalize">{status.replace('_', ' ')}</span>
                            <Badge variant="outline">{count}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">By Type</h4>
                      <div className="space-y-2">
                        {Object.entries(complaintAnalytics.complaints_by_type).map(([type, count]) => (
                          <div key={type} className="flex justify-between items-center">
                            <span className="text-sm">{complaintTypeLabels[type as keyof typeof complaintTypeLabels]}</span>
                            <Badge variant="outline">{count}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Complaint Update Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Update Complaint #{selectedComplaint.id}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium">Status:</span>
                <Select
                  value={updateData.status || ''}
                  onValueChange={(value) =>
                    setUpdateData((prev: UpdateComplaintInput) => ({ 
                      ...prev, 
                      status: value as UpdateComplaintInput['status']
                    }))
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <span className="text-sm font-medium">Admin Notes:</span>
                <Textarea
                  className="mt-1"
                  value={updateData.admin_notes || ''}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setUpdateData((prev: UpdateComplaintInput) => ({ 
                      ...prev, 
                      admin_notes: e.target.value 
                    }))
                  }
                  placeholder="Add notes about the resolution or progress..."
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedComplaint(null)}
                >
                  Cancel
                </Button>
                <Button onClick={handleComplaintUpdate}>
                  Update
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
