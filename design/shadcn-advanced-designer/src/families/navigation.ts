import { Carousel, CarouselSlide } from '../components/Carousel'
import { Resizable, ResizablePanel } from '../components/Resizable'
import { ScrollArea } from '../components/ScrollArea'
import { Sheet } from '../components/Sheet'
import { Drawer } from '../components/Drawer'
import { Calendar, Tour } from '../components/guidance'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/navigation'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Carousel as CarouselSchema } from '../schemas/Carousel'
import { Resizable as ResizableSchema } from '../schemas/Resizable'
import { ScrollArea as ScrollAreaSchema } from '../schemas/ScrollArea'
import { Sheet as SheetSchema } from '../schemas/Sheet'
import { Drawer as DrawerSchema } from '../schemas/Drawer'
import {
  Calendar as CalendarSchema,
  Tour as TourSchema,
} from '../schemas/guidance'
import { CarouselSlide as CarouselSlideSchema } from '../schemas/CarouselSlide'
import { ResizablePanel as ResizablePanelSchema } from '../schemas/ResizablePanel'
import { Carousel as CarouselLocale } from '../locales/Carousel'
import { Resizable as ResizableLocale } from '../locales/Resizable'
import { ScrollArea as ScrollAreaLocale } from '../locales/ScrollArea'
import { Sheet as SheetLocale } from '../locales/Sheet'
import { Drawer as DrawerLocale } from '../locales/Drawer'
import {
  Calendar as CalendarLocale,
  Tour as TourLocale,
} from '../locales/guidance'
import { CarouselSlide as CarouselSlideLocale } from '../locales/CarouselSlide'
import { ResizablePanel as ResizablePanelLocale } from '../locales/ResizablePanel'
export {
  Carousel,
  Resizable,
  ScrollArea,
  Sheet,
  Drawer,
  Calendar,
  Tour,
  CarouselSlide,
  ResizablePanel,
}
export const AdvancedDesignerComponents = {
  Carousel,
  Resizable,
  ScrollArea,
  Sheet,
  Drawer,
  Calendar,
  Tour,
  CarouselSlide,
  ResizablePanel,
}
export const AdvancedSchemas = {
  Carousel: CarouselSchema,
  Resizable: ResizableSchema,
  ScrollArea: ScrollAreaSchema,
  Sheet: SheetSchema,
  Drawer: DrawerSchema,
  Calendar: CalendarSchema,
  Tour: TourSchema,
  CarouselSlide: CarouselSlideSchema,
  ResizablePanel: ResizablePanelSchema,
}
export const AdvancedLocales = {
  Carousel: CarouselLocale,
  Resizable: ResizableLocale,
  ScrollArea: ScrollAreaLocale,
  Sheet: SheetLocale,
  Drawer: DrawerLocale,
  Calendar: CalendarLocale,
  Tour: TourLocale,
  CarouselSlide: CarouselSlideLocale,
  ResizablePanel: ResizablePanelLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
