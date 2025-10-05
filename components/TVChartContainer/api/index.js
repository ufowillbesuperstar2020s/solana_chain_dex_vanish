const supportedResolutions = ['1', '5', '15', '30', '60', '120', '240', '1D'];

import { subscribeOnStream, unsubscribeFromStream } from './streaming.js';

const config = {
  supported_resolutions: supportedResolutions
};

import { makeApiRequest, parseResolution } from './helpers.js';

const lastBarsCache = new Map();

const configurationData = {
  supported_resolutions: ['1', '3', '5', '15', '30', '60', '120', '240', '1D', '1W'],
  intraday_multipliers: ['1', '3', '5', '15', '30', '60', '120', '240'],
  exchanges: []
};

export default {
  onReady: (cb) => {
    setTimeout(() => cb(config), 0);
  },

  searchSymbols: (userInput, exchange, symbolType, onResultReadyCallback) => {},

  resolveSymbol: (symbolName, onSymbolResolvedCallback, onResolveErrorCallback) => {
    const symbol_stub = {
      ticker: symbolName,
      name: symbolName,
      description: symbolName,
      type: 'crypto',
      session: '24x7',
      timezone: 'Etc/UTC',
      minmov: 1,
      pricescale: 1000000,
      has_intraday: true,
      data_status: 'streaming',
      exchange: 'Vanish',
      supported_resolutions: ['1', '3', '5', '15', '30', '60', '120', '240', '1D', '1W'],
      intraday_multipliers: ['1', '3', '5', '15', '30', '60', '120', '240'],
      exchanges: []
    };

    setTimeout(() => {
      onSymbolResolvedCallback(symbol_stub);
    }, 0);
  },

  getBars: async (symbolInfo, resolution, periodParams, onHistoryCallback, onErrorCallback) => {
    const { from, to, firstDataRequest } = periodParams;

    const urlParameters = {
      address: window.gTokenAddress,
      type: parseResolution(resolution),
      time_from: from,
      time_to: to
    };
    const query = Object.keys(urlParameters)
      .map((name) => `${name}=${encodeURIComponent(urlParameters[name])}`)
      .join('&');
    try {
      const data = await makeApiRequest(`defi/ohlcv?${query}`);
      if (!data.success || data.data.items.length === 0) {
        // "noData" should be set if there is no data in the requested period.
        onHistoryCallback([], {
          noData: true
        });
        return;
      }
      let bars = [];
      data.data.items.forEach((bar) => {
        if (bar.unixTime >= from && bar.unixTime < to) {
          bars = [
            ...bars,
            {
              time: bar.unixTime * 1000,
              low: bar.l,
              high: bar.h,
              open: bar.o,
              close: bar.c
            }
          ];
        }
      });
      if (firstDataRequest) {
        lastBarsCache.set(window.gTokenAddress, {
          ...bars[bars.length - 1]
        });
      }
      onHistoryCallback(bars, {
        noData: false
      });
    } catch (error) {
      console.log('[getBars]: Get error', error);
      onErrorCallback(error);
    }
  },

  subscribeBars: (symbolInfo, resolution, onRealtimeCallback, subscriberUID, onResetCacheNeededCallback) => {
    subscribeOnStream(
      symbolInfo,
      resolution,
      onRealtimeCallback,
      subscriberUID,
      onResetCacheNeededCallback,
      lastBarsCache.get(window.gTokenAddress)
    );
  },

  unsubscribeBars: () => {
    unsubscribeFromStream();
  },

  getServerTime: (cb) => {
    cb(Math.floor(Date.now() / 1000));
  },

  getQuotes: (symbols, onDataCallback, onErrorCallback) => {
    const quotes = symbols.map((symbol) => ({
      symbol: symbol,
      bid: 50000,
      ask: 50010,
      last: 50005
    }));

    onDataCallback(quotes);
  }
};
