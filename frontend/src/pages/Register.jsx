import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }
    
    const result = await register(formData.username, formData.email, formData.password);
    
    if (result.success) {
      setRegistrationResult(result.data);
      console.log('Registration successful:', result.data);
    } else {
      setError(result.message);
    }
    
    setIsLoading(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (registrationResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-center text-green-600">
                🎉 Registration Successful!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Your Account:</h3>
                  <p><strong>Username:</strong> {registrationResult.user.username}</p>
                  <p><strong>Email:</strong> {registrationResult.user.email}</p>
                </div>

                {registrationResult.wallets && (
                  <div>
                    <h3 className="font-semibold mb-2">Your Wallets:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Ethereum Wallet (Sepolia)</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs break-all mb-2">
                            <strong>Address:</strong> {registrationResult.wallets.eth.address}
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => copyToClipboard(registrationResult.wallets.eth.address)}
                          >
                            Copy Address
                          </Button>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Solana Wallet (Devnet)</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs break-all mb-2">
                            <strong>Address:</strong> {registrationResult.wallets.solana.address}
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => copyToClipboard(registrationResult.wallets.solana.address)}
                          >
                            Copy Address
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}

                {registrationResult.mnemonic && (
                  <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                      <CardTitle className="text-red-600 text-sm">⚠️ IMPORTANT: Save Your Recovery Phrase</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm mb-3">
                        This is the ONLY time you'll see your recovery phrase. Write it down and store it safely!
                      </p>
                      <div className="bg-white p-3 rounded border mb-3">
                        <p className="text-sm font-mono break-all">
                          {registrationResult.mnemonic}
                        </p>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => copyToClipboard(registrationResult.mnemonic)}
                      >
                        Copy Recovery Phrase
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <div className="text-center">
                  <Button 
                    onClick={() => navigate('/home')}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Go to Dashboard
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Register</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Username:</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password:</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Confirm Password:</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border rounded"
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isLoading ? 'Creating Account...' : 'Register'}
              </Button>
            </form>
            <p className="text-center mt-4 text-sm">
              Already have an account? <Link to="/login" className="text-purple-600">Login here</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Register;