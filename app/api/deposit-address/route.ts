import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const apiKey = '81683d64-c0f5-4637-b733-d514a82d15a0';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const tokenAddress = searchParams.get('token_address');
    const coreApiUrl = searchParams.get('core_api_url');

    if (!tokenAddress || !coreApiUrl) {
      return NextResponse.json(
        { success: false, error: 'Token address and core api url are required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not configured' }, { status: 500 });
    }

    // Make direct API call to vanish core using axios
    const response = await axios.get(`${coreApiUrl}/deposit_address`, {
      params: {
        token_address:
          tokenAddress === 'So11111111111111111111111111111111111111112'
            ? '11111111111111111111111111111111'
            : tokenAddress
      },
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.status !== 200) {
      return NextResponse.json({ success: false, error: 'Failed to get deposit address' }, { status: 500 });
    }

    const data = response.data;

    return NextResponse.json({
      success: true,
      address: data.address || ''
    });
  } catch (error) {
    console.error('Deposit address API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to get deposit address' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return NextResponse.json({ success: true, address: 'test' });
  } catch (error) {
    console.error('Deposit address API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to get deposit address' }, { status: 500 });
  }
}
