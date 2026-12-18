import { Avatar } from '../components/Avatar'
import { Badge } from '../components/Badge'
import { HoverCard } from '../components/HoverCard'
import { Descriptions, Timeline, Result } from '../components/summary'
import { Statistic, Progress, QRCode } from '../components/indicators'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/display'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Avatar as AvatarSchema } from '../schemas/Avatar'
import { Badge as BadgeSchema } from '../schemas/Badge'
import { HoverCard as HoverCardSchema } from '../schemas/HoverCard'
import {
  Descriptions as DescriptionsSchema,
  Timeline as TimelineSchema,
  Result as ResultSchema,
} from '../schemas/summary'
import {
  Statistic as StatisticSchema,
  Progress as ProgressSchema,
  QRCode as QRCodeSchema,
} from '../schemas/indicators'
import { Avatar as AvatarLocale } from '../locales/Avatar'
import { Badge as BadgeLocale } from '../locales/Badge'
import { HoverCard as HoverCardLocale } from '../locales/HoverCard'
import {
  Descriptions as DescriptionsLocale,
  Timeline as TimelineLocale,
  Result as ResultLocale,
} from '../locales/summary'
import {
  Statistic as StatisticLocale,
  Progress as ProgressLocale,
  QRCode as QRCodeLocale,
} from '../locales/indicators'
export {
  Avatar,
  Badge,
  HoverCard,
  Descriptions,
  Timeline,
  Result,
  Statistic,
  Progress,
  QRCode,
}
export const AdvancedDesignerComponents = {
  Avatar,
  Badge,
  HoverCard,
  Descriptions,
  Timeline,
  Result,
  Statistic,
  Progress,
  QRCode,
}
export const AdvancedSchemas = {
  Avatar: AvatarSchema,
  Badge: BadgeSchema,
  HoverCard: HoverCardSchema,
  Descriptions: DescriptionsSchema,
  Timeline: TimelineSchema,
  Result: ResultSchema,
  Statistic: StatisticSchema,
  Progress: ProgressSchema,
  QRCode: QRCodeSchema,
}
export const AdvancedLocales = {
  Avatar: AvatarLocale,
  Badge: BadgeLocale,
  HoverCard: HoverCardLocale,
  Descriptions: DescriptionsLocale,
  Timeline: TimelineLocale,
  Result: ResultLocale,
  Statistic: StatisticLocale,
  Progress: ProgressLocale,
  QRCode: QRCodeLocale,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
