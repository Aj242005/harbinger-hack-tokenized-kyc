#!/bin/bash

echo "🚀 Starting KYC Smart Contract Deployment..."

# Navigate to contract directory
cd move-contracts/kyc

# Check if sui client is configured
if ! sui client active-address > /dev/null 2>&1; then
    echo "❌ Sui client not configured. Please run 'sui client' first."
    exit 1
fi

echo "📦 Building Move contract..."
sui move build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "🌍 Deploying to Sui network..."
DEPLOY_OUTPUT=$(sui client publish --gas-budget 100000000 --json)

if [ $? -ne 0 ]; then
    echo "❌ Deployment failed!"
    exit 1
fi

# Parse deployment results
PACKAGE_ID=$(echo $DEPLOY_OUTPUT | jq -r '.objectChanges[] | select(.type == "published") | .packageId')
REGISTRY_ID=$(echo $DEPLOY_OUTPUT | jq -r '.objectChanges[] | select(.objectType | contains("KYCRegistry")) | .objectId')

echo "✅ Deployment successful!"
echo "📋 Contract Details:"
echo "   Package ID: $PACKAGE_ID"
echo "   Registry ID: $REGISTRY_ID"

# Navigate back to project root
cd ../../

# Create/update environment file
echo "📝 Updating environment variables..."
cat > frontend/.env.local << EOF
NEXT_PUBLIC_KYC_PACKAGE_ID=$PACKAGE_ID
NEXT_PUBLIC_KYC_REGISTRY_ID=$REGISTRY_ID
NEXT_PUBLIC_NETWORK=devnet
NEXT_PUBLIC_RPC_URL=https://fullnode.devnet.sui.io:443
EOF

echo "🔑 Adding deployer as admin verifier..."
ACTIVE_ADDRESS=$(sui client active-address)

sui client call \
  --package $PACKAGE_ID \
  --module kyc_system \
  --function add_verifier \
  --args $REGISTRY_ID $ACTIVE_ADDRESS \
  --gas-budget 10000000

echo "✨ Setup complete!"
echo "📄 Environment variables saved to frontend/.env.local"
echo "🏃‍♂️ You can now start the frontend with: cd frontend && npm run dev"