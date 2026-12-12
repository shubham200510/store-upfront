import type { BusinessStorefrontData } from '@/types/business';
import cafe from './roast-house-cafe/catalog.ts';
import salon from './velvet-studio-salon/catalog.ts';
import sweetShop from './shree-kesar-mithai/catalog.ts';
import cosmetics from './noor-beauty-bar/catalog.ts';
import gym from './iron-pulse-fitness/catalog.ts';
import clothing from './vastra-loom-studio/catalog.ts';
import grocery from './green-basket-kirana/catalog.ts';
import hotel from './aranya-heritage-stay/catalog.ts';
import clinic from './shanti-dental-care/catalog.ts';
import electronics from './volt-hub-electronics/catalog.ts';
import chemist from './jeevan-care-pharmacy/catalog.ts';
import bar from './copper-barrel-lounge/catalog.ts';
import dryCleaner from './sparkle-press-laundry/catalog.ts';
import education from './apex-scholars-academy/catalog.ts';
import realEstate from './aurelia-estates-advisory/catalog.ts';

export const DEMO_STOREFRONTS: Record<string, BusinessStorefrontData> = {
  'roast-house-cafe': cafe,
  'velvet-studio-salon': salon,
  'shree-kesar-mithai': sweetShop,
  'noor-beauty-bar': cosmetics,
  'iron-pulse-fitness': gym,
  'vastra-loom-studio': clothing,
  'green-basket-kirana': grocery,
  'aranya-heritage-stay': hotel,
  'shanti-dental-care': clinic,
  'volt-hub-electronics': electronics,
  'jeevan-care-pharmacy': chemist,
  'copper-barrel-lounge': bar,
  'sparkle-press-laundry': dryCleaner,
  'apex-scholars-academy': education,
  'aurelia-estates-advisory': realEstate,
};
