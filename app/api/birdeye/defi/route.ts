import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BIRDEYE_API_KEY = process.env.BIRDEYE_API_KEY || 'b5e06231cd114da8ba7a6ced0eedf625';
const BIRDEYE_BASE_URL = 'https://public-api.birdeye.so';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    const path = searchParams.get('path');
    const address = searchParams.get('address');
    const offset = searchParams.get('offset') || '0';
    const limit = searchParams.get('limit') || '20';
    const tx_type = searchParams.get('tx_type') || 'all';
    const sort_type = searchParams.get('sort_type') || 'desc';

    if (!endpoint && !path) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameter: endpoint or path' },
        { status: 400 }
      );
    }

    const addressNotRequiredEndpoints = ['search', 'new-listing', 'token-list', 'trending', 'multi-price'];
    if (!address && !addressNotRequiredEndpoints.includes(endpoint || '') && !path) {
      return NextResponse.json({ success: false, error: 'Missing required parameter: address' }, { status: 400 });
    }

    let apiUrl: string;

    // Handle generic path requests (for chart container)
    if (path) {
      apiUrl = `${BIRDEYE_BASE_URL}/${path}`;
    } else {
      switch (endpoint) {
        case 'transactions':
          apiUrl = `${BIRDEYE_BASE_URL}/defi/txs/token?address=${address}&offset=${offset}&limit=${limit}&tx_type=${tx_type}&sort_type=${sort_type}`;
          break;
        case 'holders':
          apiUrl = `${BIRDEYE_BASE_URL}/defi/v3/token/holder?address=${address}&offset=${offset}&limit=${limit}&tx_type=${tx_type}&sort_type=${sort_type}`;
          break;
        case 'token-info':
          apiUrl = `${BIRDEYE_BASE_URL}/defi/token_overview?address=${address}`;
          break;
        case 'price':
          apiUrl = `${BIRDEYE_BASE_URL}/defi/price?list_address=${address}`;
          break;
        case 'ohlcv':
          const timeframe = searchParams.get('timeframe') || '1m';
          const time_from = searchParams.get('time_from');
          const time_to = searchParams.get('time_to');
          apiUrl = `${BIRDEYE_BASE_URL}/defi/ohlcv?address=${address}&type=${timeframe}`;
          if (time_from) apiUrl += `&time_from=${time_from}`;
          if (time_to) apiUrl += `&time_to=${time_to}`;
          break;
        case 'search':
          const keyword = searchParams.get('keyword');
          const chain = searchParams.get('chain') || 'solana';
          const target = searchParams.get('target') || 'all';
          const search_mode = searchParams.get('search_mode') || 'exact';
          const search_by = searchParams.get('search_by') || 'name';
          const sort_by = searchParams.get('sort_by') || 'volume_24h_usd';
          const sort_type_param = searchParams.get('sort_type') || 'desc';
          if (!keyword) {
            return NextResponse.json(
              { success: false, error: 'Missing required parameter: keyword for search' },
              { status: 400 }
            );
          }
          apiUrl = `${BIRDEYE_BASE_URL}/defi/v3/search?chain=${chain}&keyword=${encodeURIComponent(keyword)}&target=${target}&search_mode=${search_mode}&search_by=${search_by}&sort_by=${sort_by}&sort_type=${sort_type_param}&offset=${offset}&limit=${limit}`;
          break;
        case 'new-listing':
          // Get newly listed tokens
          // Parameters: limit, offset, meme_platform_enabled
          const meme_platform_enabled = searchParams.get('meme_platform_enabled') || 'false';
          apiUrl = `${BIRDEYE_BASE_URL}/defi/v2/tokens/new_listing?limit=${limit}&offset=${offset}&meme_platform_enabled=${meme_platform_enabled}`;
          break;
        case 'token-list':
          // Get token listings with sorting and filtering
          // Parameters: sort_by, sort_type, offset, limit, market (optional), date (optional)
          const sort_by_param = searchParams.get('sort_by') || 'liquidity';
          const sort_type_list = searchParams.get('sort_type') || 'desc';
          const market = searchParams.get('market');
          const date = searchParams.get('date');
          apiUrl = `${BIRDEYE_BASE_URL}/defi/v3/token/list?sort_by=${sort_by_param}&sort_type=${sort_type_list}&offset=${offset}&limit=${limit}`;
          if (market) apiUrl += `&market=${market}`;
          if (date) apiUrl += `&date=${date}`;
          break;
        case 'trending':
          // Get trending tokens
          // Parameters: offset, limit, sort_type
          apiUrl = `${BIRDEYE_BASE_URL}/defi/v3/token/trending?offset=${offset}&limit=${limit}&sort_type=${sort_type}`;
          break;
        case 'token-security':
          // Get token security information
          // Parameters: address (required)
          if (!address) {
            return NextResponse.json(
              { success: false, error: 'Missing required parameter: address for token-security' },
              { status: 400 }
            );
          }
          apiUrl = `${BIRDEYE_BASE_URL}/defi/token_security?address=${address}`;
          break;
        case 'multi-price':
          // Get multiple token prices
          // Parameters: list_address (comma-separated addresses)
          const list_address = searchParams.get('list_address');
          if (!list_address) {
            return NextResponse.json(
              { success: false, error: 'Missing required parameter: list_address for multi-price' },
              { status: 400 }
            );
          }
          apiUrl = `${BIRDEYE_BASE_URL}/defi/multi_price?list_address=${list_address}`;
          break;
        default:
          return NextResponse.json({ success: false, error: 'Invalid endpoint' }, { status: 400 });
      }
    }

    const response = await axios.get(apiUrl, {
      headers: {
        accept: 'application/json',
        'x-chain': 'solana',
        'X-API-KEY': BIRDEYE_API_KEY
      }
    });

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Birdeye API route error:', error);

    if (error.response) {
      // Axios error with response
      return NextResponse.json(
        { success: false, error: `Birdeye API error: ${error.response.status}` },
        { status: error.response.status }
      );
    }

    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
