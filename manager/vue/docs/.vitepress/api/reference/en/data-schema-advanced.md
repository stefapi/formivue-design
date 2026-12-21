## Check the value shape

`advancedDocumentContracts` supplies binding constraints to the transformer. A matrix or address expects an object. `RangeSlider` expects an array of numbers, `MultiDatePicker` an array of strings and `MediaUpload` an array of objects. An array of file IDs alone therefore fails the media control’s contract.

A contract can depend on control properties. For `ToggleGroup`, check multiple selection before choosing a single value or an array. For `AutoComplete`, suggestions do not automatically restrict text to an enumeration. Add a domain constraint if you require a catalog code.

## Distinguish a display table from a field list

`DataTable` is a presentation node reading rows. With `rowKey` configured, each row needs a usable unique key. Test data with two rows sharing a label but having distinct IDs. After renaming, check nested columns and the row key.
