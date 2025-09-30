# SIH Blockchain Project - Polygon Amoy Testnet

A complete blockchain project built with Hardhat, React, and deployed on Polygon Amoy testnet for SIH (Smart India Hackathon) 2024.

## 🚀 Project Overview

This project demonstrates a simple smart contract that allows users to store and retrieve numbers on the blockchain. It includes:

- **Smart Contract**: Solidity contract with store/retrieve functionality
- **Hardhat Setup**: Complete development environment with Polygon Amoy testnet configuration
- **React Frontend**: Modern web interface with MetaMask integration
- **Testing**: Comprehensive test suite using Chai assertions

## 📁 Project Structure

```
SIH_New/
├── contracts/
│   └── MyContract.sol          # Smart contract
├── scripts/
│   └── deploy.js               # Deployment script
├── test/
│   └── MyContract.js           # Test suite
├── client/                     # React frontend
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── App.css            # Styling
│   │   └── main.jsx           # React entry point
│   ├── public/
│   ├── index.html             # HTML template
│   ├── package.json           # Frontend dependencies
│   └── vite.config.js         # Vite configuration
├── hardhat.config.js          # Hardhat configuration
├── package.json               # Project dependencies
├── env.template               # Environment variables template
└── README.md                  # This file
```

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MetaMask** browser extension
- **Git**

## ⚙️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd SIH_New

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Environment Configuration

```bash
# Copy the environment template
cp env.template .env

# Edit .env file with your values
# You need to add:
# - PRIVATE_KEY: Your wallet private key (without 0x prefix)
# - POLYGON_AMOY_RPC_URL: RPC URL for Polygon Amoy (optional, defaults to public RPC)
```

**Getting your private key:**
1. Open MetaMask
2. Click on account details
3. Export private key
4. Copy the key (remove 0x prefix)

**Getting RPC URL (optional):**
- [Alchemy](https://www.alchemy.com/) - Free tier available
- [QuickNode](https://www.quicknode.com/) - Free tier available
- [Polygon](https://polygon.technology/) - Public RPC

### 3. Compile Smart Contracts

```bash
npx hardhat compile
```

### 4. Run Tests (Optional)

```bash
npx hardhat test
```

### 5. Deploy to Polygon Amoy Testnet

```bash
npx hardhat run scripts/deploy.js --network polygonAmoy
```

**Expected output:**
```
Starting deployment...
Deploying MyContract...
✅ MyContract deployed successfully!
Contract Address: 0x1234...5678
Network: polygonAmoy
Chain ID: 80002
Initial stored value: 0
Contract info saved to deployed-contract.json
```

### 6. Start the React Frontend

```bash
cd client
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🔧 Smart Contract Details

### MyContract.sol

**Functions:**
- `store(uint256 num)`: Stores a number in the contract
- `retrieve()`: Returns the stored number
- `getStoredNumber()`: Returns the stored number without emitting an event

**Events:**
- `NumberStored(uint256 indexed number, address indexed sender)`
- `NumberRetrieved(uint256 indexed number, address indexed sender)`

## 🌐 Frontend Features

### MetaMask Integration
- Automatic wallet connection
- Network switching to Polygon Amoy
- Transaction signing and confirmation

### User Interface
- **Store Number**: Input field to enter a number and store it on-chain
- **Retrieve Number**: Button to fetch and display the stored number
- **Real-time Updates**: Shows transaction status and results
- **Responsive Design**: Works on desktop and mobile

### Network Configuration
- Automatically switches to Polygon Amoy testnet
- Shows current account and contract address
- Displays transaction hashes and status

## 🧪 Testing

The project includes comprehensive tests covering:

- Contract deployment
- Number storage and retrieval
- Event emission
- Edge cases (zero values, maximum uint256)
- Multiple account interactions

Run tests with:
```bash
npx hardhat test
```

## 🚀 Deployment Commands

### Compile Contracts
```bash
npx hardhat compile
```

### Deploy to Polygon Amoy
```bash
npx hardhat run scripts/deploy.js --network polygonAmoy
```

### Deploy to Local Network
```bash
npx hardhat run scripts/deploy.js --network hardhat
```

## 💰 Getting Testnet MATIC

To interact with the contract, you'll need testnet MATIC tokens:

1. **Polygon Faucet**: https://faucet.polygon.technology/
2. **Alchemy Faucet**: https://www.alchemy.com/faucets/polygon-amoy
3. **QuickNode Faucet**: https://faucet.quicknode.com/polygon/amoy

## 🔍 Verification

After deployment, you can verify your contract on Polygonscan:

```bash
npx hardhat verify --network polygonAmoy <CONTRACT_ADDRESS>
```

## 🐛 Troubleshooting

### Common Issues

1. **"MetaMask not installed"**
   - Install MetaMask browser extension
   - Refresh the page

2. **"Wrong network"**
   - The app will automatically prompt to switch to Polygon Amoy
   - Or manually switch in MetaMask

3. **"Insufficient funds"**
   - Get testnet MATIC from faucets
   - Ensure you're on Polygon Amoy testnet

4. **"Contract not deployed"**
   - Deploy the contract first using deployment script
   - Check that deployed-contract.json exists

5. **"Transaction failed"**
   - Check you have enough MATIC for gas
   - Ensure contract is deployed
   - Check network connection

## 📱 Demo Instructions

### For SIH Presentation:

1. **Setup (2 minutes)**
   - Show the project structure
   - Explain the smart contract functions
   - Show the deployment process

2. **Live Demo (5 minutes)**
   - Connect MetaMask wallet
   - Store a number (e.g., 42)
   - Show transaction on Polygonscan
   - Retrieve the number
   - Show the updated value

3. **Technical Details (3 minutes)**
   - Explain the smart contract code
   - Show the React frontend integration
   - Discuss Polygon Amoy benefits

## 🎯 Key Features for SIH

- ✅ **Complete Full-Stack**: Smart contract + Frontend
- ✅ **Testnet Deployment**: Real blockchain interaction
- ✅ **Modern Tech Stack**: Hardhat + React + Ethers.js
- ✅ **Production Ready**: Error handling, loading states
- ✅ **Well Documented**: Clear comments and README
- ✅ **Responsive Design**: Works on all devices
- ✅ **MetaMask Integration**: Real wallet interaction

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the console for error messages
3. Ensure all dependencies are installed
4. Verify environment variables are set correctly

## 🏆 SIH Presentation Tips

1. **Start with the problem**: Why blockchain for data storage?
2. **Show the solution**: Live demo of store/retrieve
3. **Explain the tech**: Smart contracts, React, MetaMask
4. **Highlight benefits**: Decentralization, transparency, security
5. **Discuss scalability**: Polygon's layer 2 solution

---

**Built with ❤️ for SIH 2024**

*Good luck with your presentation! 🚀*





