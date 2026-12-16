import type { ServiceItemData } from '../domain/service';
import car from './car.json';
import serviceItems from './service-items.json';

export const carData = car;
export const serviceItemsData = serviceItems as ServiceItemData[];
