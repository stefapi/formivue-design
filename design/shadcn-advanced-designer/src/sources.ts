import type { DnFC } from '@formivue-design/vue'
export function familySources(
  components: Readonly<Record<string, DnFC>>,
  extraInputs: readonly DnFC[] = [],
) {
  return {
    selection: [
      components.Combobox,
      components.TreeTransfer,
      components.TableTransfer,
      components.ToggleGroup,
      components.MultiDatePicker,
      components.ColorPicker,
    ].filter(Boolean),
    inputs: [
      components.Matrix,
      components.MatrixTable,
      components.Signature,
      ...extraInputs,
      components.MediaUpload,
      components.Address,
      components.AutoComplete,
      components.Mentions,
      components.RangeSlider,
      components.TagsInput,
      components.InputOTP,
    ].filter(Boolean),
    displays: [
      components.Descriptions,
      components.DataTable,
      components.Calendar,
      components.Avatar,
      components.HoverCard,
    ].filter(Boolean),
    indicators: [
      components.Result,
      components.Statistic,
      components.Progress,
      components.QRCode,
      components.Badge,
    ].filter(Boolean),
    journeys: [
      components.Timeline,
      components.Tour,
      components.Questionnaire,
      components.Stepper,
    ].filter(Boolean),
    actions: [
      components.ButtonGroup,
      components.DropdownButton,
      components.ActionBar,
    ].filter(Boolean),
    layouts: [
      components.Carousel,
      components.Resizable,
      components.ScrollArea,
      components.Sheet,
      components.Drawer,
    ].filter(Boolean),
  }
}
