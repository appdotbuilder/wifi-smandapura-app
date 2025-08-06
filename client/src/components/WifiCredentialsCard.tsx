
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Eye, EyeOff, Wifi, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import type { WifiCredentials } from '../../../server/src/schema';

interface WifiCredentialsCardProps {
  credentials: WifiCredentials | null;
}

export function WifiCredentialsCard({ credentials }: WifiCredentialsCardProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  if (!credentials) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wifi className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600">Loading WiFi credentials...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Wifi className="w-6 h-6 text-green-600" />
            <span>🔐 WiFi Access Credentials</span>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            {credentials.class_type}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Connection Instructions */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2">📋 How to Connect:</h4>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Open WiFi settings on your device</li>
            <li>Look for "Smandapura-Student" network</li>
            <li>Enter the credentials below when prompted</li>
            <li>You're all set! 🎉</li>
          </ol>
        </div>

        {/* Credentials */}
        <div className="grid gap-4">
          {/* Username */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Username</label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 p-3 bg-white border border-gray-200 rounded-md font-mono text-lg">
                {credentials.username}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(credentials.username, 'username')}
                className="flex items-center space-x-1"
              >
                {copiedField === 'username' ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 p-3 bg-white border border-gray-200 rounded-md font-mono text-lg">
                {showPassword ? credentials.password : '•'.repeat(credentials.password.length)}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(credentials.password, 'password')}
                className="flex items-center space-x-1"
              >
                {copiedField === 'password' ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
          <h4 className="font-semibold text-amber-900 mb-2">💡 Tips:</h4>
          <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
            <li>Keep your credentials private - don't share with other classes</li>
            <li>Having connection issues? Try turning WiFi off and on again</li>
            <li>Still having problems? Use the "Report Issue" tab to let us know</li>
          </ul>
        </div>

        {/* Last Updated */}
        <div className="text-xs text-gray-500 text-center pt-2 border-t">
          Last updated: {credentials.updated_at.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </CardContent>
    </Card>
  );
}
