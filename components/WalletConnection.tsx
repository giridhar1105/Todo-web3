"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, WifiOff, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface WalletConnectionProps {
  isWalletConnected: boolean;
  setIsWalletConnected: (connected: boolean) => void;
  walletAddress: string;
  setWalletAddress: (address: string) => void;
}

declare global {
  interface Window {
    solana?: {
      isPhantom?: boolean;
      connect: () => Promise<{ publicKey: { toString: () => string } }>;
      disconnect: () => Promise<void>;
      on: (event: string, callback: () => void) => void;
      publicKey?: { toString: () => string };
    };
  }
}

export default function WalletConnection({
  isWalletConnected,
  setIsWalletConnected,
  walletAddress,
  setWalletAddress,
}: WalletConnectionProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    checkWalletConnection();
    
    if (window.solana) {
      window.solana.on('connect', () => {
        console.log('Wallet connected');
      });
      
      window.solana.on('disconnect', () => {
        handleDisconnect();
      });
    }
  }, []);

  const checkWalletConnection = async () => {
    try {
      if (window.solana && window.solana.isPhantom && window.solana.publicKey) {
        const address = window.solana.publicKey.toString();
        setWalletAddress(address);
        setIsWalletConnected(true);
        await fetchBalance(address);
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  };

  const fetchBalance = async (address: string) => {
    try {
      // For demo purposes, we'll simulate balance fetching
      // In a real app, you'd fetch from Solana RPC
      const mockBalance = Math.random() * 10;
      setBalance(mockBalance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const connectWallet = async () => {
    if (!window.solana || !window.solana.isPhantom) {
      toast.error('Phantom wallet not detected!', {
        description: 'Please install Phantom wallet extension.',
        action: {
          label: 'Install',
          onClick: () => window.open('https://phantom.app/', '_blank'),
        },
      });
      return;
    }

    setIsConnecting(true);

    try {
      const response = await window.solana.connect();
      const address = response.publicKey.toString();
      setWalletAddress(address);
      setIsWalletConnected(true);
      await fetchBalance(address);
      
      toast.success('Wallet connected successfully!', {
        description: `Connected to ${address.slice(0, 8)}...${address.slice(-8)}`,
      });
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet', {
        description: 'Please try again or check your Phantom wallet.',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    try {
      if (window.solana) {
        await window.solana.disconnect();
      }
      handleDisconnect();
      toast.success('Wallet disconnected');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
      handleDisconnect();
    }
  };

  const handleDisconnect = () => {
    setIsWalletConnected(false);
    setWalletAddress('');
    setBalance(null);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    toast.success('Address copied to clipboard!');
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  if (!isWalletConnected) {
    return (
      <Card className="max-w-md mx-auto mb-8 bg-white/10 backdrop-blur-lg border-white/20">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-white text-2xl">Connect Your Wallet</CardTitle>
          <CardDescription className="text-gray-300">
            Connect your Phantom wallet to start managing your todos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={connectWallet}
            disabled={isConnecting}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 hover:scale-105"
          >
            {isConnecting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4 mr-2" />
                Connect Phantom Wallet
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-lg mx-auto mb-8 bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-white text-lg">Wallet Connected</CardTitle>
              <CardDescription className="text-gray-300">
                {truncateAddress(walletAddress)}
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={disconnectWallet}
            variant="outline"
            size="sm"
            className="border-white/30 text-white hover:bg-white/10"
          >
            <WifiOff className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {balance !== null && (
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <span className="text-gray-300">Balance:</span>
            <span className="text-white font-semibold">{balance.toFixed(4)} SOL</span>
          </div>
        )}
        <div className="flex space-x-2">
          <Button
            onClick={copyAddress}
            variant="outline"
            size="sm"
            className="flex-1 border-white/30 text-white hover:bg-white/10"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Address
          </Button>
          <Button
            onClick={() => window.open(`https://explorer.solana.com/address/${walletAddress}`, '_blank')}
            variant="outline"
            size="sm"
            className="flex-1 border-white/30 text-white hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View on Explorer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}