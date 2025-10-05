import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const apiKey = '81683d64-c0f5-4637-b733-d514a82d15a0';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const { core_api_url, tx_id } = body;

    if (!core_api_url || !tx_id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: tx_id'
        },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not configured' }, { status: 500 });
    }

    // Make direct API call to vanish core using axios
    const response = await axios.post(
      `${core_api_url}/commit`,
      {
        tx_id
      },
      {
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.status !== 200) {
      return NextResponse.json({ success: false, error: 'Failed to commit transaction' }, { status: 500 });
    }

    const data = response.data;

    return NextResponse.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Commit API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to commit transaction' }, { status: 500 });
  }
}
