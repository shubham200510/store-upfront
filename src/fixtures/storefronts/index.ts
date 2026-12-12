import type { BusinessStorefrontData } from '@/types/business';
import cafe from './roast-house-cafe.ts';
import salon from './velvet-studio-salon.ts';
import sweetShop from './shree-kesar-mithai.ts';
import cosmetics from './noor-beauty-bar.ts';
import gym from './iron-pulse-fitness.ts';
import clothing from './vastra-loom-studio.ts';
import grocery from './green-basket-kirana.ts';
import hotel from './aranya-heritage-stay.ts';
import clinic from './shanti-dental-care.ts';
import electronics from './volt-hub-electronics.ts';
import chemist from './jeevan-care-pharmacy.ts';
import bar from './copper-barrel-lounge.ts';
import dryCleaner from './sparkle-press-laundry.ts';
import education from './apex-scholars-academy.ts';
import realEstate from './aurelia-estates-advisory.ts';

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
