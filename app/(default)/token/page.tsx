import { redirect } from 'next/navigation';
import { DEFAULT_TOKEN_ROUTE } from '@/utils/constants';

export default function Token() {
  redirect(DEFAULT_TOKEN_ROUTE);
}
