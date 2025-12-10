/**
 * blockchainService.ts
 * Service to interact with Blockchain FastAPI for recording verifications
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';

interface BroadcastSignal {
  phone_id: string;
  signal_hash: string;
  signal_data?: string;
  timestamp?: number;
}

interface VerificationResult {
  is_authentic: boolean;
  phone_id: string;
  signal_hash: string;
  message: string;
  verification_status: string;
  on_blockchain: boolean;
  contract_address?: string;
}

interface BlockchainStatus {
  status: string;
  networkConnected: boolean;
  contractAddress: string;
  chainId: number;
}

class BlockchainService {
  private apiClient: AxiosInstance;
  private enabled: boolean;
  private baseUrl: string;
  private maxRetries = 3;
  private retryDelay = 1000; // ms

  constructor() {
    this.baseUrl = process.env.BLOCKCHAIN_API_URL || 'http://localhost:8000';
    this.enabled = process.env.BLOCKCHAIN_ENABLED === 'true';

    this.apiClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000, // 10 seconds
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (this.enabled) {
      console.log(`[Blockchain] Service initialized at ${this.baseUrl}`);
    } else {
      console.warn('[Blockchain] Service disabled (BLOCKCHAIN_ENABLED=false)');
    }
  }

  /**
   * Check if blockchain service is enabled and accessible
   */
  async isAvailable(): Promise<boolean> {
    if (!this.enabled) return false;

    try {
      const response = await this.apiClient.get('/health');
      return response.status === 200;
    } catch (error) {
      console.error('[Blockchain] Service unavailable:', error);
      return false;
    }
  }

  /**
   * Record a verification event on the blockchain
   * @param tagId - Unique tag identifier
   * @param signal - Broadcast signal data
   * @param verifier - Address/ID of verifier
   */
  async recordVerification(
    tagId: string,
    signal: BroadcastSignal,
    verifier: string
  ): Promise<{
    success: boolean;
    txHash?: string;
    error?: string;
  }> {
    if (!this.enabled) {
      console.warn('[Blockchain] Recording disabled - blockchain service not enabled');
      return { success: false, error: 'Blockchain service disabled' };
    }

    try {
      const response = await this.retryRequest(() =>
        this.apiClient.post('/verify-signal', {
          phone_id: tagId,
          signal_hash: signal.signal_hash,
          signal_data: signal.signal_data || `Verification by ${verifier}`,
          timestamp: signal.timestamp || Date.now(),
        })
      );

      if ((response as any).data?.on_blockchain) {
        console.log(`[Blockchain] Verification recorded for tag: ${tagId}`);
        return {
          success: true,
          txHash: (response as any).data.contract_address, // API returns contract details
        };
      } else {
        console.warn(`[Blockchain] Verification status unclear for tag: ${tagId}`);
        return {
          success: false,
          error: 'Verification not confirmed on blockchain',
        };
      }
    } catch (error: any) {
      console.error(`[Blockchain] Failed to record verification for tag ${tagId}:`, error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Check if a signal exists on the blockchain
   * @param tagId - Tag identifier (phone_id in blockchain)
   * @param signalHash - Signal hash to verify
   */
  async checkSignalStatus(
    tagId: string,
    signalHash: string
  ): Promise<{
    exists: boolean;
    verified?: boolean;
    data?: any;
    error?: string;
  }> {
    if (!this.enabled) {
      return { exists: false, error: 'Blockchain service disabled' };
    }

    try {
      const response = await this.apiClient.get(
        `/check-signal/${encodeURIComponent(tagId)}/${encodeURIComponent(signalHash)}`
      );

      return {
        exists: response.data?.verified || false,
        verified: response.data?.verified,
        data: response.data,
      };
    } catch (error: any) {
      if (error.response?.status === 404) {
        return { exists: false };
      }

      console.error(`[Blockchain] Failed to check signal status:`, error.message);
      return {
        exists: false,
        error: error.message,
      };
    }
  }

  /**
   * Get all verifications from blockchain
   */
  async getAllVerifications(): Promise<{
    verifications: any[];
    total: number;
    error?: string;
  }> {
    if (!this.enabled) {
      return { verifications: [], total: 0, error: 'Blockchain service disabled' };
    }

    try {
      const response = await this.apiClient.get('/get-all-verifications');

      return {
        verifications: response.data?.verifications || [],
        total: response.data?.total || 0,
      };
    } catch (error: any) {
      console.error('[Blockchain] Failed to fetch verifications:', error.message);
      return {
        verifications: [],
        total: 0,
        error: error.message,
      };
    }
  }

  /**
   * Get blockchain contract information
   */
  async getContractInfo(): Promise<{
    address?: string;
    network?: string;
    chainId?: number;
    connected: boolean;
    error?: string;
  }> {
    if (!this.enabled) {
      return { connected: false, error: 'Blockchain service disabled' };
    }

    try {
      const response = await this.apiClient.get('/contract-info');

      return {
        address: response.data?.contract_address,
        network: response.data?.network,
        chainId: response.data?.chain_id,
        connected: response.status === 200,
      };
    } catch (error: any) {
      console.error('[Blockchain] Failed to get contract info:', error.message);
      return {
        connected: false,
        error: error.message,
      };
    }
  }

  /**
   * Get blockchain status
   */
  async getStatus(): Promise<BlockchainStatus | null> {
    if (!this.enabled) {
      return null;
    }

    try {
      const response = await this.apiClient.get('/health');

      return {
        status: response.data?.status || 'unknown',
        networkConnected: response.data?.network_connected || false,
        contractAddress: response.data?.contract_address || '',
        chainId: response.data?.chain_id || 0,
      };
    } catch (error) {
      console.error('[Blockchain] Health check failed:', error);
      return null;
    }
  }

  /**
   * Retry a request with exponential backoff
   */
  private async retryRequest<T>(
    fn: () => Promise<T>,
    attempt = 1
  ): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      if (attempt < this.maxRetries && error.code === 'ECONNREFUSED') {
        console.warn(
          `[Blockchain] Retry attempt ${attempt}/${this.maxRetries} after ${this.retryDelay}ms`
        );
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay * attempt));
        return this.retryRequest(fn, attempt + 1);
      }
      throw error;
    }
  }
}

// Export singleton instance
export default new BlockchainService();
