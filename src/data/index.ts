import type { ServiceItemData } from '../domain/service';
import type { Tip } from '../domain/tip';
import car from './car.json';
import monthlyCosts from './monthly-costs.json';
import serviceItems from './service-items.json';
import tips from './tips.json';

export const carData = car;
export const serviceItemsData = serviceItems as ServiceItemData[];
export const tipsData: Tip[] = tips;
export const monthlyCostsData: number[] = monthlyCosts;
