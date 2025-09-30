import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';

// CarbonToken ERC20 ABI - This will be loaded from the deployed contract
const CARBON_TOKEN_ABI = [
  { "inputs": [], "name": "name", "outputs": [{"internalType":"string","name":"","type":"string"}], "stateMutability":"view", "type":"function" },
  { "inputs": [], "name": "symbol", "outputs": [{"internalType":"string","name":"","type":"string"}], "stateMutability":"view", "type":"function" },
  { "inputs": [], "name": "decimals", "outputs": [{"internalType":"uint8","name":"","type":"uint8"}], "stateMutability":"view", "type":"function" },
  { "inputs": [], "name": "totalSupply", "outputs": [{"internalType":"uint256","name":"","type":"uint256"}], "stateMutability":"view", "type":"function" },
  { "inputs": [{"internalType":"address","name":"account","type":"address"}], "name":"balanceOf", "outputs":[{"internalType":"uint256","name":"","type":"uint256"}], "stateMutability":"view", "type":"function" },
  { "inputs": [{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}], "name":"transfer", "outputs":[{"internalType":"bool","name":"","type":"bool"}], "stateMutability":"nonpayable", "type":"function" },
  { "inputs": [{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"spender","type":"address"}], "name":"allowance", "outputs":[{"internalType":"uint256","name":"","type":"uint256"}], "stateMutability":"view", "type":"function" },
  { "inputs": [{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}], "name":"approve", "outputs":[{"internalType":"bool","name":"","type":"bool"}], "stateMutability":"nonpayable", "type":"function" },
  { "inputs": [{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}], "name":"transferFrom", "outputs":[{"internalType":"bool","name":"","type":"bool"}], "stateMutability":"nonpayable", "type":"function" },
  { "anonymous": false, "inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}], "name":"Transfer", "type":"event" },
  { "anonymous": false, "inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"spender","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}], "name":"Approval", "type":"event" }
];

// Polygon Amoy Testnet configuration
const POLYGON_AMOY_CONFIG = {
  chainId: '0x13882', // 80002 in hex
  chainName: 'Polygon Amoy Testnet',
  rpcUrls: ['https://rpc-amoy.polygon.technology'],
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [contractAddress, setContractAddress] = useState('');
  const [tokenAddress, setTokenAddress] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [storedValue, setStoredValue] = useState('0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastTxHash, setLastTxHash] = useState('');
  const [balanceMatic, setBalanceMatic] = useState('0');
  const [recentTxs, setRecentTxs] = useState([]);
  const [txLoading, setTxLoading] = useState(false);

  useEffect(() => {
    loadContractAddress();
    loadTokenAddress();
  }, []);

  // initialize contract automatically when tokenAddress + wallet available
  useEffect(() => {
    if (tokenAddress && account) {
      initializeContract().catch(e => console.error('init contract error', e));
    }
  }, [tokenAddress, account]);

  const loadContractAddress = async () => {
    try {
      const response = await fetch('/deployed-contract.json');
      if (response.ok) {
        const contractInfo = await response.json();
        setContractAddress(contractInfo.address);
        console.log('Contract loaded:', contractInfo);
      } else {
        console.log('No deployed contract found. Please deploy the contract first.');
      }
    } catch (error) {
      console.error('Error loading contract address:', error);
    }
  };

  const loadTokenAddress = async () => {
    try {
      const response = await fetch('/carbon-token-deployed.json');
      if (response.ok) {
        const tokenInfo = await response.json();
        setTokenAddress(tokenInfo.address);
        console.log('Token loaded:', tokenInfo);
      } else {
        console.log('No deployed token found. Ensure carbon-token-deployed.json exists in public.');
      }
    } catch (error) {
      console.error('Error loading token address:', error);
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        setError('MetaMask is not installed. Please install MetaMask to continue.');
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
      setError('');

      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      if (chainId !== POLYGON_AMOY_CONFIG.chainId) {
        await switchToPolygonAmoy();
      }

      await updateBalance(accounts[0]);
      await fetchRecentTransactions(accounts[0]);
      // initializeContract will be called by effect when tokenAddress + account are set
    } catch (e) {
      setError('Failed to connect wallet: ' + (e?.message || String(e)));
    }
  };

  const updateBalance = async (addr) => {
    try {
      if (!window.ethereum || !addr) return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balWei = await provider.getBalance(addr);
      setBalanceMatic(ethers.formatEther(balWei));
    } catch (e) {
      // ignore
    }
  };

  const fetchRecentTransactions = async (addr) => {
    try {
      setTxLoading(true);
      setRecentTxs([]);
      const apiKey = import.meta.env.VITE_POLYGONSCAN_API_KEY;
      if (!apiKey || !addr) return;
      const url = `https://api-amoy.polygonscan.com/api?module=account&action=txlist&address=${addr}&startblock=0&endblock=99999999&sort=desc&apikey=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === '1' && Array.isArray(data.result)) {
        setRecentTxs(data.result.slice(0, 5));
      }
    } catch (e) {
      // non-fatal
    } finally {
      setTxLoading(false);
    }
  };

  const switchToPolygonAmoy = async () => {
    try {
      if (!window.ethereum) throw new Error('wallet provider not available');
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: POLYGON_AMOY_CONFIG.chainId }]});
    } catch (switchError) {
      if (switchError?.code === 4902) {
        try {
          await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [POLYGON_AMOY_CONFIG]});
        } catch (addError) {
          setError('Failed to add Polygon Amoy network: ' + (addError?.message || String(addError)));
        }
      } else {
        setError('Failed to switch to Polygon Amoy network: ' + (switchError?.message || String(switchError)));
      }
    }
  };

  const initializeContract = async () => {
    if (!tokenAddress) return;
    if (!window.ethereum) {
      setError('window.ethereum not found');
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contractInstance = new ethers.Contract(tokenAddress, CARBON_TOKEN_ABI, signer);
      setContract(contractInstance);
      console.log('CarbonToken contract initialized:', tokenAddress);
    } catch (e) {
      console.error('initializeContract failed', e);
    }
  };

  const getTokenBalance = async () => {
    if (!tokenAddress || !account) {
      setError('Contract/token not initialized. Please connect wallet and ensure token is deployed.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // make a lightweight contract if contract state missing
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const token = contract || new ethers.Contract(tokenAddress, CARBON_TOKEN_ABI, signer);

      const balance = await token.balanceOf(account);
      const decimals = await token.decimals();
      const symbol = await token.symbol();
      const formattedBalance = ethers.formatUnits(balance, decimals);
      setStoredValue(formattedBalance);
      setSuccess(`Token balance: ${formattedBalance} ${symbol}`);
    } catch (e) {
      setError('Failed to get token balance: ' + (e?.message || String(e)));
    } finally {
      setLoading(false);
    }
  };

  const getTokenInfo = async () => {
    if (!tokenAddress) {
      setError('Token not initialized. Please ensure token deployed and tokenAddress loaded.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const token = contract || new ethers.Contract(tokenAddress, CARBON_TOKEN_ABI, signer);
      const [name, symbol, decimals, totalSupply] = await Promise.all([
        token.name(), token.symbol(), token.decimals(), token.totalSupply()
      ]);
      const formattedSupply = ethers.formatUnits(totalSupply, decimals);
      setStoredValue(`Name: ${name}, Symbol: ${symbol}, Decimals: ${decimals}, Total Supply: ${formattedSupply}`);
      setSuccess('Token info retrieved successfully!');
    } catch (e) {
      setError('Failed to retrieve token info: ' + (e?.message || String(e)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="app">
        <header className="app-header">
          <h1>🌱 Carbon Credit Token System</h1>
          <h2>SIH Project - Polygon Amoy Testnet</h2>
          <p>Distribute carbon credits to farmers using IPFS data</p>
        </header>

        <main className="app-main">
          {!account ? (
            <div className="connect-section">
              <h3>Connect Your Wallet</h3>
              <p>Connect your MetaMask wallet to interact with the smart contract</p>
              <button onClick={connectWallet} className="connect-btn">Connect MetaMask</button>
            </div>
          ) : (
            <div className="contract-section">
              <div className="wallet-info">
                <h3>✅ Wallet Connected</h3>
                <p>Account: {account.slice(0, 6)}...{account.slice(-4)}</p>
                <p>Balance: {Number(balanceMatic).toFixed(6)} MATIC</p>
                {contractAddress && (<p>Contract: {contractAddress.slice(0, 6)}...{contractAddress.slice(-4)}</p>)}
              </div>

              {!tokenAddress ? (
                <div className="deploy-section">
                  <h3>⚠️ Token Not Deployed</h3>
                  <p>Please deploy the CarbonToken first using:</p>
                  <code>npx hardhat run scripts/deployCarbonToken.js --network polygonAmoy</code>
                </div>
              ) : (
                <div className="contract-interface">
                  <div style={{ marginTop: '1rem', background: '#fff', border: '1px solid #e9ecef', borderRadius: 10, padding: '1rem' }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>🌱 Carbon Credit Token (CCT)</div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                      <button className="retrieve-btn" onClick={getTokenBalance} disabled={loading}>{loading ? 'Loading...' : 'Get My Balance'}</button>
                      <button className="retrieve-btn" onClick={getTokenInfo} disabled={loading}>{loading ? 'Loading...' : 'Get Token Info'}</button>
                    </div>
                    {storedValue && (
                      <div style={{ background: '#f8f9fa', padding: '0.5rem', borderRadius: 4, fontSize: '0.9rem', fontFamily: 'monospace' }}>
                        {storedValue}
                      </div>
                    )}
                  </div>

                  <div style={{ marginTop: '1rem', background: '#fff', border: '1px solid #e9ecef', borderRadius: 10, padding: '1rem' }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>🌱 Carbon Credit Distribution (Single Farmer)</div>
                    <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem' }}>
                      Live on-chain transfer to the selected farmer. Each click creates a new transaction.
                    </div>

                    <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: 8, fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: '1.6' }}>
                      <div style={{ color: '#28a745', fontWeight: 'bold', marginBottom: '0.5rem' }}>🌾 Farmer: Om pise</div>
                      <div style={{ marginLeft: '1rem', marginBottom: '0.3rem' }}>Address: 0x1234567890ABCDEF1234567890ABCDEF12345678</div>
                      <div style={{ marginLeft: '1rem', marginBottom: '0.3rem' }}>Credits: 1.0447</div>
                      <div style={{ marginLeft: '1rem', marginBottom: '0.3rem' }}>Location: City: Solapur, District: North Solapur, State: Maharashtra</div>
                      <div style={{ marginLeft: '1rem', marginBottom: '0.5rem' }}>Trees: 8</div>

                      <TransferToOm tokenAddress={tokenAddress} setSuccess={setSuccess} setError={setError} setLastTxHash={setLastTxHash} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="message error">
              <strong>Error:</strong> {error}
            </div>
          )}

          {success && (
            <div className="message success">
              <strong>Success:</strong> {success}
              {lastTxHash && (
                <div style={{ marginTop: '0.5rem' }}>
                  <a href={`https://amoy.polygonscan.com/tx/${lastTxHash}`} target="_blank" rel="noreferrer">Transaction details</a>
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="app-footer">
          <p>Built for SIH 2024 | Polygon Amoy Testnet | Hardhat + React</p>
        </footer>
      </div>
    </>
  );
}

export default App;

function TransferToOm({ tokenAddress, setSuccess, setError, setLastTxHash }) {
  const [sending, setSending] = React.useState(false);

  const sendTokens = async () => {
    try {
      if (!window.ethereum) {
        setError('MetaMask not available');
        return;
      }
      if (!tokenAddress) {
        setError('Token not initialized');
        return;
      }
      setSending(true);
      setError('');
      setSuccess('');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const token = new ethers.Contract(tokenAddress, [
        { "inputs": [ { "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "amount", "type": "uint256" } ], "name": "transfer", "outputs": [ { "internalType": "bool", "name": "", "type": "bool" } ], "stateMutability": "nonpayable", "type": "function" },
        { "anonymous": false, "inputs": [ { "indexed": true, "internalType": "address", "name": "from", "type": "address" }, { "indexed": true, "internalType": "address", "name": "to", "type": "address" }, { "indexed": false, "internalType": "uint256", "name": "value", "type": "uint256" } ], "name": "Transfer", "type": "event" }
      ], signer);

      const recipient = '0x1234567890ABCDEF1234567890ABCDEF12345678';
      const amount = ethers.parseUnits('1.0447', 18);
      const tx = await token.transfer(recipient, amount);
      setLastTxHash(tx.hash);
      const receipt = await tx.wait();
      if (receipt?.status === 1) {
        setSuccess('Sent 1.0447 CCT to Om pise');
      } else {
        setError('Transaction failed');
      }
    } catch (e) {
      setError(e?.reason || e?.message || String(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ marginTop: '0.5rem' }}>
      <button className="retrieve-btn" onClick={sendTokens} disabled={sending}>
        {sending ? 'Sending...' : 'Send 1.0447 CCT to Om'}
      </button>
    </div>
  );
}
  