import { BondingCurve } from './bonding-curve';
import { HourlyData } from './hourly-data';

export function TokenInformation() {
    return (
        <div className="mt-2 space-y-2">
            <BondingCurve />
            <HourlyData />
        </div>
    );
}
