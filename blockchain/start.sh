#!/bin/bash
# Quick Start Script for MedTag FastAPI Integration
# Run this to start the server and test the integration

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║  MedTag Broadcast Signal Verification - Quick Start      ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found!${NC}"
    echo "Please create .env with the following:"
    echo "SEPOLIA_RPC_URL=your_rpc_url"
    echo "PRIVATE_KEY=your_private_key"
    echo "CONTRACT_ADDRESS=your_contract_address"
    exit 1
fi

# Check if requirements.txt exists
if [ ! -f requirements.txt ]; then
    echo -e "${YELLOW}⚠️  requirements.txt not found!${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Step 1: Installing dependencies...${NC}"
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Failed to install dependencies${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

echo -e "${BLUE}🚀 Step 2: Starting FastAPI server...${NC}"
echo -e "${BLUE}Access API at: http://localhost:8000${NC}"
echo -e "${BLUE}Swagger UI: http://localhost:8000/docs${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
echo ""

python main.py
