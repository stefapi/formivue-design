import { Carousel, Resizable, ScrollArea, Sheet, Drawer } from '../layouts'
import { Calendar } from '../Calendar'
import { Tour } from '../Tour'
import { SectionContent } from '../sections'
export type { AdvancedSection } from '../sections'
export { Carousel, Resizable, ScrollArea, Sheet, Drawer, Calendar, Tour }
export type { CalendarEvent } from '../Calendar'
export type { TourStep } from '../Tour'
export const AdvancedMaterials = {
  Carousel,
  Resizable,
  ScrollArea,
  Sheet,
  Drawer,
  Calendar,
  Tour,
  CarouselSlide: SectionContent,
  ResizablePanel: SectionContent,
}
