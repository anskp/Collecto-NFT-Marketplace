import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { Copy, ExternalLink, RefreshCw } from 'lucide-react';

function Wallet() {
  const { user, getAuthHeaders } = useAuth();
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserWallets();
  }, []);

  const fetchUserWallets = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/wallets', {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Wallets API response:', result);
        setWallets(Array.isArray(result.data) ? result.data : []);
      } else {
        setError('Failed to fetch wallets');
      }
    } catch (error) {
      console.error('Error fetching wallets:', error);
      setError('Failed to fetch wallets');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your wallets...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Wallets</h1>
          <p className="text-lg text-gray-600">
            Manage your cryptocurrency wallets and view balances
          </p>
        </div>

        {/* Wallet Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Ethereum Wallet */}
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  Ξ
                </div>
                Ethereum Wallet (Sepolia)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Array.isArray(wallets) && wallets.find(w => w.blockchain === 'ethereum') ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Address:</p>
                    <p className="text-sm font-mono break-all bg-white p-3 rounded border">
                      {wallets.find(w => w.blockchain === 'ethereum').address}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Balance:</p>
                    <p className="text-2xl font-bold text-blue-600">0.0 ETH</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyToClipboard(wallets.find(w => w.blockchain === 'ethereum').address)}
                    >
                      <Copy size={14} className="mr-2" />
                      Copy
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                    >
                      <ExternalLink size={14} className="mr-2" />
                      Explorer
                    </Button>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Active
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">No Ethereum wallet found</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Solana Wallet */}
          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  S
                </div>
                Solana Wallet (Devnet)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Array.isArray(wallets) && wallets.find(w => w.blockchain === 'solana') ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Address:</p>
                    <p className="text-sm font-mono break-all bg-white p-3 rounded border">
                      {wallets.find(w => w.blockchain === 'solana').address}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Balance:</p>
                    <p className="text-2xl font-bold text-purple-600">0.0 SOL</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyToClipboard(wallets.find(w => w.blockchain === 'solana').address)}
                    >
                      <Copy size={14} className="mr-2" />
                      Copy
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                    >
                      <ExternalLink size={14} className="mr-2" />
                      Explorer
                    </Button>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Active
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">No Solana wallet found</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Security Info */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800">🔒 Security Information</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Your wallets are automatically generated and secured</li>
              <li>• Keep your recovery phrase safe and never share it with anyone</li>
              <li>• These are testnet wallets (Sepolia for ETH, Devnet for SOL)</li>
              <li>• You can get free testnet tokens from faucets to test the platform</li>
            </ul>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-100 border border-red-300 text-red-700 rounded">
            {error}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Wallet;
