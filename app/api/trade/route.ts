import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const apiKey = '81683d64-c0f5-4637-b733-d514a82d15a0';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const {
      core_api_url,
      user_address,
      source_token_address,
      target_token_address,
      amount,
      swap_transaction,
      loan_additional_sol,
      jito_tip_amount,
      timestamp,
      split_repay,
      prefer_non_jito,
      user_signature
    } = body;

    if (
      !user_address ||
      !source_token_address ||
      !target_token_address ||
      !amount ||
      !timestamp ||
      !user_signature ||
      !split_repay ||
      !prefer_non_jito
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Missing required fields: user_address, source_token_address, target_token_address, amount, timestamp, user_signature, split_repay, prefer_non_jito'
        },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not configured' }, { status: 500 });
    }

    console.log('trade body=>', body);

    // Make direct API call to vanish core using axios
    const response = await axios.post(
      `${core_api_url}/trade/create`,
      {
        split_repay,
        prefer_non_jito,
        user_address,
        source_token_address,
        target_token_address,
        amount,
        swap_transaction,
        loan_additional_sol,
        jito_tip_amount,
        timestamp,
        user_signature
      },
      {
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.status !== 200) {
      return NextResponse.json({ success: false, error: 'Failed to process trade request' }, { status: 500 });
    }

    const data = response.data;

    return NextResponse.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Trade API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process trade request' }, { status: 500 });
  }
}
