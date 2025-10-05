import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const apiKey = '81683d64-c0f5-4637-b733-d514a82d15a0';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const { core_api_url, user_address, token_address, amount, timestamp, additional_sol, user_signature } = body;

    if (!core_api_url || !user_address || !token_address || !amount || !timestamp || !user_signature) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Missing required fields: user_address, token_address, amount, timestamp, user_signature, withdraw_transaction'
        },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not configured' }, { status: 500 });
    }

    // Make direct API call to vanish core using axios
    const response = await axios.post(
      `${core_api_url}/withdraw/create`,
      {
        user_address,
        token_address,
        amount,
        timestamp,
        additional_sol,
        user_signature
      },
      {
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('response=>', response);

    if (response.status !== 200) {
      return NextResponse.json({ success: false, error: 'Failed to process withdraw request' }, { status: 500 });
    }

    const data = response.data;

    return NextResponse.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Withdraw API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process withdraw request' }, { status: 500 });
  }
}
