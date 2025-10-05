import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const JUPITER_API_KEY = '7b4b2fa6-93b4-4455-acc3-53a5e04d5b95';
const JUPITER_BASE_URL = 'https://api.jup.ag';
const JUPITER_LITE_API_URL = 'https://lite-api.jup.ag';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    const address = searchParams.get('address');
    const query = searchParams.get('query');

    if (!endpoint) {
      return NextResponse.json({ success: false, error: 'Missing required parameter: endpoint' }, { status: 400 });
    }

    let apiUrl: string;

    switch (endpoint) {
      case 'token-search':
        // Search for token information
        // Parameters: query (required) - can be token address or symbol
        const searchQuery = query || address;
        if (!searchQuery) {
          return NextResponse.json(
            { success: false, error: 'Missing required parameter: query or address for token-search' },
            { status: 400 }
          );
        }
        apiUrl = `${JUPITER_BASE_URL}/tokens/v2/search?query=${encodeURIComponent(searchQuery)}`;
        break;
      case 'token-list':
        // Get all tokens list
        apiUrl = `${JUPITER_BASE_URL}/tokens/v1/all`;
        break;
      case 'price':
        // Get token price
        // Parameters: address (required)
        if (!address) {
          return NextResponse.json(
            { success: false, error: 'Missing required parameter: address for price' },
            { status: 400 }
          );
        }
        apiUrl = `${JUPITER_BASE_URL}/price/v2?ids=${address}`;
        break;
      case 'quote':
        // Get swap quote
        // Parameters: inputMint, outputMint, amount
        const inputMint = searchParams.get('inputMint');
        const outputMint = searchParams.get('outputMint');
        const amount = searchParams.get('amount');
        if (!inputMint || !outputMint || !amount) {
          return NextResponse.json(
            { success: false, error: 'Missing required parameters: inputMint, outputMint, amount for quote' },
            { status: 400 }
          );
        }
        apiUrl = `${JUPITER_BASE_URL}/quote/v1/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}`;
        // Add optional parameters
        const slippageBps = searchParams.get('slippageBps');
        if (slippageBps) apiUrl += `&slippageBps=${slippageBps}`;
        break;
      case 'lite-quote':
        // Get swap quote from lite API
        // Parameters: inputMint, outputMint, amount, slippageBps
        const inputMintLite = searchParams.get('inputMint');
        const outputMintLite = searchParams.get('outputMint');
        const amountLite = searchParams.get('amount');
        const slippageBpsLite = searchParams.get('slippageBps');
        if (!inputMintLite || !outputMintLite || !amountLite || !slippageBpsLite) {
          return NextResponse.json(
            {
              success: false,
              error: 'Missing required parameters: inputMint, outputMint, amount, slippageBps for lite-quote'
            },
            { status: 400 }
          );
        }
        apiUrl = `${JUPITER_LITE_API_URL}/swap/v1/quote?inputMint=${inputMintLite}&outputMint=${outputMintLite}&amount=${amountLite}&slippageBps=${slippageBpsLite}`;
        break;
      default:
        return NextResponse.json({ success: false, error: 'Invalid endpoint' }, { status: 400 });
    }

    const response = await axios.get(apiUrl, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': JUPITER_API_KEY
      }
    });

    // For token-search, we need to process the response to match the expected format
    if (endpoint === 'token-search') {
      if (response.data && response.data.length > 0) {
        // Try to find exact match first, fallback to first result
        const exactMatch = response.data.find((token: any) => token.id === (query || address));
        const jupiterData = exactMatch || response.data[0];

        return NextResponse.json({
          success: true,
          data: jupiterData
        });
      } else {
        return NextResponse.json({
          success: false,
          data: null
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: response.data
    });
  } catch (error: any) {
    console.error('Jupiter API route error:', error);

    if (error.response) {
      // Axios error with response
      return NextResponse.json(
        { success: false, error: `Jupiter API error: ${error.response.status}` },
        { status: error.response.status }
      );
    }

    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');

    if (!endpoint) {
      return NextResponse.json({ success: false, error: 'Missing required parameter: endpoint' }, { status: 400 });
    }

    const body = await request.json();

    let apiUrl: string;
    let postData: any;

    switch (endpoint) {
      case 'swap':
        // Get swap transaction
        // Body parameters: userPublicKey, quoteResponse
        if (!body.userPublicKey || !body.quoteResponse) {
          return NextResponse.json(
            { success: false, error: 'Missing required parameters: userPublicKey, quoteResponse for swap' },
            { status: 400 }
          );
        }
        apiUrl = `${JUPITER_LITE_API_URL}/swap/v1/swap`;
        postData = {
          userPublicKey: body.userPublicKey,
          quoteResponse: body.quoteResponse,
          blockhashSlotsToExpiry: 10
        };
        break;
      default:
        return NextResponse.json({ success: false, error: 'Invalid endpoint' }, { status: 400 });
    }

    const response = await axios.post(apiUrl, postData, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    });

    return NextResponse.json({
      success: true,
      data: response.data
    });
  } catch (error: any) {
    console.error('Jupiter API route error:', error);

    if (error.response) {
      // Axios error with response
      return NextResponse.json(
        { success: false, error: `Jupiter API error: ${error.response.status}` },
        { status: error.response.status }
      );
    }

    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
