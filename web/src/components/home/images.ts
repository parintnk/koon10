import aeo from '@/assets/img/aeo.webp'
import final from '@/assets/img/final.webp'
import pCoffee from '@/assets/img/p-coffee.webp'
import pDental from '@/assets/img/p-dental.webp'
import pFitness from '@/assets/img/p-fitness.webp'
import pHotel from '@/assets/img/p-hotel.webp'
import pSaas from '@/assets/img/p-saas.webp'
import seo from '@/assets/img/seo.webp'
import web from '@/assets/img/web.webp'

import about from '@/assets/img/web.webp' // ponytail: placeholder until the generated about image lands

export const img = { about, aeo, final, seo, web, 'p-coffee': pCoffee, 'p-dental': pDental, 'p-fitness': pFitness, 'p-hotel': pHotel, 'p-saas': pSaas }
export type ImgKey = keyof typeof img
