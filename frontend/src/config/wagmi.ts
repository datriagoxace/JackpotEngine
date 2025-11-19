import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';
import { http, fallback } from 'wagmi';

export const config = getDefaultConfig({
  appName: 'Quantum Jackpot Engine',
  projectId: 'f6bd6e2911b56f5ac3bc8b2d0e2d7ad5', // WalletConnect Project ID
  chains: [sepolia],
  transports: {
    [sepolia.id]: fallback([
      http('https://ethereum-sepolia-rpc.publicnode.com'),
      http('https://rpc.sepolia.org'),
      http('https://sepolia.gateway.tenderly.co'),
      http('https://ethereum-sepolia.blockpi.network/v1/rpc/public'),
    ]),
  },
  ssr: false,
});
