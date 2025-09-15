import { ethers } from 'ethers';
import TouristIDJson from '../abi/TouristID.json';
import TouristLogsJson from '../abi/TouristLogs.json';

// Sepolia chain id
export const CHAIN_ID_HEX = '0xaa36a7';
export const CHAIN_ID_DEC = 11155111;

export const CONTRACTS = {
  TouristID: {
    address: '0x448750581e7b327E7Db750d23Cf637dc2BAEa3d6'
  },
  TouristLogs: {
    address: '0x2de613A82F3fbbF8cC03073D587cd5a2af6102F1'
  }
};

export function getDefaultProvider() {
  // Use public RPC if no wallet. You can set EXPO_PUBLIC_RPC_URL in app config.
  const rpcUrl = process.env.EXPO_PUBLIC_RPC_URL || 'https://rpc.sepolia.org';
  return new ethers.JsonRpcProvider(rpcUrl, CHAIN_ID_DEC);
}

export async function getSignerProvider() {
  // For RN + Expo, use WalletConnect/MetaMask if injected provider is available in WebView contexts.
  // Fallback to default provider (read-only)
  const provider = getDefaultProvider();
  return { provider, signer: null };
}

export function getTouristIDContract(signerOrProvider) {
  const provider = signerOrProvider || getDefaultProvider();
  return new ethers.Contract(CONTRACTS.TouristID.address, TouristIDJson.abi, provider);
}

export function getTouristLogsContract(signerOrProvider) {
  const provider = signerOrProvider || getDefaultProvider();
  return new ethers.Contract(CONTRACTS.TouristLogs.address, TouristLogsJson.abi, provider);
}

export async function ensureCorrectNetwork(provider) {
  try {
    const network = await provider.getNetwork();
    return Number(network.chainId) === CHAIN_ID_DEC;
  } catch (e) {
    return false;
  }
}

export async function readTouristTokenId(address) {
  const contract = getTouristIDContract();
  return await contract.getTokenIdByAddress(address);
}

export async function readIncidentsByRegion(region) {
  const logs = getTouristLogsContract();
  return await logs.getIncidentsByRegion(region);
}

