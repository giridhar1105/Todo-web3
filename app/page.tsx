"use client";

import { useState, useEffect } from 'react';
import WalletConnection from '@/components/WalletConnection';
import TodoApp from '@/components/TodoApp';
import { Toaster } from '@/components/ui/sonner';

export default function Home() {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative z-10">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Todo - App
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Connect your Phantom wallet and manage your todos with blockchain-powered authentication
            </p>
          </div>

          <WalletConnection
            isWalletConnected={isWalletConnected}
            setIsWalletConnected={setIsWalletConnected}
            walletAddress={walletAddress}
            setWalletAddress={setWalletAddress}
          />

          {isWalletConnected && (
            <TodoApp walletAddress={walletAddress} />
          )}
        </div>
      </div>
      <Toaster />
    </div>
  );
}