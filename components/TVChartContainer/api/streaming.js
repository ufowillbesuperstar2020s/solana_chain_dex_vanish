import { parseResolution, getNextBarTime, BE_API_KEY } from './helpers.js';

let subscriptionItem = {};

const socket = new WebSocket(`wss://chart-api.vanish.trade/ws/trading`);

socket.addEventListener('open', (event) => {
  console.log('[socket] Connected');
});

socket.addEventListener('message', (msg) => {
  const data = JSON.parse(msg.data);
  const unixTime = data.start_time * 1000;
  let lastBar = subscriptionItem.lastBar;
  let bar = {};

  console.log('web socket data::::', data);
  if (unixTime < subscriptionItem.nextBarTime) {
    bar = {
      ...lastBar,
      high: Math.max(lastBar.high, data.h),
      low: Math.min(lastBar.low, data.l),
      close: data.c,
      volume: data.v
    };
    subscriptionItem.lastBar = bar;
  } else {
    bar = {
      time: unixTime,
      open: data.o,
      high: data.h,
      low: data.l,
      close: data.c,
      volume: data.v
    };

    if (unixTime == subscriptionItem.nextBarTime) {
      bar.open = subscriptionItem.lastBar.close;
    }
  }

  subscriptionItem.callback(bar);
});

export function subscribeOnStream(
  symbolInfo,
  resolution,
  onRealtimeCallback,
  subscriberUID,
  onResetCacheNeededCallback,
  lastBar
) {
  subscriptionItem = {
    callback: onRealtimeCallback,
    lastBar,
    nextBarTime: getNextBarTime(lastBar, resolution)
  };

  const msg = {
    type: 'SUBSCRIBE_PRICE',
    data: {
      chartType: parseResolution(resolution),
      address: window.gTokenAddress,
      currency: 'usd'
    }
  };

  socket.readyState === WebSocket.OPEN
    ? socket.send(JSON.stringify(msg))
    : socket.addEventListener('open', () => {
        socket.send(JSON.stringify(msg));
      });
}

export function unsubscribeFromStream() {
  const msg = {
    type: 'UNSUBSCRIBE_PRICE'
  };

  socket.send(JSON.stringify(msg));
}
