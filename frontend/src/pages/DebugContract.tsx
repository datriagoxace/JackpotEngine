import { useReadContract, useAccount, useChainId } from 'wagmi';
import { JACKPOT_ENGINE_ADDRESS, JACKPOT_ENGINE_ABI, IS_CONTRACT_CONFIGURED } from '@/config/contracts';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { sepolia } from 'wagmi/chains';

export default function DebugContract() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [manualTest, setManualTest] = useState<string>('');

  const { data: currentRoundId, isLoading, error, status, refetch } = useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: 'currentRoundId',
  });

  const { data: totalRounds } = useReadContract({
    address: JACKPOT_ENGINE_ADDRESS,
    abi: JACKPOT_ENGINE_ABI,
    functionName: 'totalRounds',
  });

  // Log raw data
  console.log('[Debug] currentRoundId raw:', currentRoundId, typeof currentRoundId);
  console.log('[Debug] totalRounds raw:', totalRounds, typeof totalRounds);

  const testDirectCall = async () => {
    try {
      const response = await fetch('https://ethereum-sepolia-rpc.publicnode.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'eth_call',
          params: [
            {
              to: JACKPOT_ENGINE_ADDRESS,
              data: '0xc0a2895c', // currentRoundId() function selector
            },
            'latest'
          ]
        })
      });
      const data = await response.json();
      setManualTest(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setManualTest('Error: ' + err.message);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <Card className="p-8">
        <h1 className="text-2xl font-bold mb-4">Contract Debug</h1>

        <div className="space-y-4">
          <div>
            <strong>Wallet Connected:</strong> {isConnected ? 'Yes' : 'No'}
          </div>

          {isConnected && (
            <div>
              <strong>Wallet Address:</strong>
              <pre className="mt-2 p-2 bg-gray-100 rounded text-xs">{address}</pre>
            </div>
          )}

          <div>
            <strong>Chain ID:</strong> {chainId} {chainId === sepolia.id ? '(Sepolia ✓)' : '(Wrong network!)'}
          </div>

          <div>
            <strong>Contract Address:</strong>
            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs">{JACKPOT_ENGINE_ADDRESS}</pre>
          </div>

          <div>
            <strong>Is Configured:</strong> {IS_CONTRACT_CONFIGURED ? 'Yes' : 'No'}
          </div>

          <div>
            <strong>Status:</strong> {status}
          </div>

          <div>
            <strong>Is Loading:</strong> {isLoading ? 'Yes' : 'No'}
          </div>

          <div>
            <strong>Current Round ID:</strong>
            <pre className="mt-2 p-2 bg-gray-100 rounded">
              {currentRoundId !== undefined ? (
                <>
                  Value: {currentRoundId.toString()}<br/>
                  Type: {typeof currentRoundId}<br/>
                  Is BigInt: {typeof currentRoundId === 'bigint' ? 'Yes' : 'No'}
                </>
              ) : (
                'undefined'
              )}
            </pre>
          </div>

          <div>
            <strong>Total Rounds:</strong>
            <pre className="mt-2 p-2 bg-gray-100 rounded">
              {totalRounds !== undefined ? (
                <>
                  Value: {totalRounds.toString()}<br/>
                  Type: {typeof totalRounds}
                </>
              ) : (
                'undefined'
              )}
            </pre>
          </div>

          {error && (
            <div>
              <strong className="text-red-600">Error:</strong>
              <pre className="mt-2 p-2 bg-red-100 rounded text-sm overflow-auto">
                {JSON.stringify(error, null, 2)}
              </pre>
            </div>
          )}

          <div className="flex gap-4 mt-6">
            <Button onClick={() => refetch()}>
              Retry Query
            </Button>
            <Button onClick={testDirectCall} variant="outline">
              Test Direct RPC Call
            </Button>
          </div>

          {manualTest && (
            <div>
              <strong>Direct RPC Test Result:</strong>
              <pre className="mt-2 p-2 bg-blue-100 rounded text-sm overflow-auto">
                {manualTest}
              </pre>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
