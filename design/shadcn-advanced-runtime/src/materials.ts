import { ActionBar, ButtonGroup, DropdownButton } from './actions'
import { Address } from './Address'
import { MediaUpload } from './MediaUpload'
import { RichText } from './RichText'
import { Signature } from './Signature'
import { Matrix, MatrixTable } from './matrix'
import { Calendar } from './Calendar'
import { Tour } from './Tour'
import { Statistic, Progress, QRCode } from './indicators'
import { AutoComplete, Mentions } from './suggestions'
import { MultiDatePicker, ColorPicker } from './pickers'
import { Descriptions, Timeline, Result } from './summary'
import { TableTransfer, TreeTransfer } from './transfers'
import { Avatar, Badge, HoverCard } from './display'
import { Combobox, ToggleGroup } from './choices'
import { InputOTP, TagsInput } from './text-inputs'
import { DataTable } from './DataTable'
import { RangeSlider } from './RangeSlider'
import { Carousel, Drawer, Resizable, ScrollArea, Sheet } from './layouts'
import { Questionnaire, Stepper } from './flow'
import { SectionContent } from './sections'

export const AdvancedBaseMaterials = {
  ActionBar,
  ButtonGroup,
  DropdownButton,
  Avatar,
  Matrix,
  MatrixTable,
  Signature,
  MediaUpload,
  Address,
  Statistic,
  Progress,
  QRCode,
  Descriptions,
  Timeline,
  Result,
  Badge,
  DataTable,
  Calendar,
  Tour,
  HoverCard,
  Combobox,
  AutoComplete,
  Mentions,
  RangeSlider,
  MultiDatePicker,
  ColorPicker,
  InputOTP,
  TagsInput,
  TableTransfer,
  TreeTransfer,
  ToggleGroup,
  Carousel,
  CarouselSlide: SectionContent,
  Drawer,
  Sheet,
  ScrollArea,
  Resizable,
  ResizablePanel: SectionContent,
  Questionnaire,
  QuestionnaireStep: SectionContent,
  Stepper,
  StepperStep: SectionContent,
}

export const AdvancedMaterials = { ...AdvancedBaseMaterials, RichText }
