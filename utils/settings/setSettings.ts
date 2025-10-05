import '../auth/axiosConfig';
import axios, { AxiosError } from 'axios';
import { toast } from 'react-toastify';

type FeeType = 'low' | 'medium' | 'high' | 'custom';

interface FeeSettings {
  type: FeeType;
  value: number | null;
}

interface TradeSettings {
  gas: FeeSettings;
  priority_fee: FeeSettings;
  slippage: number;
  anti_mev: boolean;
}

interface Settings {
  trading_setup: {
    buy_amounts?: number[];
    sell_percentages?: number[];
    preset?: string;
    buy_settings?: TradeSettings;
    sell_settings?: TradeSettings;
  };
}

export async function setSettings(userName: string, settings: Settings): Promise<void> {
  try {
    const response = await axios.put(
      'https://api.vanish.trade/v3/account/profile',
      {
        user_name: userName,
        settings: JSON.stringify(settings)
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

    if (response.status === 200) {
      toast.success('Settings saved successfully!');
      return response.data;
    }
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Error saving settings:', axiosError);

    if (axiosError.response?.status === 401) {
      toast.error('Session expired. Please log in again.');
    } else {
      toast.error('Failed to save settings. Please try again.');
    }
  }
}
